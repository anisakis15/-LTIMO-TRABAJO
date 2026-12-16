import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

/* =========================================================
   SIMUERO — INTERACTIVE WAX
   Three.js shader surface + detached irregular fragments
   ========================================================= */

const container = document.querySelector("[data-wax]");
const canvas = document.querySelector("[data-liquid]");
const particlesCanvas = document.querySelector("[data-particles]");

if (container && canvas && particlesCanvas) {
  const ctx = particlesCanvas.getContext("2d");

  if (!ctx) {
    console.error("Simuero wax: 2D particle canvas could not be initialized.");
  } else {
    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    renderer.setClearColor(0x000000, 0);

    const CUT_COUNT = 8;

    const cutValues = Array.from(
      { length: CUT_COUNT },
      () => new THREE.Vector4(10, 10, 0, 0),
    );

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(10, 10) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uAspect: { value: 1 },
      uReduced: { value: 0 },
      uCuts: { value: cutValues },
    };

    const vertexShader = `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision highp float;

      varying vec2 vUv;

      uniform float uTime;
      uniform float uAspect;
      uniform float uHover;
      uniform float uReduced;
      uniform vec2 uPointer;
      uniform vec2 uVelocity;
      uniform vec4 uCuts[8];

      const vec3 BLUE = vec3(0.161, 0.184, 0.529);

      float ringShape(vec2 p, float t) {
        float r = length(p);
        float a = atan(p.y, p.x);

        float wobble =
          sin(a * 3.0 + t * 0.65) * 0.025 +
          sin(a * 5.0 - t * 0.4) * 0.012 +
          sin(a * 8.0 + t * 0.3) * 0.006;

        float outer = 0.385 + wobble * (1.0 - uReduced);
        float inner = 0.185;

        float pointerRadius = length(uPointer);
        float pointerAngle = atan(uPointer.y, uPointer.x);

        float angleDiff = abs(
          mod(a - pointerAngle + 3.14159265, 6.2831853) -
          3.14159265
        );

        float angularInfluence =
          exp(-angleDiff * angleDiff * 28.0);

        float radialInfluence = exp(
          -pow((pointerRadius - 0.285) / 0.16, 2.0)
        );

        float contact =
          angularInfluence * radialInfluence * uHover;

        vec2 radialDirection = vec2(cos(a), sin(a));

        vec2 safeVelocity =
          uVelocity / max(length(uVelocity), 0.0001);

        float drag = dot(safeVelocity, radialDirection);
        float speed = min(length(uVelocity), 0.35);

        float deformation =
          contact * (0.055 + speed * 0.18);

        outer += deformation * (0.8 + drag * 0.5);
        inner -= deformation * 0.18;

        float d = max(r - outer, inner - r);

        // Temporary notches where pieces have detached.
        for (int i = 0; i < 8; i++) {
          vec4 cut = uCuts[i];

          if (cut.w > 0.001) {
            float cutRadius = cut.z * cut.w;
            float cutDistance =
              length(p - cut.xy) - cutRadius;

            d = max(d, -cutDistance);
          }
        }

        return d;
      }

      void main() {
        vec2 p = vUv - 0.5;
        p.x *= uAspect;

        float d = ringShape(p, uTime);
        float edge = fwidth(d);

        float alpha =
          1.0 - smoothstep(-edge, edge, d);

        gl_FragColor = vec4(BLUE, alpha);
      }
    `;

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);

    scene.add(new THREE.Mesh(geometry, material));

    let targetHover = 0;

    const targetVelocity = new THREE.Vector2(0, 0);

    let previousX = null;
    let previousY = null;
    let previousTime = 0;
    let lastSpawn = 0;
    let cutIndex = 0;

    let particles = [];

    const MAX_PARTICLES = 55;

    function random(min, max) {
      return Math.random() * (max - min) + min;
    }

    /* ---------- RESIZE ---------- */

    function resize() {
      const rect = container.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      renderer.setPixelRatio(dpr);
      renderer.setSize(rect.width, rect.height, false);

      uniforms.uAspect.value = rect.width / rect.height;

      particlesCanvas.width = Math.round(rect.width * dpr);

      particlesCanvas.height = Math.round(rect.height * dpr);

      particlesCanvas.style.width = `${rect.width}px`;

      particlesCanvas.style.height = `${rect.height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const resizeObserver = new ResizeObserver(resize);

    resizeObserver.observe(container);

    resize();

    /* ---------- CREATE DETACHED FRAGMENTS ---------- */

    function createFragment(x, y, radialX, radialY, speed, shaderX, shaderY) {
      if (particles.length >= MAX_PARTICLES) return;

      const sides = Math.floor(random(4, 7));
      const size = random(3.5, 7.5);
      const vertices = [];

      for (let i = 0; i < sides; i++) {
        vertices.push({
          angle: (i / sides) * Math.PI * 2,
          radius: random(0.65, 1.15),
        });
      }

      particles.push({
        x,
        y,

        vx: radialX * random(45, 105) + random(-18, 18) * Math.min(speed, 1),

        vy: radialY * random(45, 105) + random(-18, 18) * Math.min(speed, 1),

        rotation: random(0, Math.PI),
        rotationSpeed: random(-4, 4),
        size,
        vertices,
        life: 1,
        decay: random(0.85, 1.35),
      });

      const cut = uniforms.uCuts.value[cutIndex];

      cut.set(shaderX, shaderY, random(0.012, 0.022), 1);

      cutIndex = (cutIndex + 1) % CUT_COUNT;
    }

    /* ---------- POINTER INTERACTION ---------- */

    function pointerMove(event) {
      const rect = canvas.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const px = (x / rect.width - 0.5) * uniforms.uAspect.value;

      const py = 1 - y / rect.height - 0.5;

      const radius = Math.hypot(px, py);

      const touching = radius > 0.185 && radius < 0.405;

      const now = performance.now();

      let dx = 0;
      let dy = 0;
      let speed = 0;

      if (previousX !== null && previousY !== null) {
        dx = x - previousX;
        dy = y - previousY;

        const elapsed = Math.max(now - previousTime, 1);

        speed = Math.hypot(dx, dy) / elapsed;
      }

      uniforms.uPointer.value.set(px, py);

      targetHover = touching ? 1 : 0;

      targetVelocity
        .set((dx / rect.height) * 8, (-dy / rect.height) * 8)
        .clampLength(0, 0.35);

      if (touching && speed > 0.1 && now - lastSpawn > 55) {
        const radialLength = Math.hypot(px, py) || 1;

        createFragment(
          x,
          y,
          px / radialLength,
          -py / radialLength,
          speed,
          px,
          py,
        );

        lastSpawn = now;
      }

      previousX = x;
      previousY = y;
      previousTime = now;
    }

    function pointerLeave() {
      targetHover = 0;
      targetVelocity.set(0, 0);

      previousX = null;
      previousY = null;
      previousTime = 0;
    }

    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerdown", pointerMove);
    canvas.addEventListener("pointerleave", pointerLeave);

    /* ---------- UPDATE FRAGMENTS ---------- */

    function updateParticles(delta) {
      const rect = container.getBoundingClientRect();

      ctx.clearRect(0, 0, rect.width, rect.height);

      uniforms.uCuts.value.forEach((cut) => {
        if (cut.w > 0) {
          cut.w = Math.max(0, cut.w - delta * 1.15);
        }
      });

      for (const particle of particles) {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;

        particle.vx *= Math.pow(0.975, delta * 60);
        particle.vy *= Math.pow(0.975, delta * 60);

        particle.vy += 10 * delta;

        particle.rotation += particle.rotationSpeed * delta;

        particle.life -= particle.decay * delta;

        if (particle.life <= 0) continue;

        ctx.save();

        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);

        ctx.globalAlpha = Math.min(1, particle.life * 1.7);

        ctx.fillStyle = "#292F87";

        ctx.beginPath();

        particle.vertices.forEach((vertex, index) => {
          const vx = Math.cos(vertex.angle) * particle.size * vertex.radius;

          const vy = Math.sin(vertex.angle) * particle.size * vertex.radius;

          if (index === 0) {
            ctx.moveTo(vx, vy);
          } else {
            ctx.lineTo(vx, vy);
          }
        });

        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      particles = particles.filter((particle) => particle.life > 0);
    }

    /* ---------- ANIMATION ---------- */

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    uniforms.uReduced.value = reducedMotion.matches ? 1 : 0;

    const motionChange = (event) => {
      uniforms.uReduced.value = event.matches ? 1 : 0;
    };

    reducedMotion.addEventListener("change", motionChange);

    const clock = new THREE.Clock();

    let animationId = 0;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.04);

      if (!reducedMotion.matches) {
        uniforms.uTime.value += delta;
      }

      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.09;

      uniforms.uVelocity.value.lerp(targetVelocity, 0.15);

      targetVelocity.multiplyScalar(0.92);

      updateParticles(delta);

      renderer.render(scene, camera);
    }

    animate();

    /* ---------- CLEANUP ---------- */

    window.addEventListener(
      "pagehide",
      () => {
        cancelAnimationFrame(animationId);
        resizeObserver.disconnect();

        canvas.removeEventListener("pointermove", pointerMove);

        canvas.removeEventListener("pointerdown", pointerMove);

        canvas.removeEventListener("pointerleave", pointerLeave);

        reducedMotion.removeEventListener("change", motionChange);

        geometry.dispose();
        material.dispose();
        renderer.dispose();
      },
      { once: true },
    );
  }
}
