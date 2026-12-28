# prasannawarad.com

My portfolio. Almost everything that looks like a terminal on it really works like one.

- **The portrait is live text.** A WebGL2 shader draws the whole background as JetBrains Mono characters, my photo included. Move the mouse over it and the characters turn back into the photo. The code drifting behind the page comes from my public repos.
- **The story scene is exactly 19,000 characters.** That's about one for every Dollar General store the pipelines I worked on served. They rearrange into each stop of my career as you scroll, or as you swipe on a phone.
- **The chatbot is part of the site.** Common questions get an instant answer built from the same data as the page. Everything else goes to an AI behind a Cloudflare Worker. It also takes commands: try `help` or `grep spark`.
- **The case studies say where each project falls short.** Their figures run in the browser.

I built it with Claude as my junior engineer. I set the direction and decided what shipped.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint
npm run build     # dist/, plus one HTML file per route and sitemap.xml
npm run preview
```

Use `localhost`, not `127.0.0.1`: the chat worker only accepts the first.

The chat needs `VITE_CHAT_API_URL` (the worker's origin) at build time. Without it the site still works, and the instant answers still answer.

## How it's put together

React 18, Vite 5, React Router 6 and plain CSS. No UI library, no animation library, no icon font.

```
src/
  data/        every word and number about me. Edit here first
  home/        homepage sections
  pages/       homepage, case studies, resume, 404
  scene/       the character renderer, the story scene, the drawings
  chat/        chat bar and phone button, chat window, instant answers, commands
  figures/     interactive figures used by the project windows and case studies
  components/  header, footer, windows, diagrams
  utils/       scrolling, search, accent colour, motion preference
  styles/      shared tokens and classes
scripts/       writes one HTML file per route after the build
worker/        the chat API (Cloudflare Worker)
tests/         worker failover and limits, chat answers, and facts
```

**Changing content.** Edit `src/data/`. The chatbot's AI has its own copy of the facts in `worker/src/prompt.js`, so change both and redeploy the worker. `npm test` fails if the two disagree about a job, project, number or demo.

**Adding a page.** Add its route to `src/App.jsx` and its title and description to `src/config/routeMeta.js`. GitHub Pages returns a 404 for any route without an entry there.

## The chat worker

```bash
cd worker
wrangler secret put GEMINI_API_KEY   # first choice
wrangler secret put GROQ_API_KEY     # steps in when Gemini is slow or down
wrangler dev
wrangler deploy
```

Keys live only in Wrangler secrets. The worker refuses browser requests from any site but this one and `localhost`, and limits each visitor to about 10 questions and 5 recordings a minute. Recordings (`/api/transcribe`, 20 seconds at most) go to Whisper on Groq and are never stored. Neither stops a determined script, which can fake its origin, so the real ceiling is the providers' free quotas. Nothing secret is in the prompt.

## Deploy

`npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch. `public/CNAME`, `public/404.html` and `public/.nojekyll` all have to ship with it.

## License

MIT
