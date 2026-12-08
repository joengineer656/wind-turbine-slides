import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Poster from './deck'
import { V1 } from './deck/look'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Poster def={V1} />
  </StrictMode>,
)
