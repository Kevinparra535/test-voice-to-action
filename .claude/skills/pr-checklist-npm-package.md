---
name: pr-checklist-npm-package
description: >
  Review a PR or changeset in the @rn-voice-a11y monorepo to ensure package library
  rules are respected. Use when reviewing code in packages/* before merging or publishing.
  Companion to pr-checklist-clean-architecture for package context.
---

# PR Checklist — npm Package Compliance (@rn-voice-a11y)

## Package boundary rules

- [ ] `core` does not import any concrete adapter (`stt-whisper`, `llm-gemini`, etc.)
- [ ] Adapter packages only depend on `core` interfaces, not on each other
- [ ] No business logic inside any package (`onAction` stays in the consumer app)
- [ ] No navigation / Alert / toast calls inside any package
- [ ] No hardcoded intent schemas inside core — schemas come from `VoiceProviderConfig`

## Public API surface

- [ ] All new public types/classes/functions are exported from `src/index.ts`
- [ ] No internal implementation details exported (only what consumers need)
- [ ] Breaking changes to existing exported interfaces are marked in changeset as `major`
- [ ] New optional fields added to existing interfaces do not break existing consumers

## TypeScript

- [ ] `strict: true` respected — no `any`, no `as any`, no `// @ts-ignore`
- [ ] All new interfaces use explicit return types (no implicit `Promise<any>`)
- [ ] `pnpm turbo typecheck` passes with zero errors

## Dependencies

- [ ] New framework deps (`react-native`, native modules) added as `peerDependencies`, not `dependencies`
- [ ] Internal cross-package deps use `workspace:*`
- [ ] `peerDependencies` have matching `devDependencies` for local dev
- [ ] No version pinning in `peerDependencies` tighter than necessary (use `>=` ranges)

## Adapter contract

- [ ] New adapter implements the full interface from core (no missing methods)
- [ ] Adapter surfaces errors via `onError` callback — never throws to consumer
- [ ] Adapter is instantiable with `new Adapter(options)` outside React context
- [ ] Adapter `options` type is exported from the package's `src/index.ts`

## Build

- [ ] `pnpm turbo build --filter=<changed-package>` produces `dist/` without errors
- [ ] `dist/index.js` (CJS), `dist/index.mjs` (ESM), and `dist/index.d.ts` all present
- [ ] `sideEffects: false` in `package.json` (enables tree-shaking)
- [ ] `exports` map in `package.json` is correct and matches built output paths

## Testing

- [ ] Unit tests added for every new exported function/class
- [ ] Adapter contract test added (verifies interface compliance)
- [ ] Native modules mocked in `jest.setup.ts` — no real native calls in tests
- [ ] `pnpm turbo test:coverage --filter=<changed-package>` passes ≥ 80% lines/functions
- [ ] Tests cover: happy path, error path (native failure → `onError`), edge cases
- [ ] No `console.error` / `console.warn` noise in test output

## Versioning (changeset)

- [ ] A changeset file exists in `.changeset/` for this PR
- [ ] Bump type is correct: `patch` (fix), `minor` (new feature, backward compatible), `major` (breaking change)
- [ ] Changeset summary is user-facing and clear (will appear in CHANGELOG)
- [ ] Packages not affected by this PR are NOT included in the changeset

## Lint / format

- [ ] `pnpm turbo lint` passes with zero errors
- [ ] `pnpm turbo format:check` passes (no unformatted files)
- [ ] No sensitive keys, tokens, or credentials committed

## Example app (if applicable)

- [ ] `apps/example` still builds after changes (`expo prebuild` + `expo run:android`)
- [ ] New adapter or config option demonstrated in example app's `App.tsx`
