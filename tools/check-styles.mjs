import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

// Inspect the real, fully embedded preview documents saved by the Extension Host.
export async function checkStyles(output = path.resolve("test-results")) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1050, height: 1600 },
    });
    const load = async (name) => {
      const html = await fs.readFile(path.join(output, name), "utf8");
      await page.setContent(
        html
          .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
          .replace(/<meta\b[^>]*http-equiv=[^>]*>/gi, ""),
      );
      const frame = page.frames().find((f) => f !== page.mainFrame());
      assert.ok(frame, "Anteprima iframe assente");
      await frame.locator("body").waitFor();
      await frame.evaluate(() => document.fonts.ready);
      return frame;
    };
    const checkResponses = async (frame) => {
      const positions = await frame
        .locator(".risposta")
        .evaluateAll((responses) =>
          responses.map((response) => {
            const li = response.closest("li");
            const bounds = li.getBoundingClientRect(),
              answer = response.getBoundingClientRect();
            const range = document.createRange();
            range.setStart(li, 0);
            range.setEndBefore(response);
            const text = [...range.getClientRects()];
            return {
              positioned: getComputedStyle(li).position,
              contained:
                answer.left >= bounds.left &&
                answer.right <= bounds.right + 1 &&
                answer.top >= bounds.top - 1,
              overlap: text.some(
                (r) =>
                  r.width > 0 &&
                  r.left < answer.right &&
                  r.right > answer.left + 1 &&
                  r.top < answer.bottom &&
                  r.bottom > answer.top,
              ),
            };
          }),
        );
      assert.ok(positions.length >= 2);
      for (const p of positions) {
        assert.equal(p.positioned, "relative");
        assert.ok(p.contained, "Risposta fuori dalla propria riga");
        assert.equal(p.overlap, false, "Risposta sovrapposta al testo");
      }
    };
    const checkAssociation = async (frame) => {
      const geometry = await frame
        .locator(".associazione-colonne")
        .evaluate((grid) => {
          const left = grid.querySelector(".associazione-sinistra"),
            right = grid.querySelector(".associazione-destra"),
            a = left.getBoundingClientRect(),
            b = right.getBoundingClientRect();
          return {
            gap: b.left - a.right,
            width: grid.getBoundingClientRect().width,
            aligned: Math.abs(a.top - b.top) < 1,
            items: [...grid.querySelectorAll("li")].map((li) => {
              const text = li
                  .querySelector(".associazione-testo")
                  .getBoundingClientRect(),
                point = li
                  .querySelector(".associazione-punto")
                  .getBoundingClientRect(),
                box = li.getBoundingClientRect();
              return {
                height: box.height,
                contained:
                  text.left >= box.left - 1 && text.right <= box.right + 1,
                noOverlap: li.closest(".associazione-sinistra")
                  ? text.right <= point.left
                  : point.right <= text.left,
              };
            }),
          };
        });
      assert.ok(
        geometry.width > 0 && geometry.gap >= geometry.width * 0.29,
        "Spazio centrale insufficiente",
      );
      assert.ok(
        geometry.aligned,
        "Le colonne devono iniziare alla stessa altezza",
      );
      for (const item of geometry.items) {
        assert.ok(
          item.height >= (10 * 96) / 25.4 - 1,
          "Elementi troppo ravvicinati",
        );
        assert.ok(
          item.contained && item.noOverlap,
          "Testo o punti sovrapposti",
        );
      }
    };
    const exam = await load("style-preview.html");
    assert.equal(await exam.locator(".esercizio").count(), 6);
    assert.equal(await exam.locator(".punti").count(), 6);
    assert.equal(await exam.locator(".page-break").count(), 1);
    assert.equal(
      await exam
        .locator(".katex-mathml")
        .first()
        .evaluate((el) => getComputedStyle(el).position),
      "absolute",
    );
    assert.ok(
      await exam
        .locator("img")
        .evaluateAll((images) =>
          images.every((img) => img.complete && img.naturalWidth > 0),
        ),
    );
    assert.equal(
      await exam
        .locator(".sm .opzioni")
        .evaluate((el) => getComputedStyle(el).marginTop),
      "0px",
    );
    assert.ok(
      Math.abs(
        (await exam
          .locator(".sm > p")
          .evaluate((el) => parseFloat(getComputedStyle(el).marginBottom))) -
          96 / 25.4,
      ) < 0.1,
    );
    await checkResponses(exam);
    await checkAssociation(exam);
    assert.equal(await exam.locator(".associazione-sinistra li").count(), 2);
    assert.equal(await exam.locator(".associazione-destra li").count(), 3);
    assert.ok(
      (await exam
        .locator(".associazione-destra li")
        .nth(1)
        .evaluate((li) => li.getBoundingClientRect().height)) >
        (10 * 96) / 25.4,
    );
    for (const legacy of [
      "data",
      "vf-grid",
      "vf-testo",
      "vf-etichetta",
      "etichettare-grid",
      "elenco",
      "spazio-dopo",
      "elenco-spaziato",
      "flex",
      "nascosto",
    ]) {
      const styles = await exam.locator("style").allTextContents();
      assert.ok(
        !styles.some((text) =>
          new RegExp("\\." + legacy + "(?=[\\s>{,:])").test(text),
        ),
        `Classe legacy: ${legacy}`,
      );
    }
    await page.locator("iframe").evaluate((el) => {
      el.style.height = el.contentDocument.body.scrollHeight + 60 + "px";
    });
    await page.screenshot({
      path: path.join(output, "style-preview.png"),
      fullPage: true,
    });
    await page.emulateMedia({ media: "print" });
    await checkAssociation(exam);
    assert.equal(
      await exam
        .locator(".page-break")
        .evaluate((el) => getComputedStyle(el).breakAfter),
      "page",
    );
    assert.equal(
      await exam
        .locator("body")
        .evaluate((el) => getComputedStyle(el).marginTop),
      "0px",
    );
    // Produce a second PDF from the displayed iframe to compare with the extension export.
    await page.setContent(await exam.content());
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: path.join(output, "style-preview.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    });
    await page.emulateMedia({ media: "screen" });
    for (const type of [
      "A",
      "SM",
      "VF",
      "Etichettare",
      "Completamento",
      "Associazione",
    ]) {
      const frame = await load(`style-exercise-${type}.html`);
      if (type === "VF" || type === "Etichettare") await checkResponses(frame);
      if (type === "Completamento")
        assert.ok(
          (await frame
            .locator(".completamento")
            .evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))) >
            20,
        );
      if (type === "Associazione") {
        await checkAssociation(frame);
        await page.screenshot({
          path: path.join(output, "association-preview.png"),
          fullPage: true,
        });
        await page.emulateMedia({ media: "print" });
        await checkAssociation(frame);
        await page.emulateMedia({ media: "screen" });
        // A later custom stylesheet can still override the built-in structure.
        // srcdoc is script-sandboxed: style load callbacks do not run there.
        await frame.evaluate(() => {
          const style = document.createElement("style");
          style.textContent =
            ".associazione-colonne { grid-template-columns: 1fr 1fr 1fr; }";
          document.head.append(style);
        });
        assert.ok(
          await frame.locator(".associazione-colonne").evaluate((grid) => {
            const widths = getComputedStyle(grid)
              .gridTemplateColumns.split(" ")
              .map(parseFloat);
            return Math.abs(widths[0] - widths[1]) < 1;
          }),
        );
      }
    }
    const picker = await load("style-picker-Associazione.html");
    await checkAssociation(picker);
    console.log(
      "PASS: Chromium screen/print styles, SM spacing, all exercise previews, long VF/Etichettare answers without overlap, image/math, legacy CSS absent",
    );
  } finally {
    await browser.close();
  }
}
