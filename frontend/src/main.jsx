// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import App from './App.jsx'  <-- Comment this out
import './index.css'

import ShopDashboard from './ShopDashboard.jsx' // <-- Add this

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopDashboard />
  </StrictMode>,
)