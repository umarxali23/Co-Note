export const text = (...v) => v.every((x) => typeof x === 'string' && x.trim())
export const fail = (res, code, error) => res.status(code).json({ error })
