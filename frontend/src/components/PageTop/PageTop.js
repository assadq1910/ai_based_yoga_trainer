import React from 'react'

import './PageTop.css'

import DawnScene from '../DawnScene/DawnScene'

// The banner of the text pages: the same shoreline as the rest of the app, title in the sky.
export default function PageTop({ title, poseId, action, children }) {
  return (
    <div className="page-top">
      <DawnScene className="page-scene" poseId={poseId} rise={0.62} lit />
      <div className="page-title">
        <h1>{title}</h1>
        <p>{children}</p>
        {action}
      </div>
    </div>
  )
}
