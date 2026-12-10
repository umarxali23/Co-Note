const mine = 'SELECT t.id FROM threads t JOIN spaces s ON s.id=t.space_id WHERE s.user_id=$1'

export const spaces = `
SELECT s.id, s.name,
  COALESCE(json_agg(json_build_object('id',t.id,'name',t.name) ORDER BY t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS threads
FROM spaces s
LEFT JOIN threads t ON t.space_id=s.id
WHERE s.user_id=$1
GROUP BY s.id
ORDER BY s.id`
export const addSpace = 'INSERT INTO spaces (user_id,name) VALUES ($1,$2) RETURNING id'
export const dropSpace = 'DELETE FROM spaces WHERE user_id=$1 AND id=$2'
export const addThread = 'INSERT INTO threads (space_id,name) SELECT id, $3::text FROM spaces WHERE user_id=$1 AND id=$2 RETURNING id'
export const dropThread = `DELETE FROM threads WHERE id=$2 AND id IN (${mine})`
export const entries = `SELECT id, body, image, saved, note_id, created_at FROM entries WHERE thread_id=$2 AND thread_id IN (${mine}) ORDER BY id`
export const addEntry = `INSERT INTO entries (thread_id,body,image) SELECT id, $3::text, $4::text FROM threads WHERE id=$2 AND id IN (${mine}) RETURNING id`
export const saveNote = `
INSERT INTO entries (thread_id,body,saved,note_id)
SELECT t.id, n.title || E'\\n\\n' || n.body, true, n.id FROM threads t, notes n
WHERE t.id=$2 AND n.id=$3 AND t.id IN (${mine}) RETURNING id`
export const editEntry = `UPDATE entries SET body=$3 WHERE id=$2 AND NOT saved AND (image IS NOT NULL OR $3<>'') AND thread_id IN (${mine})`
export const dropEntry = `DELETE FROM entries WHERE id=$2 AND thread_id IN (${mine})`
