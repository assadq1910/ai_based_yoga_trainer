import React from 'react'

import './PoseTile.css'

import Figure from '../Figure/Figure'
import { toSeconds } from '../../utils/format'

// The picture and caption for one pose. The parent decides whether it is a link or a choice.
export default function PoseTile({ pose, best, selected = false }) {
  return (
    <span className={`pose-tile ${selected ? 'is-selected' : ''}`}>
      <span className="pose-tile-stage">
        <span className="pose-tile-sun" />
        <Figure poseId={pose.id} lit={selected} />
      </span>
      <span className="pose-tile-name">{pose.name}</span>
      <span className="pose-tile-best">{best ? `Best ${toSeconds(best)} s` : pose.focus}</span>
    </span>
  )
}
