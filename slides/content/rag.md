# Exercise: build your first RAG

A language model knows nothing about documents that were not in its training data. In this exercise, you build a small program that finds the right pages and gives them to the model along with your question. This is called <b>RAG</b>, for Retrieval-Augmented Generation.

The goal is to learn how a RAG works in general. The documents are only an example: the docs of <code>robe-ui</code>, a React component library started in August 2026. The same steps work with a company wiki, contracts or support tickets.

Everything runs on your laptop, for free and without an API key.

```mermaid
flowchart LR
  subgraph Once["Once: prepare the documents"]
    A[53 pages] --> B[663 chunks] --> C[Embedding model] --> D[(Postgres)]
  end
  subgraph Each["For each question"]
    E[Question] --> F[Search] --> G[5 best chunks] --> H[Language model] --> I[Answer with sources]
  end
  D --> F
```

## Why not give all the documents to the model?

It would be simpler: put everything in the prompt, then ask the question. With many documents, you quickly run into four problems:

- <b>Size:</b> a model can only read a limited amount of text at once, called its <b>context window</b>. The documents of a company often don't fit.
- <b>Time:</b> the model reads everything before it starts to answer.
- <b>Cost:</b> with a paid model, you pay for all the text you send, with each question.
- <b>Quality:</b> the more text you send, the less reliable the answers become, as shown by [a study of 18 models](https://www.trychroma.com/research/context-rot).

A RAG sends only the few passages that matter. To give you an idea, here is the difference with our example documents, on a computer without a dedicated graphics card:

| What we send with the question | Tokens (pieces of words) | Time to read it |
| --- | --- | --- |
| The 5 most useful passages (RAG) | about 2,300 | about 13 seconds |
| 26 pages | about 20,000 | 3 minutes |
| All 53 pages | about 180,000 (estimate) | more than 25 minutes (estimate) |

<callout icon="💡" color="blue_bg">
<b>You don't always need a RAG.</b> If your documents are small, send them all: it is simpler, and nothing can be missed by the search.
</callout>

<toggle color="gray">
Speaker notes

The documents of this exercise are an example. We chose them because the model can't know them, and because a small set keeps each step short. The goal is to learn the steps, not to find the best solution for this library.

<b>"These documents would fit in a large model!"</b> True. [Anthropic](https://www.anthropic.com/engineering/contextual-retrieval) suggests doing without a RAG below 200,000 tokens, about 500 pages. Ask the room how large their own documents are: a wiki, a support history or a set of contracts often goes far beyond that.

<b>"Context windows keep growing. Will RAG disappear?"</b> The size limit moves, but time, cost and quality remain. Many providers charge less when you send the same text again (prompt caching), but it isn't free.

<b>Where the numbers come from:</b> <code>qwen3.5:4b</code> on a computer with 16 processor threads. A Mac is faster, but the ratio stays the same: about 80 times more text for each question.
</toggle>

## Words used here

- <b>Chunk:</b> a piece of a document, here one section of a page.
- <b>Embedding:</b> a list of numbers that represents the meaning of a text. Texts with a similar meaning get similar numbers.
- <b>Vector:</b> another name for that list of numbers.
- <b>k:</b> how many chunks the search returns.

## The files you will use, in <code>src/</code>

| File | Its job |
| --- | --- |
| <code>chunk.ts</code> | Cuts the pages into chunks |
| <code>embed.ts</code> | Turns a text into a vector |
| <code>ingest.ts</code> | Prepares the documents: runs <code>chunk.ts</code>, then <code>embed.ts</code>, and saves the result in Postgres |
| <code>search.ts</code> | Finds the chunks closest to a question |
| <code>ask.ts</code> | Answers a question: runs <code>search.ts</code>, then sends the chunks and the question to the model |

You complete them in the order the data goes through them. The README of the project explains them in more detail.

<table-of-contents />

<toggle color="gray">
Speaker notes: timing

These are targets, not yet tried with a group. Step 0 must be done before the session: the downloads are about 5 GB, plus the database image.

| Step | Minutes |
| --- | --- |
| Why not give all the documents to the model? | 3 |
| Meet Ollama: the two calls you need | 10 |
| 1. Ask without RAG | 5 |
| 2. Create the database | 5 |
| 3. Cut the documents into chunks | 8 |
| Creating good chunks: dos and don'ts | 7 |
| 4. Embed and store | 12 |
| 5. Search by meaning | 15 |
| 6. Text search, then hybrid | 15 |
| 7. Generate the answer | 10 |
| 8. Measure | 10 |
| 9. Give the search to an agent | 10 |
| Total | 110 |

Short on time? Stop after step 7 and show steps 8 and 9 yourself.
</toggle>

---

## 0. Before the session

1. Install [Docker](https://docs.docker.com/get-started/get-docker/) and [Node](https://nodejs.org) 22.18 or later. You also need <code>jq</code>, a small tool that reads JSON. Recent Macs already have it: check with <code>jq --version</code>. If it is missing, run <code>brew install jq</code> on a Mac, or <code>sudo apt install jq</code> on Ubuntu.
2. Install [Ollama](https://ollama.com/download) on your computer, not in Docker. On a Mac, Docker can't use the graphics chip, so the models would be slow.
3. Get the project, then download everything:

```bash
git clone https://github.com/jbcazaux/ai-presentation.git
cd ai-presentation/exercise
npm install
docker compose pull
ollama pull bge-m3
ollama pull qwen3.5:4b
```

<b>Check:</b> <code>ollama list</code> shows both models.

| Tool | Its job here |
| --- | --- |
| Postgres 18 with pgvector | Stores the chunks, and searches by meaning and by words |
| Ollama | Runs both models on your laptop |
| <code>bge-m3</code> | The embedding model: text in, 1,024 numbers out. It understands many languages |
| <code>qwen3.5:4b</code> | The language model that writes the answer |

You write code in <code>src/</code>, where each part to complete is marked <code>TODO</code>. When you complete one, also delete its <code>throw new Error(...)</code> line, if it has one. The finished files are in <code>solution/</code>. If you get stuck, copy one and carry on: <code>cp solution/embed.ts src/</code>. To start again from the beginning: <code>cp starter/*.ts src/</code>

---

## Meet Ollama: the two calls you need

Ollama is more than a command. While it runs, it is also a small web server on your computer, at <code>http://localhost:11434</code>. A program sends it a request and gets a JSON answer, just as a web page does with its server.

The whole exercise uses only two requests. Try them in a terminal before you use them in code.

### <code>/api/chat</code>: send a message, get an answer

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:4b",
  "messages": [{"role": "user", "content": "What is the capital of France? Answer in one word."}],
  "stream": false,
  "think": false
}'
```

The answer, shortened:

```json
{ "model": "qwen3.5:4b", "message": { "role": "assistant", "content": "Paris" }, "prompt_eval_count": 24 }
```

- <code>messages</code> is the conversation so far. The model has no memory between two calls: it only sees what you send.
  - Each message has a <code>role</code>, which says who wrote it: <code>system</code> (your standing instructions, such as tone or rules), <code>user</code> (the question), <code>assistant</code> (the model's earlier answers) or <code>tool</code> (the result of a tool that the model asked you to run).

  <toggle>
  Example: ask a follow-up question

  To continue a conversation, send the whole history again, with the new question at the end:

  ```bash
  curl http://localhost:11434/api/chat -d '{
    "model": "qwen3.5:4b", "stream": false, "think": false,
    "messages": [
      {"role": "system",    "content": "Answer in one short sentence."},
      {"role": "user",      "content": "What is the capital of France?"},
      {"role": "assistant", "content": "The capital of France is Paris."},
      {"role": "user",      "content": "How many people live there?"}
    ]
  }'
  ```

  "There" only makes sense because the earlier messages are included.
  </toggle>
- <code>stream: false</code> returns the answer in one piece, instead of word by word.
- <code>think: false</code> asks for a direct answer, without a long reasoning first.
- <code>prompt_eval_count</code> is the size of what you sent, in tokens.

### RAG by hand, in two commands

Ask about something that the model can't know:

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:4b", "stream": false, "think": false,
  "messages": [{"role": "user", "content": "At what time does our support desk close? Be short."}]
}'
```

Run it twice. In our test, it answered "8:00 AM PST", then "5:00 PM ET". Both are invented. Now put the information in the message:

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:4b", "stream": false, "think": false,
  "messages": [{"role": "user", "content": "Our support desk is open from 8:30 to 17:15. At what time does our support desk close? Be short."}]
}'
```

In our test, it answered "17:15" both times.

<callout icon="💡" color="blue_bg">
<b>You have just done a RAG by hand.</b> You found the right information and added it to the question. The rest of the exercise makes a program do the finding, among 663 pieces of documentation.
</callout>

### <code>/api/embed</code>: send texts, get numbers

To find the right piece, the program must compare meanings. Computers compare numbers, so an embedding model turns each text into a list of numbers:

```bash
curl http://localhost:11434/api/embed -d '{"model": "bge-m3", "input": ["Hello", "Bonjour"]}'
```

The answer, shortened:

```json
{ "model": "bge-m3", "embeddings": [[-0.0316, 0.0241, -0.0284, …], [ … ]], "prompt_eval_count": 6 }
```

You sent two texts, so you get two lists, each with 1,024 numbers. Nobody can read them, but a program can measure how close two lists are. When the meanings are close, the lists are close too.

### The same calls in our code

<code>lib/ollama.ts</code> provides a function that sends these requests, so that you don't have to write the HTTP part:

```ts
const answer = await ollama<{ message: { content: string } }>('/api/chat', {
  model: 'qwen3.5:4b',
  messages: [{ role: 'user', content: 'What is the capital of France?' }],
  stream: false,
  think: false,
})
console.log(answer.message.content)
```

The part between <code><</code> and <code>></code> tells TypeScript what the answer looks like.

| Call | Used by | When |
| --- | --- | --- |
| <code>/api/embed</code> | <code>src/embed.ts</code> | For each chunk, once, then for each question |
| <code>/api/chat</code> | <code>src/ask.ts</code> | Once per question, to write the answer |

<toggle>
Other useful calls

| Call | What it does |
| --- | --- |
| <code>/api/tags</code> | Lists the models you have downloaded, like <code>ollama list</code> |
| <code>/api/ps</code> | Lists the models loaded in memory now, and how much they use |
| <code>/api/show</code> | Describes a model: what it can do (embedding, images, tools) and how much text it accepts |
| <code>/api/pull</code> | Downloads a model from a program |
| <code>/v1/chat/completions</code> | The same as <code>/api/chat</code>, in OpenAI's format |
| <code>/v1/messages</code> | The same, in Anthropic's format |

The last two matter in practice: a program written for OpenAI or Claude can often use a local model if you change its address and the name of the model.

<code>/api/chat</code> also has two options worth knowing:

- <code>format</code>: the answer follows the JSON structure you give. For "Our support desk is open from 8:30 to 17:15. Extract the hours", we got <code>{"open": "08:30", "close": "17:15"}</code>.
- <code>tools</code>: a list of functions that the model may ask you to run. It is the basis of an agent.

Everything is described in [Ollama's documentation](https://docs.ollama.com/api).
</toggle>

<toggle color="gray">
Speaker notes

Take your time here: everything after this section relies on these two calls.

If a command answers "Connection refused", Ollama isn't running. If it answers "model not found", the download is missing.

Two models, two jobs: <code>bge-m3</code> can't chat, and Ollama refuses if you ask it to. Try it, the error is clear.

Links: slide 7 for running a model at home, slide 9 for <code>tools</code>, and slide 15 for the OpenAI format. LiteLLM uses the same idea: one format for every model. If someone asks "why Ollama?", show slide 19: it lists the alternatives.
</toggle>

---

## 1. Ask without RAG

<b>Goal:</b> see what the model answers when it doesn't know. The program sends your question to <code>/api/chat</code>, and nothing else.

```bash
node src/ask.ts --no-rag "In the @jbcazaux/robe-ui React library, what does the pendingLabel prop of Button do, and is it required?"
```

In our test, the model answered:

> The <code>pendingLabel</code> prop displays a custom text string while the button's async action (like an API call) is in progress, replacing the default loading indicator. It is <b>optional</b>; if omitted, the library typically shows its default loading state.

<callout icon="⚠️" color="yellow_bg">
<b>This is wrong, and nothing in the answer tells you so.</b> In the real library, <code>pendingLabel</code> is text for screen readers, and it is required whenever <code>isPending</code> is used.
</callout>

<toggle color="gray">
Speaker notes

Slides 6 and 7 (Hugging Face, run a model at home) fit well here: everyone has just run a model on their own laptop.

The model guesses from the name of the prop. <code>isPending</code> would be a poor test, because it comes from React Aria, a public library that the model has probably seen.
</toggle>

---

## 2. Create the database

<b>Goal:</b> start Postgres and create an empty table.

```bash
docker compose up -d --wait
npm run schema
```

Open <code>sql/schema.sql</code>. One row is one chunk, and two columns matter most:

- <code>embedding vector(1024)</code>: the meaning of the chunk, as 1,024 numbers. The <code>vector</code> type comes from pgvector.
- <code>words tsvector</code>: the words of the chunk, to search by words. You will use it in step 6.

<b>Check:</b> this command answers <code>0</code>.

```bash
docker compose exec db psql -U rag -c "SELECT count(*) FROM chunks"
```

<toggle>
It doesn't work

- <b>Cannot connect to the Docker daemon:</b> start Docker Desktop.
- <b>Port is already allocated:</b> another program uses port 5433. Change it in <code>docker-compose.yml</code> and in <code>lib/config.ts</code>.
</toggle>

---

## 3. Cut the documents into chunks

<b>Goal:</b> turn 53 pages into 663 short texts that each cover one subject.

Why not store whole pages? A page covers ten subjects, so its embedding is a blurry average of all of them. You would also send the whole page to the model to answer a question about one paragraph.

Open <code>src/chunk.ts</code>. It already does four things:

1. Removes what only Storybook understands, such as <code><Canvas></code>. Code examples are kept.
2. Cuts each page at its headings.
3. Skips the "Workflow status" sections: they hold approval dates that would only add noise.
4. Cuts sections longer than 3,000 characters between two paragraphs or list items.

<b>Your turn:</b> complete <code>textToEmbed</code>. It returns the text that will be turned into numbers: the component, the heading, then the content.

<toggle>
Solution

```ts
return `${chunk.component} > ${chunk.heading}\n\n${chunk.content}`
```
</toggle>

<b>Check:</b> <code>node src/chunk.ts Checkbox</code> prints 663 chunks, then the ones of the Checkbox page. Read them: would each one make sense to someone who sees nothing else?

---

## Creating good chunks: dos and don'ts

Our documents were easy: clean pages, with one subject under each heading. Most documents are not like that. These rules apply to any RAG.

<callout icon="💡" color="blue_bg">
<b>The test:</b> give one chunk to a colleague, without the document. Do they understand what it is about? If they don't, the search and the model won't either.
</callout>

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
Do
</td>
<td>
Don't
</td>
</tr>
<tr>
<td>
Clean data
</td>
<td>
Remove what no reader needs: menus, page footers, legal notices, layout code. Keep only the current version of each document.
</td>
<td>
Index everything "just in case". An outdated page gives an outdated answer, with a source that looks serious.
</td>
</tr>
<tr>
<td>
Size
</td>
<td>
Aim for one subject per chunk. Start with 200 to 400 tokens, about 800 to 1,600 characters in English.
</td>
<td>
Store whole pages (too vague to be found) or single sentences (no context left).
</td>
</tr>
<tr>
<td>
Consistency
</td>
<td>
Cut similar documents with the same rule, where the author already did: headings, paragraphs, list items.
</td>
<td>
Cut every N characters. It splits words, rules and code examples in two.
</td>
</tr>
<tr>
<td>
Context
</td>
<td>
Keep the origin with each chunk: document, section, date. You need it to cite the source and to filter.
</td>
<td>
Leave "it", "this option" or "see above" without what they refer to.
</td>
</tr>
</table>

### What goes wrong: three real examples

<b>Cut every 400 characters.</b> On the Button page, the rule about <code>pendingLabel</code> ends up in two chunks, and neither one contains the word "Always":

```txt
end of a chunk:         ...when the work starts and off when it ends. Alway
start of the next one:  s provide `pendingLabel`, a few words that describe...
```

<b>Too small, without context.</b> This is a complete chunk of our database. What is tested, and on which component? Only its title, "Button > Acceptance criteria", tells you:

```txt
- All documented keyboard behavior is tested.
```

<b>Cleaned too much.</b> Our own program made a mistake. Run <code>node src/chunk.ts Layout</code> and find the chunk that promises something it doesn't contain.

<toggle>
Answer

```txt
Layout > App shell > The complete stylesheet

This is the whole of `layout-shell.css`, as published:
```

The page displays the CSS file with a Storybook block. We removed the block and kept the sentence that introduces it. Either remove both, or replace the block with the content of the file.
</toggle>

### Where to cut, by type of document

| Document | Cut at | Watch out for |
| --- | --- | --- |
| Documentation, wiki | Headings | Very long sections: cut them again between paragraphs |
| FAQ, support tickets | One question with its answer | Never separate the question from the answer |
| Contracts, policies | Articles or clauses | Keep the article number, and the definitions it relies on |
| Code | Functions or classes | Keep the file name and the comment above the function |
| Tables | Groups of rows | Repeat the header row in each chunk |
| Meetings, chats | A change of subject | Keep who speaks, and the date |
| PDF files | Convert them to text first, then as above | Columns, tables and scans often come out mixed up: read the result |

### Before you embed anything

1. Read 20 chunks at random. It is the cheapest test, and it finds most problems.
2. Look at the shortest and the longest ones. That is where the mistakes hide.
3. Write 20 questions with their expected answers, so that you can measure each change (step 8).

<toggle color="gray">
Speaker notes

In our database, 31 of the 663 chunks have fewer than 100 characters. Some are useful, such as "Card has no variants, sizes, or component states". Others are noise.

<b>Where the size comes from:</b> in [Chroma's study](https://www.trychroma.com/research/evaluating-chunking), chunks of 200 to 400 tokens found about as many right passages as chunks of 800, with much less useless text around them. It is a starting point, not a rule.

<b>"Should chunks overlap?"</b> Many guides say to repeat the end of a chunk at the start of the next one. In the same study, with chunks of 400 tokens, overlap did not find more. It matters less when you cut at headings, because a cut rarely falls in the middle of an idea.

<b>Adding context can help a lot, or not at all.</b> [Anthropic](https://www.anthropic.com/engineering/contextual-retrieval) had a model write a short introduction for each chunk, and failed searches went from 5.7% to 3.7%. We only added the component name and the heading, and it changed nothing (step 8). That is why you measure.
</toggle>

---

## 4. Embed and store

<b>Goal:</b> turn each chunk into a vector and save it.

You already know the call: it is <code>/api/embed</code>, which you tried with <code>curl</code>. Now the program sends it.

<b>Your turn:</b> complete <code>embed</code> in <code>src/embed.ts</code>.

1. Call <code>ollama('/api/embed', …)</code> with three fields: <code>model</code>, <code>input</code> (the texts) and <code>truncate: false</code>. With the last one, Ollama refuses a text that is too long, instead of cutting it without telling you.
2. Return only the <code>embeddings</code>. The answer is an object that also contains other information, such as the duration.

<toggle>
Hint

The function <code>chat</code>, in <code>src/ask.ts</code>, does the same thing with <code>/api/chat</code>. Look at how it calls <code>ollama</code>, then at what it returns.

Do you get an error that says "not iterable"? You returned the whole answer instead of its <code>embeddings</code>.
</toggle>

<toggle>
Solution

```ts
const { embeddings } = await ollama<{ embeddings: number[][] }>('/api/embed', {
  model: EMBEDDING_MODEL,
  input: texts,
  truncate: false,
})
return embeddings
```
</toggle>

Try it on four sentences first:

```bash
node src/embed.ts
```

```txt
A Button that shows a spinner while saving
  0.757  Un bouton avec un indicateur de chargement pendant la sauvegarde
  0.621  A Button is 40 pixels tall
  0.424  The bakery opens at 7 in the morning
```

The closer to 1, the closer the meaning. The French sentence wins, although it shares almost no word with the first one. Even the bakery gets 0.424: compare scores with each other, and don't read them as percentages.

Now embed all the chunks:

```bash
node src/ingest.ts
```

<b>Check:</b> the last line says <code>663 rows in the table</code>.

<toggle>
It is too slow

It took 3 minutes in our test, on a computer without a dedicated graphics card. If yours is much slower, stop it with Ctrl+C and load the finished database:

```bash
docker compose exec db pg_restore -U rag -d rag --clean --if-exists /sql/chunks.dump
```
</toggle>

<callout icon="💬" color="blue_bg">
<b>While it runs, let's discuss:</b> Claude Code finds its way in a project with file search, without any embedding. When is that enough, and when do you need a RAG?
</callout>

<toggle color="gray">
Speaker notes

Use the wait for slide 14 (custom tools): <code>search_repo</code> and <code>read_file</code> are another way to bring documents to a model.

- <b>File search is enough</b> when the agent can try several searches and the words are predictable, as in code.
- <b>Sending everything is enough</b> when the documents are small. The 26 usage pages here are only about 20,000 tokens.
- <b>RAG helps</b> when there are many documents, when people don't use the same words as the documents, or when each question must stay cheap.

The embedding model must stay the same for the documents and the questions. If you change it, you embed everything again.
</toggle>

---

## 5. Search by meaning

<b>Goal:</b> find the chunks that can answer a question. The model that writes answers comes back in step 7.

<b>You will write one line of code.</b> The rest of this step explains what that line does.

When a coding agent looks for something in your project, it mostly searches for words, like Ctrl+F. That fails when the question and the document use different words: a search for "delete" doesn't find "remove". Here, you search by meaning instead.

### The idea: close meanings, close numbers

In step 4, the embedding model turned each chunk into 1,024 numbers. Imagine that it gives only two: how much a text is about buttons, and how much it is about food.

The question is "How do I make a button with just an icon?". Its numbers are 5 for buttons and 0 for food.

| Text | Buttons | Food | Distance to the question |
| --- | --- | --- | --- |
| A button that only shows an icon | 5 | 0 | 0 |
| A link that looks like a button | 4 | 1 | 0.03 |
| The opening hours of the bakery | 0 | 5 | 1 |

The <b>distance</b> says how different two lists of numbers are. The smaller the distance, the closer the meaning. With 1,024 numbers, the calculation is the same.

A search by meaning is only this:

1. Turn the question into numbers, with the same model as the chunks.
2. Calculate the distance between the question and each chunk.
3. Sort the chunks, smallest distance first, and keep the first five.

### What is a vector database?

It is a database that can store these lists of numbers and compare them. You already have one: the Postgres of step 2. Its extension, pgvector, adds two things to SQL:

- <b>A column type,</b> <code>vector</code>, to store the numbers.
- <b>An operator,</b> <code><=></code>. <code>a <=> b</code> gives the distance between a and b.

The rest is ordinary SQL. <code>ORDER BY price LIMIT 5</code> gives the five cheapest products. <code>ORDER BY distance LIMIT 5</code> gives the five closest chunks.

### Try it in the database first

A developer asks: "How do I show that a button is busy while the form is being saved?"

<b>First, turn the question into numbers.</b> It is the call to <code>/api/embed</code> that you know from "Meet Ollama". <code>jq</code> keeps only the list of numbers, and <code>QUESTION</code> remembers it:

```bash
QUESTION=$(curl -s http://localhost:11434/api/embed -d '{"model": "bge-m3", "input": "How do I show that a button is busy while the form is being saved?"}' | jq -c '.embeddings[0]')
echo "$QUESTION"
```

The numbers fill your screen. This is your question, as the database will see it:

```txt
[-0.0093640955,0.013379319,-0.026171396,0.009762283,…]
```

<b>Then, search.</b> In the same terminal, open the database and give it these numbers:

```bash
docker compose exec db psql -U rag -v question="$QUESTION"
```

The prompt becomes <code>rag=#</code>, and you can paste SQL. <code>:'question'</code> stands for the numbers you have just seen:

```sql
SELECT component, heading, embedding <=> :'question' AS distance
FROM chunks
ORDER BY distance
LIMIT 5;
```

The result, with shorter distances:

```txt
 Button | Advanced usage > Pending state | 0.344
 Button | Pending state > Interaction    | 0.358
 Button | Pending state                  | 0.393
 Button | Required tests                 | 0.398
 Button | Content guidelines             | 0.409
```

- <code><=></code> calculates the distance between the question and each chunk.
- <code>ORDER BY</code> puts the closest first, and <code>LIMIT</code> keeps five.

The right section comes first, although the word "busy" appears nowhere in the Button pages: they say "pending". A search for the word "busy" would have missed them.

<callout icon="💡" color="blue_bg">
<b>You have just done a vector search.</b> Your program does the same thing. In the code, <code>:'question'</code> becomes <code>$1</code>.
</callout>

<b>Try your own question.</b> Type <code>exit</code> to leave the database, change the sentence in the first command, and run the three commands again. For example, "How do I let people pick several options?" finds the Checkbox. Avoid apostrophes and quotation marks in your question: they would break the command.

### Your turn: the same search, in the code

Open <code>src/search.ts</code> and find <code>vectorSearch</code>. Almost everything is already there:

- <code>embed([question])</code> turns the question into numbers. It is the function you wrote in step 4.
- <code>db.query(…)</code> sends the SQL to Postgres. In this SQL, <code>$1</code> stands for the numbers of the question, and <code>$2</code> for how many results you want.
- The score is 1 minus the distance, so the best result has the highest score.

<b>First, run it as it is.</b> The question means "How do I make a button with just an icon?":

```bash
node src/search.ts vector "Comment faire un bouton avec juste une icône ?" 5
```

```txt
1. 0.365  [docs] Alert > Purpose and usage
2. 0.363  [docs] Alert > Basic usage
3. 0.374  [docs] Alert > Advanced usage
4. 0.372  [docs] Breadcrumbs > Purpose and usage
5. 0.499  [docs] Breadcrumbs > Basic usage
```

None of these answers the question. The query calculates the scores but doesn't sort the chunks, so Postgres returns any five.

<b>Then, fix it.</b> Replace the <code>TODO</code> line with one that orders the chunks by their distance to the question (<code>$1</code>).

<toggle>
Hint

In the database, you wrote <code>ORDER BY distance</code>. Here, the distance is <code>embedding <=> $1</code>.
</toggle>

<toggle>
Solution

```sql
ORDER BY embedding <=> $1
```
</toggle>

<b>Check:</b> run the same command again. The question is in French and the docs are in English, but the right section comes first.

```txt
1. 0.673  [docs] Button > Advanced usage > Icon-only Button
2. 0.587  [spec] Button > Required examples
3. 0.561  [docs] Link > Advanced usage > Icon-only content
4. 0.554  [spec] Button > Accessibility
5. 0.552  [spec] Button > Public API
```

<b>Then try:</b>

- Change k, the last number: 1, 5, then 20. From which position do the results stop being useful?
- Ask about something that doesn't exist: <code>"How do I use the DatePicker component?"</code>. You still get results: a vector search always returns the closest chunks, even when none is close.
- Add a line with <code>WHERE doc_type = 'docs'</code> just after <code>FROM chunks</code>, to ignore the specs. It is ordinary SQL, and that is a good reason to use Postgres.

<toggle>
It doesn't work

- <b><code>echo</code></b><b> displays an empty line:</b> Ollama isn't running. If it displays <code>null</code>, the model is missing: run <code>ollama pull bge-m3</code>.
- <b>Invalid input syntax for type vector:</b> <code>QUESTION</code> is empty. Run the <code>curl</code> command again, in the terminal where you open the database.
- <b>Syntax error at or near ":":</b> you opened the database without <code>-v question="$QUESTION"</code>.
- <b>Syntax error at or near "ORDER":</b> your line is in the wrong place. The order is <code>FROM</code>, <code>WHERE</code>, <code>ORDER BY</code>, then <code>LIMIT</code>.
- <b>The results have nothing to do with the question, and the scores are around 0.3:</b> you sorted from the farthest to the closest. Remove <code>DESC</code>.
- <b>Nothing is displayed:</b> the table is empty. Run <code>node src/ingest.ts</code> (step 4).
</toggle>

<toggle color="gray">
Speaker notes

Do the part in the database together, on the screen. Once people have seen <code>ORDER BY distance</code>, the line of code is easy.

The example with buttons and food is a simplification. The model chooses what its 1,024 numbers mean, and nobody can name them.

<b>"How is the distance calculated?"</b> It is the cosine distance: it compares the directions of two vectors. Same direction: 0. Nothing in common: 1.

<b>"Don't we need a real vector database?"</b> Products such as Qdrant, Chroma or Pinecone only do this. They are worth a look with a very large number of vectors. Here, Postgres is enough, and it can also filter and search by words (step 6).
</toggle>

---

## 6. Add text search, then combine both

<b>Goal:</b> see where search by meaning fails, and fix it with a search by words.

<b>You will write one line of code,</b> as in step 5. Nothing here is specific to RAG: it is a smarter Ctrl+F, which Postgres has offered for years.

### The problem: exact names

<code>accessibleLabel</code> is a prop of the Chip component. Search for it by meaning, as in step 5, but ask for 10 results:

```bash
node src/search.ts vector "accessibleLabel" 10
```

```txt
1. 0.626  [spec] RadioGroup > Accessibility
2. 0.616  [spec] CheckboxGroup > Accessibility
3. 0.611  [spec] Switch > Accessibility
4. 0.611  [spec] RadioGroup > Required tests
5. 0.607  [spec] Checkbox > Accessibility
6. 0.605  [spec] TextField > Accessibility
7. 0.597  [spec] RadioButton > Accessibility
8. 0.594  [spec] CheckboxGroup > Required tests
9. 0.592  [spec] Tag > Accessibility
10. 0.584  [docs] Chip > Advanced usage
```

The first results are about accessibility in general. Chip only comes 10th, so with the usual 5 results, you would miss it. An embedding keeps the general meaning and loses the exact name.

### Ctrl+F, in SQL

Open the database:

```bash
docker compose exec db psql -U rag
```

<code>ILIKE</code> finds the chunks that contain an exact text:

```sql
SELECT component, heading FROM chunks WHERE content ILIKE '%accessibleLabel%';
```

It finds 13 chunks, about Chip and Tag: the only two components that mention this name. But it doesn't rank them. Chip comes first only because it was stored first.

Now try with a whole question:

```sql
SELECT component, heading FROM chunks WHERE content ILIKE '%How do I show that a button is busy?%';
```

It finds nothing: no page contains this exact sentence.

### A smarter Ctrl+F: compare words

Instead of looking for the whole sentence, look for its words. Paste these three queries one by one.

<b>First, get the words of a text,</b> with <code>to_tsvector</code>:

```sql
SELECT to_tsvector('english', 'The buttons are saving the forms');
```

```txt
'button':2 'form':6 'save':4
```

It drops "the" and "are", and shortens the other words: "saving" becomes "save". The numbers are only the positions of the words in the sentence.

<b>Then, get the words of the question,</b> with <code>any_word</code>. It is a small function of this project. It does the same, and puts <code>|</code> between the words, which means "or":

```sql
SELECT any_word('How do I save a form?');
```

```txt
'save' | 'form'
```

<b>Finally, compare them,</b> with <code>@@</code>, which means "contains":

```sql
SELECT to_tsvector('english', 'The buttons are saving the forms') @@ any_word('How do I save a form?') AS found;
```

The answer is <code>t</code>, for true: the text contains "save" or "form".

### Search the docs by words

The words of each chunk are already in the table, in the <code>words</code> column. Postgres fills it by itself each time a chunk is added. So you can search:

```sql
SELECT component, heading, ts_rank(words, any_word('accessibleLabel')) AS score
FROM chunks
WHERE words @@ any_word('accessibleLabel')
ORDER BY score DESC
LIMIT 5;
```

The result, with shorter scores:

```txt
 Chip | Public API     | 0.087
 Tag  | Public API     | 0.083
 Tag  | Behavior       | 0.083
 Chip | Advanced usage | 0.076
 Chip | Behavior       | 0.076
```

- <code>WHERE</code> keeps only the chunks that contain a word of the question.
- <code>ts_rank</code> gives each of them a score: the better the match, the higher the score.
- <code>ORDER BY score DESC</code> puts the best first. Two chunks with the same score may swap places.

Type <code>exit</code> to leave the database.

### Your turn: the same search, in the code

Open <code>src/search.ts</code> and find <code>textSearch</code>. It is the query you have just run. <code>$1</code> stands for the question, and <code>$2</code> for how many results you want.

<b>First, run it as it is,</b> with the French question of step 5 ("How do I make a button with just an icon?"):

```bash
node src/search.ts text "Comment faire un bouton avec juste une icône ?" 5
```

```txt
1. 0.000  [docs] Alert > Basic usage
2. 0.000  [docs] Alert > Advanced usage
3. 0.000  [docs] Breadcrumbs > Purpose and usage
4. 0.000  [docs] Breadcrumbs > Basic usage
5. 0.000  [docs] Alert > Purpose and usage
```

The scores are 0: these chunks contain none of the words of the question. They shouldn't be there.

<b>Then, fix it.</b> Replace the <code>TODO</code> line with one that keeps only the chunks where <code>words</code> contain any word of the question (<code>$1</code>).

<toggle>
Hint

In the database, you wrote <code>WHERE words @@ any_word('accessibleLabel')</code>. Here, the question is <code>$1</code>, without quotation marks.
</toggle>

<toggle>
Solution

```sql
WHERE words @@ any_word($1)
```
</toggle>

<b>Check:</b> run the same command again. It displays nothing, and that is right: no English page contains these French words. Then try the exact name:

```bash
node src/search.ts text "accessibleLabel" 5
```

This time, Chip comes first. Each search is good where the other one fails:

| You search for | By meaning (step 5) | By words (step 6) |
| --- | --- | --- |
| A question in French | Finds the right section | Finds nothing |
| <code>accessibleLabel</code> | Chip is 10th | Chip is 1st |

### Combine both: hybrid search

You can't compare the scores of the two searches: 0.626 is a good score by meaning, and 0.087 is a good score by words. So forget the scores, and use the positions, like in a <b>championship</b>. Each search is a race: the better the position, the more points. Then you add up the points of both races.

For <code>accessibleLabel</code>:

| Chunk | By meaning | By words | Total |
| --- | --- | --- | --- |
| Chip > Advanced usage | 10th: 0.014 | 4th: 0.016 | <b>0.030</b> |
| RadioGroup > Accessibility | 1st: 0.016 | Not found: 0 | 0.016 |

Chip wins the championship. Being fairly good in both races is better than winning only one.

The code is already written, in <code>hybridSearch</code>. Each position gives <code>1 / (60 + position)</code> points. Run it on both questions:

```bash
node src/search.ts hybrid "accessibleLabel" 5
node src/search.ts hybrid "Comment faire un bouton avec juste une icône ?" 5
```

<b>Check:</b> the first result is Chip for one question, and "Icon-only Button" for the other. One search now handles both.

<toggle>
It doesn't work

- <b>The French question still gives results with a score of 0:</b> the <code>TODO</code> line is still there.
- <b>Syntax error at or near "WHERE":</b> your line is in the wrong place. The order is <code>FROM</code>, <code>WHERE</code>, <code>ORDER BY</code>, then <code>LIMIT</code>.
- <b>The hybrid results have nothing to do with the question:</b> <code>hybridSearch</code> uses the two other searches. Check that you have completed the line of step 5.
</toggle>

<callout icon="⚠️" color="yellow_bg">
<b>Hybrid is not always better.</b> Try <code>"Comment permettre à l'utilisateur de supprimer un tag ?"</code> in the three modes. By meaning, the right page (TagGroup > Advanced usage) is third. In hybrid, it is only 8th, so it leaves the top 5: the word "tag" pushes up every page of the Tag component.
</callout>

<toggle color="gray">
Speaker notes

Do the part in the database together, on the screen, as in step 5. The names <code>to_tsvector</code>, <code>@@</code> and <code>ts_rank</code> are not important. The idea is: get the words, compare them, give a score.

<b>The official names,</b> for those who want to read more: this search by words is called full-text search, and the championship is called Reciprocal Rank Fusion. The 60 is the usual value. It keeps the points close to each other, so that winning one race isn't enough to win the championship.

<b><code>'english'</code></b> tells Postgres which words to drop and how to shorten the others. For documents in French, use <code>'french'</code>.

With 663 rows, Postgres reads the whole table instead of using the index on the <code>words</code> column, because that is just as fast. The index matters with far more rows. Here, search by words is about better results, not speed.

The same goes for vectors. pgvector compares the question with every row, which is exact and takes a few milliseconds here. For large tables, an HNSW index is much faster but can miss some results:

```sql
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

If someone asks why not a plain index on the component name: it would only help to filter (<code>WHERE component = 'Chip'</code>), not to rank results.
</toggle>

---

## 7. Generate the answer

<b>Goal:</b> give the chunks to the language model, with clear rules.

Open <code>src/ask.ts</code> and look at <code>buildPrompt</code>. "Augmented generation" is only this: a text that contains the rules, the chunks and the question.

<b>Your turn:</b> write the rules. The model must use only these documents, cite its sources, and admit when the answer isn't there.

<toggle>
Solution

```txt
Rules:
- Use only the documentation below, not what you already know.
- After each statement, give the number of its source, like [2].
- If the documentation does not contain the answer, say "The documentation does not cover this." and stop.
- Be short. Answer in the language of the question.
```
</toggle>

Ask the question of step 1 again, this time with RAG:

```bash
node src/ask.ts "In the @jbcazaux/robe-ui React library, what does the pendingLabel prop of Button do, and is it required?"
```

<b>Check:</b> the answer is now right, and it gives its sources. Yours may be worded differently.

> The <code>pendingLabel</code> prop provides nonempty accessible text for the pending state, which is added to the Button's accessible name while pending \[2\]. It is required when <code>isPending</code> is provided \[…\] \[1\].

Then ask about something that doesn't exist. The model should say that the documentation doesn't cover it:

```bash
node src/ask.ts "How do I use the DatePicker component?"
```

### When it fails, look at the search first

```bash
node src/ask.ts "Comment empêcher une notification de disparaître toute seule ?"
```

The model says that the documentation doesn't cover this. It does: set the <code>timeout</code> of a Toast to 0. Read the list of sources: the right section isn't in it. The model did its job, and the <b>search</b> failed. Now use the words of the documentation:

```bash
node src/ask.ts "How do I disable the automatic timeout of a Toast? Show the code."
```

<callout icon="ℹ️" color="blue_bg">
<b>A RAG can't answer better than its search.</b> When an answer is wrong, read the sources before you change the prompt or the model.
</callout>

<b>Then try:</b> add k at the end of the command. For "How do I show that a button is busy while the form is being saved?", the prompt grew from 430 tokens (k = 1) to 2,341 (k = 5) and 7,810 (k = 20). The answer was already right with k = 1.

<toggle color="gray">
Speaker notes

Slide 9 fits here: the chunks are part of the context that the harness gives to the model. The rules are a soft guardrail.

Check the code too. In our tests, this small model often misspelled the package name (<code>@jbcaux</code> instead of <code>@jbcazaux</code>), even with the right text in front of it.

The program allows 8,192 tokens for the prompt and the answer (<code>num_ctx</code> in <code>ask.ts</code>). With k = 20, you are close to that limit.
</toggle>

---

## 8. Measure

<b>Goal:</b> replace "it looks better" with a number.

<code>eval/questions.json</code> holds 20 questions and what a good chunk must contain. The script counts how often a good chunk is among the first results:

```bash
node src/eval.ts
```

| Search | Top 1 | Top 3 | Top 5 | Top 10 |
| --- | --- | --- | --- | --- |
| Vector | 15/20 | 17/20 | 18/20 | 19/20 |
| Text | 11/20 | 14/20 | 17/20 | 18/20 |
| Hybrid | 15/20 | 19/20 | 19/20 | 20/20 |

Vector is the search by meaning, and text is the search by words. Hybrid is at least as good as both in every column, and it is the only one that finds a good chunk for every question in its top 10. Which column matters to you? The one that matches your k.

<b>Your turn:</b> change one thing, and only one, then measure again. For example, make the search by words count half in <code>hybridSearch</code>. We went from 15 to 16 in the top 1, but from 19 to 18 in the top 3 and from 20 to 19 in the top 10.

<toggle>
Solution

<code>lists[1]</code> is the list of the search by words:

```ts
const points = (list === lists[1] ? 0.5 : 1) / (60 + position)
```
</toggle>

<toggle>
Does the component name in each chunk help? (step 3)

It is common advice to add the title to each chunk, so we measured it with vector search:

| Text to embed | Top 1 | Top 3 | Top 5 | Top 10 |
| --- | --- | --- | --- | --- |
| With the name and heading | 15/20 | 17/20 | 18/20 | 19/20 |
| Content only | 15/20 | 18/20 | 19/20 | 19/20 |

It didn't help here. The likely reason: these pages already repeat the name of the component many times. With other documents, the result could be different, so measure on yours.
</toggle>

<callout icon="ℹ️" color="blue_bg">
<b>With 20 questions, a difference of 1 or 2 proves nothing.</b> For a real project, collect more questions, and take them from real users.
</callout>

<toggle color="gray">
Speaker notes

Link with slide 16 (measure, then improve). The questions were written before the first measurement and not changed afterwards. Otherwise, it is easy to keep only those that work.

A true story: our first version of step 6 gave more weight to a word found in the name of the component. It seemed obvious, but the results were no better: 13, 18, 18 and 20 for hybrid, instead of 15, 19, 19 and 20. We removed it, and the code became simpler.

This script only measures the search. Judging the final answers is harder: people do it, or another model does.
</toggle>

---

## 9. Give the search to an agent

<b>Goal:</b> let Claude Code use your search as a tool.

So far, your program always searches once, with your exact words. An agent can decide when to search, rephrase the question and search again. That is what was missing in step 7.

Read <code>src/mcp.ts</code>. It offers one tool, <code>search_docs</code>, through MCP. The agent reads its description to decide when to call it.

```bash
claude mcp add robe-docs -- node "$PWD/src/mcp.ts"
claude
```

Then ask:

```txt
With robe-ui, comment empêcher une notification de disparaître toute seule ?
```

<b>Check:</b> Claude Code asks for permission to use <code>search_docs</code>. Look at the question it sends: is it yours?

<callout icon="⚠️" color="yellow_bg">
<b>This step is no longer local.</b> The chunks that the tool returns are sent to Claude. Think about it before you connect confidential documents.
</callout>

To remove the tool: <code>claude mcp remove robe-docs</code>

<toggle color="gray">
Speaker notes

Link with slides 8 and 9: the search is now a tool in the harness, and the model chooses its next step. This is often called agentic RAG.
</toggle>

---

## What to remember

1. <b>RAG = search, then generate.</b> The search does most of the work.
2. <b>Meaning and words complete each other.</b> Vectors handle other wordings and languages. Text search handles exact names.
3. <b>Wrong answer? Read the sources first.</b>
4. <b>Measure before you believe good advice,</b> including the advice in this exercise.
5. <b>You may not need it.</b> If your documents are small, give them all to the model.

## Going further

- <b>Your own documents:</b> put your files in <code>corpus/</code> and adapt <code>lib/corpus.ts</code>. Before you use company documents, get permission and check for personal data.
- <b>Rephrase the question:</b> ask the language model to rewrite or translate the question before the search. Does it fix the notification question of step 7?
- <b>Rerank:</b> fetch 20 chunks, then let a second model, slower but more precise, choose the best 5.
- <b>Keep it up to date:</b> when a page changes, embed only its chunks again. How would you detect the change?

## Clean up

```bash
docker compose down -v
ollama rm bge-m3 qwen3.5:4b
```

<p />
