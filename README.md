# Portfolio

My personal site: projects, experience and a contact form. I first built it in 2020.

**Live:** https://portfolio.aarshoza.me

![The home page: a wall of project screenshots above the name, a short intro and a row of project posters](docs/home.webp)

| Project page | Contact form, light theme | Phone |
|---|---|---|
| <img src="docs/project.webp" alt="The Nexus page, with its poster and a short description" width="380"> | <img src="docs/contact.webp" alt="The contact form in the light theme" width="380"> | <img src="docs/phone.webp" alt="The home page on a phone-sized screen" width="140"> |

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

## Edit the content

- `src/data/profile.js`: intro, email, GitHub, LinkedIn and jobs.
- `src/data/projects.js`: everything said about each project.
- `src/art.js`: the poster drawings. Screenshots are in `src/assets/screens`, with small copies for the opening wall in `src/assets/wall`.

## Roadmap

What could come next is in [ROADMAP.md](ROADMAP.md).

## Built with

[React](https://react.dev), [React Router](https://reactrouter.com) and [Vite](https://vite.dev). The India map shapes come from [svg-maps](https://github.com/VictorCazanave/svg-maps) (CC BY 4.0). Vercel builds it using `vercel.json`.

## Changes in 2026

Modernized with [Claude Code](https://claude.com/claude-code). The original is in the git history.

- New design: projects as posters in a library, each with its own page, in dark and light.
- Create React App moved to Vite, React 16 to 19, and Node 12 to 26. Bootstrap is gone.
- The contact form no longer sends when a field is invalid.
- Added browser tests, and removed an unused mail server and other dead code.
