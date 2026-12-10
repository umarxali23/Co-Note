CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users ON DELETE CASCADE,
  course_id INT NOT NULL REFERENCES courses,
  topic TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Summary','Explanation','Revision','Question')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS votes (
  user_id INT REFERENCES users ON DELETE CASCADE,
  note_id INT REFERENCES notes ON DELETE CASCADE,
  value INT NOT NULL CHECK (value IN (-1,1)),
  PRIMARY KEY (user_id, note_id)
);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS owner_id INT REFERENCES users ON DELETE SET NULL;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS about TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS members (
  user_id INT REFERENCES users ON DELETE CASCADE,
  course_id INT REFERENCES courses ON DELETE CASCADE,
  PRIMARY KEY (user_id, course_id)
);
CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  note_id INT NOT NULL REFERENCES notes ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users ON DELETE CASCADE,
  parent_id INT REFERENCES comments ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO courses (code, title) VALUES
  ('CS-117','Introduction to ICT'),
  ('CS-123','Quantitative Reasoning'),
  ('CS344','Web Engineering'),
  ('MATH-125','Discrete Structures')
ON CONFLICT (code) DO NOTHING;
