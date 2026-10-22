import * as vscode from "vscode";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { structure, variants } from "../../src/document";

export async function checkNavigation(api: any) {
  const preview = api.preview;
  const waitFor = async (predicate: () => boolean) => {
    const until = Date.now() + 10000;
    while (!predicate() && Date.now() < until)
      await new Promise((r) => setTimeout(r, 30));
    assert.ok(predicate(), "Navigation state did not settle");
  };
  const root = process.env.VERIFICHE_TEST_ROOT!;
  const file = path.join(root, "contenuti/verifiche/navigazione.yaml");
  await fs.writeFile(
    file,
    `titolo: Navigazione sintetica
tracce: [{id: prova}, {id: altra}]
blocchi:
  - esercizio: scienze/esempio
    versioni: {default: base}
  - gruppo:
      esercizi:
        - esercizio: scienze/esempio
          versioni: {prova: '', altra: base}
        - esercizio:
            id: scienze/esempio
            versioni: {default: seconda}
`,
  );
  const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
  const ex = await vscode.workspace.openTextDocument(
    vscode.Uri.file(path.join(root, "contenuti/esercizi/scienze/esempio.md")),
  );
  await vscode.window.showTextDocument(ex, {
    viewColumn: vscode.ViewColumn.One,
    preview: false,
  });
  await vscode.window.showTextDocument(doc, {
    viewColumn: vscode.ViewColumn.One,
    preview: false,
  });
  await preview.show(doc, true);
  const lenses: vscode.CodeLens[] = await vscode.commands.executeCommand(
    "vscode.executeCodeLensProvider",
    doc.uri,
  );
  assert.equal(
    lenses.filter((l) => l.command?.command === "verifiche.revealPreview")
      .length,
    3,
  );
  const tabCount = () =>
    vscode.window.tabGroups.all
      .flatMap((g) => g.tabs)
      .filter(
        (t) =>
          t.input instanceof vscode.TabInputText &&
          [doc.uri.toString(), ex.uri.toString()].includes(
            t.input.uri.toString(),
          ),
      ).length;
  const before = tabCount();
  const ui = process.env.VERIFICHE_UI_TEST;
  const marker = async (name: string) => {
    if (!ui) return;
    await new Promise((r) => setTimeout(r, 1200));
    await fs.writeFile(path.join(ui, "ui-ready-navigation-" + name), "ready");
    const until = Date.now() + 20000;
    while (Date.now() < until) {
      const result = await fs
        .readFile(path.join(ui, "ui-done-navigation-" + name), "utf8")
        .catch(() => "");
      if (result) {
        assert.equal(result, "ok");
        return;
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    throw Error("Timeout navigazione " + name);
  };
  if (ui) await marker("variant");
  else await preview.navigateReference(2, "variant");
  await waitFor(
    () =>
      vscode.window.activeTextEditor?.document === ex &&
      !!preview.snapshot &&
      preview.panel.webview.html.includes("Anteprima fissata"),
  );
  assert.equal(preview.document, doc);
  assert.equal(vscode.window.activeTextEditor?.document, ex);
  assert.equal(
    ex.offsetAt(vscode.window.activeTextEditor!.selection.start),
    variants(ex.getText()).find((v) => v.id === "seconda")!.start,
  );
  assert.match(preview.panel.webview.html, /Anteprima fissata/);
  assert.equal(tabCount(), before);
  if (ui) await marker("yaml");
  else await preview.navigateReference(2, "yaml");
  await waitFor(
    () =>
      vscode.window.activeTextEditor?.document === doc && !!preview.snapshot,
  );
  assert.equal(vscode.window.activeTextEditor?.document, doc);
  assert.equal(
    doc.offsetAt(vscode.window.activeTextEditor!.selection.start),
    structure(doc.getText()).references[2].node.range![0],
  );
  assert.equal(tabCount(), before);
  await vscode.commands.executeCommand(
    "verifiche.revealPreview",
    doc.uri,
    structure(doc.getText()).references[2].block.node.range![0],
  );
  if (ui) await marker("reverse");
  assert.match(preview.panel.webview.html, /highlight=2/);
  await preview.navigateReference(2, "variant");
  if (ui) await marker("follow");
  else await preview.followEditor();
  await waitFor(
    () =>
      preview.document === ex &&
      !!preview.panel &&
      !preview.panel.webview.html.includes("Anteprima fissata"),
  );
  assert.equal(preview.document, ex);
  assert.doesNotMatch(preview.panel.webview.html, /Anteprima fissata/);
  // Old webview messages must not navigate after a new snapshot is installed.
  await vscode.window.showTextDocument(doc, { preview: false });
  await preview.show(doc, true);
  const staleGeneration = preview.revision;
  await preview.refresh();
  await preview.navigateReference(2, "variant", staleGeneration);
  assert.equal(vscode.window.activeTextEditor?.document, doc);
  await preview.navigateReference(2, "variant");
  const originalExercise = ex.getText();
  const replaceExercise = async (text: string) => {
    const edit = new vscode.WorkspaceEdit();
    edit.replace(
      ex.uri,
      new vscode.Range(ex.positionAt(0), ex.positionAt(ex.getText().length)),
      text,
    );
    assert.ok(await vscode.workspace.applyEdit(edit));
    await preview.refresh();
  };
  await replaceExercise(
    originalExercise.replace(
      ":::variante seconda\n",
      ":::variante seconda\nAggiornamento sintetico.\n",
    ),
  );
  assert.equal(preview.document, doc);
  assert.match(preview.panel.webview.html, /Aggiornamento sintetico/);
  await replaceExercise(originalExercise);
  await ex.save();
  // An unrelated data document ends the pinned workflow.
  await preview.show(doc, true);
  await preview.navigateReference(2, "variant");
  const other = await vscode.workspace.openTextDocument(
    vscode.Uri.file(path.join(root, "contenuti/verifiche/esempio.yaml")),
  );
  await vscode.window.showTextDocument(other, { preview: false });
  await preview.activeEditor(other);
  assert.equal(preview.document, other);
  assert.doesNotMatch(preview.panel.webview.html, /Anteprima fissata/);
  // Closing the linked exercise ends pinning even when the panel has focus.
  await preview.show(doc, true);
  await preview.navigateReference(2, "variant");
  const exTabs = vscode.window.tabGroups.all
    .flatMap((g) => g.tabs)
    .filter(
      (t) =>
        t.input instanceof vscode.TabInputText &&
        t.input.uri.toString() === ex.uri.toString(),
    );
  await vscode.window.tabGroups.close(exTabs);
  await preview.tabsClosed();
  await waitFor(
    () => !preview.panel.webview.html.includes("Anteprima fissata"),
  );
  assert.doesNotMatch(preview.panel.webview.html, /Anteprima fissata/);
  // Closing the exam releases the pin and follows the exercise still open.
  await new Promise((r) => setTimeout(r, 600));
  await preview.show(doc, true);
  await preview.navigateReference(2, "variant");
  await waitFor(
    () =>
      vscode.window.activeTextEditor?.document.uri.toString() ===
      ex.uri.toString(),
  );
  const reopenedExercise = vscode.window.activeTextEditor!.document;
  const examTabs = vscode.window.tabGroups.all
    .flatMap((g) => g.tabs)
    .filter(
      (t) =>
        t.input instanceof vscode.TabInputText &&
        t.input.uri.toString() === doc.uri.toString(),
    );
  await vscode.window.tabGroups.close(examTabs);
  await preview.tabsClosed();
  await waitFor(
    () =>
      preview.document === reopenedExercise &&
      !preview.panel.webview.html.includes("Anteprima fissata"),
  );
  assert.doesNotMatch(preview.panel.webview.html, /Anteprima fissata/);
  console.log(
    "PASS: preview navigation, repeated/nested references, existing tabs, reverse CodeLens, follow editor and tab closure lifecycle",
  );
}
