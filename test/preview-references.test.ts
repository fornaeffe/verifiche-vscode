import { test } from "node:test";
import assert from "node:assert/strict";
import { render, exercise, exam } from "../src/core";

test("preview anchors identify occurrences across omissions and nested repeats; export stays clean", () => {
  const e = exercise(
    "---\ntipo: A\n---\n:::variante base\nDomanda.\n:::\n",
    "esempio",
  );
  const v = exam(`titolo: Sintetica
tracce: [{id: prova}]
blocchi:
  - esercizio: esempio
    versioni: {default: base}
  - gruppo:
      esercizi:
        - esercizio: esempio
          versioni: {prova: ''}
        - esercizio: esempio
          versioni: {default: base}
`);
  const lib = { base: process.cwd(), exercises: new Map([[e.id, e]]) };
  const plain = render(v, "prova", lib).html;
  const preview = render(v, "prova", lib, undefined, true).html;
  assert.deepEqual(
    [...preview.matchAll(/data-preview-ref="(\d+)"/g)].map((m) => m[1]),
    ["0", "2"],
  );
  assert.equal(preview.replace(/ data-preview-ref="\d+"/g, ""), plain);
  assert.doesNotMatch(
    plain,
    /data-preview-ref|Vai al riferimento|Apri variante/,
  );
});
