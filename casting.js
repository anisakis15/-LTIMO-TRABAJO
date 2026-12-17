
// ==========================================
// 05. THE TRANSFORMATION
// Automatic silver particles + trapdoor
// ==========================================

(() => {

    const section = document.querySelector("#casting");
    const field = document.querySelector("#casting-particles");

    if (!section || !field) return;

    gsap.registerPlugin(ScrollTrigger);

    const COUNT = 25;
    const GRAVITY = 1100;
    const BOUNCE = 0.20;
    const INTERVAL = 0.65;
    const STEP = 1 / 120;

    const particles = [];
    const frames = [];

    let width;
    let height;
    let floor;
    let duration;
    let ready = false;
    let playing = false;
    let animation = null;

    const state = { progress: 0 };

    // Existing Lenis instance from main.js

    const smoothScroll =
        typeof lenis !== "undefined" ? lenis : null;

    function random(n) {

        const value = Math.sin(n * 127.1 + 311.7)
            * 43758.5453;

        return value - Math.floor(value);

    }

    // IMAGEKIT ASSETS

    for (let i = 0; i < COUNT; i++) {

        const img = document.createElement("img");

        const number = String(
            (i % 9) + 1
        ).padStart(2, "0");

        img.src =
            `https://ik.imagekit.io/k7xdtotaj/metal-${number}.png`;

        img.className = "metal-particle";
        img.alt = "";
        img.draggable = false;

        field.appendChild(img);

        particles.push({

            element: img,
            size: 25 + random(i + 10) * 18,
            rotation: random(i + 50) * 360

        });

    }

    // CALCULATE FALLING PHYSICS

    function simulate() {

        width = field.clientWidth;
        height = field.clientHeight;

        if (!width || !height) return;

        frames.length = 0;

        // Invisible floor at the bottom

        floor = height - 4;

        const scale = width < 600 ? 0.75 : 1;

        const fallTime = Math.sqrt(
            2 * (floor + 60) / GRAVITY
        );

        const interval = INTERVAL

        const bodies = particles.map((particle, i) => {

            const size = particle.size * scale;

            particle.element.style.width = `${size}px`;
            particle.element.style.height = `${size}px`;

            return {

                x: width / 2,
                y: -size,

                vx: 0,
                vy: 0,

                radius: size * 0.43,
                size: size,

                angle: particle.rotation,

                active: false,

                start: 0.3 + i * interval

            };

        });

        duration = COUNT * interval + 3;

        const totalSteps = Math.ceil(duration / STEP);

        for (let step = 0; step <= totalSteps; step++) {

            const time = step * STEP;

            // Gravity

            bodies.forEach(body => {

                if (time < body.start) return;

                body.active = true;

                body.vy += GRAVITY * STEP;

                body.x += body.vx * STEP;
                body.y += body.vy * STEP;

                body.angle += body.vx * STEP * 2;

                body.vx *= 0.999;

            });

            // Particle collisions

            for (let iteration = 0; iteration < 5; iteration++) {

                for (let i = 0; i < bodies.length; i++) {

                    const a = bodies[i];

                    if (!a.active) continue;

                    for (let j = i + 1; j < bodies.length; j++) {

                        const b = bodies[j];

                        if (!b.active) continue;

                        let dx = b.x - a.x;
                        const dy = b.y - a.y;

                        const minimum =
                            a.radius + b.radius;

                        let distance = Math.hypot(dx, dy);

                        if (distance >= minimum) continue;

                        // Break symmetry only on contact

                        if (Math.abs(dx) < 0.01) {

                            dx = random(j + 300) > 0.5
                                ? 0.8
                                : -0.8;

                            distance = Math.hypot(dx, dy);

                        }

                        distance = Math.max(distance, 0.001);

                        const nx = dx / distance;
                        const ny = dy / distance;

                        const overlap = Math.max(
                            0,
                            minimum - distance
                        );

                        a.x -= nx * overlap * 0.5;
                        a.y -= ny * overlap * 0.5;

                        b.x += nx * overlap * 0.5;
                        b.y += ny * overlap * 0.5;

                        const relativeX = b.vx - a.vx;
                        const relativeY = b.vy - a.vy;

                        const velocity =
                            relativeX * nx + relativeY * ny;

                        if (velocity < 0) {

                            const impulse =
                                -(1 + BOUNCE) * velocity / 2;

                            a.vx -= impulse * nx;
                            a.vy -= impulse * ny;

                            b.vx += impulse * nx;
                            b.vy += impulse * ny;

                        }

                    }

                }

                // Invisible floor

                bodies.forEach(body => {

                    if (!body.active) return;

                    if (body.y + body.radius > floor) {

                        body.y = floor - body.radius;

                        if (body.vy > 0) {

                            body.vy *= -BOUNCE;

                        }

                        body.vx *= 0.75;

                        if (Math.abs(body.vy) < 10) {

                            body.vy = 0;

                        }

                        if (Math.abs(body.vx) < 0.5) {

                            body.vx = 0;

                        }

                    }

                    // Keep particles inside the screen

                    if (body.x < body.radius) {

                        body.x = body.radius;

                        body.vx =
                            Math.abs(body.vx) * BOUNCE;

                    }

                    if (body.x > width - body.radius) {

                        body.x = width - body.radius;

                        body.vx =
                            -Math.abs(body.vx) * BOUNCE;

                    }

                });

            }

            // Save animation frames

            if (step % 4 === 0) {

                frames.push(

                    bodies.map(body => ({

                        x: body.x,
                        y: body.y,
                        angle: body.angle,
                        size: body.size,
                        active: body.active

                    }))

                );

            }

        }

    }

    // RENDER FALLING PARTICLES

    function render() {

        if (!frames.length) return;

        const position =
            state.progress * (frames.length - 1);

        const index = Math.floor(position);

        const nextIndex = Math.min(
            index + 1,
            frames.length - 1
        );

        const blend = position - index;

        const current = frames[index];
        const next = frames[nextIndex];

        particles.forEach((particle, i) => {

            const a = current[i];
            const b = next[i];

            particle.element.style.opacity =
                a.active ? "1" : "0";

            const x = a.x + (b.x - a.x) * blend;
            const y = a.y + (b.y - a.y) * blend;

            const angle =
                a.angle + (b.angle - a.angle) * blend;

            particle.element.style.transform =

                `translate3d(
                    ${x - a.size / 2}px,
                    ${y - a.size / 2}px,
                    0
                ) rotate(${angle}deg)`;

        });

    }

    // TRAPDOOR — REMOVE THE INVISIBLE FLOOR

    function renderExit(progress) {

        if (!frames.length) return;

        const finalFrame = frames[frames.length - 1];

        particles.forEach((particle, i) => {

            const body = finalFrame[i];

            const delay = random(i + 900) * 0.08;

            const t = gsap.utils.clamp(
                0,
                1,
                (progress - delay) / (1 - delay)
            );

            // Accelerating downward movement

            const fall = (height + 150) * t * t;

            const rotation =
                body.angle + t * (random(i + 950) - 0.5) * 90;

            particle.element.style.opacity = "1";

            particle.element.style.transform =

                `translate3d(
                    ${body.x - body.size / 2}px,
                    ${body.y - body.size / 2 + fall}px,
                    0
                ) rotate(${rotation}deg)`;

        });

    }

 
// ==========================================
// AUTOMATIC FALL + SCROLL CONTROL
// ==========================================

const copy = section.querySelector(".casting-copy");

// Animation settings

const AUTO_SPEED = 1.8;
const SCROLL_SPEED = 1.35;
const FALL_END = 0.78;
const REVERSE_PAUSE = 220;

const clamp = gsap.utils.clamp(0, 1);

let lastProgress = 0;
let lastMovement = 0;
let lastDirection = 1;

// INITIAL STATE

simulate();
render();

// REDUCED MOTION

if (window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches) {

    state.progress = 1;
    render();

    return;

}

// TEXT ENTRANCE

gsap.fromTo(

    copy.children,

    {
        y: 180,
        autoAlpha: 0
    },

    {
        y: 0,
        autoAlpha: 1,

        ease: "none",

        scrollTrigger: {

            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: true

        }

    }

);


// SCROLL PROGRESS

const castingTrigger = ScrollTrigger.create({

    trigger: section,

    start: "top top",
    end: "bottom bottom",

    invalidateOnRefresh: true,

    onRefresh: self => {

        lastProgress = self.progress;

    }

});

// HYBRID ANIMATION

function updateCasting(time, deltaTime) {

    if (!frames.length) return;

    const progress = castingTrigger.progress;

    const delta = progress - lastProgress;

    const now = performance.now();

    const seconds = Math.min(
        deltaTime / 1000,
        0.05
    );

    const active =

        castingTrigger.isActive ||

        Math.abs(
            castingTrigger.scroll() -
            castingTrigger.start
        ) < 2;

   
// Keep text centred until the trapdoor opens

const textProgress = clamp(
    (progress - FALL_END) / (1 - FALL_END)
);

const textOffset =
    textProgress * height * 0.85;


    copy.style.transform =

        `translate(-50%, -50%)
         translateY(${-textOffset}px)`;

    // Reset when scrolling above the section

    if (!active && progress === 0) {

        if (lastProgress > 0) {

            state.progress = 0;
            render();

        }

        lastProgress = progress;

        return;

    }

    // Detect scroll direction

    if (Math.abs(delta) > 0.00001) {

        lastMovement = now;

        lastDirection = delta > 0 ? 1 : -1;

    }

    // TRAPDOOR PHASE

    if (progress >= FALL_END) {

        state.progress = 1;

        const exitProgress = clamp(

            (progress - FALL_END) /
            (1 - FALL_END)

        );

        renderExit(exitProgress);

        lastProgress = progress;

        return;

    }

    // RETURNING FROM THE TRAPDOOR

    if (lastProgress >= FALL_END) {

        state.progress = 1;

    }

    // SCROLL CONTROL

    const previousFall = Math.min(
        lastProgress,
        FALL_END
    );

    const currentFall = Math.min(
        progress,
        FALL_END
    );

    const scrollDelta =
        currentFall - previousFall;

    state.progress +=

        (scrollDelta / FALL_END) *
        SCROLL_SPEED;

    // Pause automatic playback while reversing

    const reversing =

        lastDirection === -1 &&

        now - lastMovement < REVERSE_PAUSE;

    // AUTOMATIC FALL

    if (active && !reversing && duration > 0) {

        state.progress +=

            (seconds * AUTO_SPEED) / duration;

    }

    // Keep progress within animation limits

    state.progress = clamp(state.progress);

    render();

    lastProgress = progress;

}

// Run together with GSAP and Lenis

gsap.ticker.add(updateCasting);

// RESPONSIVE

let resizeTimer;

window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {

        simulate();

        ScrollTrigger.refresh();

        if (castingTrigger.progress >= FALL_END) {

            renderExit(

                clamp(

                    (castingTrigger.progress - FALL_END) /
                    (1 - FALL_END)

                )

            );

        } else {

            render();

        }

    }, 200);

});

})();
