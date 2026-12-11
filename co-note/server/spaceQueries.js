const mine = 'SELECT t.id FROM threads t JOIN spaces s ON s.id=t.space_id WHERE s.user_id=$1'

export const spaces = `
SELECT s.id, s.name,
  COALESCE(json_agg(json_build_object('id',t.id,'name',t.name) ORDER BY t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS threads
FROM spaces s
LEFT JOIN threads t ON t.space_id=s.id
WHERE s.user_id=$1
GROUP BY s.id
ORDER BY s.id`
export const addSpace = `
WITH s AS (INSERT INTO spaces (user_id,name) VALUES ($1,$2) RETURNING id),
t AS (INSERT INTO threads (space_id,name) SELECT id, 'General' FROM s RETURNING id, space_id)
SELECT space_id AS id, id AS thread FROM t`
export const renameSpace = 'UPDATE spaces SET name=$3 WHERE user_id=$1 AND id=$2'
export const renameThread = `UPDATE threads SET name=$3 WHERE id=$2 AND id IN (${mine})`
export const dropSpace = 'DELETE FROM spaces WHERE user_id=$1 AND id=$2'
export const addThread = 'INSERT INTO threads (space_id,name) SELECT id, $3::text FROM spaces WHERE user_id=$1 AND id=$2 RETURNING id'
export const dropThread = `DELETE FROM threads WHERE id=$2 AND id IN (${mine})`
export const entries = `
SELECT e.id, e.thread_id, e.body, e.image, e.saved, e.note_id, e.created_at, u.name AS author, c.title AS course,
  (SELECT COALESCE(SUM(value),0)::int FROM votes WHERE note_id=n.id) AS score
FROM entries e
JOIN threads t ON t.id=e.thread_id
JOIN spaces s ON s.id=t.space_id
LEFT JOIN notes n ON n.id=e.note_id
LEFT JOIN users u ON u.id=n.user_id
LEFT JOIN courses c ON c.id=n.course_id
WHERE s.user_id=$1 AND s.id=$2
ORDER BY e.id`
export const addEntry = `INSERT INTO entries (thread_id,body,image) SELECT id, $3::text, $4::text FROM threads WHERE id=$2 AND id IN (${mine}) RETURNING id`
export const saveNote = `
INSERT INTO entries (thread_id,body,saved,note_id)
SELECT t.id, n.title || E'\\n\\n' || n.body, true, n.id FROM threads t, notes n
WHERE t.id=$2 AND n.id=$3 AND t.id IN (${mine}) RETURNING id`
export const editEntry = `UPDATE entries SET body=$3 WHERE id=$2 AND NOT saved AND (image IS NOT NULL OR $3<>'') AND thread_id IN (${mine})`
export const dropEntry = `DELETE FROM entries WHERE id=$2 AND thread_id IN (${mine})`
