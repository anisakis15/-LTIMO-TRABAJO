/* =========================================================
   SIMUERO — MAIN JAVASCRIPT
   Journey animation + navigation + Stone gemstone physics
   ========================================================= */

   gsap.registerPlugin(ScrollTrigger);

   /* =========================================================
      SMOOTH SCROLL — LENIS
      ========================================================= */
   
   const prefersReducedMotion = window.matchMedia(
     "(prefers-reduced-motion: reduce)",
   ).matches;
   
   let lenis = null;
   
   if (!prefersReducedMotion) {
     lenis = new Lenis({ lerp: 0.1 });
   
     lenis.on("scroll", ScrollTrigger.update);
   
     gsap.ticker.add((time) => {
       lenis.raf(time * 1000);
     });
   
     gsap.ticker.lagSmoothing(0);
   }
   
   const root = document.querySelector("#intro");
   const stage = root?.querySelector("[data-stage]");
   const track = root?.querySelector("[data-track]");
   const copy = root?.querySelector("[data-copy]");
   const figs = root ? gsap.utils.toArray(".fig", root) : [];
   const logo = document.querySelector("[data-logo]");
   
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
   
   /* =========================================================
      JOURNEY INTRO ANIMATION
      ========================================================= */
   
   if (root && stage && track && figs.length) {
     const mm = gsap.matchMedia();
   
     mm.add("(prefers-reduced-motion: no-preference)", () => {
       const first = figs[0];
       const last = figs[figs.length - 1];
   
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
   
       const p = {
         spread: 0,
         spin: 0,
         rise: 0,
         idle: 0,
       };
   
       const state = { x: 0 };
       const setX = gsap.quickSetter(track, "x", "px");
   
       let aligned = false;
       let visible = true;
   
       let W = 0;
       let H = 0;
       let cx = 0;
       let cy = 0;
       let rx = 0;
       let ry = 0;
       let setWidth = 0;
   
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
   
         for (let i = 0; i < figs.length; i++) {
           const fig = figs[i];
   
           const angle = (i / figs.length) * Math.PI * 2 + p.spin + p.idle;
   
           const sn = Math.sin(angle);
           const cs = Math.cos(angle);
           const depth = (sn + 1) / 2;
   
           const orbitX = cx + rx * cs;
           const orbitY = cy + ry * sn;
   
           const orbitScale = lerp(ORBIT_FAR, ORBIT_NEAR, depth);
   
           const pile = PILE[i % PILE.length];
   
           const baseX = lerp(cx + pile.x, orbitX, spread);
           const baseY = lerp(cy + pile.y, orbitY, spread);
           const baseScale = lerp(PILE_SCALE, orbitScale, spread);
           const baseRotation = lerp(pile.r, cs * 8, spread);
   
           const baseRotationY = -cs * TILT_Y * spread;
           const baseZ = lerp(i, depth * 100 + 10, spread);
           const baseOpacity = lerp(1, lerp(0.65, 1, depth), spread);
   
           const staggerProgress = easeRise(
             clamp01(
               rise * (1 + RISE_STAGGER) -
                 (i / Math.max(figs.length - 1, 1)) * RISE_STAGGER,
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
             (depth * spread * (1 - staggerProgress)).toFixed(3),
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
         .to(
           p,
           {
             spread: 1,
             duration: 1,
             ease: "power2.inOut",
           },
           0,
         )
         .to(
           p,
           {
             spin: SPIN,
             duration: 2.7,
           },
           0.3,
         )
         .to(
           p,
           {
             rise: 1,
             duration: 1,
           },
           2.0,
         );
   
       // TEXT REVEAL — SAME VISUAL STYLE AS WAX
   
       if (copy) {
         timeline.fromTo(
           copy.children,
           {
             autoAlpha: 0,
             y: 38,
             filter: "blur(4px)",
           },
           {
             autoAlpha: 1,
             y: 0,
             filter: "blur(0px)",
             duration: 0.4,
             ease: "power3.out",
             stagger: 0.15,
           },
           2.6,
         );
       }
   
       timeline.fromTo(
         clones,
         { autoAlpha: 0 },
         {
           autoAlpha: 1,
           duration: 0.25,
         },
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
   
         if (state.x <= -setWidth) {
           state.x += setWidth;
         }
   
         setX(state.x);
       };
   
       gsap.ticker.add(loop);
   
       ScrollTrigger.create({
         trigger: root,
         start: "top bottom",
         end: "bottom top",
         onToggle: (self) => {
           visible = self.isActive;
         },
       });
   
       return () => {
         gsap.ticker.remove(loop);
         ScrollTrigger.removeEventListener("refresh", onRefresh);
         clones.forEach((clone) => clone.remove());
       };
     });
   
     mm.add("(prefers-reduced-motion: reduce)", () => {
       gsap.set(figs, {
         clearProps: "transform,opacity,visibility",
       });
   
       if (copy) {
         gsap.set(copy, {
           autoAlpha: 1,
           clearProps: "transform",
         });
       }
     });
   }
   
   /* =========================================================
      SCROLL REVEALS — UNIFIED CHAPTER TEXT ANIMATION
      WAX / STONE / FINISH / COLLECTION
      ========================================================= */
   
   function initChapterReveals() {
     if (prefersReducedMotion) return;
   
     gsap.utils.toArray(
       "[data-reveal], .stone-copy > *, .setting-copy > *, .finish-copy > *, .catalog-copy > *"
     ).forEach((element) => {
   
       const delay = element.hasAttribute("data-reveal")
         ? Number(element.dataset.revealDelay || 0)
         : Array.from(element.parentElement.children).indexOf(element) * 0.12;
   
       gsap.fromTo(
         element,
         {
           y: 38,
           autoAlpha: 0,
           filter: "blur(4px)",
         },
         {
           y: 0,
           autoAlpha: 1,
           filter: "blur(0px)",
           duration: 0.9,
           delay,
           ease: "power3.out",
   
           scrollTrigger: {
             trigger: element,
             pinnedContainer: element.closest("#stone, .setting-stage, .catalog-stage") || undefined,
             start: "top 88%",
             toggleActions: "play none none reverse",
           },
         },
       );
     });
   }
   
   /* =========================================================
      NAVIGATION — SMOOTH SCROLL TO EACH SECTION
      ========================================================= */
   
   function scrollToSection(id) {
     const target = document.querySelector(id);
   
     if (!target) return;
   
     if (!lenis) {
       target.scrollIntoView();
       return;
     }
   
     const pinned = ScrollTrigger.getAll().find(
       (trigger) => trigger.pin === target,
     );
   
     lenis.start();
     lenis.scrollTo(pinned ? pinned.start : target, { duration: 1.6 });
   }
   
   document.querySelectorAll('a[href^="#"]').forEach((link) => {
     link.addEventListener("click", (event) => {
       const id = link.getAttribute("href");
   
       if (id.length < 2) return;
   
       event.preventDefault();
       scrollToSection(id);
     });
   });
   
   /* =========================================================
      MOBILE MENU (HAMBURGER)
      ========================================================= */
   
   (() => {
     const menuButton = document.querySelector("#menu-toggle");
     const menu = document.querySelector("#mobile-menu");
     const backdrop = document.querySelector("[data-menu-backdrop]");
   
     if (!menuButton || !menu || !backdrop) return;
   
     const menuLinks = Array.from(menu.querySelectorAll("a"));
     let closeTimer = 0;
   
     function openMenu() {
       clearTimeout(closeTimer);
   
       menuLinks.forEach((link) => link.classList.remove("is-pressed"));
       menu.classList.remove("has-pressed");
   
       menu.classList.add("is-open");
       backdrop.classList.add("is-open");
       menuButton.setAttribute("aria-expanded", "true");
       menuButton.setAttribute("aria-label", "Close menu");
   
       if (lenis) lenis.stop();
     }
   
     function closeMenu() {
       clearTimeout(closeTimer);
   
       menu.classList.remove("is-open");
       backdrop.classList.remove("is-open");
       menuButton.setAttribute("aria-expanded", "false");
       menuButton.setAttribute("aria-label", "Open menu");
   
       if (lenis) lenis.start();
     }
   
     menuButton.addEventListener("click", () => {
       if (menu.classList.contains("is-open")) {
         closeMenu();
       } else {
         openMenu();
       }
     });
   
     backdrop.addEventListener("click", closeMenu);
   
     document.addEventListener("keydown", (event) => {
       if (event.key === "Escape" && menu.classList.contains("is-open")) {
         closeMenu();
         menuButton.focus();
       }
     });
   
     menuLinks.forEach((link) => {
       link.addEventListener("click", () => {
         menuLinks.forEach((item) => item.classList.remove("is-pressed"));
         link.classList.add("is-pressed");
         menu.classList.add("has-pressed");
   
         closeTimer = setTimeout(closeMenu, prefersReducedMotion ? 0 : 450);
       });
     });
   
     window
       .matchMedia("(min-width: 768px)")
       .addEventListener("change", (event) => {
         if (event.matches) closeMenu();
       });
   })();
   
   /* =========================================================
      NAVIGATION — ACTIVE SECTION INDICATOR
      ========================================================= */
   
   (() => {
     const links = Array.from(document.querySelectorAll("[data-nav-link]"));
   
     const sections = links
       .map((link) => document.querySelector(link.getAttribute("href")))
       .filter(Boolean);
   
     if (!links.length || !sections.length) return;
   
     const observer = new IntersectionObserver(
       (entries) => {
         entries.forEach((entry) => {
           if (!entry.isIntersecting) return;
   
           links.forEach((link) => {
             const active = link.getAttribute("href") === `#${entry.target.id}`;
   
             link.classList.toggle("is-active", active);
   
             if (active) {
               link.setAttribute("aria-current", "page");
             } else {
               link.removeAttribute("aria-current");
             }
           });
         });
       },
       {
         rootMargin: "-35% 0px -55% 0px",
         threshold: 0,
       },
     );
   
     sections.forEach((section) => observer.observe(section));
   })();
   
   /* =========================================================
      STONE — FALLING GEM PHYSICS
      ========================================================= */
   
   (() => {
     const section = document.querySelector("#stone");
     const field = section?.querySelector("[data-gem-field]");
     const gems = field ? Array.from(field.querySelectorAll(".gem")) : [];
   
     if (!section || !field || !gems.length) return;
   
     const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
   
     const layouts = [
       { x: 0.23, delay: 0.05, vx: 42, rotation: -9 },
       { x: 0.82, delay: 0.34, vx: -35, rotation: 8 },
       { x: 0.17, delay: 0.62, vx: 28, rotation: -5 },
       { x: 0.76, delay: 0.9, vx: -24, rotation: 5 },
       { x: 0.49, delay: 1.18, vx: 16, rotation: -4 },
     ];
   
     let states = [];
     let rafId = 0;
     let lastTime = 0;
     let started = false;
     let active = false;
   
     function setup() {
       const width = field.clientWidth;
       const height = field.clientHeight;
   
       states = gems.map((gem, index) => {
         const config = layouts[index % layouts.length];
         const gemWidth = gem.offsetWidth;
         const gemHeight = gem.offsetHeight;
   
         const x = Math.max(
           8,
           Math.min(width - gemWidth - 8, width * config.x - gemWidth / 2),
         );
   
         return {
           element: gem,
           x,
           y: -gemHeight - 30 - index * 36,
           vx: config.vx,
           vy: 0,
           width: gemWidth,
           height: gemHeight,
           rotation: config.rotation,
           rotationVelocity: index % 2 ? 42 : -34,
           delay: config.delay,
           elapsed: 0,
           settled: false,
         };
       });
   
       if (reducedMotion.matches) {
         states.forEach((state) => {
           const bottom = height - state.height - 18;
   
           state.element.style.opacity = "1";
           state.element.style.transform = `translate3d(${state.x}px, ${bottom}px, 0) rotate(${state.rotation}deg)`;
         });
       }
     }
   
     function render(time) {
       if (!active) return;
   
       if (!lastTime) lastTime = time;
   
       const delta = Math.min((time - lastTime) / 1000, 0.032);
   
       lastTime = time;
   
       const width = field.clientWidth;
       const height = field.clientHeight;
   
       const gravity = 1450;
       const restitution = 0.48;
   
       states.forEach((state) => {
         if (state.settled) return;
   
         state.elapsed += delta;
   
         if (state.elapsed < state.delay) return;
   
         state.element.style.opacity = "1";
   
         state.vy += gravity * delta;
         state.x += state.vx * delta;
         state.y += state.vy * delta;
         state.rotation += state.rotationVelocity * delta;
   
         // Bounce against the left and right edges.
   
         if (state.x < 0) {
           state.x = 0;
           state.vx = Math.abs(state.vx) * 0.82;
         } else if (state.x + state.width > width) {
           state.x = width - state.width;
           state.vx = -Math.abs(state.vx) * 0.82;
         }
   
         // Bounce against the bottom edge.
   
         const floor = height - state.height - 12;
   
         if (state.y >= floor) {
           state.y = floor;
           state.vy = -Math.abs(state.vy) * restitution;
           state.vx *= 0.78;
           state.rotationVelocity *= 0.68;
   
           if (Math.abs(state.vy) < 75) {
             state.vy = 0;
             state.vx *= 0.85;
             state.rotationVelocity = 0;
             state.settled = true;
           }
         }
   
         state.element.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) rotate(${state.rotation}deg)`;
       });
   
       if (states.some((state) => !state.settled)) {
         rafId = requestAnimationFrame(render);
       } else {
         active = false;
         rafId = 0;
       }
     }
   
     function startAnimation() {
       if (started) return;
   
       started = true;
       setup();
   
       if (reducedMotion.matches) return;
   
       active = true;
       lastTime = 0;
       rafId = requestAnimationFrame(render);
     }
   
     const observer = new IntersectionObserver(
       (entries) => {
         entries.forEach((entry) => {
           if (entry.isIntersecting) {
             startAnimation();
             observer.disconnect();
           }
         });
       },
       { threshold: 0.15 },
     );
   
     observer.observe(section);
   
     // The gems fall again and leave the screen.
   
     if (!reducedMotion.matches) {
       const exit = gsap.timeline({
         defaults: { ease: "none" },
         scrollTrigger: {
           trigger: section,
           start: "top top",
           end: "+=150%",
           pin: true,
           scrub: 1,
           anticipatePin: 1,
           invalidateOnRefresh: true,
           onLeaveBack: (self) => floatUp(self),
         },
       });
   
       exit.to({}, { duration: 0.5 });
   
       gems.forEach((gem, index) => {
         const start = 0.5 + index * 0.15;
   
         exit
           .to(
             gem,
             { "--fall-y": "-40px", duration: 0.2, ease: "power1.out" },
             start,
           )
           .to(
             gem,
             {
               "--fall-y": () => field.clientHeight + 260 + "px",
               "--fall-r": index % 2 ? "38deg" : "-42deg",
               duration: 0.6,
               ease: "power2.in",
             },
             start + 0.2,
           );
       });
     }
   
     // Reverse animation when scrolling up.
   
     let floatTween = null;
     let floatedUp = false;
   
     function floatUp(self) {
       if (!started || floatedUp) return;
   
       setTimeout(() => {
         if (self.isActive || self.direction !== -1) return;
   
         floatGemsUp();
       }, 150);
     }
   
     function floatGemsUp() {
       if (!started || floatedUp) return;
   
       floatedUp = true;
   
       floatTween = gsap.timeline();
   
       gems.forEach((gem, index) => {
         floatTween.to(
           gem,
           {
             "--fall-y": () => -(field.clientHeight + 260) + "px",
             "--fall-r": index % 2 ? "14deg" : "-16deg",
             opacity: 0,
             duration: 1.4,
             ease: "power1.inOut",
           },
           index * 0.12,
         );
       });
     }
   
     function dropAgain() {
       if (!floatedUp) return;
   
       floatedUp = false;
   
       if (floatTween) floatTween.kill();
   
       gems.forEach((gem) => {
         gem.style.setProperty("--fall-y", "0px");
         gem.style.setProperty("--fall-r", "0deg");
         gem.style.opacity = "0";
         gem.style.transform = "";
       });
   
       if (rafId) cancelAnimationFrame(rafId);
   
       started = false;
       active = false;
       lastTime = 0;
       startAnimation();
     }
   
     let lastScroll = window.scrollY;
   
     window.addEventListener("scroll", () => {
       const goingDown = window.scrollY > lastScroll + 6;
   
       lastScroll = window.scrollY;
   
       if (!floatedUp || !goingDown) return;
   
       const rect = section.getBoundingClientRect();
   
       if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0) {
         dropAgain();
       }
     });
   
     window.addEventListener("resize", () => {
       if (!started) return;
   
       if (rafId) cancelAnimationFrame(rafId);
   
       started = false;
       active = false;
       lastTime = 0;
   
       gems.forEach((gem) => {
         gem.style.opacity = "0";
         gem.style.transform = "";
       });
   
       setup();
   
       if (!reducedMotion.matches) {
         active = true;
         rafId = requestAnimationFrame(render);
       }
     });
   })();
   
   /* =========================================================
      SETTING — RINGS THAT CHANGE SHAPE ON SCROLL
      ========================================================= */
   
   (() => {
     const section = document.querySelector("#setting");
     const stage = section?.querySelector("[data-setting-stage]");
   
     const lines = section
       ? Array.from(section.querySelectorAll(".ring-line"))
       : [];
   
     const materialLabel = section?.querySelector("[data-material-name]");
   
     const copyItems = section
       ? Array.from(section.querySelectorAll(".setting-copy > p, .setting-title"))
       : [];
   
     if (!section || !stage || !lines.length) return;
     if (typeof RING_CHANGES === "undefined") return;
   
     const MATERIALS = [
       "Microcrystalline jeweller’s wax",
       "Kaolin white clay",
       "Rose quartz",
       "Madagascar blue sapphire",
       "925 sterling silver",
       "18k recycled gold",
     ];
   
     let currentMaterial = 0;
   
     function showMaterial(index, t) {
       let next = currentMaterial;
   
       if (t > 0.85) next = index + 1;
       if (t < 0.15) next = index;
   
       if (next === currentMaterial || !materialLabel) return;
   
       currentMaterial = next;
   
       if (reducedMotion.matches) {
         materialLabel.textContent = MATERIALS[next];
         return;
       }
   
       gsap
         .timeline()
         .to(materialLabel, {
           autoAlpha: 0,
           y: -6,
           duration: 0.2,
           ease: "power2.in",
           overwrite: true,
         })
         .add(() => {
           materialLabel.textContent = MATERIALS[next];
         })
         .to(materialLabel, {
           autoAlpha: 1,
           y: 0,
           duration: 0.35,
           ease: "power2.out",
         });
     }
   
     const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
   
     const smooth = (t) => t * t * (3 - 2 * t);
   
     function toPath(points, close) {
       let d = "M " + points[0][0].toFixed(1) + " " + points[0][1].toFixed(1);
   
       for (let i = 1; i < points.length; i++) {
         d += " L " + points[i][0].toFixed(1) + " " + points[i][1].toFixed(1);
       }
   
       return close ? d + " Z" : d;
     }
   
     function drawRings(progress) {
       const index = Math.min(RING_CHANGES.length - 1, Math.floor(progress));
   
       const t = smooth(clamp01((progress - index - 0.15) / 0.7));
   
       let used = 0;
   
       RING_CHANGES[index].forEach((strand) => {
         const points = strand.from.map((point, i) => [
           lerp(point[0], strand.to[i][0], t),
           lerp(point[1], strand.to[i][1], t),
         ]);
   
         const line = lines[used];
         used++;
   
         line.setAttribute("d", toPath(points, !strand.open));
         line.style.opacity = 1;
   
         if (strand.fade) {
           line.style.opacity = clamp01(1 - t * 2.1);
         }
   
         if (strand.open) {
           const closing = lines[used];
           used++;
   
           closing.setAttribute(
             "d",
             toPath([points[points.length - 1], points[0]], false),
           );
   
           closing.style.opacity = clamp01(1 - t * 2.5);
         }
       });
   
       for (let i = used; i < lines.length; i++) {
         lines[i].setAttribute("d", "");
       }
   
       showMaterial(index, t);
     }
   
     drawRings(0);
   
     if (reducedMotion.matches) return;
   
     const morph = { progress: 0 };
   
     gsap.to(morph, {
       progress: RING_CHANGES.length,
       ease: "none",
       onUpdate: () => drawRings(morph.progress),
   
       scrollTrigger: {
         trigger: stage,
         start: "top top",
         end: "+=500%",
         pin: true,
         scrub: 1,
         anticipatePin: 1,
       },
     });
   })();
   
   /* =========================================================
      SIMUERO — FINAL PIECE
      Text first → ring entrance → interaction → final position
      ========================================================= */
   
   (() => {
     const section = document.querySelector("#piece");
     const stage = section?.querySelector("[data-piece-stage]");
     const modelWrap = section?.querySelector("[data-piece-model]");
     const model = section?.querySelector("#final-ring");
     const copy = section?.querySelector("[data-piece-copy]");
     const loader = section?.querySelector("#ring-loader");
     const hint = section?.querySelector("[data-piece-hint]");
   
     if (!section || !stage || !modelWrap || !model || !copy) {
       console.warn("Simuero: final piece elements not found.");
       return;
     }
   
     const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
   
     /* ---------------------------------------------------------
        1. MODEL LOADING
     --------------------------------------------------------- */
   
     const loaderText = loader?.querySelector("p");
   
     const hideLoader = () => {
       loader?.classList.add("is-hidden");
     };
   
     model.addEventListener("progress", (event) => {
       const percent = Math.round((event.detail?.totalProgress ?? 0) * 100);
   
       if (loaderText && percent < 100) {
         loaderText.textContent = `CRAFTING THE FINAL PIECE · ${percent}%`;
       }
     });
   
     model.addEventListener("load", () => {
       hideLoader();
   
       const metal = model.model?.materials.find(
         (material) => material.name === "Mat",
       );
   
       metal?.pbrMetallicRoughness.setBaseColorFactor([0.6, 0.6, 0.62, 1]);
     });
   
     model.addEventListener("error", (event) => {
       console.error("Simuero GLB loading error:", event);
   
       if (loaderText) {
         loaderText.textContent = "THE RING COULD NOT BE LOADED";
       }
     });
   
     if (model.loaded) {
       hideLoader();
     }
   
     model.addEventListener("camera-change", (event) => {
       if (event.detail?.source === "user-interaction") {
         hint?.classList.add("is-hidden");
       }
     });
   
     /* ---------------------------------------------------------
        2. INITIAL STATE
     --------------------------------------------------------- */
   
     gsap.set(copy, {
       autoAlpha: 1,
       y: 0,
     });
   
     gsap.set(modelWrap, {
       x: () => -window.innerWidth * 0.95,
       y: 50,
       scale: 0.8,
       rotationY: -35,
       rotationZ: -18,
       transformPerspective: 1200,
       transformOrigin: "center center",
     });
   
     /* ---------------------------------------------------------
        3. SCROLL TIMELINE
     --------------------------------------------------------- */
   
     const mm = gsap.matchMedia();
   
     mm.add("(prefers-reduced-motion: no-preference)", () => {
   
       const timeline = gsap.timeline({
         scrollTrigger: {
           trigger: section,
           start: "top top",
           end: "+=450%",
           pin: stage,
           pinSpacing: true,
           scrub: true,
           anticipatePin: 1,
           invalidateOnRefresh: true,
         },
       });
   
       // PHASE 1 — TEXT APPEARS FIRST
   
       timeline.fromTo(
         copy.querySelectorAll(".piece-eyebrow, h2"),
         {
           y: 38,
           autoAlpha: 0,
           filter: "blur(4px)",
         },
         {
           y: 0,
           autoAlpha: 1,
           filter: "blur(0px)",
           duration: 0.58,
           stagger: 0.12,
           ease: "power3.out",
         },
         0,
       );
   
       // A small pause before the ring enters.
   
       timeline.to(
         {},
         {
           duration: 0.35,
         },
       );
   
       // PHASE 2 — RING ENTERS FROM THE LEFT
   
       timeline.to(modelWrap, {
         x: 0,
         y: 0,
         scale: 1.18,
         rotationY: 3,
         rotationZ: 0,
         duration: 1.25,
         ease: "power3.out",
       });
   
       // PHASE 3 — CENTRAL INTERACTION
   
       timeline.to(
         {},
         {
           duration: 1.5,
         },
       );
   
       // PHASE 4 — RING MOVES TO THE TOP-RIGHT CORNER
   
       const isMobile = window.innerWidth < 768;
   
       const frontPhi = "90deg";
       let turned = false;
   
       timeline.to(modelWrap, {
         x: () => window.innerWidth * (isMobile ? 0.27 : 0.34),
         y: () => -window.innerHeight * (isMobile ? 0.4 : 0.31),
         scale: isMobile ? 0.13 : 0.34,
         rotationY: 0,
         rotationZ: 0,
         duration: 1.25,
         ease: "power2.inOut",
       });
   
       // On desktop the text moves down with the ring.
   
       if (!isMobile) {
         timeline.to(
           copy,
           {
             top: "26%",
             duration: 1.25,
             ease: "power2.inOut",
           },
           "<",
         );
       }
   
       timeline.to(
         hint,
         {
           autoAlpha: 0,
           duration: 0.5,
           ease: "power1.out",
         },
         "<",
       );
   
       timeline.addLabel("corner");
   
       const description = section.querySelector(".piece-description");
   
       // DESCRIPTION — UNIFIED TEXT REVEAL
   
       gsap.set(description, {
         y: 38,
         autoAlpha: 0,
         filter: "blur(4px)",
       });
   
       timeline.to(description, {
         y: 0,
         autoAlpha: 1,
         filter: "blur(0px)",
         duration: 0.8,
         ease: "power3.out",
       });
   
       /* -------------------------------------------------------
          5. CORNER — RING STAYS IN THE CORNER
       ------------------------------------------------------- */
   
       const pieceTrigger = timeline.scrollTrigger;
   
       let docked = false;
       let lastTheta = null;
   
       // Move the model without resetting it when supported.
   
       function moveRing(parent, before = null) {
         if (typeof parent.moveBefore === "function") {
           parent.moveBefore(modelWrap, before);
         } else {
           parent.insertBefore(modelWrap, before);
         }
       }
   
       function dock() {
         if (docked) return;
   
         const scale = isMobile ? 0.13 : 0.34;
   
         const w = modelWrap.offsetWidth;
         const h = modelWrap.offsetHeight;
   
         const x =
           stage.clientWidth / 2 +
           window.innerWidth * (isMobile ? 0.27 : 0.34);
   
         const y =
           stage.clientHeight * 0.5 -
           window.innerHeight * (isMobile ? 0.4 : 0.31);
   
         modelWrap.style.left = `${x - w / 2}px`;
         modelWrap.style.top = `${y - h / 2}px`;
         modelWrap.style.width = `${w}px`;
         modelWrap.style.height = `${h}px`;
   
         modelWrap.style.setProperty("--dock-scale", scale);
   
         modelWrap.classList.add("is-docked");
   
         moveRing(document.body);
   
         docked = true;
       }
   
       // Return the ring to its original section.
   
       function undock() {
         if (!docked) return;
   
         moveRing(stage, hint || null);
   
         modelWrap.classList.remove("is-docked");
   
         [
           "left",
           "top",
           "width",
           "height",
           "--dock-scale"
         ].forEach(prop => {
           modelWrap.style.removeProperty(prop);
         });
   
         docked = false;
       }
   
       // Scroll-controlled rotation.
   
       function updateCorner() {
         const scroll = pieceTrigger.scroll();
   
         const cornerTime = timeline.labels.corner;
   
         const inCorner =
           timeline.time() >= cornerTime - 0.001;
   
         if (scroll >= pieceTrigger.end) {
           dock();
         } else {
           undock();
         }
   
         if (!inCorner && !docked) {
   
           if (turned) {
             model.cameraOrbit = `0deg ${frontPhi} auto`;
             turned = false;
             lastTheta = null;
           }
   
           return;
         }
   
         turned = true;
   
         const cornerScroll =
           pieceTrigger.start +
           (cornerTime / timeline.duration()) *
             (pieceTrigger.end - pieceTrigger.start);
   
         const theta =
           Math.round(
             -Math.max(0, scroll - cornerScroll) * 1.5
           ) / 10;
   
         if (theta !== lastTheta && model.getCameraOrbit) {
           model.cameraOrbit = `${theta}deg ${frontPhi} auto`;
           lastTheta = theta;
         }
       }
   
       gsap.ticker.add(updateCorner);
   
       return () => {
         gsap.ticker.remove(updateCorner);
   
         undock();
   
         model.style.transform = "";
   
         timeline.scrollTrigger?.kill();
   
         timeline.kill();
       };
     });
   
     /* ---------------------------------------------------------
        4. REDUCED MOTION
     --------------------------------------------------------- */
   
     mm.add("(prefers-reduced-motion: reduce)", () => {
       gsap.set(copy, {
         autoAlpha: 1,
         y: 0,
       });
   
       gsap.set(modelWrap, {
         clearProps: "transform",
         x: 0,
         y: 0,
         scale: 1,
         rotationY: 0,
         rotationZ: 0,
       });
     });
   })();
   
   /* =========================================================
      CATALOG — HORIZONTAL SCROLL
      ========================================================= */
   
   (() => {
     const section = document.querySelector("#catalog");
     const stage = section?.querySelector("[data-catalog-stage]");
     const viewport = section?.querySelector("[data-catalog-viewport]");
     const track = section?.querySelector("[data-catalog-track]");
   
     if (!section || !stage || !viewport || !track) return;
   
     if (prefersReducedMotion) return;
   
     section.classList.add("is-scrubbed");
   
     /* ---------- CARDS APPEARING ONE AFTER ANOTHER ---------- */
   
     const cards = Array.from(track.querySelectorAll(".catalog-card"));
   
     const CARD_SHIFT = 70;
     const CARD_BLUR = 8;
     const CARD_SCALE = 0.94;
   
     const easeOut = gsap.parseEase("power2.out");
   
     let cardLefts = [];
     let firstCards = 1;
   
     function measureCards() {
       cardLefts = cards.map((card) => card.offsetLeft);
   
       firstCards = Math.max(
         cardLefts.filter((left) => left < viewport.clientWidth).length,
         1,
       );
     }
   
     function step() {
       return window.innerHeight * 0.3;
     }
   
     function introLength() {
       return firstCards * step();
     }
   
     function distance() {
       return Math.max(track.scrollWidth - viewport.clientWidth, 0);
     }
   
     function showCard(card, amount) {
       const visible = easeOut(clamp01(amount));
   
       gsap.set(card, {
         x: CARD_SHIFT * (1 - visible),
         scale: CARD_SCALE + (1 - CARD_SCALE) * visible,
         autoAlpha: visible,
         filter: "blur(" + CARD_BLUR * (1 - visible) + "px)",
       });
     }
   
     const row = { scrolled: 0 };
   
     function moveRow() {
       const moved = Math.max(row.scrolled - introLength(), 0);
   
       const viewWidth = viewport.clientWidth;
   
       gsap.set(track, { x: -moved });
   
       cards.forEach((card, i) => {
   
         if (i < firstCards) {
           showCard(card, (row.scrolled - i * step()) / step());
           return;
         }
   
         const left = cardLefts[i] - moved;
         const width = card.offsetWidth;
   
         showCard(card, (viewWidth - width * 0.2 - left) / (width * 0.7));
       });
     }
   
     measureCards();
     moveRow();
   
     gsap.to(row, {
       scrolled: () => introLength() + distance(),
       ease: "none",
       onUpdate: moveRow,
   
       scrollTrigger: {
         trigger: stage,
         start: "top top",
         end: () => "+=" + Math.max(introLength() + distance(), 1),
         pin: true,
         scrub: 1,
         anticipatePin: 1,
         invalidateOnRefresh: true,
   
         onRefresh: () => {
           measureCards();
           moveRow();
         },
       },
     });
   
     window.addEventListener("load", () => ScrollTrigger.refresh());
   })();
   
   /* =========================================================
      ANIMATIONS ON / OFF BUTTON
      ========================================================= */
   
   (() => {
     const button = document.querySelector("[data-motion-toggle]");
   
     if (!button) return;
   
     const reduced = document.documentElement.classList.contains("reduced-motion");
   
     button.textContent = reduced ? "Animations: Off" : "Animations: On";
   
     button.setAttribute("aria-pressed", reduced ? "true" : "false");
   
     button.addEventListener("click", () => {
       try {
         localStorage.setItem("simuero-reduced-motion", reduced ? "off" : "on");
       } catch (error) {}
   
       location.reload();
     });
   })();
   
   /* =========================================================
      INITIALIZE ALL CHAPTER TEXT REVEALS
      ========================================================= */
   
   initChapterReveals();