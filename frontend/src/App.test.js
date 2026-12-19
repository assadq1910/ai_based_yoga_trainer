import { fireEvent, render, screen, within } from '@testing-library/react'

import App from './App'
import { POSES } from './utils/data/poses'

// The real models need a GPU and the real camera needs a person. Both are replaced here.
jest.mock('./utils/pose/models', () => ({ loadModels: () => new Promise(() => {}) }))

let mockCameraError = null
jest.mock('react-webcam', () => {
  const React = require('react')
  return {
    __esModule: true,
    default: React.forwardRef(function FakeWebcam({ onUserMedia, onUserMediaError }, ref) {
      React.useImperativeHandle(ref, () => ({ video: null }))
      React.useEffect(() => {
        if (mockCameraError) onUserMediaError(mockCameraError)
        else onUserMedia({ getVideoTracks: () => [] })
      }, [onUserMedia, onUserMediaError])
      return null
    })
  }
})

const visit = (path) => {
  window.history.pushState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  mockCameraError = null
  window.localStorage.clear()
})

test('the home page links to every pose', () => {
  visit('/')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hold the pose, raise the sun')
  expect(screen.getByRole('link', { name: 'Start a session' })).toHaveAttribute('href', '/start')
  POSES.forEach(({ id, name }) => {
    expect(screen.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', `/start?pose=${id}`)
  })
  expect(document.title).toBe('AI Yoga Trainer')
})

test('a pose can be opened from its link and changed', () => {
  visit('/start?pose=dog')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Downward dog')
  fireEvent.click(screen.getByRole('radio', { name: /^Cobra/ }))
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cobra')
  expect(screen.getByRole('button', { name: 'Start Cobra' })).toBeInTheDocument()
  expect(window.location.search).toBe('?pose=cobra')
})

test('an unknown pose falls back to the first one', () => {
  visit('/start?pose=headstand')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tree pose')
})

test('damaged saved settings are ignored', () => {
  window.localStorage.setItem('ai-yoga-trainer:goal', '"soon"')
  window.localStorage.setItem('ai-yoga-trainer:bests', '{"tree":"fast","dog":12340}')
  visit('/start')
  expect(screen.getByRole('radio', { name: '30 s' })).toBeChecked()
  expect(screen.getByRole('radio', { name: /^Tree pose/ }).closest('label')).not.toHaveTextContent('Best')
  expect(screen.getByRole('radio', { name: /^Downward dog/ }).closest('label')).toHaveTextContent('Best 12.3 s')
})

test('the hold goal is remembered', () => {
  const { unmount } = visit('/start')
  fireEvent.click(screen.getByRole('radio', { name: '60 s' }))
  unmount()
  visit('/start')
  expect(screen.getByRole('radio', { name: '60 s' })).toBeChecked()
})

test('a session can be started and ended', () => {
  visit('/start?pose=tree')
  fireEvent.click(screen.getByRole('button', { name: 'Start Tree pose' }))
  expect(screen.getByRole('status')).toHaveTextContent('Loading the pose model')
  fireEvent.click(screen.getByRole('button', { name: 'End session' }))
  expect(screen.getByRole('status')).toHaveTextContent('No hold was recorded for Tree pose.')
})

test('a blocked camera is explained and can be retried', () => {
  mockCameraError = Object.assign(new Error('denied'), { name: 'NotAllowedError' })
  visit('/start')
  fireEvent.click(screen.getByRole('button', { name: 'Start Tree pose' }))
  const alert = screen.getByRole('alert')
  expect(alert).toHaveTextContent('Camera access is blocked')
  mockCameraError = null
  fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Loading the pose model')
})

test('sound can be turned off and stays off', () => {
  visit('/start')
  fireEvent.click(screen.getByRole('button', { name: 'Start Tree pose' }))
  fireEvent.click(screen.getByRole('button', { name: 'Turn sound off' }))
  expect(screen.getByRole('button', { name: 'Turn sound on' })).toBeInTheDocument()
  expect(window.localStorage.getItem('ai-yoga-trainer:sound')).toBe('false')
})

test('the guide, about and not-found pages open', () => {
  const guide = visit('/tutorials')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Guide')
  guide.unmount()
  const about = visit('/about')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('About')
  expect(screen.getByRole('link', { name: 'source code' })).toHaveAttribute(
    'href',
    'https://github.com/assadq1910/ai_based_yoga_trainer'
  )
  about.unmount()
  visit('/nowhere')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found')
})
