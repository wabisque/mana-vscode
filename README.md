# Mana for VS Code

Highlighting for [Mana](https://github.com/wabisque/mana-framework)'s single-file components, `.mana` files.

- **The template** is read as Mana reads it. HTML's elements and components look different: a name with a capital or a dash (`<Picker>`, `<Teleport>`, `<router-view>`) is a component. `m-if`, `m-else-if`, `m-else` and `m-for` read as keywords. The value of a directive (`m-model`, `:to`, `@click`, `#option`, `m-on:[name]`, custom ones) and what's inside `{{ }}` are coloured as TypeScript, not as strings. Modifiers (`.prevent`) and character references (`&amp;`) have colours of their own.
- **`<script lang="ts">`** is TypeScript, and `<script>` without `lang` is JavaScript. **`<style>`** and **`<style scoped>`** are CSS. All three use VS Code's own grammars for those languages.

The extension only adds colours. It reports no errors and offers no completion; `mana-tsc` checks the scripts, and the build checks the templates.

## Installing it

**From the Marketplace.** Open the Extensions view and search for "Mana JS", or run:

```sh
code --install-extension mana-js.mana-vscode
```

Reload the window, and `.mana` files open as Mana. A new version can take several minutes to be found after it
is released.

**From a `.vsix`.** Each version's `.vsix` is also attached to its release on GitHub (Releases, in this
repository). Download it, then install it:

```sh
code --install-extension mana-vscode-<version>.vsix
```

Without the `code` command, open the Extensions view, then "…" → "Install from VSIX…" and pick the file. Any
push's `.vsix` is also kept with its CI run for 30 days, under the run's artifacts.

Its ID is `mana-js.mana-vscode`, and it's listed as "Mana JS". The Marketplace already has an extension called
`mana`, displayed as "Mana", from another publisher, so this one's `name` is `mana-vscode`. A copy installed from 0.2.0
is `mana-js.mana`, and one from before it moved here is `ighx.mana`: VS Code treats each as another extension,
so uninstall it.

## Optional settings

Emmet's abbreviations in templates:

```json
"emmet.includeLanguages": { "mana": "html" }
```

## How it's made

`syntaxes/mana.tmLanguage.json` is a TextMate grammar, the kind VS Code highlights with. Each rule has a `comment` saying what it matches. The file's blocks are found first. A template's start and end tags, attributes, directives and `{{ }}` are matched by rules of its own, and the TypeScript inside them is handed to VS Code's TypeScript grammar (`source.ts#expression`; an event's value, which may be statements, to all of `source.ts`). A `<template>` inside the template opens and closes as a pair, as Mana's lexer counts them, so the file's own `</template>` is found where it is.

`language-configuration.json` gives `.mana` files HTML's comments, brackets and auto-closing quotes.

## Working on it

```sh
npm install
npm test
npm run package
```

`npm test` runs the grammar's suites (`tests/`) on `vscode-textmate`, the TextMate engine VS Code runs, so
a change to the grammar can be checked without opening VS Code. `npm run package` makes the `.vsix`, which
`code --install-extension` installs, to try it.

## Releasing

1. On `main`: CI runs only for `main` (a push to it, a pull request into it), and a tag makes a release only if its commit is on `main`. Merge the branch into `main` first, and release from there.
2. In [CHANGELOG.md](CHANGELOG.md), move what's under **Unreleased** under the new version, dated:
   `## [0.2.0] - 2026-12-01`. Commit it.
3. Run `npm version 0.2.0` (or `npm version minor`). It sets the version in `package.json`, commits it,
   and tags the commit `v0.2.0`.
4. Push the branch with its tag: `git push --follow-tags`.

CI then runs the suites, packages the extension and makes the version's GitHub release, with the
changelog's entry as its notes and the `.vsix` attached. It stops if the tag isn't `package.json`'s
version, its commit isn't on `main`, or the changelog has no dated entry for it.

Once the release is made, CI also publishes the same version to the Visual Studio Marketplace, as `mana-js.mana-vscode`, by [Trusted Publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension): no token is stored anywhere. The job asks GitHub for an OpenID Connect token and `vsce publish --oidc` exchanges it with the Marketplace. That needs a policy on the `mana-js` publisher, made once at [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage) (the publisher's **Trusted Publishing**, then **Create**): repository owner `wabisque`, repository `mana-vscode`, workflow `ci.yml`, and no environment. Without the policy the Marketplace refuses the exchange and that job fails, after the GitHub release has been made; make the policy and re-run the job.

## Licence

MIT, as Mana's: see [LICENSE](LICENSE). The package stays `private` in `package.json` so that npm never publishes it (it's a VS Code extension, packaged as a `.vsix`); that has nothing to do with its licence.
