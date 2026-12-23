# Playback Check

A voice assistant says “Playing” but the speaker is still paused. Which signal should the app trust?

This mobile-friendly React demo compares five synthetic traces. A local rule decides the result. TensorPass AI Connect lets a visitor ask their own AI to explain that result. The model has no control over playback or the verdict.

## Run locally

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. The default mode requires no account. Try **Silent speaker**, then **Stale reading**. Both have the same spoken acknowledgment. Only the first has current evidence that contradicts it.

## Enable the optional explanation

1. Register your development origin with [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).
2. Put `VITE_TENSORPASS_SITE_KEY=your_public_site_key` in .env.local and restart Vite. Only use a browser site key. Never put private provider keys in a client bundle.
3. Use a supported browser with AI Wallet. Connect an account, review the synthetic fields under the preview and choose **Explain with AI Connect**. This uses your connected plan. The explanation can be stopped.

The SDK integration uses AiConnectProvider, ConnectButton and useAiChat. Changing traces unmounts the previous chat and stops its request. The local check remains available without a wallet.

## Verification and limits

Run `npm test` for eight checks covering the five scenarios, inclusive timing boundaries, unsupported states and an allowlist of event fields. Run `npm run build` for the production bundle. These checks do not test a live wallet or model.

The two-second window is illustrative. A paused reading is a mismatch at the sample time, not proof that playback never started. A real device integration would also need command IDs, a shared time base and handling for out-of-order events. No real audio, device records or employer code are used.
