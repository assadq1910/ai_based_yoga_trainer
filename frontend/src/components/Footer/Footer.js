import React from 'react'
import { Link } from 'react-router-dom'

import './Footer.css'

export const REPOSITORY = 'https://github.com/assadq1910/ai_based_yoga_trainer'

export default function Footer() {
  return (
    <footer className="footer">
      <p>AI Yoga Trainer, maintained by <a href="https://github.com/assadq1910">Assad Qureshi</a></p>
      <p className="footer-links">
        <Link to="/tutorials">Guide</Link>
        <Link to="/about">About and credits</Link>
        <a href={REPOSITORY}>Source code</a>
      </p>
    </footer>
  )
}
