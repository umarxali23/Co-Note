export const feed = (sort) => `
SELECT n.id, n.title, n.body, n.topic, n.type, n.created_at, u.name AS author, c.code AS course,
  COALESCE(SUM(v.value),0)::int AS score,
  COALESCE(MAX(v.value) FILTER (WHERE v.user_id=$1),0) AS mine,
  (SELECT COUNT(*) FROM comments m WHERE m.note_id=n.id)::int AS replies,
  COALESCE(n.user_id=$1 OR c.owner_id=$1, false) AS removable
FROM notes n
JOIN users u ON u.id=n.user_id
JOIN courses c ON c.id=n.course_id
LEFT JOIN votes v ON v.note_id=n.id
WHERE $2::int IS NULL OR n.course_id=$2
GROUP BY n.id, u.name, c.id
ORDER BY ${sort === 'top' ? 'score DESC,' : ''} n.created_at DESC`

export const addUser = 'INSERT INTO users (name,email,password) VALUES ($1,$2,$3) RETURNING id,name'
export const findUser = 'SELECT * FROM users WHERE email=$1'
export const courses = `
SELECT c.id, c.code, c.title, c.about,
  COALESCE(c.owner_id=$1, false) AS owner,
  COUNT(m.user_id)::int AS members,
  COALESCE(BOOL_OR(m.user_id=$1), false) AS joined
FROM courses c
LEFT JOIN members m ON m.course_id=c.id
GROUP BY c.id
ORDER BY c.code`
export const addCourse = `
WITH c AS (INSERT INTO courses (owner_id,code,title,about) VALUES ($1,$2,$3,$4) RETURNING id)
INSERT INTO members SELECT $1, id FROM c RETURNING course_id AS id`
export const editCourse = 'UPDATE courses SET title=$3, about=$4 WHERE id=$2 AND owner_id=$1'
export const join = 'INSERT INTO members VALUES ($1,$2) ON CONFLICT DO NOTHING'
export const leave = 'DELETE FROM members WHERE user_id=$1 AND course_id=$2 AND course_id NOT IN (SELECT id FROM courses WHERE owner_id=$1)'
export const dropNote = 'DELETE FROM notes WHERE id=$2 AND (user_id=$1 OR course_id IN (SELECT id FROM courses WHERE owner_id=$1))'
export const comments = 'SELECT m.id, m.parent_id, m.body, u.name AS author FROM comments m JOIN users u ON u.id=m.user_id WHERE note_id=$1 ORDER BY m.id'
export const addComment = `
INSERT INTO comments (user_id,note_id,parent_id,body)
SELECT $1::int, $2::int, $3::int, $4::text
WHERE $3::int IS NULL OR EXISTS (SELECT 1 FROM comments WHERE id=$3 AND note_id=$2)
RETURNING id`
export const addNote = 'INSERT INTO notes (user_id,course_id,topic,type,title,body) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id'
export const setVote = 'INSERT INTO votes VALUES ($1,$2,$3) ON CONFLICT (user_id,note_id) DO UPDATE SET value=$3'
export const dropVote = 'DELETE FROM votes WHERE user_id=$1 AND note_id=$2'
