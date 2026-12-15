import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useSystemReducedMotion } from '../components/common/useReducedMotion'
import poster from '../assets/victoria.webp'
import './preview.css'

const Flight = lazy(async () => {
  const probe = document.createElement('canvas').getContext('webgl2')
  if (!probe) throw new Error('WebGL 2 unavailable')
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  return import('./Flight')
})
const stops = ['Victoria Harbour', 'Kowloon waterfront', 'Nathan Road', 'Mong Kok', 'Sai Yeung Choi Street']

class RendererBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Preview() {
  const reduced = useSystemReducedMotion()
  const [status, setStatus] = useState('loading')
  const [percent, setPercent] = useState(0)
  const progress = useRef(0)
  const meter = useRef(null)
  const fallback = reduced || status === 'fallback'
  const ready = !fallback && status === 'ready'

  useEffect(() => {
    if (reduced || status !== 'loading') return
    const timer = setTimeout(() => setStatus('fallback'), 20000)
    return () => clearTimeout(timer)
  }, [reduced, status])

  function move(value) {
    progress.current = value / 100
    setPercent(value)
  }

  return (
    <main className="flight" data-state={fallback ? 'fallback' : status}>
      <img className="poster" alt="Victoria Harbour skyline" src={poster} />
      {!fallback && <RendererBoundary onError={() => setStatus('fallback')}>
        <Suspense fallback={null}>
          <Flight progress={progress} meter={meter} onStatus={setStatus} />
        </Suspense>
      </RendererBoundary>}
      <div className="flight-title">
        <h1>Hong Kong <span lang="zh-HK">香港</span></h1>
        <output ref={meter}>{fallback ? 'Static harbour' : 'Preparing scene…'}</output>
      </div>
      {import.meta.env.DEV && ready && <section className="flight-controls">
        <label htmlFor="distance">{stops[Math.round(percent / 25)]} · {percent}%</label>
        <input id="distance" type="range" min="0" max="100" step="0.1"
          aria-label="Camera distance" value={percent} onChange={event => move(event.target.valueAsNumber)} />
        <div>{stops.map((stop, index) => <button key={stop} title={stop}
          aria-pressed={percent === index * 25} onClick={() => move(index * 25)}>{index * 25}%</button>)}</div>
      </section>}
    </main>
  )
}
