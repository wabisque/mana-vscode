// What the grammar makes of a `.mana` file (F8): its blocks, the template as Mana reads it, and the
// languages it hands the rest to.
import { check } from "./support/check.mjs";
import { asked, tokenize } from "./support/grammar.mjs";

// The scopes of the first token with this text (on this line, if given), joined.
const scopes = (tokens, text, line) => tokens.find(token => token.text == text && (line === undefined || token.line == line))?.scopes.join(" ") ?? "(no such token)";
const has = (tokens, text, scope, line) => scopes(tokens, text, line).split(" ").includes(scope);

const card = tokenize(`<!-- A card. -->
<template>
  <section class="card" :title="name" @click.prevent="open(id)" m-on:[event]="go" #option="{ item }">
    <Picker m-if="shown" />
    <router-view m-for="row in rows" />
    <Teleport m-else-if="far"></Teleport>
    <p>{{ count + 1 }} &amp; more</p>
    <template m-else><i></i></template>
  </section>
</template>
<script lang="ts">
const typed: number = 1;
</script>
<script>
let plain = 2;
</script>
<style scoped>
.card { color: red; }
</style>`);

// ---------- The blocks ----------
check("a comment outside the blocks", has(card, " A card. ", "comment.block.html"));
check("the template, the scripts and the style, each a block of its own", has(card, "section", "meta.block.template.mana") && has(card, "const typed: number = 1;", "meta.block.script.mana") && has(card, ".card { color: red; }", "meta.block.style.mana"));
check("<script lang=\"ts\"> is TypeScript, <script> JavaScript, <style> CSS", has(card, "const typed: number = 1;", "source.ts") && has(card, "let plain = 2;", "source.js") && has(card, ".card { color: red; }", "source.css"), scopes(card, "let plain = 2;"));
check("…each language VS Code's own grammar", ["source.ts", "source.js", "source.css"].every(scope => asked.has(scope)), [...asked].join());

// ---------- Tags ----------
check("HTML's elements as tags", has(card, "section", "entity.name.tag.html", 3) && has(card, "p", "entity.name.tag.html", 7));
check("a name with a capital or a dash is a component", has(card, "Picker", "support.class.component.mana") && has(card, "router-view", "support.class.component.mana") && has(card, "Teleport", "support.class.component.mana"));
check("a <template> inside the template opens and closes as a pair, so the file's own is found where it is", has(card, "template", "entity.name.tag.html", 8) && has(card, "template", "entity.name.tag.template.html", 10) && has(card, "const typed: number = 1;", "source.ts"), scopes(card, "template", 10));

// ---------- Attributes and directives ----------
check("a plain attribute: its name, and its value a string", has(card, "class", "entity.other.attribute-name.html") && has(card, "card", "string.quoted.double.html", 3));
check(":title — the shorthand, its argument, its value TypeScript", has(card, ":", "entity.other.attribute-name.shorthand.mana", 3) && has(card, "title", "entity.other.attribute-name.argument.mana") && has(card, "name", "source.ts.embedded.mana"));
check("@click.prevent — an event, its modifier, its value statements", has(card, "@", "entity.other.attribute-name.shorthand.event.mana") && has(card, "prevent", "storage.modifier.mana") && has(card, ".", "punctuation.separator.modifier.mana", 3) && has(card, "open(id)", "source.ts.embedded.mana") && has(card, "open(id)", "meta.attribute.directive.event.mana"));
check("m-on:[event] — the directive, and a dynamic argument as TypeScript", has(card, "m-on", "entity.other.attribute-name.directive.mana") && has(card, "[", "punctuation.definition.argument.begin.mana") && has(card, "event", "source.ts.embedded.mana"));
check("#option — a slot's value, destructured, as TypeScript", has(card, "#", "entity.other.attribute-name.shorthand.mana") && has(card, "{ item }", "source.ts.embedded.mana"));
check("m-if, m-else-if and m-else are conditions, m-for a loop", has(card, "m-if", "keyword.control.conditional.mana") && has(card, "m-else-if", "keyword.control.conditional.mana") && has(card, "m-else", "keyword.control.conditional.mana") && has(card, "m-for", "keyword.control.loop.mana"));
check("…their values TypeScript", has(card, "shown", "source.ts.embedded.mana") && has(card, "row in rows", "source.ts.embedded.mana"));

// ---------- Text ----------
check("{{ }}: the braces, and TypeScript inside", has(card, "{{", "punctuation.section.embedded.begin.mana") && has(card, " count + 1 ", "source.ts.embedded.mana") && has(card, "}}", "punctuation.section.embedded.end.mana"));
check("a character reference", has(card, "amp", "constant.character.entity.html"));
check("other text is the template's, not a string or code", scopes(card, " more") == "meta.block.template.mana text.html.mana", scopes(card, " more"));

// ---------- Across lines ----------
const spread = tokenize(`<template>
  <button
    :disabled="busy"
    @click="
      save();
      close()
    "
  >{{
    label
  }}</button>
</template>`);
check("a tag over several lines: its attributes still read as directives", has(spread, ":", "entity.other.attribute-name.shorthand.mana", 3) && has(spread, "busy", "source.ts.embedded.mana"));
check("…an event's value over several lines, TypeScript throughout", spread.filter(token => token.line >= 5 && token.line <= 6 && token.text.trim()).every(token => token.scopes.includes("source.ts.embedded.mana")), JSON.stringify(spread.filter(token => token.line == 5)));
check("…and {{ }} over several lines", spread.some(token => token.line == 9 && token.text.includes("label") && token.scopes.includes("source.ts.embedded.mana")));

// ---------- <script setup> ----------
const setup = tokenize(`<script setup lang="ts">
const typed: number = defineProps({});
</script>
<script setup>
let plain = defineEmits([]);
</script>`);
check("<script setup lang=\"ts\"> is TypeScript and <script setup> JavaScript, `setup` an attribute", has(setup, "const typed: number = defineProps({});", "source.ts") && has(setup, "let plain = defineEmits([]);", "source.js") && has(setup, "setup", "entity.other.attribute-name.html", 1));
