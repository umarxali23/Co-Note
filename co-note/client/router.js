import { useEffect, useState } from 'react'

export const go = (path) => {
  history.pushState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
  scrollTo(0, 0)
}

export const coursePath = (code) => '/c/' + encodeURIComponent(code)
export const topicPath = (code, topic) => coursePath(code) + '/t/' + encodeURIComponent(topic)

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const update = () => setPath(location.pathname)
    addEventListener('popstate', update)
    return () => removeEventListener('popstate', update)
  }, [])
  return path
}

export const matches = (course, search) => {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  return clean(course.code + course.title).includes(clean(search))
}
