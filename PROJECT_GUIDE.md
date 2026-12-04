# Project guide

Zebra Logistic: a marketing and operations website for a trucking/logistics company.
It has two parts:

- **Client** (repo root): a Create React App (react-scripts 5, React 18) single-page app using MUI v5 and React Router v6.
- **Server** (`server/`): an Express 4 + Mongoose 7 API (CommonJS) backed by MongoDB.

## Commands

### Client (run from the repo root)

```bash
npm install --legacy-peer-deps   # MUI and other packages need legacy peer deps
npm start                        # dev server on http://localhost:3000
npm run build                    # production build to build/
CI=true npm test                 # run Jest once, not in watch mode
```

### Server (run from `server/`)

```bash
npm install
npm run dev                      # nodemon src/index.js
npm start                        # node src/index.js
node src/scripts/createAdmin.js  # seed the admin user from the ADMIN_* env vars
```

The server needs MongoDB at `MONGODB_URI`; it defaults to `mongodb://localhost:27017/zebra-logistic`.

## Known problems (check these before you trust a build or test result)

- **Imports missing from `package.json`:** `@react-pdf/renderer` and `date-fns` are imported in `src/` but not declared. A clean `npm install` then fails the build and tests until you add them with `npm install --legacy-peer-deps <pkg>`. Don't depend on the copies in the committed `node_modules/`.
- **`node_modules/` is committed** (about 7,900 files, and incomplete: `react-scripts` is missing). Don't commit changes inside it, and don't remove it from git unless asked.
- **`src/App.test.js` is the leftover CRA placeholder** ("learn react link"), so it can never pass. Even with every dependency installed, Jest stops with "unexpected token" because `@react-pdf/renderer` ships ES modules that Jest doesn't transform. No real tests exist yet.
- **`server/package.json` has `"test": "jest"`, but Jest isn't installed and the server has no tests.**
- **The server routes `contact` and `chatbot` are placeholders** that return a fixed JSON message.
- **Ports don't line up:** `server/.env` sets `PORT=5001`, the code falls back to `5050`, and `setup.sh` writes `5000`. The client calls relative `/api/...` URLs, but `package.json` sets no `proxy`.
- **`setup.sh` is stale scaffolding** that targets an empty `client/` folder and overwrites `.env` files. Don't run it.
- **`webpack.config.js` is empty and unused** (CRA owns the build). Never run `npm run eject`.

## Layout

- `src/App.js`: every route plus the MUI theme (`createTheme`). Register a new page here.
- `src/components/pages/`: one file per page, each with a matching `.css` file (for example `Tracking.js` and `Tracking.css`). This is the live page folder.
- `src/components/layout/`: `Navigation`, `Footer` and `Navbar`.
- `src/components/`: shared widgets (`LiveChat`, `AIAssistant`, `Map`, `Logbook`, `TimeSheet`, `ClaimForm` and others).
- `server/src/index.js`: app setup. Routes are mounted at `/api/auth`, `/api/applications`, `/api/contact` and `/api/chatbot`.
- `server/src/{routes,models,middleware,scripts}`: Express routers, Mongoose models (`Admin`, `Application`), JWT auth middleware and the admin seed script.

## Code style

- **Client:** function components with hooks (no class components), ES module imports, single quotes, semicolons and 2-space indents. Build UI from MUI components imported in a group from `@mui/material`. Put page-specific styles in the page's own `.css` file, and use the theme in `App.js` for global styling. Lint rules come from CRA's built-in `react-app` ESLint config (no Prettier config).
- **Server:** CommonJS (`require` and `module.exports`). Each router file does `const router = express.Router()` and ends with `module.exports = router`. Use `express-validator` for input checks and `bcryptjs` and `jsonwebtoken` for auth.
- Keep the existing file naming: PascalCase for components and models, lowercase for route files.

## Environment variables

- **Client (`.env` at the root):** variables need the `REACT_APP_` prefix. In use: `REACT_APP_GOOGLE_MAPS_API_KEY`, `REACT_APP_EMAILJS_SERVICE_ID`, `REACT_APP_EMAILJS_TEMPLATE_ID`, `REACT_APP_EMAILJS_PUBLIC_KEY` and `REACT_APP_OPENAI_API_KEY`.
- **Server (`server/.env`):** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `ADMIN_EMAIL`, `ADMIN_NAME` and `ADMIN_PASSWORD`.
- **Both `.env` files are committed (currently they hold only `PORT`).** Never put real keys in them, and never commit secrets.
- **`AIAssistant` calls the OpenAI API directly from the browser**, which exposes `REACT_APP_OPENAI_API_KEY` in the bundle. Flag this rather than copying the pattern.

## Workflow

- Run `CI=true npm test` and `npm run build` from the repo root after client changes. Report a failure that comes from the known problems above as already there, not as caused by your change.
- Commit messages follow the existing history: a short imperative summary of what changed and why, such as "Update Contact page styling - ...".

## Commits and branches

- Commit only as `BeniZee <BeniZee@users.noreply.github.com>`.
- Never add co-author lines, session links or tool names to code, comments, commit messages, branch names or pull request text.
- Name branches by the work, for example `docs/...`, `fix/...` or `feature/...`.
