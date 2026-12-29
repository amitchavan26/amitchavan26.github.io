import { useEffect, useRef } from 'react'

export default function useTilt(degrees) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    const motion = window.matchMedia(
      '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))'
    )
    let frame

    function reset() {
      cancelAnimationFrame(frame)
      element.style.removeProperty('--pitch')
      element.style.removeProperty('--yaw')
    }

    function move({ pointerType, clientX, clientY }) {
      if (pointerType !== 'mouse' || !motion.matches) return reset()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect()
        const x = (clientX - box.left) / box.width - 0.5
        const y = (clientY - box.top) / box.height - 0.5
        element.style.setProperty('--pitch', `${-2 * y * degrees}deg`)
        element.style.setProperty('--yaw', `${2 * x * degrees}deg`)
      })
    }

    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', reset)
    element.addEventListener('pointercancel', reset)
    motion.addEventListener('change', reset)
    window.addEventListener('blur', reset)
    return () => {
      reset()
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      element.removeEventListener('pointercancel', reset)
      motion.removeEventListener('change', reset)
      window.removeEventListener('blur', reset)
    }
  }, [degrees])

  return ref
}
