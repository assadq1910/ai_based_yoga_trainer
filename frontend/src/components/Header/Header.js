import React from 'react'
import { Link, NavLink } from 'react-router-dom'

import './Header.css'

export default function Header() {
  return (
    <header className="header">
      <a className="skip-link" href="#main">Skip to content</a>
      <Link to="/" className="brand">
        <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M6 21a10 10 0 0 1 20 0z" fill="currentColor" />
          <path d="M1 21h30M8 25.5h16M12 30h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>AI Yoga Trainer</span>
      </Link>
      <nav className="nav" aria-label="Main">
        <NavLink to="/tutorials">Guide</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/start">Start</NavLink>
      </nav>
    </header>
  )
}
