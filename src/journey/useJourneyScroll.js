import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Distances along the Stage A curve. Skills splits the descent into Mong Kok.
const stops = [
  ['arrival', 0], ['work', .25], ['about', .5],
  ['skills', .625], ['contributions', .75], ['contact', 1],
]

export default function useJourneyScroll(progress, enabled) {
  useGSAP(() => {
    if (!enabled) return
    const sections = stops.map(([id]) => document.getElementById(id))
    const clock = { fraction: 0 }
    let offsets = []
    let max = 0

    function sample(scroll) {
      const next = offsets.findIndex(offset => offset > scroll)
      if (next <= 0) {
        progress.current = next === 0 ? 0 : 1
        return
      }
      const previous = next - 1
      progress.current = gsap.utils.mapRange(
        offsets[previous], offsets[next], stops[previous][1], stops[next][1], scroll,
      )
    }

    function measure() {
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      max = ScrollTrigger.maxScroll(window)
      offsets = sections.map(section => {
        const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0
        const top = section.getBoundingClientRect().top + window.scrollY
        return gsap.utils.clamp(0, max, Math.round(top - padding - margin))
      })
      offsets[0] = 0
      sample(window.scrollY)
    }

    measure()
    gsap.to(clock, {
      fraction: 1,
      ease: 'none',
      onUpdate: () => sample(clock.fraction * max),
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: true,
        onRefresh: measure,
      },
    })

    // Coalesce accordion animation frames into one refresh after layout settles.
    let timer
    let disposed = false
    function scheduleRefresh() {
      if (disposed) return
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 100)
    }
    const observer = new ResizeObserver(scheduleRefresh)
    sections.forEach(section => observer.observe(section))
    observer.observe(document.body)
    document.fonts.ready.then(scheduleRefresh)
    document.fonts.addEventListener('loadingdone', scheduleRefresh)
    return () => {
      disposed = true
      clearTimeout(timer)
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', scheduleRefresh)
    }
  }, { dependencies: [enabled, progress], revertOnUpdate: true })
}
