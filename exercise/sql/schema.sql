-- Running this file again starts from an empty table.
CREATE EXTENSION IF NOT EXISTS vector;

DROP TABLE IF EXISTS chunks;

CREATE TABLE chunks (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc_type  text NOT NULL,          -- 'docs' or 'spec'
  component text NOT NULL,          -- 'Button'
  heading   text NOT NULL,          -- 'Advanced usage > Pending state'
  source    text NOT NULL,          -- 'corpus/docs/Button.docs.mdx'
  content   text NOT NULL,          -- the text of the section
  embedding vector(1024) NOT NULL,  -- bge-m3 returns 1024 numbers

  -- The words of the chunk, to search by words (step 6). Postgres fills this column by itself.
  -- to_tsvector keeps the useful words, in a short form: "saving the forms" gives save, form.
  words tsvector GENERATED ALWAYS AS (
    to_tsvector('english', component || ' ' || heading || ' ' || content)
  ) STORED
);

CREATE INDEX chunks_words_idx ON chunks USING gin (words);

-- Does the same to a question, and puts "or" between its words: save | form.
-- By default Postgres wants ALL the words, and almost no chunk contains a whole question.
CREATE OR REPLACE FUNCTION any_word(question text) RETURNS tsquery
LANGUAGE sql IMMUTABLE
RETURN replace(plainto_tsquery('english', question)::text, ' & ', ' | ')::tsquery;
