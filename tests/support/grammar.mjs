/*
 * The grammar as VS Code runs it: vscode-textmate, VS Code's own TextMate engine, on its Oniguruma regular
 * expressions. The grammars this one hands its blocks to (TypeScript, JavaScript and CSS) are VS Code's, not
 * here, so each is a stand-in with no rules; which of them the grammar asked for, and for what, is kept.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import oniguruma from "vscode-oniguruma";
import textmate from "vscode-textmate";

const require = createRequire(import.meta.url);
const grammarFile = new URL("../../syntaxes/mana.tmLanguage.json", import.meta.url);

await oniguruma.loadWASM(readFileSync(require.resolve("vscode-oniguruma/release/onig.wasm")).buffer);

export const asked = new Set();

const registry = new textmate.Registry({
  onigLib: Promise.resolve({
    createOnigScanner: sources => new oniguruma.OnigScanner(sources),
    createOnigString: text => new oniguruma.OnigString(text),
  }),
  loadGrammar: async scopeName => {
    if(scopeName == "source.mana")
      return textmate.parseRawGrammar(readFileSync(grammarFile, "utf8"), grammarFile.pathname);

    asked.add(scopeName);

    return {
      scopeName,
      patterns: [],
      repository: {
        expression: {
          patterns: [],
        },
      },
    };
  },
});

export const grammar = await registry.loadGrammar("source.mana");

// A file's tokens, line by line: each its text and its scopes, without the file's own (source.mana).
export function tokenize(source) {
  let state = textmate.INITIAL;

  return source.split("\n").flatMap((line, index) => {
    const { tokens, ruleStack } = grammar.tokenizeLine(line, state);

    state = ruleStack;

    return tokens.map(token => ({
      line: index + 1,
      text: line.slice(token.startIndex, token.endIndex),
      scopes: token.scopes.slice(1),
    }));
  });
}
