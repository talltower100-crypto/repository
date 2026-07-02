import { useEffect, useRef, useState } from 'react'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><'

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)]
}

interface ScrambleInProps {
  text: string
  scrollProgress: number
  delay?: number
  trigger: boolean
}

const IN_DURATION = 900
const OUT_DURATION = 700
const SCROLL_THRESHOLD = 0.015

export default function ScrambleIn({ text, scrollProgress, delay = 0, trigger }: ScrambleInProps) {
  const [display, setDisplay] = useState(() => text.replace(/[^ ]/g, ' '))
  const [opacity, setOpacity] = useState(1)
  const hasRunInRef = useRef(false)
  const hasRunOutRef = useRef(false)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!trigger || hasRunInRef.current || scrollProgress >= SCROLL_THRESHOLD) return
    hasRunInRef.current = true

    const timeoutId = window.setTimeout(() => {
      const start = performance.now()

      const step = (now: number) => {
        const elapsed = now - start
        const next = text
          .split('')
          .map((char, i) => {
            if (char === ' ') return ' '
            const threshold = (i / text.length) * IN_DURATION + IN_DURATION * 0.15
            return elapsed >= threshold ? char : randomChar()
          })
          .join('')

        setDisplay(next)

        if (elapsed < IN_DURATION) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          setDisplay(text)
        }
      }

      rafRef.current = requestAnimationFrame(step)
    }, delay)

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(rafRef.current)
    }
  }, [trigger, scrollProgress, text, delay])

  useEffect(() => {
    if (scrollProgress <= SCROLL_THRESHOLD || hasRunOutRef.current || !hasRunInRef.current) return
    hasRunOutRef.current = true

    const start = performance.now()

    const step = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / OUT_DURATION)
      setOpacity(1 - t)

      if (t < 1) rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [scrollProgress])

  return (
    <span style={{ opacity, display: 'inline-block' }} aria-label={text}>
      {display}
    </span>
  )
}
