import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))
if (import.meta.env.DEV && new URLSearchParams(location.search).get('journey') === 'slider') {
  import('./journey/Preview.jsx').then(({ default: Preview }) => {
    root.render(<StrictMode><Preview /></StrictMode>)
  }).catch(() => root.render(<App />))
} else {
  root.render(<StrictMode><App /></StrictMode>)
}
