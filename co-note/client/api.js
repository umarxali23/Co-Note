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

export const readImage = (file) => new Promise((done) => {
  const reader = new FileReader()
  reader.onload = () => done(reader.result)
  reader.readAsDataURL(file)
})

export async function download(path, name) {
  const res = await fetch('/api' + path, { headers: { Authorization: 'Bearer ' + localStorage.token } })
  if (!res.ok) throw new Error((await res.json()).error)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(await res.blob())
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export const fields = (e) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.target))
}
