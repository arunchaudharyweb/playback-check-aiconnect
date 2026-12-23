// Synthetic traces. All times use the same monotonic clock, in milliseconds.
const base = {request: 1000, sample: 1250, spoken: 'Playing', state: 'playing'}
export const traces = {
  'Silent speaker': {...base, state: 'paused'},
  'Normal playback': base,
  'Stale reading': {...base, sample: 900},
  'No telemetry': {...base, state: null, sample: null},
  'Delayed response': {...base, sample: 4200}
}

export function check({request, sample, state}) {
  // A cached value or one that arrived too late cannot verify this command.
  if (![request, sample].every(Number.isFinite) || !['playing', 'paused'].includes(state))
    return ['Unknown', 'No valid playback reading. Poll the speaker again.']
  if (sample < request || sample - request > 2000)
    return ['Unknown', 'The reading falls outside the two-second observation window.']
  return state === 'playing'
    ? ['Confirmed', 'The device reported playback within two seconds.']
    : ['Mismatch', 'The device was paused at sampling time. Recheck before retrying.']
}

// Send only the fields the explanation needs, never the whole event object.
export function prompt(trace) {
  const {spoken, state, request, sample} = trace
  const offsetMs = sample === null ? null : sample - request
  return JSON.stringify({command: 'Play', spoken, state, offsetMs, result: check(trace)[0]})
}
