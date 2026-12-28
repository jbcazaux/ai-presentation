## 1. Working with AI

Models, agents and workflows: what they are, and how to put them to work

<toggle color="gray">
Speaker notes

Plan for the session: a short quiz, the two ways to use AI, the vocabulary (model, agent, harness) with three demos, then how to build a workflow of agents for software development, and how to measure it.
</toggle>

---

## 2. Ice breaker: true or false?

<toggle>
ChatGPT is an LLM.

<b>False.</b> ChatGPT is an app. The LLM is the model behind it.
</toggle>

<toggle>
Every LLM can read images.

<b>False.</b> Only multimodal models can.
</toggle>

<toggle>
An agent chooses its own next step.

<b>True.</b> A fixed script can’t do that.
</toggle>

<toggle>
The same prompt gives the same answer.

<b>False.</b> The output changes from one run to the next.
</toggle>

<toggle>
You need code to automate work with AI.

<b>False.</b> Tools like n8n let you build a workflow visually.
</toggle>

### Which AI name goes where?

Five categories, two names in each:

- <b>Text-only LLM:</b> reads and writes text, nothing else
- <b>Multimodal LLM:</b> also understands images, and sometimes creates them
- <b>Model, but not an LLM:</b> learned from data, but not made to write text
- <b>Harness:</b> gives a model tools, context and limits
- <b>Model runner:</b> runs models on your own computer

<toggle>
Gemini

<b>Multimodal LLM.</b> Google’s family of models. It reads text, images, sound and video.
</toggle>

<toggle>
Ollama

<b>Model runner.</b> Not a model: it downloads models and runs them on your computer. It also has a cloud service.
</toggle>

<toggle>
Midjourney

<b>Model, but not an LLM.</b> It creates images from a description. The company, the app and the model all share the name.
</toggle>

<toggle>
DeepSeek V4 Pro

<b>Text-only LLM.</b> It can’t read images, but DeepSeek V4.1 Flash can.
</toggle>

<toggle>
Claude Code

<b>Harness.</b> It lets Claude read files, change them and run commands in a project.
</toggle>

<toggle>
Olala 1.0 mini

<b>Text-only LLM.</b> A small open model from OVHcloud, in France. Not to be confused with Ollama.
</toggle>

<toggle>
Suno

<b>Model, but not an LLM.</b> It creates whole songs from a description, vocals included.
</toggle>

<toggle>
llama.cpp

<b>Model runner.</b> An open-source engine that runs models on your own hardware. Not to be confused with Llama, Meta’s family of models.
</toggle>

<toggle>
Claude Opus 5.5

<b>Multimodal LLM.</b> Made by Anthropic. It can look at an image, but it answers in text.
</toggle>

<toggle>
Hermes Agent

<b>Harness.</b> It adds tools, memory and skills to the model you choose.
</toggle>

<toggle>
Bonus: Nano Banana

<b>Multimodal LLM.</b> People use it to create pictures, like Midjourney, but it is part of Gemini, which also reads and writes text.
</toggle>

<p />

<toggle color="gray">
Speaker notes

Ask for a show of hands on each line, then open it to show the answer. Each answer comes back later: n8n on slide 4, models and images on slide 5, agents on slide 8, unpredictable output on slide 12.

For the names, read the five categories first, then take a vote on each name. Short on time? Keep the first five: there is one per category. The same quiz also exists as an [interactive page](https://claude.ai/artifact/KGAbd9iy9DwoEiL9CtjuX1).
</toggle>

---

## 3. Two ways to use AI

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
Chat
</td>
<td>
Automation (API)
</td>
</tr>
<tr>
<td>
Who starts it
</td>
<td>
You, one conversation at a time
</td>
<td>
A schedule, an event or another program
</td>
</tr>
<tr>
<td>
Tools
</td>
<td>
ChatGPT, Claude, Claude Code, Codex, opencode
</td>
<td>
n8n, Google ADK
</td>
</tr>
<tr>
<td>
Examples
</td>
<td>
Ask a question, draft a text, change code together
</td>
<td>
Sync and categorize bank transactions, connect Telegram to Notion, run a development workflow
</td>
</tr>
<tr>
<td>
Price
</td>
<td>
Subscription: \$20 a month (Claude Pro, ChatGPT Plus), or from \$100 for heavy use (Claude Max, ChatGPT Pro)
</td>
<td>
Pay for what you use, counted in tokens. \$100 “offered” in the Claude Max plan.
</td>
</tr>
</table>

US prices, checked in December 2026

<toggle color="gray">
Speaker notes

The line between the two isn’t strict: Claude Code, Codex and opencode also work with an API key, and can run inside an automation. A token is a piece of a word. Both what you send and what the model writes are counted.
</toggle>

---

## 4. Demo: n8n syncs the bank account

A workflow that syncs the bank account and gives each transaction a category.

1. <b>The trigger:</b> what starts the workflow.
2. <b>The steps:</b> fixed in advance, and run in the same order every time.
3. <b>The model:</b> one step, where it chooses each transaction’s category.

<callout icon="ℹ️" color="blue_bg">
<b>Automation with a model, not an agent.</b> n8n fixes the steps. The model does only one of them.
</callout>

<toggle color="gray">
Speaker notes

This demo answers two quiz questions. No code: the whole workflow is built visually (question 5). The model doesn’t choose its next step, n8n does, so this isn’t an agent (question 3).

n8n can also host an agent: its AI Agent node lets the model choose which tools to call, and in what order.
</toggle>

---

## 5. Models by input and output

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td>
Type
</td>
<td>
Input
</td>
<td>
Output
</td>
<td>
Examples
</td>
</tr>
<tr>
<td>
Text-only LLM
</td>
<td>
Text
</td>
<td>
Text
</td>
<td>
Qwen3, DeepSeek V4 Pro, Mistral 7B
</td>
</tr>
<tr>
<td>
Multimodal LLM (reads images)
</td>
<td>
Text, images
</td>
<td>
Text
</td>
<td>
Claude Opus, Gemini, DeepSeek V4.1 Flash, Qwen3-VL
</td>
</tr>
<tr>
<td>
Multimodal LLM (also creates images)
</td>
<td>
Text, images
</td>
<td>
Text, images
</td>
<td>
Nano Banana (Gemini)
</td>
</tr>
<tr>
<td>
Image model, not an LLM
</td>
<td>
Text, images
</td>
<td>
Images
</td>
<td>
Stable Diffusion
</td>
</tr>
</table>

<callout icon="ℹ️" color="blue_bg">
<b>Not every model is an LLM.</b> Stable Diffusion creates images from a text prompt, but it is a diffusion model, not a language model.
</callout>

<toggle color="gray">
Speaker notes

LLM means large language model. VL in Qwen3-VL stands for vision-language. “Text in, text out” is a good first picture of an LLM, but many current models also read images, and some produce images or video. The Grok app creates images too, but apparently through a separate model, Grok Imagine.
</toggle>

---

## 6. Hugging Face, the home of open models

What GitHub is for code, Hugging Face is for AI: a site to publish, find and download models.

- <b>Models:</b> about 3 million public ones, from companies (Meta, Mistral, Google, Alibaba, DeepSeek, OpenAI) and from anyone. Each model is a repository: its weights, a model card (what it does, how it was trained, its license) and its history.
- <b>Datasets:</b> the data used to train and test models.
- <b>Spaces:</b> small web apps to try a model in the browser, with nothing to install.
- <b>Libraries:</b> <code>transformers</code> and others, to run a model in a few lines of Python.
- <b>Inference:</b> run a model on Hugging Face’s servers or a partner’s, and pay for what you use.

<callout icon="ℹ️" color="blue_bg">
<b>Only open-weight models.</b> You download the weights and run the model yourself. The models behind Claude, ChatGPT and Gemini aren’t there: their makers keep the weights.
</callout>

<toggle color="gray">
Speaker notes

Hugging Face was founded in 2016 in New York by three French founders. It started as a chatbot app for teenagers.

Browsing and downloading are free. Open weights doesn’t mean you can do anything with the model: the license on the model card says what you may do. Some models, like Llama, ask you to accept it before the download.

Many models also come in quantized versions: smaller files that need less memory and lose a little quality. Ollama and llama.cpp, from the quiz, run the GGUF ones: <code>ollama run hf.co/{user}/{repo}</code>.

Google and OpenAI keep their main models closed, but they publish smaller open ones here: Gemma and gpt-oss.
</toggle>

---

## 7. Demo: run a model at home

1. Find an open model on Hugging Face: Qwen, Mistral, DeepSeek, Olala…
2. Ollama downloads and runs the popular ones by name: <code>ollama run qwen3</code>
3. It also runs a model file straight from Hugging Face: <code>ollama run hf.co/{user}/{repo}</code>

<callout icon="ℹ️" color="blue_bg">
<b>No fee per token, but the model must fit in your computer’s memory.</b> That’s why small models and compressed (“quantized”) versions exist.
</callout>

<toggle color="gray">
Speaker notes

Show the model page on Hugging Face and the size of its files, then run it and ask a question. Watch the memory use while it answers.

A rough rule: at 4 bits per weight, a model needs about 0.6 GB of memory per billion parameters, plus room for the conversation. An 8B model fits on a laptop. A 70B model needs more than 40 GB.

The <code>hf.co</code> form works for models published as GGUF files.
</toggle>

---

## 8. What an agent is

> An agent is a model that chooses its next steps toward a goal, using the context and tools provided by its harness within a given environment.

<b>The (too) simple / short version:</b> agent = LLM + harness

<b>Examples:</b> Claude Code, opencode, Hermes Agent

<toggle color="gray">
Speaker notes

The key words are “chooses its next steps”. In a script, the developer decides the steps in advance. In an agent, the model decides them as it goes, from what it sees. The harness is everything around the model: next slide.
</toggle>

---

## 9. What the harness provides

- <b>Tools:</b> what the agent can do. Read and write files, run shell commands, search the web, reach other apps through MCP servers.
- <b>Context:</b> what the model sees at each step. Instructions, documents, skills (reusable how-to guides) and the conversation so far.
- <b>Orchestration:</b> the loop. Call the model, run the tool it asks for, give it the result, and repeat until the work is done.
- <b>Guardrails:</b>
  - <b>Soft:</b> rules in the prompt, which the model usually follows.
  - <b>Hard:</b> Sandbox or restricted permissions.

<toggle color="gray">
Speaker notes

Example of the loop, with the goal “fix the failing test”:

1. The model asks to run the tests.
2. The harness runs them and returns the error.
3. The model asks to read a file, then to edit it.
4. The harness applies the edit.
5. The model asks to run the tests again.
6. They pass, so the model writes its answer and the loop ends.

Soft guardrail: “please don’t touch the main branch”. Hard guardrail: the push command is refused.
</toggle>

---

## 10. Demo: Hermes Agent, a personal assistant

1. Send a message to Hermes Agent on Telegram. Running with a cloud model, it writes the message to Notion.
2. Keep Hermes Agent, and change only its model: <code>hermes model</code> picks another one.
3. Send the same kind of message again.

<callout icon="ℹ️" color="blue_bg">
<b>Same harness, another model.</b> Hermes Agent stays; only the model behind it changes. That’s agent = model + harness, live.
</callout>

Hermes Agent also has memory, skills, MCP servers and scheduled tasks: the harness of slide 9.

<b>Try it on your laptop</b>

1. Install it with the one-line script from the [Hermes Agent quickstart](https://hermes-agent.nousresearch.com/docs/getting-started/quickstart).
2. <code>hermes model</code>: pick a model, for example a free one on OpenRouter.
3. <code>hermes gateway setup</code>: connect a Telegram bot created with @BotFather, and allow only your own user ID.
4. Add Notion’s MCP server so that it can write to Notion.

<toggle color="gray">
Speaker notes

Rehearse the model switch on your own setup before the talk. Insist on the allowed user ID: without it, anyone who finds the bot can give orders to the agent.

My setup, to tell rather than show: Hermes Agent runs on a home server and reaches its model through the LiteLLM proxy of slide 15, a free OpenRouter model by default. Notion’s MCP server may only read and add content, and an n8n workflow holds the Google token, so the agent never sees it. None of this is needed for a first try.

Link: [Hermes Agent](https://github.com/NousResearch/hermes-agent).
</toggle>

---

## 11. Spec-driven development (SDD)

SDD relies on 4 phases:

1. Specify
2. Plan
3. Task
4. Execute

<table header-row="true">
<colgroup>
<col width="239.66666666666666" />
<col width="239.66666666666666" />
<col width="239.66666666666666" />
</colgroup>
<tr>
<td>
<b>Phase</b>
</td>
<td>
<b>Agents</b>
</td>
<td>
<b>Human</b>
</td>
</tr>
<tr>
<td>
Specify
</td>
<td>
Spec author - Spec reviewer
</td>
<td>
Review the specifications
</td>
</tr>
<tr>
<td>
Plan
</td>
<td>
Planner
</td>
<td>
Review the plan
</td>
</tr>
<tr>
<td>
Task
</td>
<td>
Planner
</td>
<td>
Review the tasks
</td>
</tr>
<tr>
<td>
Execute
</td>
<td>
Developer - Code reviewer
</td>
<td>
Run the code to test it
</td>
</tr>
</table>

<callout icon="🔀" color="gray_bg">
<b>Orchestrator:</b> decides who runs next, and sends the work back to its author when a review fails
</callout>

<toggle color="gray">
Speaker notes

Why bother with a spec: a mistake is cheaper to fix in a page of text than in finished code, and the reviewer has something to check the code against. Keep the author and the reviewer separate, so that the reviewer reads the work with fresh eyes.
</toggle>

---

## 12. Two ways to build the workflow

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
In a coding agent
</td>
<td>
In code
</td>
</tr>
<tr>
<td>
Examples
</td>
<td>
Claude Code, Codex, opencode
</td>
<td>
Google ADK, LangGraph, Claude Agent SDK
</td>
</tr>
<tr>
<td>
Orchestrator
</td>
<td>
A model that follows a skill
</td>
<td>
A program, often a graph of steps
</td>
</tr>
<tr>
<td>
Order of steps
</td>
<td>
Can change from run to run
</td>
<td>
The rules are fixed by code; <i>the path can still vary in some edge cases : # of reviews, agents can also decide next step if asked. </i>
</td>
</tr>
<tr>
<td>
Tools
</td>
<td>
Already there: files, web, code execution. Add more with MCP
</td>
<td>
You choose them, and write the missing ones
</td>
</tr>
<tr>
<td>
Model
</td>
<td>
One the coding agent supports
</td>
<td>
Bring your own (Claude Agent SDK: Claude models)
</td>
</tr>
<tr>
<td>
You write
</td>
<td>
A prompt and skills
</td>
<td>
Prompts, skills, tools and the orchestrator
</td>
</tr>
</table>

In both cases, what each agent writes still varies. Code only makes the path between agents reliable.

<toggle color="gray">
Speaker notes

A coding agent is the fastest way to start: write a few skills and try. Its weak point is the orchestrator. It is a model too, so over a long run it can skip an approval or lose count of the review rounds. Code can’t forget a rule, but you have to write and maintain it. The Claude Agent SDK sits in between: you write the orchestrator, and the agents come with Claude Code’s tools.
</toggle>

---

## 13. Examples of SDD

### SDD for a React Components Library

[Workflow diagram](https://claude.ai/artifact/6dR9wmR43nFnRMkyeGvg95)

Built both ways from slide 12: first as a skill in Claude Code (<code>create-design-system-component</code>), then as a program with the Claude Agent SDK. A Google ADK version is in progress.

### SDD for a whole app

<p />

<toggle color="gray">
Speaker notes

Say why you moved from the skill to a program: it’s the strongest argument of the talk.
</toggle>

---

## 14. Custom tools of the SDD workflow

Written for the spec author agent of the component library workflow, in its Google ADK version.

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td>
The agent needs to
</td>
<td>
Tools to give it
</td>
</tr>
<tr>
<td>
Search the web
</td>
<td>
Tavily, Brave Search API or SearXNG
</td>
</tr>
<tr>
<td>
Read a web page
</td>
<td>
A fetcher that strips scripts and styles and converts HTML to Markdown, or a headless browser when the page needs JavaScript
</td>
</tr>
<tr>
<td>
Explore the project
</td>
<td>
<code>list_dir</code>, <code>read_file</code>, <code>search_repo</code>, <code>list_components</code>
</td>
</tr>
<tr>
<td>
Explore packages
</td>
<td>
<code>list_package_files</code>, <code>read_package_file</code>, <code>search_package</code>
</td>
</tr>
<tr>
<td>
Deliver its work
</td>
<td>
<code>write_spec</code>
</td>
</tr>
</table>

<callout icon="ℹ️" color="blue_bg">
<b>A short tool list is a hard guardrail.</b> Only <code>write_spec</code> can write to the project, so this agent can’t change the code, whatever the model decides.
</callout>

<toggle color="gray">
Speaker notes

This is the in-code version, for example with Google ADK. Cleaning web pages matters: raw HTML is mostly markup, which costs tokens and distracts the model. In a coding agent, most of these tools are already there.
</toggle>

---

## 15. Free models for your agents: LiteLLM and OpenRouter

Your agent calls one address at home. Behind it, the model runs on your computer or in the cloud, for free.

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
LiteLLM
</td>
<td>
OpenRouter
</td>
</tr>
<tr>
<td>
What it is
</td>
<td>
An open-source proxy that you run at home
</td>
<td>
An online service
</td>
</tr>
<tr>
<td>
What it does
</td>
<td>
Gives every model the same API. The agent calls the proxy, and the proxy calls the model
</td>
<td>
One API key for hundreds of models from many providers
</td>
</tr>
<tr>
<td>
Free models
</td>
<td>
Local models through Ollama: limited only by your computer’s memory, and nothing leaves it
</td>
<td>
Models whose name ends in <code>:free</code>: 20 requests a minute, 50 a day, or 1,000 a day once you have bought \$10 of credits
</td>
</tr>
</table>

```yaml
# LiteLLM config: two free models behind one proxy
model_list:
  - model_name: local
    litellm_params:
      model: ollama_chat/qwen3
  - model_name: cloud-free
    litellm_params:
      model: openrouter/{vendor}/{model}:free
```

Start the proxy with <code>litellm --config config.yaml</code>. The agent then asks for <code>local</code> or <code>cloud-free</code>.

<callout icon="ℹ️" color="blue_bg">
<b>Change the model, not the code.</b> Moving an agent from a paid model to a free one is one line in the config.
</callout>

<toggle color="gray">
Speaker notes

OpenRouter limits checked in December 2026: they change often.

Free has a price. Free models are slower and can disappear, and some providers keep your prompts, so send no private data or code. A local model keeps everything at home, but an agent needs a model that handles tool calls and a long context, and that takes memory.

Our component workflow works this way: every Google ADK agent calls its model through a LiteLLM proxy, and each agent’s model is one setting in the <code>.env</code> file. LiteLLM also tracks costs, sets budgets, and falls back to another model when one fails. Pin its version: two malicious releases reached PyPI in 2026.
</toggle>

---

## 16. Measure, then improve

<b>What is logged</b>

- Claude Code keeps every session as a file.
- The component workflow logs each agent’s model, time, estimated cost, tokens and share of the plan’s limits.
- Hermes has the <code>/usage</code> and <code>/insights</code> commands.

<b>A real run: the Popover component</b>

| Phase | Estimated cost |
| --- | --- |
| Spec + spec review | \$16.41 |
| Tokens, Penpot sync, composition | \$2.73 |
| Implementation | \$18.24 |
| Validation | \$10.34 |
| <b>Total</b> | <b>about \$48</b> |

<b>What to change from these numbers</b>

- The model or effort level of each phase.
- Clearer skills, for fewer review rounds.
- Smaller tool output, such as cleaned web pages.
- When to start a new session instead of resuming one.

<toggle color="gray">
Speaker notes

These are the program’s estimates. On a subscription, you pay the plan, not these amounts.

The workflow already applies the last point: after a one-hour pause, it hands the work to a new agent, because resuming the old session would cost more.
</toggle>

---

## 17. RAG: answers from your own documents

A model doesn’t know your documents. Sending all of them with each question is slow and expensive, and they often don’t fit in the model’s context window. RAG (Retrieval-Augmented Generation) finds the right passages and gives only those to the model, along with the question.

<b>Once: prepare the documents</b>

1. Cut them into short passages, the chunks.
2. Turn each chunk into a list of numbers that represents its meaning, with an embedding model.
3. Store the texts and the numbers in a database, such as Postgres.

<b>For each question: search, then answer</b>

1. Find the closest chunks, by meaning and by words.
2. Send them to the model with the question.
3. The model answers and cites its sources.

<b>A real example:</b> is the <code>pendingLabel</code> prop of our Button required?

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
Answer
</td>
<td>
Correct?
</td>
</tr>
<tr>
<td>
Without RAG
</td>
<td>
“It is optional”
</td>
<td>
No, and nothing tells you so
</td>
</tr>
<tr>
<td>
With RAG
</td>
<td>
“It is required when <code>isPending</code> is provided”, with its sources
</td>
<td>
Yes
</td>
</tr>
</table>

<callout icon="ℹ️" color="blue_bg">
<b>A RAG can’t answer better than its search.</b> When an answer is wrong, read the sources before you change the model.
</callout>

<toggle color="gray">
Speaker notes

This slide introduces the hands-on exercise: <mention url="https://app.notion.com/p/43f6106009e38070908dfd536a3f3978">RAG</mention>. Both answers come from the same small model, <code>qwen3.5:4b</code>, running on a laptop-size computer.

Search by meaning finds an English page from a question in French. It is weak on exact names, such as a prop, and that is why we add a classic text search.

The component library is only an example. The same steps work with a company wiki, contracts or support tickets.

The context window is how much text a model can read at once. Even when everything fits, reading it all takes time, costs more, and makes the answers less reliable. In our test, 5 passages took about 13 seconds to read, and 26 pages took 3 minutes.

“Do I need a RAG?” Not always. Anthropic suggests putting everything in the prompt when the documents take less than 200,000 tokens, about 500 pages. With a small model on a laptop, the limit comes much sooner.

An agent can also use the search as a tool, like the custom tools of slide 14: it rephrases the question and searches again when needed.
</toggle>

---

## 18. Good chunks: dos and don’ts

The quality of a RAG is decided here, before any AI is involved.

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td></td>
<td>
Do
</td>
<td>
Don’t
</td>
</tr>
<tr>
<td>
Clean data
</td>
<td>
Remove menus, footers and old versions
</td>
<td>
Index everything “just in case”
</td>
</tr>
<tr>
<td>
Size
</td>
<td>
One subject per chunk, 200 to 400 tokens to start
</td>
<td>
Whole pages, or single sentences
</td>
</tr>
<tr>
<td>
Consistency
</td>
<td>
Cut where the author did: headings, paragraphs, list items
</td>
<td>
Cut every N characters
</td>
</tr>
<tr>
<td>
Context
</td>
<td>
Keep the document, section and date with each chunk
</td>
<td>
Leave “it” or “see above” without what they refer to
</td>
</tr>
</table>

<b>Cut every 400 characters,</b> a rule of our documentation is split in the middle of a word:

```txt
end of a chunk:         ...when the work starts and off when it ends. Alway
start of the next one:  s provide `pendingLabel`, a few words that describe...
```

<callout icon="💡" color="blue_bg">
<b>The test:</b> give one chunk to a colleague, without the document. Do they understand what it is about? If they don’t, the search and the model won’t either.
</callout>

<toggle color="gray">
Speaker notes

Before you embed anything, read 20 chunks at random, then the shortest and the longest ones. It is the cheapest test, and it finds most problems.

The size is a starting point, not a rule. In [Chroma’s study](https://www.trychroma.com/research/evaluating-chunking), chunks of 200 to 400 tokens found about as many right passages as chunks of 800, with much less useless text around them.

Measure each change, as on slide 16. Adding the title to each chunk is common advice, but it changed nothing in our exercise.

The exercise has more examples, and a table of where to cut each type of document: contracts, code, tables, PDF files…
</toggle>

---

## 19. Ollama and its alternatives

Ollama does two jobs: it runs the models, and it gives your programs an API to use them. You can also do it in other ways.

<b>With another tool that does both jobs</b>

<table fit-page-width="true" header-row="true" header-column="true">
<tr>
<td>
Tool
</td>
<td>
What it is
</td>
<td>
Chat
</td>
<td>
Embeddings
</td>
</tr>
<tr>
<td>
LM Studio
</td>
<td>
A desktop app to find, download and try models. The easiest to start with
</td>
<td>
✅
</td>
<td>
✅
</td>
</tr>
<tr>
<td>
llama.cpp
</td>
<td>
The engine Ollama was first built on. Lighter, with more to set up yourself
</td>
<td>
✅
</td>
<td>
✅
</td>
</tr>
<tr>
<td>
Docker Model Runner
</td>
<td>
Runs models with Docker commands
</td>
<td>
✅
</td>
<td>
✅
</td>
</tr>
<tr>
<td>
vLLM
</td>
<td>
Made for servers with graphics cards and many users
</td>
<td>
✅
</td>
<td>
✅
</td>
</tr>
<tr>
<td>
MLX LM
</td>
<td>
Made for Apple’s chips
</td>
<td>
✅
</td>
<td>
❌
</td>
</tr>
<tr>
<td>
Text Embeddings Inference
</td>
<td>
Hugging Face’s server for embedding models
</td>
<td>
❌
</td>
<td>
✅
</td>
</tr>
</table>

<b>Without an API:</b> a library loads the model inside your own program. There is no server to start, but each program loads its own copy of the model.

- <b>TypeScript:</b> node-llama-cpp, Transformers.js
- <b>Python:</b> transformers, sentence-transformers

<b>Without running the model yourself:</b> a provider runs it, and you call its API. You pay for what you use, and your documents leave your computer.

- <b>Chat and embeddings:</b> OpenAI, Google, Mistral
- <b>Chat only:</b> Anthropic. For the embeddings, add another provider, such as Voyage AI

<callout icon="ℹ️" color="blue_bg">
<b>Change the tool, not the program.</b> Ollama and all the tools in this table accept requests in OpenAI’s format. If your code uses it, you only change the address and the name of the model.
</callout>

<toggle color="gray">
Speaker notes

Optional slide. Short on time? Say this and move on: “Ollama is one choice among others, and they nearly all speak the same language.”

Why Ollama for the exercise: one install, and both models answer at the same address, on Mac and Linux.

The exercise uses Ollama’s own format (<code>/api/embed</code> and <code>/api/chat</code>), so changing tools there also means changing the paths and how the code reads the answers. In OpenAI’s format, the paths are <code>/v1/embeddings</code> and <code>/v1/chat/completions</code>.

Changing the tool is easy. Changing the embedding model is not: vectors from two models can’t be compared, so you must embed all the documents again.

“And LiteLLM?” It doesn’t run models. It sits in front of these tools and gives them a single address (slide 15).

Tools and providers checked in December 2026.
</toggle>

---

## 20. What to remember

1. <b>An agent is a model plus a harness.</b> You choose the model. You shape the harness: its tools, context and guardrails.
2. <b>Start in a chat or a coding agent.</b> Automate once the same task keeps coming back.
3. <b>Put know-how in skills, and strict rules in code.</b> A model follows a written rule most of the time. Code applies it every time.
4. <b>Measure every run.</b> The logs show which step costs the most time and money.

<toggle color="gray">
Speaker notes

Close with a question to the room: which task do you repeat every week that an agent could take over?
</toggle>
