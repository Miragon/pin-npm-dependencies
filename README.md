# pin-npm-dependencies

> [!IMPORTANT]
> This action moved to [Miragon/actions](https://github.com/Miragon/actions/tree/main/pin-npm-dependencies). This repository is archived and gets no more updates.

A GitHub Action for npm, yarn and pnpm that fails the pull request when a `package.json` uses a version range, `latest` or a git branch instead of an exact version.

## Switch to the new repository

Replace the `uses:` line in your workflow. Inputs, output and behaviour stay the same:

```diff
-      - uses: Miragon/pin-npm-dependencies@<sha>
+      - uses: Miragon/actions/pin-npm-dependencies@55d8928074c014e92dc1446023b7e00a6da3e7e5 # v1.1.0
```

Workflows that pin a commit of this repository keep working.

## Documentation

The docs are at [miragon.github.io/actions](https://miragon.github.io/actions/pin-npm-dependencies/getting-started), and releases up to 1.2.4 are in the [CHANGELOG](CHANGELOG.md). Report bugs and ideas in [Miragon/actions](https://github.com/Miragon/actions/issues).
