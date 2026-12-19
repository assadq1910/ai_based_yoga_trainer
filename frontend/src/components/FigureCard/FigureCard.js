import React from 'react'

import './FigureCard.css'

import Figure from '../Figure/Figure'

// A reference figure with a heading and a short text. Use inside a "figure-cards" list.
export default function FigureCard({ title, children, ...figure }) {
  return (
    <li>
      <div className={`figure-stage ${figure.lit ? 'is-lit' : ''}`}><Figure {...figure} /></div>
      <h3>{title}</h3>
      <p>{children}</p>
    </li>
  )
}
