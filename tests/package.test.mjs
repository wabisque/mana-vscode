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
check("…exactly what VS Code needs, and the README, changelog and licence", files.join() == "CHANGELOG.md,LICENSE,README.md,language-configuration.json,package.json,syntaxes/mana.tmLanguage.json", files.join());

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const language = manifest.contributes.languages[0], grammar = manifest.contributes.grammars[0];
check("its ID: mana-js.mana", `${manifest.publisher}.${manifest.name}` == "mana-js.mana");
check("it's MIT, as Mana is, with a LICENSE that says so", manifest.license == "MIT" && /^MIT License/.test(readFileSync(new URL("../LICENSE", import.meta.url), "utf8")) && /Innova GHX/.test(readFileSync(new URL("../LICENSE", import.meta.url), "utf8")));
check("its repository is wabisque/mana-vscode, in the manifest and where it links", manifest.repository.url == "git+https://github.com/wabisque/mana-vscode.git" && manifest.bugs.url == "https://github.com/wabisque/mana-vscode/issues" && !/github\.com[/:]innova-ghx/.test(readFileSync(new URL("../README.md", import.meta.url), "utf8") + readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8") + JSON.stringify(manifest)));
check("npm can't publish it: it's a .vsix", manifest.private === true);
check(".mana files are the mana language, with the grammar for source.mana", language.id == "mana" && language.extensions.join() == ".mana" && grammar.language == "mana" && grammar.scopeName == "source.mana" && grammar.path == "./syntaxes/mana.tmLanguage.json");
check("…and the grammar it names is that one", JSON.parse(readFileSync(new URL(`../${grammar.path}`, import.meta.url), "utf8")).scopeName == "source.mana");
