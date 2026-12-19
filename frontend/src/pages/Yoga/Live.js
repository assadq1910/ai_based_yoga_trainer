import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Webcam from 'react-webcam'

import './Live.css'

import DawnScene from '../../components/DawnScene/DawnScene'
import Icon from '../../components/Icon/Icon'
import { drawFigure, measureUnit } from '../../utils/figure/drawFigure'
import { toSeconds } from '../../utils/format'
import { describe, judge } from '../../utils/pose/feedback'
import { LOCK_AT, createHold, createSettler, updateHold } from '../../utils/pose/holdTimer'
import { loadModels } from '../../utils/pose/models'
import { createChimes } from '../../utils/sound'
import { readBests, saveBest } from '../../utils/storage'

const VIDEO = { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }

const CAMERA_PROBLEMS = {
  NotAllowedError: ['Camera access is blocked', 'Allow the camera from the icon in your browser’s address bar, then try again.'],
  NotFoundError: ['No camera found', 'Connect a camera, then try again.'],
  NotReadableError: ['The camera is busy', 'Close any other app or tab that is using the camera, then try again.'],
  Disconnected: ['The camera stopped', 'Check that it is still connected and allowed, then try again.'],
  Insecure: ['The camera needs a secure address', 'Open this page over https, or on localhost, to use the camera.'],
  Other: ['The camera did not start', 'Reload the page. If that does not help, restart your browser.']
}

const MODEL_PROBLEM = ['The pose model did not load', 'Check your connection, then try again.']

const explainCamera = (error) => {
  if (window.isSecureContext === false) return CAMERA_PROBLEMS.Insecure
  return CAMERA_PROBLEMS[error && error.name] || CAMERA_PROBLEMS.Other
}

const START = { hold: createHold(), match: 0, message: '' }

export default function Live({ pose, goal, sound, onSoundChange, onEnd }) {
  const webcamRef = useRef(null)
  const overlayRef = useRef(null)
  const titleRef = useRef(null)
  const chimesRef = useRef(null)
  const holdRef = useRef(START.hold)
  const endedRef = useRef(false)
  const [previousBest] = useState(() => readBests()[pose.id] || 0)
  const [attempt, setAttempt] = useState(0)
  const [models, setModels] = useState(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [problem, setProblem] = useState(null)
  const [ratio, setRatio] = useState(16 / 9)
  const [hud, setHud] = useState(START)

  useEffect(() => {
    titleRef.current.focus({ preventScroll: true })
  }, [])

  // Phones dim the screen after a while without touch, which is exactly what a hold looks like.
  useEffect(() => {
    if (!navigator.wakeLock) return undefined
    let lock = null
    let finished = false
    // The browser drops the lock whenever the page is hidden, so ask again on return.
    const stayAwake = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then((granted) => {
        if (finished) granted.release()
        else lock = granted
      }).catch(() => {})
    }
    stayAwake()
    document.addEventListener('visibilitychange', stayAwake)
    return () => {
      finished = true
      document.removeEventListener('visibilitychange', stayAwake)
      if (lock) lock.release().catch(() => {})
    }
  }, [])

  // A layout effect still runs inside the click that opened the session. Safari only allows sound
  // that was started by a click.
  useLayoutEffect(() => {
    const chimes = createChimes()
    chimesRef.current = chimes
    return () => chimes.close()
  }, [])

  useEffect(() => {
    chimesRef.current.setMuted(!sound)
  }, [sound])

  useEffect(() => {
    let cancelled = false
    loadModels().then(
      (loaded) => !cancelled && setModels(loaded),
      () => !cancelled && setProblem(MODEL_PROBLEM)
    )
    return () => {
      cancelled = true
    }
  }, [attempt])

  // Leaving or closing the page in the middle of a hold still counts it. After "End session" the
  // result is final, so nothing more is saved.
  useEffect(() => {
    const save = () => {
      if (!endedRef.current) saveBest(pose.id, holdRef.current.longest)
    }
    document.addEventListener('visibilitychange', save)
    return () => {
      document.removeEventListener('visibilitychange', save)
      save()
    }
  }, [pose.id])

  const onCamera = useCallback((stream) => {
    stream.getVideoTracks().forEach((track) => {
      track.addEventListener('ended', () => {
        setCameraReady(false)
        setProblem(CAMERA_PROBLEMS.Disconnected)
      })
    })
    setCameraReady(true)
  }, [])

  const onCameraError = useCallback((error) => {
    setCameraReady(false)
    setProblem(explainCamera(error))
  }, [])

  useEffect(() => {
    if (!models || !cameraReady || problem) return undefined
    const settle = createSettler()
    const chimes = chimesRef.current
    let cancelled = false
    let frame = 0
    let lastVideoTime = -1
    models.reset()

    const showReading = (video, reading, warmth) => {
      const canvas = overlayRef.current
      const density = Math.min(window.devicePixelRatio || 1, 2)
      const scale = Math.max(1, (canvas.clientWidth * density) / video.videoWidth)
      const width = Math.round(video.videoWidth * scale)
      const height = Math.round(video.videoHeight * scale)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        setRatio(video.videoWidth / video.videoHeight)
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, video.videoWidth, video.videoHeight)
      if (!reading) return
      drawFigure(ctx, reading.points, {
        confidence: reading.confidence,
        unit: measureUnit(reading.points),
        fill: 0.16,
        warmth
      })
    }

    const step = async () => {
      const video = webcamRef.current && webcamRef.current.video
      if (video && video.videoWidth && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime
        let reading
        try {
          reading = await models.read(video)
        } catch (error) {
          if (!cancelled) setProblem(MODEL_PROBLEM)
          return
        }
        // React clears the refs a moment before it runs this effect's clean-up, so check both.
        if (cancelled || endedRef.current || !overlayRef.current) return

        const now = performance.now()
        const before = holdRef.current
        const verdict = judge(reading, pose)
        const hold = updateHold(before, verdict.match, now)
        const target = goal * 1000
        holdRef.current = hold

        if (hold.holding && !before.holding) chimes.lock()
        else if (!hold.holding && before.holding) chimes.release()
        else if (hold.holding && before.current < target && hold.current >= target) chimes.goal()
        else if (hold.holding && Math.floor(hold.current / 1000) > Math.floor(before.current / 1000)) chimes.tick()

        const goalReached = hold.holding && hold.current >= target
        const message = settle(
          describe(verdict, pose, { holding: hold.holding, goalReached }),
          now,
          hold.holding !== before.holding || goalReached
        )
        showReading(video, reading, hold.holding ? 1 : 0)
        setHud((last) => ({
          hold,
          message,
          // Eased, because the raw score jumps between frames.
          match: last.match + (verdict.match - last.match) * 0.35
        }))
      }
      if (!cancelled) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [models, cameraReady, problem, pose, goal])

  const retry = () => {
    setProblem(null)
    setCameraReady(false)
    setHud(START)
    setAttempt((value) => value + 1)
  }

  const end = () => {
    endedRef.current = true
    const { longest } = holdRef.current
    saveBest(pose.id, longest)
    onEnd({ pose, longest, isBest: longest > previousBest, best: Math.max(previousBest, longest) })
  }

  const { hold } = hud
  const best = Math.max(previousBest, hold.longest)
  const ready = Boolean(models && cameraReady && hud.message)
  const waiting = cameraReady
    ? 'Loading the pose model. This takes a few seconds.'
    : 'Waiting for the camera. Choose Allow if your browser asks.'

  return (
    <main className={`live ${hold.holding ? 'is-holding' : ''}`}>
      <div className="live-bar">
        <h1 ref={titleRef} tabIndex={-1}>{pose.name}</h1>
        <div className="live-actions">
          <button
            type="button"
            className="button is-quiet"
            aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
            onClick={() => onSoundChange(!sound)}
          >
            <Icon name={sound ? 'sound' : 'muted'} />
            <span className="live-sound-label">Sound {sound ? 'on' : 'off'}</span>
          </button>
          <button type="button" className="button is-quiet" onClick={end}>End session</button>
        </div>
      </div>

      <div className="live-main">
        <section className="mirror" style={{ '--ratio': ratio }} aria-label="Camera">
          <div className={`stage ${problem ? 'is-problem' : ''}`}>
            {problem ? (
              <div className="stage-problem" role="alert">
                <h2>{problem[0]}</h2>
                <p>{problem[1]}</p>
                <button type="button" className="button" onClick={retry}>Try again</button>
              </div>
            ) : (
              <>
                <Webcam
                  key={attempt}
                  ref={webcamRef}
                  className="stage-video"
                  videoConstraints={VIDEO}
                  onUserMedia={onCamera}
                  onUserMediaError={onCameraError}
                />
                <canvas ref={overlayRef} className="stage-video" aria-hidden="true" />
              </>
            )}
          </div>
          {!problem && (
            <p className={`stage-status ${ready ? '' : 'is-waiting'}`} role="status">
              {ready ? hud.message : waiting}
            </p>
          )}
        </section>

        <section className="readout" aria-label="Hold">
          <DawnScene
            className="readout-scene"
            poseId={pose.id}
            lit={hold.holding}
            rise={hold.holding ? Math.min(1, hold.current / (goal * 1000)) : 0}
            riseTime={hold.holding ? '0.3s' : '1.4s'}
          >
            <div className="altitude" aria-hidden="true">
              {[1, 2 / 3, 1 / 3, 0].map((share) => <span key={share}>{Math.round(goal * share)} s</span>)}
            </div>
          </DawnScene>
          <div className="readout-numbers">
            <p className={`clock ${hold.holding ? 'is-running' : ''}`}>
              <span className="clock-label">{hold.holding ? 'Holding' : hold.current ? 'Last hold' : 'Hold'}</span>
              <span className="clock-time">{toSeconds(hold.current)}<small>s</small></span>
            </p>
            <div className="match">
              <p>
                <span>Match</span>
                <span className="match-value">{Math.round(hud.match * 100)}%</span>
              </p>
              <div className="match-track" aria-hidden="true">
                <span className="match-fill" style={{ width: `${hud.match * 100}%` }} />
                <span className="match-mark" style={{ left: `${LOCK_AT * 100}%` }} />
              </div>
            </div>
            <p className="bests">
              <span>Goal <strong>{goal} s</strong></span>
              <span>Best <strong>{best ? `${toSeconds(best)} s` : 'none yet'}</strong></span>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
