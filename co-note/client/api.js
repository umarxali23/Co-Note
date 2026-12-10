export async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.token },
    body: body && JSON.stringify(body),
  })
  const data = await res.json()
  if (res.status === 401 && localStorage.token) {
    localStorage.clear()
    location.reload()
  }
  if (!res.ok) throw new Error(data.error)
  return data
}

export const fields = (e) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.target))
}
