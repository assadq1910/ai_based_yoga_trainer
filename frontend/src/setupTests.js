import '@testing-library/jest-dom'

// jsdom has neither a canvas nor a scrollable window. The app copes without both.
window.HTMLCanvasElement.prototype.getContext = () => null
window.scrollTo = () => {}
