import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Poster from './deck'
import { V2 } from './deck/look-v2'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Poster def={V2} />
  </StrictMode>,
)
