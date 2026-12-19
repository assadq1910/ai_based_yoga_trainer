import React, { useEffect, useRef } from 'react'

import './Setup.css'

import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import PoseTile from '../../components/PoseTile/PoseTile'
import { GOALS, POSES } from '../../utils/data/poses'
import { toSeconds } from '../../utils/format'

function Result({ result }) {
  if (!result.longest) {
    return (
      <p className="setup-result" role="status">
        No hold was recorded for {result.pose.name}. Check the camera tip below and try again.
      </p>
    )
  }
  return (
    <p className="setup-result is-good" role="status">
      <strong>{result.pose.name}: {toSeconds(result.longest)} s.</strong>{' '}
      {result.isBest ? 'That is your new best.' : `Your best is ${toSeconds(result.best)} s.`}
    </p>
  )
}

export default function Setup({ pose, onPoseChange, goal, onGoalChange, bests, result, onStart }) {
  const lineupRef = useRef(null)

  // Bring the chosen pose into view on screens where the line-up scrolls sideways.
  useEffect(() => {
    const lineup = lineupRef.current
    const tile = lineup && lineup.querySelector(`[data-pose="${pose.id}"]`)
    if (!tile || lineup.scrollWidth <= lineup.clientWidth) return
    lineup.scrollLeft = tile.offsetLeft - (lineup.clientWidth - tile.clientWidth) / 2
  }, [pose.id])

  return (
    <>
      <Header />
      <main id="main" className="setup">
        {result && <Result result={result} />}

        <fieldset className="setup-poses">
          <legend>Choose a pose</legend>
          <div className="lineup" ref={lineupRef}>
            {POSES.map((item) => (
              <label key={item.id} className="setup-pose" data-pose={item.id}>
                <input
                  className="visually-hidden"
                  type="radio"
                  name="pose"
                  value={item.id}
                  checked={item.id === pose.id}
                  onChange={() => onPoseChange(item.id)}
                />
                <PoseTile pose={item} best={bests[item.id]} selected={item.id === pose.id} />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="setup-detail">
          <section className="setup-steps" aria-labelledby="pose-title">
            <h1 id="pose-title">{pose.name}</h1>
            <p className="setup-sanskrit">{pose.sanskrit}</p>
            <ol>
              {pose.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <p className="setup-caution">{pose.caution}</p>
          </section>

          <section className="setup-start" aria-label="Session settings">
            <fieldset>
              <legend>Hold goal</legend>
              <div className="setup-goal-options">
                {GOALS.map((seconds) => (
                  <label key={seconds}>
                    <input
                      className="visually-hidden"
                      type="radio"
                      name="goal"
                      value={seconds}
                      checked={seconds === goal}
                      onChange={() => onGoalChange(seconds)}
                    />
                    <span>{seconds} s</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="setup-tip">
              <strong>{pose.camera}</strong> Stand far enough back to fit your whole body in view.
            </p>
            <button type="button" className="button" onClick={onStart}>Start {pose.name}</button>
            <p className="setup-note">Your browser will ask to use the camera. Video never leaves this device.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
