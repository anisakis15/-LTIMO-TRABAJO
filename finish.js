// ==========================================
// 06. THE FINAL TOUCH
// Raw casting -> finished piece
// The section is pinned and the scroll (scrub) moves the divider.
// The divider can also be dragged or moved with the arrow keys.
// ==========================================

(() => {
  const section = document.querySelector("#finish");
  const compare = section?.querySelector("[data-finish-compare]");
  const after = section?.querySelector("[data-finish-after]");
  const handle = section?.querySelector("[data-finish-handle]");

  if (!section || !compare || !after || !handle) return;

  gsap.registerPlugin(ScrollTrigger);

  // cut = where the finished photo starts, in % from the left
  // 100 = only the raw casting, 0 = only the finished piece
  const state = { cut: 100 };

  function setCut(value) {
    const cut = gsap.utils.clamp(0, 100, value);

    state.cut = cut;
    after.style.clipPath = `inset(0 0 0 ${cut}%)`;
    handle.style.left = `${cut}%`;
    handle.setAttribute("aria-valuenow", String(Math.round(100 - cut)));
  }

  /* ---------- Scroll: pin + scrub ---------- */

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    setCut(100);

    gsap.to(state, {
      cut: 0,
      ease: "none",
      onUpdate: () => setCut(state.cut),
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=120%",
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });

    // This pin adds space to the page, so the triggers below
    // (piece, catalog) have to be measured again in page order
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });

  // Reduced motion: no pin and no scroll animation,
  // the divider starts in the middle and moves only by hand
  mm.add("(prefers-reduced-motion: reduce)", () => {
    setCut(50);
  });

  /* ---------- Drag the divider on the image ---------- */

  let dragging = false;

  function cutFromPointer(event) {
    const box = compare.getBoundingClientRect();

    return ((event.clientX - box.left) / box.width) * 100;
  }

  compare.addEventListener("pointerdown", (event) => {
    dragging = true;
    compare.setPointerCapture(event.pointerId);
    setCut(cutFromPointer(event));
  });

  compare.addEventListener("pointermove", (event) => {
    if (dragging) setCut(cutFromPointer(event));
  });

  ["pointerup", "pointercancel"].forEach((name) => {
    compare.addEventListener(name, () => {
      dragging = false;
    });
  });

  /* ---------- Keyboard ---------- */

  handle.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      setCut(state.cut - 5);
      event.preventDefault();
    }

    if (event.key === "ArrowRight") {
      setCut(state.cut + 5);
      event.preventDefault();
    }
  });
})();
