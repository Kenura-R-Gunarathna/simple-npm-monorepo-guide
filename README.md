# Krag Monorepo (Educational)

This repository is an educational attempt at building a first Node.js monorepo using npm workspaces and TypeScript. It explains why each piece exists, what it does, and how to extend the repo (create new packages/apps, link internal dependencies, build, and run).

---

## Why a Monorepo?

- **Single place for many packages/apps**: share code and version them together.
- **npm workspaces**: lets npm install dependencies once at the root and symlink internal packages automatically.
- **TypeScript**: builds source to `dist/` with type declarations for reliable imports between packages.

---

## Requirements

- **Node.js**: 18+ recommended.
- **npm**: 8+ recommended (supports workspaces well).
- Terminal on Windows: PowerShell or Git Bash. Some scripts use Unix commands; see notes below.

---

## Repository Structure

```
/ (root)
├─ package.json            # Declares npm workspaces and root scripts
├─ tsconfig.json           # Base TS config (outputs to dist/)
├─ .gitignore              # Ignores build artifacts, logs, etc.
├─ packages/               # Reusable libraries and services
│  ├─ package-a/           # Example library (depends on lodash)
│  ├─ package-b/           # Example library (depends on package-a)
│  └─ fastapi/             # Fastify service (package name: @krag/fastify)
└─ apps/                   # End-user apps (currently empty)
```

Note: The folder `packages/fastapi/` contains a package named `@krag/fastify` in its `package.json`. The folder name and the published package name can differ.

---

## Key Files Explained

- **`package.json` (root)**
  - `workspaces: ["packages/*", "apps/*"]` tells npm to treat each folder inside `packages/` and `apps/` as a workspace.
  - Root scripts like `build`, `test`, and `dev` run across all workspaces using `--workspaces --if-present`.
  - `build:fastify` demonstrates running scripts for specific workspaces by name.

- **`tsconfig.json` (root)**
  - `outDir: "./dist"` writes compiled JS and `.d.ts` files into each package's `dist/`.
  - `declaration: true` generates TypeScript declaration files for consumers.
  - `module: "commonjs"`, `target: "ES2020"` define JS output. Adjust per runtime needs.

- **`packages/package-a` and `packages/package-b`**
  - Typical library layout with `src/` TypeScript, `build` script (`tsc`), output in `dist/`.
  - `package-b` depends on `@krag/package-a`: `"@krag/package-a": "*"`. In a workspace, `*` resolves to the local package.

- **`packages/fastapi`** (aka `@krag/fastify`)
  - A Fastify service with TypeScript.
  - `dev` uses `tsx watch src/index.ts` for hot-reload TypeScript in Node.
  - `build` uses `tsc` and `start` runs the compiled `dist/index.js`.

- **`.gitignore`**
  - Ignores `node_modules/`, `dist/`, logs, caches, `.env*`, editor folders, and framework outputs. Prevents committing build artifacts and local clutter.

---

## Common Scripts

At the root (`/`):

- `npm run build` — runs `build` in all workspaces that define it.
- `npm run dev` — runs `dev` in all workspaces that define it (e.g., Fastify service).
- `npm run test` — runs `test` in all workspaces that define it.
- `npm run build -w @krag/package-a` — run in a specific workspace.
- `npm run dev -w @krag/fastify` — run Fastify service in watch mode.
- `npm run build:fastify` — example of chaining multiple workspace builds.

Windows note: the `clean` script currently uses `rm -rf`, which is Unix. On Windows PowerShell, use:

```powershell
# Option A: run from Git Bash
rm -rf node_modules packages/*/node_modules

# Option B: install rimraf and update the script
npm i -D rimraf
# in package.json: "clean": "rimraf node_modules packages/*/node_modules"
```

---

## About `dist/`

- Each package compiles TypeScript from `src/` into `dist/`.
- `main` and `types` in each `package.json` point to `dist/` for runtime JS and type declarations.
- `dist/` is ignored by Git (reproducible builds) and rebuilt from source.

---

## Create a New Package (Library) in `packages/`

1. Create the folder and initialize the workspace package:
   ```bash
   npm init -y -w packages/my-new-lib
   ```
2. Add TypeScript config that extends the root:
   ```jsonc
   // packages/my-new-lib/tsconfig.json
   {
     "extends": "../../tsconfig.json",
     "compilerOptions": {
       "outDir": "./dist"
     },
     "include": ["src"]
   }
   ```
3. Create source code:
   ```ts
   // packages/my-new-lib/src/index.ts
   export const greet = (name: string) => `Hello, ${name}!`;
   ```
4. Update `package.json`:
   ```json
   {
     "name": "@krag/my-new-lib",
     "version": "1.0.0",
     "main": "dist/index.js",
     "types": "dist/index.d.ts",
     "scripts": {
       "build": "tsc",
       "dev": "tsc --watch"
     }
   }
   ```
5. Build it:
   ```bash
   npm run build -w @krag/my-new-lib
   ```

---

## Create a New App in `apps/`

1. Initialize the workspace app:
   ```bash
   npm init -y -w apps/my-app
   ```
2. If it’s a Node app with TypeScript:
   - Add `tsx` for running TS directly in dev: `npm i -D -w apps/my-app tsx typescript @types/node`
   - Add scripts:
     ```json
     {
       "scripts": {
         "dev": "tsx watch src/index.ts",
         "build": "tsc",
         "start": "node dist/index.js"
       },
       "main": "dist/index.js",
       "types": "dist/index.d.ts"
     }
     ```
   - Add `tsconfig.json` extending the root (same as library example) and a `src/index.ts` entry.

3. Run it:
   ```bash
   npm run dev -w apps/my-app
   # or
   npm run build -w apps/my-app && npm run start -w apps/my-app
   ```

---

## Using Internal Packages

- To depend on another workspace package, add it in `dependencies`:
  ```json
  {
    "dependencies": {
      "@krag/package-a": "*"
    }
  }
  ```
- In workspaces, `"*"` resolves to the local workspace version. Alternatively, you can use the explicit workspace protocol: `"workspace:*"`.
- After editing dependencies, run `npm install` at the root to ensure links are correct.

Example import in TypeScript:
```ts
import { something } from "@krag/package-a";
```

---

## Developing the Fastify Service

- Start in watch mode (TypeScript):
  ```bash
  npm run dev -w @krag/fastify
  ```
- Build and run compiled JS:
  ```bash
  npm run build -w @krag/fastify
  npm run start -w @krag/fastify
  ```

`tsx` provides fast TypeScript execution for Node during development; `tsc` compiles to `dist/` for production.

---

## Linting and Formatting

- `eslint` is present as a dev dependency at the root. You can add a config file (`.eslintrc.cjs` or similar) and per-package overrides later.
- Consider adding Prettier for consistent formatting.

---

## Tips & Troubleshooting

- **Windows clean scripts**: Prefer `rimraf` over `rm -rf`.
- **Type errors across packages**: Ensure each package builds to `dist/` and that `types` in `package.json` points to `dist/index.d.ts`.
- **Missing links**: Run `npm install` at the root to re-link workspaces.
- **Editor picks wrong TS**: In VS Code, ensure the workspace TypeScript version is used.

---

## Next Steps

- Add a real app under `apps/` that consumes `@krag/package-a` and `@krag/package-b`.
- Add ESLint config and Prettier.
- Consider adding test tooling (Vitest/Jest) and CI.
