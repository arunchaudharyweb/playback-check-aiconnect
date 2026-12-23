import React, {useState, useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {AiConnect} from '@tensorpass/aiconnect'
import {AiConnectProvider, ConnectButton, useAiChat} from '@tensorpass/aiconnect-react'
import '@tensorpass/aiconnect-react/styles.css'
import {check, traces, prompt} from './check.mjs'

const siteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY
const client = siteKey ? new AiConnect({siteKey}) : null

function Explanation({trace}) {
  const {connected, turns, send, stop, busy, error} = useAiChat({
    system: 'Explain the supplied local playback result in two short sentences. Offset is milliseconds after Play. Valid window is 0 to 2000 inclusive. Suggest one safe next diagnostic. Never assume a root cause or change the verdict.'
  })
  useEffect(() => () => stop(), [stop])
  if (!connected) return <ConnectButton/>
  return <>
    <button onClick={() => busy ? stop() : void send(prompt(trace))}>
      {busy ? 'Stop' : 'Explain with AI Connect'}
    </button>
    {error && <p role="alert">{error}</p>}
    <p aria-live="polite">{turns.at(-1)?.answer}</p>
  </>
}

function App() {
  const [name, select] = useState('Silent speaker')
  const trace = traces[name]
  const [result, reason] = check(trace)
  return <>
    <small>PLAYBACK CHECK / SIMULATED AUDIO</small>
    <h1>Did the speaker play?</h1>
    <label>Choose a trace
      <select value={name} onChange={e => select(e.target.value)}>
        {Object.keys(traces).map(key => <option key={key}>{key}</option>)}
      </select>
    </label>
    <dl>
      <dt>Voice response</dt><dd>“{trace.spoken}”</dd>
      <dt>Speaker state</dt><dd>{trace.state ?? 'Unavailable'}</dd>
      <dt>Time from command</dt><dd>{trace.sample === null ? '—' : (trace.sample - trace.request) + ' ms'}</dd>
    </dl>
    <section aria-live="polite"><h2>{result}</h2>{reason}</section>
    <p>The device reading determines the result. AI can explain the evidence.</p>
    <details><summary>Preview the synthetic data for AI</summary><pre>{JSON.stringify(JSON.parse(prompt(trace)), null, 2)}</pre></details>
    <section>
      {client ? <AiConnectProvider client={client} locale="en">
        {/* Remount to prevent one trace's reply from appearing under another. */}
        <Explanation key={name} trace={trace}/>
      </AiConnectProvider> : 'Offline mode · Add a TensorPass site key to enable explanations.'}
    </section>
  </>
}
createRoot(document.getElementById('app')).render(<App/>)
