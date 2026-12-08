# Uzskaites sistēma: Frontend (Vue)

Vue 3 + Vue Router + Tailwind CSS single-page app for the ticket / Kanban system.
It does **not** work alone: it needs the **backend** (Laravel API) running at the same time.

- Backend repo: https://github.com/Shadeonic/uzskaites-backend
- Frontend runs on: **http://localhost:5173**
- Backend runs on: **http://127.0.0.1:8000**
- Test login: **test@example.com** / **password** (created by the backend seeder)

---

## Every day: start working

You need **3 things running**: MySQL, the backend, the frontend.

1. **Laragon → Start All** (MySQL)
2. **Terminal 1**, in the **backend** folder:
   ```powershell
   php artisan serve
   ```
3. **Terminal 2**, in **this frontend** folder:
   ```powershell
   npm.cmd run dev
   ```
4. Open **http://localhost:5173** (the address Vite prints after `Local:`; normally 5173, but if that port is busy it picks the next one, e.g. 5174).

Leave both terminals open while working. `Ctrl+C` stops a server.

> Open the **frontend** URL (5173), not the backend one (8000). The backend only answers `/api/...` with JSON.

---

## On a new PC: set up a downloaded / cloned copy

Needed on the PC: **Node.js** (gives `npm`), **Git**. For the backend also PHP, Composer, Laragon (see the backend README).

```powershell
git clone https://github.com/Shadeonic/uzskaites-frontend.git
cd uzskaites-frontend
npm.cmd install          # rebuilds node_modules (Vue, Vite, Tailwind...), which are not on GitHub
npm.cmd run dev
```

No `.env` and no database here: everything the frontend needs is in the code.
Set up the backend on the same PC too (its README), otherwise login shows an error.

---

## How frontend and backend connect (proxy)

The browser talks only to Vite (5173). Every request starting with `/api` is forwarded by Vite to the backend (8000).
Set in `vite.config.js`:

```js
server: {
  proxy: {
    '/api': 'http://127.0.0.1:8000',   // change if the backend runs elsewhere
  },
},
```

- Because of this, code uses short paths: `fetch('/api/board')`.
- No CORS problems: the browser never talks to port 8000 directly.
- The proxy only works while `npm.cmd run dev` runs.
- After changing `vite.config.js`, restart `npm.cmd run dev`.

### Reading the proxy config

```js
proxy: {
  '/api': 'http://127.0.0.1:8000',
}
```
- `'/api'` = **which requests** are forwarded: every `fetch` whose path **starts with** `/api`. (`/board` without `/api` = a Vue page, not forwarded.)
- `'http://127.0.0.1:8000'` = the **target**: the backend's address. The path is added to it unchanged:
  `fetch('/api/board')` → `http://127.0.0.1:8000/api/board`

Long form = exactly the same, with room for options:
```js
proxy: {
  '/api': {
    target: 'http://127.0.0.1:8000',
    // options below go here when needed
  },
}
```

| Option | What it does | When needed |
|---|---|---|
| `target` | the backend's address (protocol + host + port, **no path**) | always |
| `rewrite: (path) => path.replace(/^\/api/, '')` | removes `/api` from the start of the path before sending | backend routes **don't** start with `/api` |
| `changeOrigin: true` | tells the server it was called by its own name, not as `localhost:5173` | target is a real domain name (e.g. `https://xyz.lv`) |
| `secure: false` | accepts an HTTPS certificate that isn't officially trusted | `https://` target gives certificate errors |

With `rewrite`: `fetch('/api/login')` → `http://server:8000/login`

### Things that may differ at the competition

Before writing Vue code, find **one working URL** (e.g. login) in **Thunder Client**, then split it into **target** + **path**:

| Working URL in Thunder Client | `target` | Proxy config |
|---|---|---|
| `http://127.0.0.1:8000/api/login` (this project) | `http://127.0.0.1:8000` | short form, nothing else |
| `http://127.0.0.1:8080/api/login` (other port) | `http://127.0.0.1:8080` | short form, just change the port |
| `http://10.0.0.5:8000/login` (no `/api`) | `http://10.0.0.5:8000` | long form + `rewrite` |
| `https://api.example.lv/api/login` (domain + HTTPS) | `https://api.example.lv` | long form + `changeOrigin: true` (+ `secure: false` on certificate errors) |
| `https://api.example.lv/login` (domain, no `/api`) | `https://api.example.lv` | long form + `changeOrigin: true` + `rewrite` |

Full example for a remote HTTPS API whose routes have no `/api`:
```js
server: {
  proxy: {
    '/api': {
      target: 'https://api.example.lv',
      changeOrigin: true,
      secure: false,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

In Vue code **always** write `fetch('/api/...')`; only `vite.config.js` changes per server.

Also check in Thunder Client:
- **The login response:** the token field may be named differently (`token`, `access_token`, `data.token`…). Use that name in `localStorage.setItem('token', data.<name>)`.
- **Field names** for create/edit (e.g. `client_name` vs `client`), status values, error format (`message` / `errors`).
- If they give an **import file** (Postman / Thunder Client collection, or an OpenAPI/Swagger `.json`/`.yaml`): Thunder Client → **Collections → menu → Import**. It loads every route with its method, URL and example body.

---

## CORS: what it is and why the proxy avoids it

**CORS** (Cross-Origin Resource Sharing) is a security rule **inside the browser**.

### Origin
An origin = **protocol + host + port**. If any of the three differs, it is a different origin:

| URL | Same origin as `http://localhost:5173`? |
|---|---|
| `http://localhost:5173/board` | ✅ yes (only the path differs) |
| `http://localhost:8000/api/board` | ❌ no, different **port** |
| `https://localhost:5173` | ❌ no, different **protocol** |
| `http://127.0.0.1:5173` | ❌ no, different **host** (even though it's the same PC) |

### The rule
JavaScript on a page from origin A may **send** a request to origin B, but the browser only lets JS **read the answer** if B says it's allowed. B says so with a response header:
```
Access-Control-Allow-Origin: http://localhost:5173     (or * = everyone)
```
No such header → the browser **blocks** the response, even though the server answered.
F12 → Console shows: *"... has been blocked by CORS policy"*.

### Why it exists
Without it, any website you visit could use JS to call other sites **in your name** (your bank, your email, a company dashboard you're logged into) and read the answers. CORS means: a server decides **which websites** may read its data from a browser.

### Preflight (the extra OPTIONS request)
For "non-simple" requests (e.g. `Content-Type: application/json`, an `Authorization` header, PATCH/DELETE), the browser first sends an **OPTIONS** request: *"may 5173 send a POST with these headers?"*. Only if the server answers yes does the real request go out.
You may see these OPTIONS requests in F12 → Network. That's normal.

### Things to know
- CORS is enforced **only by browsers**. Thunder Client, Postman and `curl` ignore it, so a request can work there and still fail in Vue.
- Only the **server (backend)** can allow it. Nothing in Vue can turn CORS off.
- In Laravel: `php artisan config:publish cors`, then edit `config/cors.php` (`allowed_origins`, `paths`). By default Laravel allows `api/*` from everyone, which is why the backend answers with `access-control-allow-origin: *`.
- Bearer tokens in a header work across origins without extra setup. (Cookie-based login across origins is the hard case, not used here.)

### Why the proxy avoids CORS completely
```
WITHOUT proxy:  browser (5173) ──────────────► backend (8000)     different origin → CORS check
WITH proxy:     browser (5173) ──► Vite (5173) ──► backend (8000)  browser only sees 5173 → no CORS
```
The browser sends `/api/board` to **its own** origin (5173). Vite (a program, not a browser) forwards it to 8000 and passes the answer back. Server-to-server requests have no CORS, so there is nothing to block.

That's why the proxy is the safe choice when the backend is someone else's (e.g. given at a competition) and you can't change its CORS settings.

Alternative without a proxy: call the full address `fetch('http://127.0.0.1:8000/api/board')` (keep it in one constant). This works **only if** the backend allows your origin via CORS.

---

## Project structure

```
index.html            the one HTML page (<div id="app">)
vite.config.js        Vite plugins + the /api proxy
src/
├── main.js           starts Vue, adds the router + main.css
├── App.vue           frame: <RouterView /> shows the current page
├── assets/main.css   @import "tailwindcss";
├── router/index.js   URL → page list + login guard (beforeEach)
└── views/            pages
    ├── LoginPage.vue     /login       POST /api/login, saves the token
    ├── BoardPage.vue     /board       Kanban columns, create ticket, logout
    ├── TicketPage.vue    /ticket/:id  one ticket: edit, comments, history
    └── SearchPage.vue    /search      search with filters
```

Login token is stored in the browser: **F12 → Application → Local Storage → `token`**.
Every API request (except login) sends it as `Authorization: Bearer <token>`.

---

## From zero: create a new Vue project (e.g. at the competition)

```powershell
npm.cmd create vue@latest .        # "." = into THIS empty folder
```
Answers: package name `frontend` · features: **only Router** · experimental: none · **skip example code (blank project): Yes**.

```powershell
npm.cmd install
npm.cmd install tailwindcss @tailwindcss/vite
```

Then by hand:
1. `vite.config.js`: `import tailwindcss from '@tailwindcss/vite'`, add `tailwindcss()` to `plugins`, add the `server.proxy` block (above).
2. Create `src/assets/main.css` with `@import "tailwindcss";`
3. `src/main.js`: add `import './assets/main.css'` at the top.
4. `src/App.vue`: `<template><RouterView /></template>`
5. Pages in `src/views/`, routes in `src/router/index.js`.

---

## Git

```powershell
git add .
git commit -m "what changed"
git push
```
`node_modules/` is in `.gitignore`. It never goes to GitHub, so every new PC needs `npm.cmd install`.

---

## Windows / PowerShell notes

- Use **`npm.cmd`** instead of `npm` (on this PC PowerShell blocks `npm.ps1` scripts).
  Permanent fix (no admin needed): `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- `&&` does not work in Windows PowerShell 5.1. Run commands one per line (or join with `;`).
- Keep the project on a **local drive** (Desktop, C:), not a network drive like `S:`; Vite breaks there.
- Node warning `EBADENGINE ... required node >=24.12.0`: only a warning, the project still works.

---

## Common errors

| Problem | Cause → fix |
|---|---|
| Login shows "Serveris neatbild" / Vite terminal shows `ECONNREFUSED` or proxy error | backend not running → `php artisan serve` in the backend folder |
| Backend error `target machine actively refused it` | MySQL not running → **Laragon → Start All** |
| Login 401 "Invalid email or password" | wrong login, or new database without user → backend: `php artisan migrate --seed` |
| `/api/...` returns 404 or HTML | proxy missing/wrong in `vite.config.js` → fix → restart `npm.cmd run dev` |
| Always sent back to `/login` | no token in Local Storage, or it is saved under another name than `token` |
| Blank page | F12 → Console → read the red error |
| `[plugin:vite:vue] At least one <template> or <script> is required` | an empty `.vue` file → add a `<template>` |
| Everything looks unstyled (h1 = plain text) | normal with Tailwind: its reset removes browser styles → add classes |
| Changes in `.vue` not visible | save the file; check the Vite terminal for red errors |

---

## Original template notes

# .

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```