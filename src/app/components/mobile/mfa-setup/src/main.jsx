import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { applyPlatform } from '../../assets/platform'
import '../../assets/colors.css'
import '../../assets/main.css'
import '../../assets/mobile.css'
import './mfa.css'
// Last, so it can override the app's own styles (see customers/main.jsx).
import '../../assets/android.css'

applyPlatform()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
