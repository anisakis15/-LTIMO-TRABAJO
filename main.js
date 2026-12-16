/* =========================================================
   SIMUERO — INTRO
   1) photos piled up
   2) on scroll they separate and orbit with depth
   3) they rise and form a row
   4) the row loops sideways automatically
   GSAP + ScrollTrigger + Lenis
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

const root = document.querySelector("#intro");
const stage = root?.querySelector("[data-stage]");
const track = root?.querySelector("[data-track]");
const copy = root?.querySelector("[data-copy]");
const figs = gsap.utils.toArray(".fig", root);
const logo = document.querySelector("[data-logo]");
const N = figs.length;

if (root && stage && track && figs.length) {
  const PILE = [
    { r: -9, x: -14, y: 8 },
    { r: 6, x: 10, y: -6 },
    { r: -4, x: -6, y: 14 },
    { r: 10, x: 16, y: 4 },
    { r: -7, x: -10, y: -10 },
    { r: 4, x: 8, y: 12 },
    { r: -12, x: -18, y: -2 },
    { r: 8, x: 12, y: -8 },
  ];

  const PILE_SCALE = 0.8;
  const ORBIT_FAR = 0.36;
  const ORBIT_NEAR = 0.8;
  const SPIN = Math.PI * 2.5;
  const IDLE_SPEED = 0.18;
  const TILT_Y = 28;
  const RISE_STAGGER = 0.5;
  const LOOP_SPEED = 0.15;

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = gsap.utils.clamp(0, 1);
  const easeRise = gsap.parseEase("power2.inOut");
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const abortController = new AbortController();

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener(
        "click",
        (event) => {
          const id = anchor.getAttribute("href");
          if (id?.length > 1 && document.querySelector(id)) {
            event.preventDefault();
            lenis.scrollTo(id);
          }
        },
        { signal: abortController.signal },
      );
    });

    const first = figs[0];
    const last = figs[N - 1];
    const gap = parseFloat(getComputedStyle(track).columnGap || 0);
    const setWidth0 =
      last.offsetLeft + last.offsetWidth - first.offsetLeft + gap;
    const copies =
      Math.ceil(
        Math.max(window.screen.width, window.innerWidth) /
          Math.max(setWidth0, 1),
      ) + 1;

    const clones = [];
    for (let c = 0; c < copies; c++) {
      figs.forEach((fig) => {
        const clone = fig.cloneNode(true);
        clone.classList.add("fig--clone");
        clone.setAttribute("aria-hidden", "true");
        const img = clone.querySelector("img");
        if (img) img.alt = "";
        track.appendChild(clone);
        clones.push(clone);
      });
    }

    const p = { spread: 0, spin: 0, rise: 0, idle: 0 };
    const state = { x: 0 };
    const setX = gsap.quickSetter(track, "x", "px");
    let aligned = false;
    let visible = true;

    let W = 0,
      H = 0,
      cx = 0,
      cy = 0,
      rx = 0,
      ry = 0,
      setWidth = 0;
    const slot = [];

    function measure() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      const wide = W >= 768;
      cx = W / 2;
      cy = H * 0.52;
      rx = W * (wide ? 0.34 : 0.4);
      ry = H * (wide ? 0.2 : 0.15);

      figs.forEach((fig, i) => {
        slot[i] = {
          x: track.offsetLeft + fig.offsetLeft + fig.offsetWidth / 2,
          y: track.offsetTop + fig.offsetTop + fig.offsetHeight / 2,
        };
      });

      setWidth = clones.length ? clones[0].offsetLeft - first.offsetLeft : 0;
    }

    function render() {
      const spread = p.spread;
      const rise = p.rise;
      const tx = state.x;

      stage.style.setProperty("--amp", (1 - spread).toFixed(3));

      for (let i = 0; i < N; i++) {
        const fig = figs[i];

        const angle = (i / N) * Math.PI * 2 + p.spin + p.idle;
        const sn = Math.sin(angle);
        const cs = Math.cos(angle);
        const depth = (sn + 1) / 2;

        const orbitX = cx + rx * cs;
        const orbitY = cy + ry * sn;
        const orbitScale = lerp(ORBIT_FAR, ORBIT_NEAR, depth);

        const baseX = lerp(cx + PILE[i % PILE.length].x, orbitX, spread);
        const baseY = lerp(cy + PILE[i % PILE.length].y, orbitY, spread);
        const baseScale = lerp(PILE_SCALE, orbitScale, spread);
        const baseRotation = lerp(PILE[i % PILE.length].r, cs * 8, spread);
        const baseRotationY = -cs * TILT_Y * spread;
        const baseZ = lerp(i, depth * 100 + 10, spread);
        const baseOpacity = lerp(1, lerp(0.65, 1, depth), spread);
        const lift = depth * spread;

        const staggerProgress = easeRise(
          clamp01(
            rise * (1 + RISE_STAGGER) - (i / Math.max(N - 1, 1)) * RISE_STAGGER,
          ),
        );

        gsap.set(fig, {
          x: lerp(baseX - slot[i].x - tx, 0, staggerProgress),
          y: lerp(baseY - slot[i].y, 0, staggerProgress),
          scale: lerp(baseScale, 1, staggerProgress),
          rotation: lerp(baseRotation, 0, staggerProgress),
          rotationY: lerp(baseRotationY, 0, staggerProgress),
          transformPerspective: 900,
          zIndex: Math.round(baseZ * (1 - staggerProgress)),
          opacity: lerp(baseOpacity, 1, staggerProgress),
        });

        fig.style.setProperty(
          "--lift",
          (lift * (1 - staggerProgress)).toFixed(3),
        );
      }
    }

    measure();

    const onRefresh = () => {
      measure();
      render();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);

    const entrance = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });

    if (logo) {
      entrance.from(logo, {
        autoAlpha: 0,
        y: -12,
        duration: 0.8,
        ease: "power3.out",
      });
    }

    entrance.from(
      figs.map((fig) => fig.querySelector("img")),
      {
        autoAlpha: 0,
        clipPath: "inset(100% 0% 0% 0%)",
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
      },
      "-=0.4",
    );

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: () => {
        render();

        const nowAligned = p.rise >= 0.999;
        if (nowAligned === aligned) return;

        aligned = nowAligned;

        if (aligned) {
          gsap.killTweensOf(state);
        } else if (state.x !== 0) {
          gsap.to(state, {
            x: 0,
            duration: 0.5,
            ease: "power2.out",
            onUpdate: () => {
              setX(state.x);
              render();
            },
          });
        }
      },
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: "+=300%",
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .to(p, { spread: 1, duration: 1, ease: "power2.inOut" }, 0)
      .to(p, { spin: SPIN, duration: 2.7 }, 0.3)
      .to(p, { rise: 1, duration: 1 }, 2.0);

    if (copy) {
      timeline.fromTo(
        copy.children,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
          stagger: 0.15,
        },
        2.6,
      );
    }

    timeline.fromTo(
      clones,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.25 },
      2.85,
    );

    render();

    const loop = (time, delta) => {
      if (!visible) return;

      if (p.rise < 1 && p.spread > 0.02) {
        p.idle += (delta / 1000) * IDLE_SPEED;
        render();
      }

      if (!aligned || !setWidth) return;

      state.x -= stage.clientWidth * LOOP_SPEED * (delta / 1000);
      if (state.x <= -setWidth) state.x += setWidth;
      setX(state.x);
    };

    gsap.ticker.add(loop);

    ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (visible = self.isActive),
    });

    /* ---------- Scroll reveals ---------- */
    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      const delay = parseFloat(element.dataset.revealDelay || 0);

      gsap.fromTo(
        element,
        { autoAlpha: 0, y: 25, filter: "blur(5px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.9,
          delay,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        },
      );
    });

    return () => {
      abortController.abort();
      gsap.ticker.remove(tick);
      gsap.ticker.remove(loop);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      clones.forEach((clone) => clone.remove());
      lenis.destroy();
    };
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(figs, {
      clearProps: "transform,opacity,visibility",
    });

    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      gsap.set(element, { autoAlpha: 1, clearProps: "all" });
    });
  });
}
