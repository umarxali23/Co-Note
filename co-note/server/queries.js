export const feed = (sort) => `
SELECT n.id, n.title, n.body, n.topic, n.type, n.created_at, u.name AS author, c.code AS course,
  COALESCE(SUM(v.value),0)::int AS score,
  COALESCE(MAX(v.value) FILTER (WHERE v.user_id=$1),0) AS mine
FROM notes n
JOIN users u ON u.id=n.user_id
JOIN courses c ON c.id=n.course_id
LEFT JOIN votes v ON v.note_id=n.id
WHERE $2::int IS NULL OR n.course_id=$2
GROUP BY n.id, u.name, c.code
ORDER BY ${sort === 'top' ? 'score DESC,' : ''} n.created_at DESC`

export const addUser = 'INSERT INTO users (name,email,password) VALUES ($1,$2,$3) RETURNING id,name'
export const findUser = 'SELECT * FROM users WHERE email=$1'
export const courses = 'SELECT * FROM courses ORDER BY code'
export const addNote = 'INSERT INTO notes (user_id,course_id,topic,type,title,body) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id'
export const setVote = 'INSERT INTO votes VALUES ($1,$2,$3) ON CONFLICT (user_id,note_id) DO UPDATE SET value=$3'
export const dropVote = 'DELETE FROM votes WHERE user_id=$1 AND note_id=$2'
