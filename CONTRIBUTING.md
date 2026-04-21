# Contributing to @rn-voice-a11y

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9 (`npm install -g pnpm`)
- **Expo CLI** (for the demo app): `npx expo`
- **Android Studio** or **Xcode** (for native testing)

### Initial Setup

```bash
git clone <repo-url>
cd rn-voice-a11y
pnpm install
```

### Verify setup

```bash
# Should pass with zero errors
pnpm validate
```

This runs typecheck → lint → test:coverage → build across all packages.

## Development Workflow

### 1. Pick a package to work on

```bash
# Work on core
cd packages/core

# Work on an adapter
cd packages/stt-whisper
```

### 2. Run tests in watch mode

```bash
pnpm test:watch
```

### 3. Build the package

```bash
pnpm build
# Produces dist/index.js (CJS), dist/index.mjs (ESM), dist/index.d.ts (types)
```

### 4. Test in the demo app

```bash
cd apps/demo
pnpm start
# Changes in packages/ are picked up automatically via workspace references
```

## Monorepo Commands

| Command | Scope | Description |
|---|---|---|
| `pnpm turbo build` | All packages | Build all in dependency order |
| `pnpm turbo test` | All packages | Run all tests |
| `pnpm turbo test:coverage` | All packages | Tests + coverage report |
| `pnpm turbo lint` | All packages | Lint all source files |
| `pnpm turbo typecheck` | All packages | TypeScript type checking |
| `pnpm validate` | All packages | Full validation pipeline |
| `pnpm turbo build --filter=@rn-voice-a11y/core` | Single package | Build just core |
| `pnpm turbo build --filter=@rn-voice-a11y/core...` | Package + deps | Build core and dependents |

## Adding a New Adapter Package

### 1. Create the package directory

```bash
mkdir -p packages/my-adapter/src
```

### 2. Create `package.json`

```json
{
  "name": "@rn-voice-a11y/my-adapter",
  "version": "0.1.0",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist", "src"],
  "sideEffects": false,
  "react-native": "./src/index.ts",
  "scripts": {
    "build": "tsup",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "clean": "rm -rf dist"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-native": ">=0.72.0",
    "@rn-voice-a11y/core": "workspace:*",
    "my-native-module": ">=1.0.0"
  },
  "devDependencies": {
    "typescript": "~5.9.2",
    "tsup": "^8.4.0",
    "@rn-voice-a11y/core": "workspace:*",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.0"
  },
  "publishConfig": { "access": "public" },
  "license": "MIT"
}
```

### 3. Implement the adapter

```typescript
// src/MyAdapter.ts
import type { STTAdapter } from '@rn-voice-a11y/core';

export interface MyAdapterOptions {
  // config fields
}

export class MyAdapter implements STTAdapter {
  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void = () => {};
  onError: (err: Error) => void = () => {};

  constructor(private options: MyAdapterOptions) {}

  async start(): Promise<void> {
    try {
      // Initialize native module
    } catch (err) {
      this.onError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  async stop(): Promise<void> {
    // Stop and fire onFinal
  }
}
```

### 4. Create barrel export

```typescript
// src/index.ts
export { MyAdapter } from './MyAdapter';
export type { MyAdapterOptions } from './MyAdapter';
```

### 5. Create tsconfig.json and tsup.config.ts

Copy from an existing adapter package and adjust the `external` list.

### 6. Add tests

```bash
mkdir -p src/__tests__
```

Write at minimum:
- Unit test for core logic
- Contract test verifying interface compliance
- Error test verifying `onError` is called (never throws)

### 7. Run from root

```bash
pnpm install
pnpm turbo build --filter=@rn-voice-a11y/my-adapter
pnpm turbo test --filter=@rn-voice-a11y/my-adapter
```

## Rules

### Package boundaries

- `core` never imports concrete adapters
- Adapters only import types from core (`import type { ... }`)
- No business logic in any package — `onAction` stays in the consumer app
- No navigation, Alert, or toast calls inside packages

### TypeScript

- `strict: true` everywhere
- No `any`, no `as any`, no `// @ts-ignore`
- All public interfaces have explicit return types

### Dependencies

- Framework deps (`react`, `react-native`, native modules) are **peerDependencies**
- Internal cross-package deps use `workspace:*`
- `peerDependencies` have matching entries in `devDependencies` for local development

### Testing

- All new exported functions/classes need unit tests
- Adapters need contract tests (verify interface compliance)
- Native modules must be mocked in tests — no real device calls
- Coverage thresholds: 80% lines/functions, 75% branches for packages

### Adapter contract

- Adapters surface errors via `onError` callback — **never throw** to the consumer
- Adapters are instantiable with `new Adapter(options)` outside React context
- Adapter `Options` type is exported from `src/index.ts`

## Versioning

We use [Changesets](https://github.com/changesets/changesets).

### After a feature/fix

```bash
pnpm changeset
# Select affected packages
# Select bump type: patch (fix), minor (feature), major (breaking)
# Write summary (appears in CHANGELOG)
```

### Before release

```bash
pnpm changeset version    # Bumps versions, updates CHANGELOGs
git add . && git commit -m "chore: version packages"
pnpm release              # Validates then publishes
```

### Bump types

| Change | Bump | Example |
|---|---|---|
| Bug fix, no API change | `patch` | Fix regex pattern in parser |
| New feature, backward compatible | `minor` | Add `onPartial` support to STT |
| Breaking API change | `major` | Change `onAction` return type |

## Pull Request Checklist

Before submitting a PR, ensure:

- [ ] `pnpm validate` passes (typecheck + lint + test + build)
- [ ] New code has tests (unit + contract for adapters)
- [ ] A changeset file exists (run `pnpm changeset`)
- [ ] No internal implementation details leaked in exports
- [ ] `peerDependencies` are correct for any new native modules
- [ ] The demo app still builds if you changed core

See [.claude/skills/pr-checklist-npm-package.md](.claude/skills/pr-checklist-npm-package.md) for the full checklist.

## Architecture Reference

See [.claude/skills/rn-npm-package-library.md](.claude/skills/rn-npm-package-library.md) for the full package architecture skill.
