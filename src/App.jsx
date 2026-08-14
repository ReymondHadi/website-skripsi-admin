import React, { useEffect, useState } from 'react'
import Navbar from './Components/Navbar/Navbar'
import Admin from './Pages/Admin/Admin'
import AdminLogin from './Components/AdminLogin/AdminLogin'

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const storedLogin = localStorage.getItem('admin-auth')
    if (storedLogin === 'true') {
      setIsLoggedIn(true)
    }
  }, [])

  const handleLogin = (username, password) => {
    if (username === 'admin' && password === 'admin123') {
      localStorage.setItem('admin-auth', 'true')
      setIsLoggedIn(true)
      return true
    }

    return false
  }

  const handleLogout = () => {
    localStorage.removeItem('admin-auth')
    setIsLoggedIn(false)
  }

  return (
    <div>
      <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} />
      {isLoggedIn ? <Admin /> : <AdminLogin onLogin={handleLogin} />}
    </div>
  )
}

export default App