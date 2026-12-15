import { useRef, useState } from 'react'
import { useSystemReducedMotion } from '../components/common/useReducedMotion'
import Journey from './Journey'
import './preview.css'
const stops = ['Victoria Harbour', 'Kowloon waterfront', 'Nathan Road', 'Mong Kok', 'Sai Yeung Choi Street']

export default function Preview() {
  const reduced = useSystemReducedMotion()
  const [percent, setPercent] = useState(0)
  const progress = useRef(0)
  const meter = useRef(null)
  function move(value) {
    progress.current = value / 100
    setPercent(value)
  }

  return (
    <Journey disabled={reduced} inspection={{ progress, meter }}>
      <div className="flight-title">
        <h1>Hong Kong <span lang="zh-HK">香港</span></h1>
        <output ref={meter}>{reduced ? 'Static harbour' : 'Preparing scene…'}</output>
      </div>
      {import.meta.env.DEV && <section className="flight-controls">
        <label htmlFor="distance">{stops[Math.round(percent / 25)]} · {percent}%</label>
        <input id="distance" type="range" min="0" max="100" step="0.1"
          aria-label="Camera distance" value={percent} onChange={event => move(event.target.valueAsNumber)} />
        <div>{stops.map((stop, index) => <button key={stop} title={stop}
          aria-pressed={percent === index * 25} onClick={() => move(index * 25)}>{index * 25}%</button>)}</div>
      </section>}
    </Journey>
  )
}
