import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { AppProviders } from './AppProviders'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element is missing from index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders>
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </AppProviders>
  </StrictMode>,
)
