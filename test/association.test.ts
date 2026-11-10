import { test } from "node:test";
import assert from "node:assert/strict";
import { content, exercise, exam, render, validate } from "../src/core";
import { exerciseTemplate } from "../src/templates";
import { variants } from "../src/document";

const body =
  "Collega gli elementi.\n\n## Sinistra\n\n- **Fusione**\n- $\\ce{H2O}$\n\n## Destra\n\n- *Acqua*\n- Da solido a liquido\n- Distrattore";

test("Associazione rende consegna, colonne indipendenti, punti, enfasi e formule", () => {
  for (const text of [body, body.replace(/\n/g, "\r\n")]) {
    const html = content(text, "Associazione");
    assert.match(html, /^<p>Collega gli elementi\.<\/p>/);
    assert.match(html, /<strong>Fusione<\/strong>/);
    assert.match(html, /<em>Acqua<\/em>/);
    assert.match(html, /class="katex"/);
    assert.equal((html.match(/<li>/g) ?? []).length, 5);
    assert.equal((html.match(/aria-hidden="true">●/g) ?? []).length, 5);
    assert.doesNotMatch(html, /<h2>|## Sinistra|## Destra|opzioni/);
    assert.match(
      html,
      /associazione-sinistra[\s\S]*Fusione[\s\S]*associazione-destra[\s\S]*Acqua/,
    );
  }
});

test("i marcatori sono titoli Markdown al livello principale, non testo o codice", () => {
  const intro =
    "Esempi di marcatori:\n\n```md\n## Sinistra\n## Destra\n```\n\n> ## Sinistra\n\n- Un'indicazione\n";
  assert.match(content(intro + "\n" + body, "Associazione"), /<blockquote>/);
  assert.match(
    content(
      body.replace("- **Fusione**", "- Un elemento su\n  due righe"),
      "Associazione",
    ),
    /Un elemento su\ndue righe/,
  );
  // These headings remain ordinary Markdown for every other exercise type.
  assert.match(content(body, "A"), /<h2>Sinistra<\/h2>/);
});

test("Associazione rifiuta strutture ambigue e voci non supportate", () => {
  const invalid = [
    "",
    body.slice(body.indexOf("## Sinistra")),
    body.replace("## Destra", "## Sinistra"),
    body.replace("## Sinistra", "## Destra"),
    body.replace("## Sinistra", "### Sinistra"),
    body.replace("## Sinistra", "## **Sinistra**"),
    body.replace("## Destra", "## Destra\n\n## Destra"),
    body.replace("- **Fusione**\n- $\\ce{H2O}$", ""),
    body.slice(0, body.indexOf("- *Acqua*")),
    body.replace("- **Fusione**", "- **Fusione**\n  - Sottoelemento"),
    body.replace("- **Fusione**", "- **Fusione**\n\n  Secondo paragrafo"),
    body.replace("- **Fusione**", "- ![Immagine](/allegati/x.svg)"),
    body.replace("- **Fusione**", "- <b>HTML</b>"),
    body.replace("- **Fusione**", () => "- $$x^2$$"),
    body.replace("- **Fusione**", "- "),
    body + "\n\nTesto fuori dall'elenco.",
    body + "\n\n---\n\n- Altro elenco",
  ];
  for (const text of invalid)
    assert.throws(() => content(text, "Associazione"), /Associazione:/, text);
});

test("template e varianti di Associazione funzionano nella verifica e nella validazione", () => {
  const source =
    exerciseTemplate("Sintetico", "Associazione", "iniziale") +
    `\n:::variante seconda\n${body}\n:::\n`;
  const e = exercise(source);
  assert.deepEqual(e.variantOrder, ["iniziale", "seconda"]);
  assert.deepEqual(
    variants(source).map((v) => v.body.trim()),
    Object.values(e.varianti),
  );
  for (const text of Object.values(e.varianti)) content(text, e.tipo);
  const v = exam(
    "titolo: Test\ntracce: [{id: prova}, {id: '1'}]\nblocchi: [{esercizio: esempio, punti: 2, versioni: {prova: iniziale, '1': seconda}}]",
  );
  const lib = { base: ".", exercises: new Map([["esempio", e]]) };
  assert.deepEqual(validate(v, lib).errors, []);
  const result = render(v, "1", lib);
  assert.equal(result.total, 2);
  assert.equal(result.count, 1);
  assert.match(result.html, /class="esercizio associazione /);
  assert.ok(
    result.html.indexOf("/stili/associazione.css") <
      result.html.indexOf("/stili/predefinito.css"),
  );
  e.varianti.seconda = "Colonne mancanti";
  assert.equal(validate(v, lib).errors.length, 1);
  assert.throws(() => render(v, "1", lib), /Associazione:/);
});
