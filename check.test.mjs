import test from 'node:test'
import assert from 'node:assert/strict'
import {check, traces, prompt} from './check.mjs'

for (const [name, expected] of Object.entries({
  'Normal playback':'Confirmed', 'Silent speaker':'Mismatch',
  'Stale reading':'Unknown', 'No telemetry':'Unknown', 'Delayed response':'Unknown'
})) test(name, () => assert.equal(check(traces[name])[0], expected))

test('sampling window includes both endpoints', () => {
  for (const [sample, result] of [[999,'Unknown'],[1000,'Confirmed'],[3000,'Confirmed'],[3001,'Unknown']])
    assert.equal(check({...traces['Normal playback'], sample})[0], result)
})
test('never use an unknown device state as evidence', () => {
  assert.equal(check({...traces['Normal playback'], state:'buffering'})[0], 'Unknown')
})
test('wallet receives only observation fields and the local decision', () => {
  assert.deepEqual(JSON.parse(prompt({...traces['Silent speaker'], serial:'private'})),
    {command:'Play', spoken:'Playing', state:'paused', offsetMs:250, result:'Mismatch'})
})
