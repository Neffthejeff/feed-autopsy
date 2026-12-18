import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startCount } from './lib/count'

startCount()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
