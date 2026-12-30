import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lib/install' // must load early so the install event is not missed
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
