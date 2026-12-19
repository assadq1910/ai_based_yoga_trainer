import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import Live from './Live'
import Setup from './Setup'
import { GOALS, POSES, getPose } from '../../utils/data/poses'
import { loadModels } from '../../utils/pose/models'
import { readBests, readSetting, writeSetting } from '../../utils/storage'
import usePageTitle from '../../utils/usePageTitle'

const readGoal = () => {
  const saved = readSetting('goal', 30)
  return GOALS.includes(saved) ? saved : 30
}

export default function Yoga() {
  const [params, setParams] = useSearchParams()
  const pose = getPose(params.get('pose')) || POSES[0]
  const [live, setLive] = useState(false)
  const [goal, setGoal] = useState(readGoal)
  const [sound, setSound] = useState(() => readSetting('sound', true) !== false)
  const [bests, setBests] = useState(readBests)
  const [result, setResult] = useState(null)

  usePageTitle(live ? pose.name : 'Choose a pose')

  // Start fetching the models while the instructions are being read. If this fails, the session
  // screen tries again and reports the problem there.
  useEffect(() => {
    loadModels().catch(() => {})
  }, [])

  if (live) {
    return (
      <Live
        pose={pose}
        goal={goal}
        sound={sound}
        onSoundChange={(value) => {
          setSound(value)
          writeSetting('sound', value)
        }}
        onEnd={(summary) => {
          setResult(summary)
          setBests(readBests())
          setLive(false)
          window.scrollTo(0, 0)
        }}
      />
    )
  }

  return (
    <Setup
      pose={pose}
      onPoseChange={(id) => {
        setResult(null)
        setParams({ pose: id }, { replace: true })
      }}
      goal={goal}
      onGoalChange={(value) => {
        setGoal(value)
        writeSetting('goal', value)
      }}
      bests={bests}
      result={result}
      onStart={() => {
        setResult(null)
        setLive(true)
        window.scrollTo(0, 0)
      }}
    />
  )
}
