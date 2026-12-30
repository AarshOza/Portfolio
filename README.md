# Portfolio

My personal site: projects, experience and a contact form. I first built it in 2020.

**Live:** https://portfolio.aarshoza.me

The contact form emails me through [EmailJS](https://www.emailjs.com).

## Run

Needs Node 26 (LTS). With nvm, run `nvm install` in this folder.

```sh
npm install
npm start          # http://localhost:5173
npm run build      # into dist/
npx playwright install chromium
npm test           # in a real browser; no email is sent
```

## Built with

[React](https://react.dev), [React Router](https://reactrouter.com), [React Bootstrap](https://react-bootstrap.netlify.app) and [Vite](https://vite.dev). Vercel builds it using `vercel.json`.

## Changes in 2026

Modernized with [Claude Code](https://claude.com/claude-code). The original is in the git history.

- Create React App moved to Vite, React 16 to 19, Bootstrap 4 to 5, and Node 12 to 26.
- The contact form no longer sends when a field is invalid.
- Project links open once instead of twice.
- Added browser tests, and removed an unused mail server and other dead code.
