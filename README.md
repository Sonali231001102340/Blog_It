# InkWell – Blog App (React + Axios + JSON Server)

## Run locally
    npm install
    npm run dev        # starts JSON Server (:3001) + React app together

Open http://localhost:5173

## Build
    npm run build

## Deploy (Netlify)
Build command: `npm run build` | Publish directory: `dist` (netlify.toml + public/_redirects already fix the reload/404 problem).
No backend needed: when no API is reachable the app stores blogs in browser localStorage automatically.
Optional shared API: host json-server on Render (Build: `npm install`, Start: `npm start`) and set the Netlify env var `VITE_API_URL` to the Render URL.
