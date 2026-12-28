# AI course

A course for developers who already use AI in their editor: models, agents,
workflows, then a RAG built by hand.

| Folder                  | What it is                                                                 | To install it                    |
| ----------------------- | -------------------------------------------------------------------------- | -------------------------------- |
| [`exercise/`](exercise) | The RAG exercise: the code to complete, the documents and the database     | Docker, Node and Ollama          |
| [`slides/`](slides)     | The app that displays the slides and the instructions of the exercise      | Node, and a token for `robe-ui`  |

Each push to `main` publishes `slides/` on GitHub Pages, without the speaker
notes.

The two folders are independent: each one has its own `package.json`, and you
run its commands from inside it. To do the exercise, you only need `exercise/`.

**You are here to do the exercise?** Prepare your computer with
[`exercise/README.md`](exercise/README.md#before-the-session), then follow the
instructions: they are in the slides app, and in
[`slides/content/rag.md`](slides/content/rag.md).
