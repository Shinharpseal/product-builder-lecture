# AI Navigator

AI Navigator helps turn a goal into a small, user-led action plan. It does not
call an AI service: there are no AI API keys, paid inference integrations, or
application-owned AI servers.

## How it works

1. Enter a goal and copy the prepared prompt.
2. Open Gemini or ChatGPT yourself, submit the prompt, and copy its response.
3. Paste the response into AI Navigator to turn each non-empty line into a
   step-by-step guide.

The AI response is handled in the current browser session and is not sent to an
AI service by this app. AI service availability, account requirements, and
usage limits are managed by the selected service.

This React website is a manual handoff prototype. Browser security does not let
it read another app's screen or display an Android system overlay; those
capabilities would require a separate native Android app and explicit user
permissions.

## Development

```sh
npm install
npm start
```

Run tests and create a production build with:

```sh
npm test -- --run
npm run build
```
