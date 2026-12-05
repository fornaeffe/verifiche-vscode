import assert from "node:assert/strict";
import { test } from "node:test";
import { exam, exercise, render, validate } from "../src/core";

test("il segnaposto mostra il totale finale nei testi risolti per la traccia", () => {
  const document = exam(`
titolo: Prova sintetica
tracce:
  - id: completa
  - id: breve
  - id: senza-totale
blocchi:
  - contenuto:
      testo: "**Massimo:** {{totale_punti}} punti."
      versioni:
        breve: "Massimo breve: {{totale_punti}}."
        senza-totale: ""
  - istruzioni:
      punti: 0.5
      versioni:
        default: "Su {{totale_punti}} punti, {{totale_punti}} disponibili."
        senza-totale: "Rispondi."
  - gruppo:
      punti: 1
      istruzioni:
        testo: "Totale della prova: {{totale_punti}}."
        versioni: { senza-totale: "" }
      esercizi:
        - esercizio:
            id: quesito
            punti: 2
            versioni: { completa: base, default: "" }
`);
  const library = {
    base: ".",
    exercises: new Map([
      [
        "quesito",
        exercise(
          "---\ntipo: A\n---\n\n:::variante base\nDescrivi il fenomeno.\n:::",
        ),
      ],
    ]),
  };
  const full = render(document, "completa", library);
  assert.equal(full.total, 3.5);
  assert.match(full.html, /<strong>Massimo:<\/strong> 3,5 punti\./);
  assert.match(full.html, /Su 3,5 punti, 3,5 disponibili\./);
  assert.match(full.html, /Totale della prova: 3,5\./);

  const short = render(document, "breve", library);
  assert.equal(short.total, 1.5);
  assert.match(short.html, /Massimo breve: 1,5\./);
  assert.match(short.html, /Totale della prova: 1,5\./);

  const withoutTotal = render(document, "senza-totale", library);
  assert.equal(withoutTotal.total, 1.5);
  assert.match(withoutTotal.html, /Rispondi\./);
  assert.doesNotMatch(withoutTotal.html, /1,5|Massimo|Totale della prova/);
  for (const { html } of [full, short, withoutTotal]) {
    assert.doesNotMatch(html, /<footer|{{totale_punti}}/);
  }
  assert.deepEqual(validate(document, library).warnings, [
    "Totali diversi fra le tracce",
  ]);
});

test("il segnaposto in un testo diretto mostra anche un totale pari a zero", () => {
  const document = exam(`
titolo: Prova sintetica
tracce: [{ id: prova }]
blocchi:
  - contenuto: ""
  - contenuto: "{{totale_punti}} punti"
`);
  const { html, total } = render(document, "prova", {
    base: ".",
    exercises: new Map(),
  });
  assert.equal(total, 0);
  assert.match(html, /<p>0 punti<\/p>/);
});
