# RAG exercise: ask questions to a component library's docs

A small RAG that runs entirely on your laptop: Postgres with pgvector, Ollama and four short TypeScript scripts.
The step-by-step instructions are in the slides app and in [`rag.md`](../slides/content/rag.md). Run all the commands from this folder, `exercise/`.

## The big picture

A language model doesn't know this library. So the program finds the right pieces of documentation, and gives them to the model along with your question.

It works in two phases, and each one is a command that you run:

```text
PHASE 1: prepare the documents (once)                   node src/ingest.ts

  corpus/          chunk.ts            embed.ts              Postgres
  53 pages   --->  663 chunks   --->   663 vectors    --->   table "chunks"
                   (short texts)       (lists of numbers)


PHASE 2: answer a question (each time)                  node src/ask.ts "..."

  question   --->  search.ts    --->   ask.ts         --->   answer
                   finds the 5         sends the chunks      with its sources
                   best chunks         and the question
                   in Postgres         to the model
```

### What each file does

| File in `src/` | Its job | Uses |
| --- | --- | --- |
| `chunk.ts` | Reads the pages and cuts them into short texts, the chunks | `corpus/` |
| `embed.ts` | Turns a text into a vector: 1,024 numbers that represent its meaning | Ollama (`bge-m3`) |
| `ingest.ts` | **Runs phase 1:** calls `chunk.ts`, then `embed.ts`, and saves the result | `chunk.ts`, `embed.ts`, Postgres |
| `search.ts` | Finds the chunks closest to a question: by meaning, by words, or both | `embed.ts`, Postgres |
| `ask.ts` | **Runs phase 2:** calls `search.ts`, builds the prompt and gets the answer | `search.ts`, Ollama (`qwen3.5:4b`) |
| `eval.ts` | Tests the search on 20 questions with known answers | `search.ts` |
| `mcp.ts` | Offers the search as a tool to an agent such as Claude Code | `search.ts` |

The program talks to Ollama over HTTP, like a web page talks to its server. It uses two calls: `/api/embed` turns texts into vectors, and `/api/chat` sends messages to the model and gets its answer. The function `ollama()`, in `lib/ollama.ts`, sends both.

`embed.ts` is used in both phases: a question and a chunk can only be compared if the same model turned both into vectors.

### How a page becomes chunks

A chunk is **one section of a page**: a heading and the text below it. The authors already put one subject under each heading, so that is where we cut. No AI is involved: it is ordinary text processing.

Here is the page `corpus/docs/Checkbox.docs.mdx`, shortened:

```text
import * as CheckboxStories from './Checkbox.stories'     <- removed: only for Storybook
<Meta of={CheckboxStories} />                             <- removed: only for Storybook

# Checkbox

## Purpose and usage                                      <- cut here: chunk 1 starts
A Checkbox lets a user select or deselect an option...

## Basic usage                                            <- cut here: chunk 2 starts
Use a concise label that describes the option.
(code example)                                            <- kept
<Canvas of={CheckboxStories.Playground} />                <- removed: only for Storybook

## Advanced usage                                         <- cut here: chunk 3 starts
Use an indeterminate Checkbox to show a mixed state...
(code example)                                            <- kept
```

This page gives three chunks. The second one looks like this in the program:

```ts
{
  docType: 'docs',                             // from the folder: corpus/docs
  component: 'Checkbox',                       // from the file name
  heading: 'Basic usage',                      // from the ## line
  source: 'corpus/docs/Checkbox.docs.mdx',     // to cite it in the answer
  content: 'Use a concise label that describes the option. ...',
}
```

The function `makeChunks`, in `src/chunk.ts`, does this for every page. It calls four functions of `lib/corpus.ts`, in this order:

| Order | Function | What it does | Result |
| --- | --- | --- | --- |
| 1 | `readCorpus` | Reads the files of `corpus/docs` and `corpus/specs` | 53 pages |
| 2 | `cleanMdx` | Removes the Storybook lines, but nothing inside code examples | 53 clean pages |
| 3 | `splitOnHeadings` | Cuts each page at its `##` and `###` headings | 605 sections |
| | *in `makeChunks`* | Skips the "Workflow status" sections: approval dates, useless to a reader | 587 sections |
| 4 | `splitLongText` | Cuts the 58 sections longer than 3,000 characters into smaller parts | **663 chunks** |

Two details:

- **A `###` heading keeps the `##` above it.** On the Button page, `### Pending state` is under `## Advanced usage`, so its heading becomes `Advanced usage > Pending state`.
- **A long section gives several chunks with the same heading.** The cut is always between two paragraphs or list items, never inside a code example or a table. A few chunks stay longer than 3,000 characters for that reason.

These functions are provided. In step 3, you only write `textToEmbed`, which turns one chunk into the text to embed. To see the chunks of any page, run `node src/chunk.ts Checkbox` with the name of the component. It shows the usage page, not the spec.

Cutting at headings works because these pages are clean and well organized. For other kinds of documents, read "Creating good chunks: dos and don'ts" in the instructions.

### Follow one chunk

1. `chunk.ts` cuts the page `Button.docs.mdx` and gets, among others, the section "Icon-only Button".
2. `textToEmbed`, in `chunk.ts`, puts the component and the heading before the text: `Button > Advanced usage > Icon-only Button`, then the content.
3. `embed.ts` turns this text into 1,024 numbers.
4. `ingest.ts` saves the text and the numbers as one row in Postgres.
5. Later, you ask "Comment faire un bouton avec juste une icône ?". `search.ts` turns the question into numbers too, and finds this row because its numbers are close.
6. `ask.ts` puts the text of this row in the prompt, and the model uses it to answer.

### The order of the exercise

You complete the files in the order the data goes through them. After each step, run the command to see the result before you go on.

| Step | You complete | You run | You see |
| --- | --- | --- | --- |
| 1 | nothing | `node src/ask.ts --no-rag "..."` | A wrong answer, without the documents |
| 2 | nothing | `docker compose up -d --wait`, then `npm run schema` | An empty table |
| 3 | `textToEmbed` in `chunk.ts` | `node src/chunk.ts Checkbox` | The chunks of one page |
| 4 | `embed` in `embed.ts` | `node src/embed.ts`, then `node src/ingest.ts` | Four sentences compared, then the table filled |
| 5 | one line of SQL, `vectorSearch` in `search.ts` | `node src/search.ts vector "..."` | The chunks closest in meaning |
| 6 | one line of SQL, `textSearch` in `search.ts` | `node src/search.ts text "..."`, then `hybrid` | The chunks found by words, then by both searches together |
| 7 | the rules in `ask.ts` | `node src/ask.ts "..."` | A right answer, with its sources |
| 8 | nothing | `node src/eval.ts` | A score for each kind of search |
| 9 | nothing | `claude mcp add ...` | Claude Code using your search |

The instructions give the full commands, explanations and solutions. In the code, look for `TODO step 3`, `TODO step 4` and so on. When you complete one, also delete the `throw new Error(...)` line below it, if there is one.

## Before the session

You need [Docker](https://docs.docker.com/get-started/get-docker/), [Node](https://nodejs.org) 22.18 or later, and Ollama, which runs the models.

### Install Ollama

Install it on your computer, not in Docker: on a Mac, Docker can't use the graphics chip, so the models would be slow.

**Mac:** choose one of these, not both.

- **The app** (macOS 14 or later): download it from [ollama.com/download](https://ollama.com/download) and drag it into Applications, or run `brew install --cask ollama-app`. Open it once. If it asks to install the `ollama` command, accept.
- **The command line only,** with [Homebrew](https://brew.sh) (Apple Silicon, macOS 15 or later):

  ```sh
  brew install ollama
  ```

**Linux**

```sh
curl -fsSL https://ollama.com/install.sh | sh
```

The script asks for your password, because it installs Ollama as a service.

### Start Ollama

Ollama must be running to download the models, and during the whole exercise.

- **Mac, with the app:** open the Ollama app, or run `open -a Ollama`. Its icon appears in the menu bar. Ollama stops when you quit the app.
- **Mac, command line only:** run `brew services start ollama`. It also starts each time you log in, until you run `brew services stop ollama`.
- **Linux:** the service normally starts by itself, also after a restart. If it doesn't, run `sudo systemctl start ollama`.
- **Only for this session, on any system:** run `ollama serve` and leave that terminal open.

**Check:** this command should answer `Ollama is running`.

```sh
curl http://localhost:11434
```

### Download everything

Docker and Ollama must both be running. The two models take about 5 GB.

```sh
npm install
docker compose pull
ollama pull bge-m3
ollama pull qwen3.5:4b
```

## Folders

- `src/`: the files you complete
- `starter/`: an untouched copy of the files to complete. To start again: `cp starter/*.ts src/`
- `solution/`: the same files, completed. Stuck? Copy one: `cp solution/embed.ts src/`
- `lib/`: provided code (database connection, Ollama calls, file reading)
- `corpus/`: the documents, 26 usage pages and 27 specs
- `sql/`: the table, and `chunks.dump`, the finished database
- `eval/`: 20 questions with known answers

## Reset

```sh
npm run schema            # empty table
docker compose down -v    # delete the database
```
