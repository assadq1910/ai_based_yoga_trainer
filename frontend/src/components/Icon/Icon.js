import React from 'react'

const PATHS = {
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="M8 5.5v13l10.5-6.5z" />,
  sound: <path d="M4 10v4h3.5L12 18V6l-4.5 4H4zM15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" />,
  muted: <path d="M4 10v4h3.5L12 18V6l-4.5 4H4zM16 9.5l5 5M21 9.5l-5 5" />
}

export default function Icon({ name }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
