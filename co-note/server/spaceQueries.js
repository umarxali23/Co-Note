const access = 'SELECT id FROM spaces WHERE user_id=$1 UNION SELECT space_id FROM space_members WHERE user_id=$1'
const shared = `SELECT t.id FROM threads t WHERE t.space_id IN (${access})`
const owned = 'SELECT t.id FROM threads t JOIN spaces s ON s.id=t.space_id WHERE s.user_id=$1'
const poster = 'COALESCE(e.user_id, s.user_id)'

export const spaces = `
SELECT s.id, s.name, s.code, s.user_id=$1 AS owner,
  (SELECT name FROM users WHERE id=s.user_id) AS owner_name,
  (SELECT COUNT(*)+1 FROM space_members m WHERE m.space_id=s.id)::int AS members,
  COALESCE(json_agg(json_build_object('id',t.id,'name',t.name) ORDER BY t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS threads
FROM spaces s
LEFT JOIN threads t ON t.space_id=s.id
WHERE s.id IN (${access})
GROUP BY s.id
ORDER BY s.id`
export const addSpace = `
WITH s AS (INSERT INTO spaces (user_id,name) VALUES ($1,$2) RETURNING id),
t AS (INSERT INTO threads (space_id,name) SELECT id, 'General' FROM s RETURNING id, space_id)
SELECT space_id AS id, id AS thread FROM t`
export const renameSpace = 'UPDATE spaces SET name=$3 WHERE user_id=$1 AND id=$2'
export const renameThread = `UPDATE threads SET name=$3 WHERE id=$2 AND id IN (${owned})`
export const dropSpace = 'DELETE FROM spaces WHERE user_id=$1 AND id=$2'
export const addThread = 'INSERT INTO threads (space_id,name) SELECT id, $3::text FROM spaces WHERE user_id=$1 AND id=$2 RETURNING id'
export const dropThread = `DELETE FROM threads WHERE id=$2 AND id IN (${owned})`
export const entries = `
SELECT e.id, e.thread_id, e.body, e.image, e.file_name, e.file_size, e.saved, e.note_id, e.created_at, u.name AS author, c.title AS course,
  (SELECT name FROM users WHERE id=${poster}) AS poster,
  (${poster}=$1 OR s.user_id=$1) AS removable,
  ${poster}=$1 AS own,
  (SELECT COALESCE(SUM(value),0)::int FROM votes WHERE note_id=n.id) AS score
FROM entries e
JOIN threads t ON t.id=e.thread_id
JOIN spaces s ON s.id=t.space_id
LEFT JOIN notes n ON n.id=e.note_id
LEFT JOIN users u ON u.id=n.user_id
LEFT JOIN courses c ON c.id=n.course_id
WHERE s.id IN (${access}) AND s.id=$2
ORDER BY e.id`
export const addEntry = `INSERT INTO entries (thread_id,body,image,user_id,file_name,file_mime,file_size,file_data) SELECT id, $3::text, $4::text, $1::int, $5::text, $6::text, $7::int, $8::bytea FROM threads WHERE id=$2 AND id IN (${shared}) RETURNING id`
export const saveNote = `
INSERT INTO entries (thread_id,body,saved,note_id,user_id)
SELECT t.id, n.title || E'\\n\\n' || n.body, true, n.id, $1::int FROM threads t, notes n
WHERE t.id=$2 AND n.id=$3 AND t.id IN (${shared}) RETURNING id`
export const editEntry = `UPDATE entries SET body=$3 WHERE id=$2 AND NOT saved AND (image IS NOT NULL OR file_name IS NOT NULL OR $3<>'') AND COALESCE(user_id, (SELECT s.user_id FROM threads t JOIN spaces s ON s.id=t.space_id WHERE t.id=entries.thread_id))=$1`
export const dropEntry = `DELETE FROM entries WHERE id=$2 AND (COALESCE(user_id, (SELECT s.user_id FROM threads t JOIN spaces s ON s.id=t.space_id WHERE t.id=entries.thread_id))=$1 OR thread_id IN (${owned}))`
export const findSpace = 'SELECT id, user_id FROM spaces WHERE code=$1'
export const joinSpace = 'INSERT INTO space_members VALUES ($2,$1) ON CONFLICT DO NOTHING'
export const leaveSpace = 'DELETE FROM space_members WHERE user_id=$1 AND space_id=$2'
export const fileOf = `SELECT e.file_name, e.file_mime, e.file_data FROM entries e WHERE e.id=$2 AND e.file_data IS NOT NULL AND e.thread_id IN (${shared})`
