import React from 'react'
import './Navbar.css'
import navlogo from '../../assets/nav-logo.svg'
import navProfile from '../../assets/nav-profile.svg'
 
const Navbar = ({ isLoggedIn, onLogout }) => {
  return (
    <div className='navbar'>
        <img src={navlogo} alt="" className="nav-logo" />
        <div className='navbar-actions'>
          {isLoggedIn ? (
            <button className='navbar-logout' onClick={onLogout}>Logout</button>
          ) : null}
        </div>
    </div>
  )
}

export default Navbar