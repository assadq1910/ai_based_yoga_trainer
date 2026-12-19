// Rounds down, so the clock never shows a second that has not been held yet.
export const toSeconds = (milliseconds) => (Math.floor(milliseconds / 100) / 10).toFixed(1)
