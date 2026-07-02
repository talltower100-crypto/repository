import { useEffect, useRef, useState } from 'react'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><'

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)]
}

interface ScrambleTextProps {
  text: string
  isHovered: boolean
  className?: string
}

const FRAME_INTERVAL_MS = 25
const FRAMES_PER_CHAR = 4

export default function ScrambleText({ text, isHovered, className }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text)
  const frameRef = useRef(0)
  const intervalRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!isHovered) {
      window.clearInterval(intervalRef.current)
      setDisplay(text)
      frameRef.current = 0
      return
    }

    const totalFrames = text.length * FRAMES_PER_CHAR + 4
    frameRef.current = 0

    intervalRef.current = window.setInterval(() => {
      const frame = frameRef.current
      const decodedCount = Math.floor(frame / FRAMES_PER_CHAR)

      const next = text
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' '
          return i < decodedCount ? char : randomChar()
        })
        .join('')

      setDisplay(next)
      frameRef.current += 1

      if (frame >= totalFrames) {
        window.clearInterval(intervalRef.current)
        setDisplay(text)
      }
    }, FRAME_INTERVAL_MS)

    return () => window.clearInterval(intervalRef.current)
  }, [isHovered, text])

  return <span className={className}>{display}</span>
}
