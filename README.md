# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Deploying to Cloudflare Workers

The Wrangler configuration runs `npm run build` before deployment so the `dist` directory exists when Wrangler uploads the static assets. In Cloudflare Worker Builds, use `npx wrangler deploy` as the deploy command. For a local deployment, run `npm run deploy`.

Set the Worker Build variable `VITE_API_URL` to the Laravel API base URL (for example, `https://api.adaptposkh.com/api`). Vite embeds this value at build time. For Sanctum cookie authentication, configure Laravel CORS to allow `https://adaptposkh.com` with credentials, and configure Sanctum/session cookies for the `adaptposkh.com` domain.
