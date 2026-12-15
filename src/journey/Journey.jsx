import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import useJourneyScroll from './useJourneyScroll'
import poster from '../assets/victoria.webp'
import './journey.css'

const Flight = lazy(async () => {
  const probe = document.createElement('canvas').getContext('webgl2')
  if (!probe) throw new Error('WebGL 2 unavailable')
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  return import('./Flight')
})
class RendererBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Journey({ disabled = false, inspection, children }) {
  const [status, setStatus] = useState('loading')
  const scrollProgress = useRef(0)
  const progress = inspection?.progress ?? scrollProgress
  const meter = inspection?.meter
  const fallback = disabled || status === 'fallback'
  useJourneyScroll(scrollProgress, !inspection && !fallback)

  useEffect(() => {
    if (disabled || status !== 'loading') return
    const timer = setTimeout(() => setStatus('fallback'), 20000)
    return () => clearTimeout(timer)
  }, [disabled, status])

  return (
    <div className="flight" data-state={fallback ? 'fallback' : status} aria-hidden={!inspection}>
      <img className="poster" alt="Victoria Harbour skyline" src={poster} />
      {!fallback && <RendererBoundary onError={() => setStatus('fallback')}>
        <Suspense fallback={null}>
          <Flight progress={progress} meter={meter} onStatus={setStatus} />
        </Suspense>
      </RendererBoundary>}
      {children}
    </div>
  )
}
