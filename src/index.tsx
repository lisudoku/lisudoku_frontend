import React from 'react'
import ReactDOM from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App'
import { parseISO, differenceInDays } from 'date-fns/esm'
import { registerSW } from 'virtual:pwa-register'
import { sendHbAlert } from './components/HoneybadgerProvider'

if (import.meta.env.PROD) {
  console.log('lisudoku is open source! https://github.com/orgs/lisudoku/repositories')
  console.debug = () => {}
  console.log = () => {}
  console.info = () => {}
}

registerSW()

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Download puzzle data for offline play
// Should always hit the cache except when the cache expires
// Might be better with background operations, but whatever
// https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation
// Only run this every 10 days
const LS_KEY = 'lisudokuLastDownload'

let lastDownloadStr: string | null = null
try {
  lastDownloadStr = localStorage.getItem(LS_KEY)
} catch {
  // localStorage may be unavailable (e.g. Safari with cookies disabled)
}

if (!lastDownloadStr || differenceInDays(new Date(), parseISO(lastDownloadStr)) >= 10) {
  axios.post('/puzzles/download')
    .then(() => {
      try {
        localStorage.setItem(LS_KEY, new Date().toISOString())
      } catch {
        // localStorage may be unavailable (e.g. Safari with cookies disabled)
      }
    })
    .catch(() => {
      sendHbAlert({ name: 'Puzzle download failed' })
    })
}
