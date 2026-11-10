import * as vscode from "vscode";
import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import { exercise } from "../../src/core";
import { structure } from "../../src/document";

export async function checkAssociation(api: any) {
  const base = path.join(
    process.env.VERIFICHE_TEST_SECOND_ROOT!,
    "archivio/contenuti",
  );
  const uri = vscode.Uri.file(path.join(base, "esercizi/associazione.md"));
  await fs.writeFile(uri.fsPath, "");
  const doc = await vscode.workspace.openTextDocument(uri);
  await vscode.window.showTextDocument(doc, { preview: false });
  const lens = api.providers
    .provideCodeLenses(doc)
    .find((item: vscode.CodeLens) => item.command?.title === "Associazione");
  assert.ok(lens?.command, "Associazione deve essere offerto nei template");
  await vscode.commands.executeCommand(
    lens.command.command,
    ...lens.command.arguments,
  );
  const source = doc.getText();
  assert.equal(exercise(source).tipo, "Associazione");
  assert.deepEqual(exercise(source).variantOrder, ["seconda"]);
  assert.ok(doc.isDirty);
  await api.preview.show(doc, true);
  assert.match(api.preview.panel.webview.html, /associazione-colonne/);

  const file = path.join(base, "verifiche/associazione.yaml");
  await fs.writeFile(
    file,
    "titolo: Associazione\ntracce: [{id: prova}]\nblocchi: [{esercizio: associazione, versioni: {prova: seconda}}]\n",
  );
  const exam = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
  await api.preview.show(exam, true);
  assert.match(api.preview.panel.webview.html, /Fusione/); // Uses the unsaved template.
  await api.providers.diagnose(exam);
  assert.equal(api.providers.diagnostics.get(exam.uri)?.length, 0);
  const files = await vscode.commands.executeCommand<string[]>(
    "verifiche.exportAll",
  );
  assert.equal(files?.length, 1);
  await fs.copyFile(
    files![0],
    path.join(process.env.VERIFICHE_TEST_RESULTS!, "association.pdf"),
  );
  await api.preview.choose(
    exam,
    structure(exam.getText()).references[0].node.range![0],
    "prova",
  );
  assert.match(api.preview.panel.webview.html, /Usa seconda/);
  await fs.writeFile(
    path.join(
      process.env.VERIFICHE_TEST_RESULTS!,
      "style-picker-Associazione.html",
    ),
    api.preview.panel.webview.html,
  );
  // Closing the panel ends picker mode before testing malformed content.
  api.preview.dispose();

  const replace = async (text: string) => {
    const edit = new vscode.WorkspaceEdit();
    edit.replace(
      uri,
      new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)),
      text,
    );
    assert.ok(await vscode.workspace.applyEdit(edit));
  };
  await replace(source.replace("## Destra", "## Mancante"));
  await api.providers.diagnose(doc);
  assert.match(
    api.providers.diagnostics.get(uri)![0].message,
    /seconda: Associazione:/,
  );
  await api.providers.diagnose(exam);
  assert.match(
    api.providers.diagnostics.get(exam.uri)![0].message,
    /Associazione:/,
  );
  await api.preview.show(doc, true);
  assert.match(api.preview.panel.webview.html, /Anteprima non disponibile/);
  await api.preview.show(exam, true);
  await assert.rejects(api.pdf(true), /Associazione:/);
  await replace(source);
  await api.providers.diagnose(doc);
  assert.equal(api.providers.diagnostics.get(uri)?.length, 0);
  assert.ok(doc.isDirty);
  await api.preview.show(doc, true);
  console.log(
    "PASS: Associazione CodeLens/template/configured variant, unsaved buffers, picker, invalid-column diagnostics and recovery",
  );
}
