<div align="center"><sub>Developed by <b>Syed Muhammad Tayyab</b></sub></div>

# Contributing to Pietra Estates

Thank you for wanting to add a room to the house. 🏛️

## Getting set up

```bash
git clone https://github.com/Syed-Muhammad-Tayyab/Pietra-Estates-MERN.git
cd Pietra-Estates-MERN
npm install
npm run dev
```

- Site → http://localhost:5173
- API → http://localhost:5050
- Agent desk → `admin@pietra.estate` / `Admin@12345`

## Workflow

1. Fork the repo and create a branch: `feat/short-name` or `fix/short-name`.
2. Keep each pull request to one feature or fix.
3. Run `npm test` and `npm run build`, and check the app still starts with `npm run dev`.
4. Add before/after screenshots for any UI change (walkthrough changes: a short GIF helps).
5. Open the pull request and fill in the template.

## Commit style

[Conventional Commits](https://www.conventionalcommits.org/):

```
feat(walkthrough): support a terrace plate between rooms
fix(viewings): release the slot when an agent cancels
docs(readme): refresh screenshots
```

## Code style

- 2-space indentation, LF line endings (`.editorconfig`, `.gitattributes`)
- React function components and hooks; design tokens live in `client/src/styles/global.css`
- Server: ES modules, async handlers wrapped in `ah()`, errors thrown as `HttpError`
- The scroll camera lives in `client/src/pages/Residence.jsx` (`timeline()` + the `frame()` loop)

By contributing you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
