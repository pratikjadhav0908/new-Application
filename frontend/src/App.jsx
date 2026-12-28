import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import CameraApp from './component/NewYearSurprise'
import NewYearSurprise from './component/NewYearSurprise'

function App() {
  const [count, setCount] = useState(0)

  return (
    <NewYearSurprise/>
  )
}

export default App
