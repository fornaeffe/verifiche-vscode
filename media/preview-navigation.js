// Runs only in the trusted outer panel; exercise iframes remain script-free.
(() => {
  const savedScroll = state[key] || 0;
  let restored = false;
  document
    .getElementById("follow")
    ?.addEventListener("click", () => send({ type: "follow", generation }));
  const dialog = document.getElementById("reference-dialog");
  const toggle = document.getElementById("references");
  let currentReference;
  const positionDialog = () => {
    if (!dialog?.open || !currentReference) return;
    const anchor = currentReference.getBoundingClientRect();
    const gap = 8;
    const left = Math.max(
      12,
      Math.min(
        anchor.right - dialog.offsetWidth,
        innerWidth - dialog.offsetWidth - 12,
      ),
    );
    const below = anchor.bottom + gap;
    const top =
      below + dialog.offsetHeight <= innerHeight - 12
        ? below
        : Math.max(12, anchor.top - dialog.offsetHeight - gap);
    dialog.style.left = `${left}px`;
    dialog.style.top = `${top}px`;
  };
  document.querySelectorAll(".ref-open").forEach((button) => {
    button.addEventListener("click", () => {
      currentReference = button;
      document.getElementById("reference-label").textContent = button.title;
      dialog.showModal();
      positionDialog();
    });
  });
  dialog?.querySelectorAll("[data-destination]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(currentReference.closest("nav").dataset.ref);
      dialog.close();
      send({
        type: "navigate",
        index,
        destination: button.dataset.destination,
        generation,
      });
    });
  });
  dialog?.addEventListener("click", (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    )
      dialog.close();
  });
  dialog?.addEventListener("close", () => {
    const target = currentReference?.getClientRects().length
      ? currentReference
      : toggle;
    target?.focus({ preventScroll: true });
    currentReference = undefined;
  });
  const layout = () => {
    document.querySelectorAll(".with-references iframe").forEach((frame) => {
      const content = frame.contentDocument;
      const article = frame.parentElement;
      const firstNav = article.querySelector(".ref-tools");
      if (!content?.body || !firstNav) return;
      const frameTop =
        frame.getBoundingClientRect().top -
        article.getBoundingClientRect().top -
        article.clientTop;
      const { height, width, right } = getComputedStyle(firstNav);
      const spacing = parseFloat(height) + 2;
      const tops = [];
      content
        .querySelectorAll("section[data-preview-ref]")
        .forEach((section, number) => {
          const nav = article.querySelector(
            `nav[data-ref="${section.dataset.previewRef}"]`,
          );
          if (!nav) return;
          const button = nav.querySelector(".ref-open");
          const label = `Esercizio ${number + 1} · ${nav.dataset.description}`;
          button.title = label;
          button.setAttribute("aria-label", `Riferimenti ${label}`);
          const top = frameTop + section.getBoundingClientRect().top;
          nav.style.top = `${top}px`;
          tops.push(top);
        });
      tops.sort((a, b) => a - b);
      const fits =
        tops.length > 0 &&
        frame.clientWidth >= parseFloat(width) + parseFloat(right) &&
        !tops.some((top, index) => index > 0 && top - tops[index - 1] < spacing);
      article.classList.toggle("references-unplaced", !fits);
    });
    if (dialog?.open && !currentReference?.getClientRects().length)
      dialog.close();
    positionDialog();
  };
  let revealed = false;
  const reveal = () => {
    layout();
    if (highlight === null || revealed) return;
    const nav = document.querySelector(`nav[data-ref="${highlight}"]`);
    const frame = document.querySelector("iframe");
    const section = frame?.contentDocument?.querySelector(
      `section[data-preview-ref="${highlight}"]`,
    );
    if (!section) return;
    revealed = true;
    const target = nav?.getClientRects().length ? nav : section;
    target.dataset.revealed = "true";
    target.scrollIntoView({ block: "center" });
    const old = target.style.outline;
    target.style.outline = "2px solid Highlight";
    setTimeout(() => {
      target.style.outline = old;
    }, 1800);
  };
  const update = () => {
    fit();
    if (
      !restored &&
      document.querySelector("iframe")?.contentDocument?.readyState ===
        "complete"
    ) {
      restored = true;
      if (highlight === null) window.scrollTo(0, savedScroll);
    }
    reveal();
  };
  if (toggle) {
    toggle.checked = state.references !== false;
    document.body.classList.toggle("references-hidden", !toggle.checked);
    toggle.addEventListener("change", () => {
      dialog?.close();
      state.references = toggle.checked;
      api.setState(state);
      document.body.classList.toggle("references-hidden", !toggle.checked);
      update();
    });
  }
  document
    .querySelectorAll("iframe")
    .forEach((frame) => frame.addEventListener("load", update));
  window.addEventListener("resize", update);
  setTimeout(update, 120);
  setTimeout(update, 550);
})();
