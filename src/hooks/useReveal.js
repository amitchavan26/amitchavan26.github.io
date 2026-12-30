import { useEffect, useRef, useState } from 'react'

export default function useReveal(options = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    // Only hide elements that start below the initial viewport
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92) {
      setVisible(true)
      return
    }

    setVisible(false)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px', ...options }
    )
    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return [ref, visible]
}
