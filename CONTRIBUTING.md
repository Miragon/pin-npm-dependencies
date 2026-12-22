# Contributing

## Run the checks

The action runs on Node 24 and has no runtime dependencies. The dev dependencies only check the code.

```sh
npm ci
npm run verify
```

`verify` runs every check below. Run a single one while you work:

| Command | What it checks |
|---|---|
| `npm test` | Unit tests in `src/` and the guardrail tests in `guardrails/` |
| `npm run lint` | Code rules, with [Oxlint](https://oxc.rs) |
| `npm run lint:deadcode` | Unused files, exports and dependencies, with [knip](https://knip.dev) |

[`test.yml`](.github/workflows/test.yml) runs the unit tests and integration jobs that use the action itself (`uses: ./`) on every push and pull request.

The job `CI gate` succeeds only when every other job in `test.yml` succeeded. Add each new job to its `needs`.

## Code rules

[`.oxlintrc.json`](.oxlintrc.json) holds the rules and limits. Two of them shape the code:

- **One class per module.** A file in `src/` holds its `require` constants, private constants and one class, and exports only that class. A stateless helper is a `#private` or `static` method of the class that needs it, not a function next to it or a `utils` file. Only `src/index.js` and tests are exempt.
- **The environment stays at the edge.** Only `src/index.js` and `src/action-inputs.js` read `process`, and only `src/index.js` prints.

[`guardrails/lint-rules-fire.test.js`](guardrails/lint-rules-fire.test.js) proves that the rules report. When you configure a new rule, add a fixture that breaks it.

New packages are dev dependencies only, pinned to an exact version and at least 7 days old. [`.npmrc`](.npmrc) enforces the last two.

## Repository layout

| Path | What it holds |
|---|---|
| [`action.yml`](action.yml) | Inputs and the entry point of the action |
| [`src/index.js`](src/index.js) | Reads the inputs, runs the check, sets the exit code |
| [`src/action-inputs.js`](src/action-inputs.js) | Parses the `INPUT_*` environment variables |
| [`src/manifest-locator.js`](src/manifest-locator.js) | Finds the `package.json` files to check |
| [`src/pin-policy.js`](src/pin-policy.js) | The rules that flag or accept a version value |
| [`src/pin-check.js`](src/pin-check.js), [`src/pin-report.js`](src/pin-report.js) | Checks each file and prints the annotations, with every value escaped |
| [`src/input-error.js`](src/input-error.js) | The error for an input the action cannot use |
| [`guardrails/`](guardrails) | The Oxlint plugin and the tests that prove the rules report |
| [`docs/`](docs) | The VitePress docs site |

## Preview the docs

```sh
cd docs
npm ci
npm run dev
```

[`docs.yml`](.github/workflows/docs.yml) builds the site on pull requests and publishes it to [miragon.github.io/pin-npm-dependencies](https://miragon.github.io/pin-npm-dependencies/) from `main`. The kit in `docs/.vitepress/miragon/` comes from the Miragon corporate identity; `npm run check:kit` fails when it was edited here.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, …). [Release Please](.github/workflows/release.yml) opens a release pull request from them; merging it tags the release and moves the floating major tag (`v1`).
