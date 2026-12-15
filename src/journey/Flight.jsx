import { memo, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { placeCamera } from './path'
import { buildCity, signText } from './city'

function World({ progress, meter, onStatus }) {
  const world = useRef(null)
  useEffect(() => {
    let alive = true
    document.fonts.load('700 64px "Noto Sans HK"', signText).then(() => {
      if (alive) world.current = buildCity()
    }).catch(() => onStatus('fallback'))
    return () => {
      alive = false
      world.current?.dispose()
      world.current = null
    }
  }, [onStatus])

  useFrame(({ camera, gl, clock }, delta) => {
    const city = world.current
    if (!city) return
    try {
      const distance = progress.current
      placeCamera(camera, distance)
      city.update(camera, clock.elapsedTime)
      gl.info.autoReset = false
      gl.info.reset()
      gl.render(city.scene, camera)
      if (!city.ready) {
        city.ready = true
        queueMicrotask(() => onStatus('ready'))
      }
      if (import.meta.env.DEV && gl.domElement.dataset.progress !== String(distance)) {
        gl.domElement.dataset.progress = String(distance)
      }
      if (import.meta.env.DEV && meter?.current) {
        if (city.distance !== distance) {
          city.distance = distance
          city.seconds = 0
          city.frames = 0
        } else {
          city.seconds += delta
          city.frames++
          if (city.seconds >= 1) {
            updateMeter(meter.current, Math.round(city.frames / city.seconds) + ' fps · ' +
              gl.info.render.calls + ' calls · ' + gl.getPixelRatio().toFixed(2) + '×')
            city.seconds = 0
            city.frames = 0
          }
        }
      }
    } catch (error) {
      console.error(error)
      onStatus('fallback')
    }
  }, 1)
  return null
}

export default memo(function Flight(props) {
  const [hidden, setHidden] = useState(document.hidden)
  const [compact, setCompact] = useState(window.innerWidth < 760)
  const { onStatus } = props
  const holder = useRef(null)
  useEffect(() => {
    const node = holder.current
    const fail = () => onStatus('fallback')
    node.addEventListener('webglcontextcreationerror', fail, true)
    const visibility = () => setHidden(document.hidden)
    const resize = () => setCompact(window.innerWidth < 760)
    node.addEventListener('webglcontextlost', fail, true)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('resize', resize)
    return () => {
      node.removeEventListener('webglcontextlost', fail, true)
      node.removeEventListener('webglcontextcreationerror', fail, true)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', resize)
    }
  }, [onStatus])
  return <div className="viewport" ref={holder} aria-hidden="true">
    <Canvas frameloop={hidden ? 'never' : 'always'} dpr={compact ? [0.75, 1] : [1, 1.5]}
      camera={{ fov: compact ? 75 : 60, near: .15, far: 950 }}
      gl={{ antialias: !compact, alpha: false }}>
      <World {...props} />
    </Canvas>
  </div>
})

function updateMeter(element, text) {
  element.textContent = text
}
