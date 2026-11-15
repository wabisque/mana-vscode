// What the .vsix holds, as `vsce` lists it: the grammar, the language's configuration, the manifest, the
// README and the changelog — not the suites, the workflow or node_modules.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { check } from "./support/check.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const listed = spawnSync("npx", ["--no-install", "vsce", "ls"], { cwd: root, encoding: "utf8", shell: process.platform == "win32" });
const files = listed.stdout.trim().split("\n").sort();

check("vsce lists the extension's files", listed.status == 0, listed.stderr);
check("…exactly what VS Code needs, and the README and changelog", files.join() == "CHANGELOG.md,README.md,language-configuration.json,package.json,syntaxes/mana.tmLanguage.json", files.join());

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const language = manifest.contributes.languages[0], grammar = manifest.contributes.grammars[0];
check("its ID: mana-js.mana", `${manifest.publisher}.${manifest.name}` == "mana-js.mana");
check(".mana files are the mana language, with the grammar for source.mana", language.id == "mana" && language.extensions.join() == ".mana" && grammar.language == "mana" && grammar.scopeName == "source.mana" && grammar.path == "./syntaxes/mana.tmLanguage.json");
check("…and the grammar it names is that one", JSON.parse(readFileSync(new URL(`../${grammar.path}`, import.meta.url), "utf8")).scopeName == "source.mana");
