import { useEffect } from 'react'
import Lenis from 'lenis'

function isDesktop() {
  const ua = window.navigator.userAgent
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobi/i.test(ua)
  return !isMobileUA && window.innerWidth >= 768
}

export default function useLenis() {
  useEffect(() => {
    if (!isDesktop()) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    })

    let rafId = requestAnimationFrame(raf)

    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])
}
