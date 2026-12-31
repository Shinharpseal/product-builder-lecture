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

The website includes a manual handoff demo. The Chrome Manifest V3 extension
adds a side panel, user-selected page highlights, and on-demand local screen
capture with manual opaque rectangle and brush masking. Masking is applied
directly to the downloaded image, rather than using blur that might leave
details recoverable. It does not click or type into pages, read AI-site
responses, automatically detect sensitive data, or send captures anywhere. A
redacted image can be downloaded, then manually attached by the user to an AI
website. Site access is limited to the active tab after the user opens the
extension; browser-restricted pages are not supported.

The homepage also contains an interactive walkthrough simulation with manual
step controls and optional autoplay. Its browser, AI handoff, highlight, and
capture screens are illustrative only; they do not operate Chrome or contact an
AI service.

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

## Chrome extension development

1. Use Chrome 114 or newer, open `chrome://extensions`, and enable Developer mode.
2. Select **Load unpacked** and choose this repository's `extension/` folder.
3. Open an ordinary website, click the AI Navigator extension, and use the side
   panel to make a plan. The user must manually exchange prompts and responses
   with Gemini or ChatGPT.

The extension source is not included in the website's `dist/` output. The site
can be deployed to Cloudflare independently; extension distribution currently
requires loading the unpacked folder.

## Cloudflare deployment

The Vite production output is `dist/`. For a Cloudflare Workers static-assets
deployment, use the repository root as the project root and
`npx wrangler deploy` as the deploy command. The `wrangler.jsonc` config runs
`npm run build` before deployment and points Wrangler to `dist/`. If a build
command is also configured in Cloudflare, it may run the build twice.

For Cloudflare Pages instead, set the build command to `npm run build` and the
build output directory to `dist`. Do not use the Workers `wrangler deploy`
command for a Pages project; Pages deployments need the Pages output directory
or `wrangler pages deploy dist`.
