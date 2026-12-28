import '@jbcazaux/robe-ui/tokens.css'
import '@jbcazaux/robe-ui/tokens.dark.css'
import '@jbcazaux/robe-ui/fonts.css'
import '@jbcazaux/robe-ui/layout.css'
import '@jbcazaux/robe-ui/layout-shell.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
