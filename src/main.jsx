import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// No StrictMode: this app drives rAF loops, timers and an <audio> element through
// mount/unmount side effects, which StrictMode's double-invoke would run twice in dev.
createRoot(document.getElementById('root')).render(<App />)
