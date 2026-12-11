# Changelog

Every release of Mana's VS Code extension, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

Changes go under **Unreleased** as they're made. A release moves them under its own version and date,
which the release workflow checks, and uses as the release's notes (see "Releasing" in the README).

## [Unreleased]

## [0.2.3] - 2026-12-11

### Changed

- **The README says how to install it from the Marketplace** (`code --install-extension mana-js.mana-vscode`), now that 0.2.2 is listed there; the Marketplace page shows the README of the published package, so this is the first version whose page does. Installing from a `.vsix` is described as before. Nothing in the extension itself changes.

## [0.2.2] - 2026-12-11

### Changed

- **The extension's display name is "Mana JS", not "Mana".** The Marketplace accepted the name `mana-vscode` in 0.2.1 but refused the display name "Mana", which another publisher's extension has, so 0.2.1 was released on GitHub and not on the Marketplace. 0.2.2 is the first version that can be. The ID, `mana-js.mana-vscode`, is unchanged, and so is the language's name in VS Code, Mana.

## [0.2.1] - 2026-12-11

### Changed

- **The extension's name is `mana-vscode`, so its ID is `mana-js.mana-vscode`.** The Marketplace refused `mana-js.mana`: another publisher already has an extension named `mana`. So 0.2.0 was released on GitHub but never reached the Marketplace, and 0.2.1 is the first version that can. The display name is still Mana, and the `.vsix` is now `mana-vscode-X.Y.Z.vsix`. A copy installed from 0.2.0 is `mana-js.mana`, another extension to VS Code: uninstall it.

## [0.2.0] - 2026-12-11

### Added

- **Marketplace publishing, by Trusted Publishing.** A version tag also publishes the extension to the Visual Studio Marketplace (`mana-js.mana`), after its GitHub release, with `vsce publish --oidc`: GitHub's OpenID Connect token is exchanged for a short-lived Marketplace credential, so no token is stored in the repository. It needs a Trusted Publishing policy on the `mana-js` publisher (repository `wabisque/mana-vscode`, workflow `ci.yml`); without one the job fails, after the release has been made. (Azure DevOps retired global personal access tokens on 2026-12-01, which a `VSCE_PAT` would have needed.)

### Changed

- **Licensed MIT**, as Mana is: a `LICENSE` file (Copyright Innova GHX, as every Mana and Coven package), `"license": "MIT"` and an author in `package.json`, and the README says so. It was `UNLICENSED` while Mana was private. `npm run package` no longer needs `--skip-license`.
- Its repository is `wabisque/mana-vscode`, in `package.json` (with `bugs` and `homepage`), the README's link to Mana and this changelog's links; they pointed at `innova-ghx`.
- The extension has a repository of its own, `mana-vscode`, out of Mana's.
- Its publisher is `mana-js`, so its ID is `mana-js.mana`. A copy installed as `ighx.mana` is another
  extension to VS Code: uninstall it once.
- CI packages it on every push, and attaches it to a GitHub release for each version tag.

## [0.1.0] - 2026-11-14

### Added

- Highlighting for `.mana` files: the template as Mana reads it — HTML's elements and components told
  apart, `m-if`, `m-else-if`, `m-else` and `m-for` as keywords, directives' values and `{{ }}` as
  TypeScript, modifiers and character references — and the script and styles by VS Code's TypeScript,
  JavaScript and CSS grammars.
- HTML's comments, brackets and auto-closing quotes for `.mana` files.

[Unreleased]: https://github.com/wabisque/mana-vscode/compare/v0.2.3...HEAD
[0.2.3]: https://github.com/wabisque/mana-vscode/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/wabisque/mana-vscode/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/wabisque/mana-vscode/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/wabisque/mana-vscode/tree/v0.2.0
[0.1.0]: https://github.com/wabisque/mana-vscode/tree/2e3ab63
