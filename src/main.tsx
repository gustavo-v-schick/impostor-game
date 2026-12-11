import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import baseStyles from './index.css?inline'
import catalogStyles from './catalog.css?inline'

// Keep the complete stylesheet in the same versioned bundle as the UI.
// This prevents a stale service worker or deployment from separating markup and CSS.
const stylesheet = document.createElement('style')
stylesheet.textContent = baseStyles + '\n' + catalogStyles
document.head.appendChild(stylesheet)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
