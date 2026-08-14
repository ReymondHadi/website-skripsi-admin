import React, { useState } from 'react'
import './AdminLogin.css'

const AdminLogin = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const success = onLogin(credentials.username, credentials.password)

    if (!success) {
      setError('Invalid admin credentials. Please use admin / admin123.')
    } else {
      setError('')
    }
  }

  return (
    <div className='admin-login-page'>
      <div className='admin-login-card'>
        <h1>Admin Login</h1>
        <p className='admin-login-subtitle'>Access the admin dashboard</p>
        <form onSubmit={handleSubmit} className='admin-login-form'>
          <input
            name='username'
            type='text'
            placeholder='Username'
            value={credentials.username}
            onChange={handleChange}
            required
          />
          <input
            name='password'
            type='password'
            placeholder='Password'
            value={credentials.password}
            onChange={handleChange}
            required
          />
          {error ? <p className='admin-login-error'>{error}</p> : null}
          <button type='submit'>Login</button>
        </form>
      </div>
    </div>
  )
}

export default AdminLogin
