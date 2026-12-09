# SYTYCJ: So You Think You Can JavaScript?

A timed JavaScript quiz. Six questions, sixty seconds, and every wrong answer costs ten seconds. Pick a topic, learn from the explanation after each answer, and share your result.

**Live:** https://sytycj.vercel.app

| Light | Dark |
| --- | --- |
| ![Question with explanation, light theme](docs/screenshots/desktop-light-3-explanation.png) | ![Splash, dark theme](docs/screenshots/desktop-dark-1-splash.png) |

## Features

- 24 questions across six topics: Operators, Functions, Arrays, Scope, Async and Types. Each round draws six at random.
- An explanation after every answer, with syntax-highlighted code samples.
- The clock pauses while you read an explanation; wrong answers cost 10 seconds.
- Scoring: 100 points per correct answer plus the seconds left.
- Hall of Fame (top 10, stored in your browser only).
- Shareable result (native share sheet, or copied to the clipboard) with a 🟩🟥 grid.
- Keyboard friendly (press 1 to 4 to answer, Enter to continue), light, dark and system themes, WCAG AA contrast, works from 320px wide.

## History

SYTYCJ began as a bootcamp project (a "code quiz") in 2022 and lived as a page inside my portfolio repository. This is a standalone rebuild in TypeScript with tests, CI and accessibility checks. The first six questions of the original are still in the bank, reworded where needed.

## Develop

Requires Node 22 or newer.

```sh
npm install
npm run dev          # http://127.0.0.1:6510
npm run check        # lint + typecheck + unit tests + build
npm run test:e2e     # Playwright (desktop + mobile) with axe accessibility checks
npm run screenshots  # refresh docs/screenshots
```

Stack: React 19, TypeScript, Vite, Vitest + Testing Library, Playwright + axe-core, oxlint, Prism for highlighting.

## Structure

- `src/lib/quiz.ts`: the round as a pure reducer (start, answer, next, tick), scoring and shuffling.
- `src/lib/questions.ts`: the question bank. Add a question there and the data tests will check it.
- `src/lib/scores.ts`, `share.ts`, `theme.ts`: storage and sharing, all defensive against blocked storage.
- `src/components/`: the screens. `e2e/`: browser tests.

## Licence

MIT
