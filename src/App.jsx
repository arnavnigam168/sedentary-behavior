import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <Home />
      </main>
    </div>
  )
}
