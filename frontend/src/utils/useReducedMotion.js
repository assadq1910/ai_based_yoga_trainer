import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'
const matches = () => Boolean(window.matchMedia && window.matchMedia(QUERY).matches)

export default function useReducedMotion() {
  const [reduced, setReduced] = useState(matches)

  useEffect(() => {
    if (!window.matchMedia) return undefined
    const query = window.matchMedia(QUERY)
    const update = () => setReduced(query.matches)
    // Older Safari only has addListener.
    if (!query.addEventListener) {
      query.addListener(update)
      return () => query.removeListener(update)
    }
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}
