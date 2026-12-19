import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import './Home.css'

import DawnScene from '../../components/DawnScene/DawnScene'
import FigureCard from '../../components/FigureCard/FigureCard'
import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import Icon from '../../components/Icon/Icon'
import PoseTile from '../../components/PoseTile/PoseTile'
import { POSES } from '../../utils/data/poses'
import { readBests } from '../../utils/storage'
import usePageTitle from '../../utils/usePageTitle'
import useReducedMotion from '../../utils/useReducedMotion'

const MOVE_TIME = 1700
const HOLD_TIME = 4600

export default function Home() {
  usePageTitle()
  const reducedMotion = useReducedMotion()
  const [bests] = useState(readBests)
  const [index, setIndex] = useState(0)
  const [holding, setHolding] = useState(false)
  const [paused, setPaused] = useState(false)
  const pose = POSES[index]

  // The hero acts out a session: move into a pose, hold it while the sun rises, move on.
  useEffect(() => {
    if (paused || reducedMotion) return undefined
    const timer = setTimeout(() => {
      if (!holding) {
        setHolding(true)
        return
      }
      setHolding(false)
      setIndex((current) => (current + 1) % POSES.length)
    }, holding ? HOLD_TIME : MOVE_TIME)
    return () => clearTimeout(timer)
  }, [holding, index, paused, reducedMotion])

  const lit = holding || reducedMotion

  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <DawnScene
            className="hero-scene"
            poseId={pose.id}
            lit={lit}
            rise={lit ? 1 : 0}
            riseTime={lit ? '4.2s' : '1.5s'}
          />
          <div className="hero-copy">
            <h1>Hold the pose, raise the sun</h1>
            <p>
              A yoga trainer that runs in your browser. Your webcam tracks 17 points on your body,
              checks your pose and times how long you hold it.
            </p>
            <Link className="button" to="/start">Start a session</Link>
          </div>
          <div className="hero-caption">
            <p><strong>{pose.name}</strong> <span>{pose.sanskrit}</span></p>
            {!reducedMotion && (
              <button
                type="button"
                className="hero-pause"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Play the pose animation' : 'Pause the pose animation'}
              >
                <Icon name={paused ? 'play' : 'pause'} />
              </button>
            )}
          </div>
        </section>

        <section className="home-section" aria-labelledby="poses-title">
          <h2 id="poses-title">Choose from seven poses</h2>
          <ul className="lineup">
            {POSES.map((item) => (
              <li key={item.id}>
                <Link className="lineup-link" to={`/start?pose=${item.id}`}>
                  <PoseTile pose={item} best={bests[item.id]} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-section" aria-labelledby="how-title">
          <h2 id="how-title">What happens in a session</h2>
          <ol className="figure-cards">
            <FigureCard title="It finds your body" poseId="triangle" pointsOnly>
              A pose model marks 17 points, from your nose to your ankles, in every video frame.
            </FigureCard>
            <FigureCard title="It compares the shape" poseId="triangle">
              A small neural network checks those points against the pose you picked and gives a match score.
            </FigureCard>
            <FigureCard title="It times the hold" poseId="triangle" lit>
              At a 90% match your outline turns gold, the clock starts and the sun begins to climb. Let go and it stops.
            </FigureCard>
          </ol>
        </section>

        <section className="home-section privacy" aria-labelledby="privacy-title">
          <h2 id="privacy-title">Your video stays with you</h2>
          <p>
            Everything runs inside your browser. No video, photo or score is uploaded, and there is
            no account. Your best times are saved on this device only.
          </p>
        </section>
      </main>
      <Footer />
    </>
  )
}
