import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// =====================================================
// SIMUERO — 05. CASTING
// Responsive liquid transformation controlled by scroll
// =====================================================

const section = document.querySelector("#casting");
const field = section?.querySelector("#casting-particles");
const copy = section?.querySelector(".casting-copy");

// ANIMATION SETTINGS

const END = 0.65;
const DISSOLVE_START = 0.70;

const clamp = (v) => Math.max(0, Math.min(1, v));

function smooth(a, b, t) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

// LIQUID DEFORMATION PARAMETERS

const knots = [
  0, .1, .22, .38, .53, .66, .76, .86, .94, 1
];

const RX = [
  [205489.62, 3693.46, -8924.24, 1650],
  [-31903.24, 10946.68, -2020.86, 1000],
  [-11595.90, 3163.96, -771.88, 860],
  [6962.07, -1822.25, -649.98, 770],
  [17627.51, -2026.94, -726.71, 655],
  [-285.71, 1128.57, -360, 565],
  [-5442.74, 972.85, -142.86, 540],
  [21629.65, -1898.24, -111.57, 530],
  [0, 0, 0, 520]
];

const RY = [
  [196962.03, 303.80, -6900, 1700],
  [-37672.73, 8107.23, -930.38, 1210],
  [2529.08, 1657.11, -612.11, 1150],
  [-5345.83, 0, 0, 1020]
];

RY.splice(
  3,
  1,
  [-5345.83, 0, 0, 1020]
);

// Original liquid curvature parameters

RY.splice(
  3,
  1,
  [-5345.83, 0, 0, 1020]
);

RY.length = 3;

RY.push(
  [-5345.83, 0, 0, 1020]
);

RY[3] = [-5345.83, 0, 0, 1020];

// Complete original vertical curves

RY.splice(
  3,
  1,
  [-5345.83, 0, 0, 1020]
);

RY[3] = [-5345.83, 0, 0, 1020];

RY.splice(
  3,
  1,
  [9545.83, -2666.44, -948.15, 1020],
  [872.11, 92.89, -1103.74, 850],
  [-29462.90, 3299.99, -1035.37, 710],
  [29736.72, -7381.08, -1259.26, 610],
  [215445.11, -19193.44, -1843.37, 440],
  [61728.40, 925.93, -777.78, 280]
);

const AMP = [
  [-20642.21, -890.32, 1195.45, 0],
  [8439.42, -2247.09, 398.12, 90],
  [-2194.43, 204.83, 223.40, 120],
  [-2351.78, 127.76, 120.42, 152],
  [1977.95, -848.85, 0, 165],
  [4624.78, -1758.29, -120.42, 155],
  [6218.91, -2288.56, -333.33, 130],
  [69107.03, -7347.59, -604.48, 80],
  [16296.49, 1020.61, -453.24, 20]
];

// SMALL BLUE DROPLETS

const spots = [
  [791.39,870.74,.65851,.06553,6.63,1.4059],
  [930.82,898.17,.81367,.07473,3.71,.66992],
  [1050.90,223.58,.67656,.07681,10.88,.80966],
  [875.61,840.93,.65965,.05518,4,1.36695],
  [619.31,665.40,.86748,.09361,11.11,1.06213],
  [1182.22,869.15,.79308,.07281,4.95,.97929],
  [567.86,297.21,.60386,.06575,10.41,1.16555],
  [1100.14,818.47,.76265,.09884,7.13,1.29448],
  [610.93,814.58,.82894,.07322,3.44,1.08118],
  [1160.76,339.31,.76297,.08330,10.35,.9667],
  [1332.39,507.01,.63814,.06108,5.70,.81791],
  [869.27,219.77,.77918,.0638,11.24,1.24492],
  [471.31,659.66,.79796,.07292,8.16,1.25003],
  [1192.93,776.05,.70483,.08657,5.04,1.34847],
  [1203.57,289.50,.67561,.06095,10.04,1.35533],
  [872.46,801.25,.70483,.07281,12.10,.74082],
  [563.44,560.71,.66593,.09215,7.64,.66537],
  [667.14,343.17,.61532,.08526,9.67,.68993],
  [620.89,504.06,.83917,.09993,12.44,1.38015],
  [529.71,673.03,.72684,.06108,10.47,.7943],
  [1316.85,812.33,.58686,.0824,3.12,.73284],
  [797.90,736.84,.69074,.07308,8.44,1.3569],
  [1171.32,782.79,.71203,.09749,11.59,.67091],
  [1257.92,831.54,.82002,.07397,8.97,1.13366],
  [445.68,615.93,.60098,.07004,10.79,1.02873],
  [941.64,282.70,.85364,.06412,11.51,1.10034],
  [900.94,781.55,.83072,.08484,5.15,1.14975],
  [495.59,598.07,.62156,.06108,4.47,1.36651],
  [1141.69,847.09,.74764,.06011,4.85,1.118],
  [1029.97,808.51,.62151,.08719,9.68,1.40507],
  [1087.44,314.81,.69074,.07837,11.59,1.3569],
  [660.03,455.17,.62819,.06232,7.23,.80108],
  [673.38,817.17,.84075,.07889,9.86,1.30289],
  [1191.60,366.43,.84468,.07219,4.18,1.34847],
  [1291.73,400.61,.871,.07446,6.94,.73264],
  [987.66,191.61,.84397,.09884,11.33,1.24992],
  [1121.05,824.66,.71101,.05883,4.55,1.3179],
  [1313.49,632.13,.58827,.06301,9.99,.67434],
  [1265.01,393.57,.73885,.08601,3.48,.87424],
  [1110.25,331.29,.59573,.06361,5.22,1.0139]
];

// DETACHED WHITE FRAGMENTS

const islands = [
  [.37,.55,[185,680],[270,715],22,1.35],
  [.40,.61,[1610,930],[1470,870],29,.90],
  [.49,.70,[400,1050],[520,950],31,1.05],
  [.57,.80,[390,655],[490,680],21,.80],
  [.53,.73,[1540,325],[1450,380],24,1.18],
  [.66,.87,[1460,770],[1340,710],16,.85],
  [.27,.44,[110,410],[215,420],13,1.30]
];

function curve(t, coefficients) {
  let i = knots.findIndex(k => k > t) - 1;

  if (i < 0) {
    i = t <= 0 ? 0 : coefficients.length - 1;
  }

  const x = t - knots[i];
  const [a, b, c, d] = coefficients[i];

  return ((a * x + b) * x + c) * x + d;
}

// =====================================================
// VERTEX SHADER
// =====================================================

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// =====================================================
// FRAGMENT SHADER
// =====================================================

const fragmentShader = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uNoise;
  uniform sampler2D uSdf;

  uniform float uProgress;
  uniform sampler2D uTextMask;
  uniform vec4 uTextRect;
  uniform float uTextVisible;

  uniform float uAspect;
  uniform float uRx;
  uniform float uRy;
  uniform float uAmp;

  uniform vec3 uGemMax;
  uniform vec4 uSpots[40];
  uniform vec4 uIslands[7];

  const vec3 BLUE = vec3(13.0,41.0,197.0)/255.0;
  const float PI = 3.141592653589793;

  vec2 atlasUV(vec2 p, float band, vec2 size) {

    vec2 q = clamp(
      p / vec2(1920.0,1080.0),
      0.0,
      1.0
    );

    return vec2(
      (q.x*(size.x-1.0)+0.5)/size.x,
      (band*size.y+q.y*(size.y-1.0)+0.5)/(size.y*4.0)
    );
  }

  float noiseBand(vec2 p, float band, float t) {

    vec2 s = (
      texture2D(
        uNoise,
        atlasUV(p,band,vec2(192.0,108.0))
      ).rg - 0.5
    ) * 9.0;

    float phase =
      2.0 * PI *
      (t*(0.8+band*0.21)+0.16*band);

    return dot(
      s,
      vec2(cos(phase),sin(phase))
    );
  }

  float noiseField(vec2 p,float t) {

    return
      0.60*noiseBand(p,0.0,t) +
      0.55*noiseBand(p,1.0,t) +
      0.12*noiseBand(p,2.0,t) +
      0.018*noiseBand(p,3.0,t);
  }

  float sdf(vec2 p, float band) {

    vec2 s = texture2D(
      uSdf,
      atlasUV(p,band,vec2(960.0,540.0))
    ).rg;

    float v = dot(s,vec2(256.0,1.0))/257.0;

    return 100.0*tan((v-0.5)*PI);
  }

  void main() {

    float t = uProgress;

    if (t <= 0.00001) {
      gl_FragColor = vec4(1.0);
      return;
    }

    vec2 uv = vec2(vUv.x,1.0-vUv.y);

    // RESPONSIVE COORDINATES

    float aspect = max(uAspect,0.001);

    vec2 referenceSize = vec2(1920.0,1080.0);

    vec2 fit = vec2(
      max(1920.0,1080.0*aspect),
      max(1080.0,1920.0/aspect)
    );

    vec2 p = (uv-0.5)*fit
      + vec2(960.0,540.0);

    // Adaptive silhouette without camera zoom

    vec2 shapeScale = mix(
      fit/referenceSize,
      vec2(1.0),
      smoothstep(0.15,0.83,t)
    );

    float cx =
      960.0 +
      40.0*sin(2.0*PI*t*1.4)*sin(PI*t);

    float cy =
      540.0 +
      30.0*sin(2.0*PI*t*1.1+0.5)*sin(PI*t);

    float k =
      2.65-0.45*smoothstep(0.4,0.8,t);

    vec2 radius =
      vec2(uRx,uRy)*shapeScale;

    vec2 norm = abs(
      (p-vec2(cx,cy))/radius
    );

    float base =
      (1.0-pow(
        pow(norm.x,k)+pow(norm.y,k),
        1.0/k
      ))*min(radius.x,radius.y);

    // Preserve rounded organic edges on all screens

    vec2 noiseP = (
      1.0-abs(
        mod(p/referenceSize,2.0)-1.0
      )
    )*referenceSize;

    float n = noiseField(noiseP,t);

    float lock = smoothstep(0.82,1.0,t);

    float f =
      mix(base,sdf(p,0.0),lock)+uAmp*n;

    // Detached white droplets

    for (int i=0;i<7;i++) {

      vec4 a = uIslands[i];

      if (a.z > 0.0) {

        float blob =
          a.z-length((p-a.xy)/vec2(1.0,a.w)) +
          (2.5/32.0)*a.z*n;

        f = max(f,blob);
      }
    }

    // Small blue droplets

    for (int i=0;i<40;i++) {

      vec4 a = uSpots[i];

      if (a.z > 0.0) {

        float blob =
          length((p-a.xy)/vec2(1.0,a.w)) -
          a.z-(1.6/10.0)*a.z*n;

        f = min(f,blob);
      }
    }

    // The three openings of the final ring

    float g = smoothstep(0.75,1.0,t);

    if (g > 0.0) {

      vec3 sg = vec3(
        sdf(p,1.0),
        sdf(p,2.0),
        sdf(p,3.0)
      );

      vec3 q =
        sg -
        pow(1.0-g,1.28)*(uGemMax+48.0) +
        vec3(46.0*sin(PI*g)*n);

      f = min(f,-max(q.x,max(q.y,q.z)));
    }

    // CLEAN ANTIALIASING

    float aa = max(fwidth(f)*0.5,0.01);

    float white = smoothstep(-aa,aa,f);

    // BACKGROUND COLOUR

    vec3 backgroundColor = mix(
      BLUE,
      vec3(1.0),
      white
    );

    // TEXT CONTRAST BASED ON BACKGROUND

    vec3 textColor = mix(
      vec3(1.0),
      vec3(0.0),
      white
    );

    float textAlpha = 0.0;

    if (uTextVisible > 0.5) {

      vec2 textUV =
        (uv-uTextRect.xy)/uTextRect.zw;

      if (
        textUV.x >= 0.0 &&
        textUV.x <= 1.0 &&
        textUV.y >= 0.0 &&
        textUV.y <= 1.0
      ) {

        vec4 mask = texture2D(
          uTextMask,
          textUV
        );

        textAlpha = mask.a;

        float eyebrow = step(
          0.5,
          (mask.r-mask.g)/max(mask.r,0.0001)
        );

        textColor = mix(
          textColor,
          mix(vec3(1.0),BLUE,white),
          eyebrow
        );
      }
    }

    vec3 finalColor = mix(
      backgroundColor,
      textColor,
      textAlpha
    );

    gl_FragColor = vec4(finalColor,1.0);
  }
`;

// =====================================================
// WEBGL SETUP
// =====================================================

if (section && field && copy && window.gsap && window.ScrollTrigger) {

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  const canvas = document.createElement("canvas");

  canvas.className = "casting-liquid-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.visibility = "hidden";

  field.replaceChildren(canvas);

  const reduced =
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches ||
    document.documentElement.classList.contains(
      "reduced-motion"
    );

  let renderer = null;
  let material = null;
  let scene = null;
  let camera = null;

  // =====================================================
  // TEXT MASK
  // =====================================================

  const textCanvas = document.createElement("canvas");
  const textContext = textCanvas.getContext("2d");

  let textTexture = new THREE.CanvasTexture(textCanvas);

  textTexture.flipY = false;
  textTexture.minFilter = THREE.LinearFilter;
  textTexture.magFilter = THREE.LinearFilter;
  textTexture.generateMipmaps = false;
  textTexture.colorSpace = THREE.NoColorSpace;

  let textDirty = true;
  let textEntrance = null;

  const TEXT_PADDING = 12;

  function buildTextMask() {

    const box = copy.getBoundingClientRect();

    const width =
      Math.ceil(box.width) + TEXT_PADDING * 2;

    const height =
      Math.ceil(box.height) + TEXT_PADDING * 2;

    const scale =
      Math.min(window.devicePixelRatio || 1, 2);

    textCanvas.width = Math.ceil(width * scale);
    textCanvas.height = Math.ceil(height * scale);

    textContext.setTransform(scale,0,0,scale,0,0);
    textContext.clearRect(0,0,width,height);

    textContext.textBaseline = "alphabetic";
    textContext.textAlign = "left";

    for (const element of copy.children) {

      textContext.fillStyle =
        element.classList.contains("casting-eyebrow")
          ? "#ff0000"
          : "#ffffff";

      const style = getComputedStyle(element);

      textContext.font =
        `${style.fontStyle} ${style.fontWeight} ` +
        `${style.fontSize} ${style.fontFamily}`;

      if ("letterSpacing" in textContext) {

        textContext.letterSpacing =
          style.letterSpacing === "normal"
            ? "0px"
            : style.letterSpacing;
      }

      const walker = document.createTreeWalker(
        element,
        NodeFilter.SHOW_TEXT
      );

      const lines = [];
      let node;

      while ((node = walker.nextNode())) {

        const range = document.createRange();

        for (let i=0; i<node.length; i++) {

          range.setStart(node,i);
          range.setEnd(node,i+1);

          const rect = range.getBoundingClientRect();

          if (!rect.width || !rect.height) continue;

          let line = lines.find(
            item => Math.abs(item.top-rect.top)<2
          );

          if (!line) {

            line = {
              text: "",
              top: rect.top,
              bottom: rect.bottom,
              left: rect.left,
              right: rect.right
            };

            lines.push(line);
          }

          line.text += node.textContent[i];

          line.left = Math.min(line.left,rect.left);
          line.right = Math.max(line.right,rect.right);
        }
      }

      for (const line of lines) {

        let content =
          line.text.trim().replace(/\s+/g," ");

        if (!content) continue;

        if (style.textTransform === "uppercase") {
          content = content.toUpperCase();
        }

        const metrics = textContext.measureText(content);
        const fontSize = parseFloat(style.fontSize);

        const ascent =
          metrics.fontBoundingBoxAscent ?? fontSize*0.8;

        const descent =
          metrics.fontBoundingBoxDescent ?? fontSize*0.2;

        const x =
          line.left-box.left+TEXT_PADDING;

        const y =
          (line.top+line.bottom)/2 -
          box.top +
          (ascent-descent)/2 +
          TEXT_PADDING;

        textContext.fillText(
          content,
          x,
          y,
          line.right-line.left
        );
      }
    }

    textTexture.dispose();

    textTexture = new THREE.CanvasTexture(textCanvas);

    textTexture.flipY = false;
    textTexture.minFilter = THREE.LinearFilter;
    textTexture.magFilter = THREE.LinearFilter;
    textTexture.generateMipmaps = false;
    textTexture.colorSpace = THREE.NoColorSpace;

    material.uniforms.uTextMask.value = textTexture;

    textTexture.needsUpdate = true;

    textDirty = false;
  }

  let ready = false;
  let failed = false;

  let progress = 0;
  let renderedW = 0;
  let renderedH = 0;

  const finalURL = new URL(
    "./assets/casting/final.svg",
    import.meta.url
  ).href;

  // STATIC FALLBACK

  function fallback() {

    canvas.style.display = "none";

    field.style.backgroundColor =
      progress >= .96 ? "#0D29C5" : "#fff";

    field.style.backgroundImage =
      progress >= .96
        ? `url("${finalURL}")`
        : "none";

    field.style.backgroundPosition = "center";
    field.style.backgroundSize = "contain";
    field.style.backgroundRepeat = "no-repeat";
  }

  // =====================================================
  // UPDATE LIQUID PARAMETERS
  // =====================================================

  function updateUniforms(t) {

    const u = material.uniforms;

    u.uProgress.value = t;

    u.uRx.value = curve(t,RX);

    u.uRy.value =
      curve(t,RY)+145*smooth(.75,1,t);

    u.uAmp.value = curve(t,AMP);

    const blueDrops = new Float32Array(40*4);

    spots.forEach(
      ([cx,cy,peak,span,r,aspect],i) => {

        let z = Math.max(
          0,
          1-Math.abs(t-peak)/span
        );

        z = z*z*(3-2*z);

        if (z > 0) {

          blueDrops.set([
            cx+12*Math.sin(t*7+cx),
            cy+9*Math.sin(t*9+cy),
            r*z,
            aspect
          ],i*4);
        }
      }
    );

    const whiteDrops = new Float32Array(7*4);

    islands.forEach(
      ([a,b,start,end,r,sy],i) => {

        if (t > a && t < b) {

          const s = (t-a)/(b-a);

          const z = Math.pow(
            Math.sin(Math.PI*s),
            1.4
          );

          whiteDrops.set([
            start[0]+(end[0]-start[0])*s,
            start[1]+(end[1]-start[1])*s,
            r*z,
            sy
          ],i*4);
        }
      }
    );

    u.uSpots.value.set(blueDrops);
    u.uIslands.value.set(whiteDrops);
  }

  // =====================================================
  // RENDER
  // =====================================================

  function render(force = false) {

    if (reduced || failed) {

      copy.classList.remove("is-mask-active");

      fallback();

      return;
    }

    if (!ready) return;

    const w = field.clientWidth;
    const h = field.clientHeight;

    if (!w || !h) return;

    // Dynamic resolution and aspect ratio

    if (w !== renderedW || h !== renderedH) {

      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          2,
          2560/w,
          1440/h
        )
      );

      renderer.setSize(w,h,false);

      material.uniforms.uAspect.value = w/h;

      renderedW = w;
      renderedH = h;

      textDirty = true;
    }

    updateUniforms(progress);

    const u = material.uniforms;

    if (progress > 0.00001) {

      // Finish the text entrance before building its mask.

      if (textEntrance && textEntrance.totalProgress() < 1) {
        textEntrance.totalProgress(1);
        textDirty = true;
      }

      if (textDirty) {
        buildTextMask();
      }

      const fieldRect = field.getBoundingClientRect();
      const copyRect = copy.getBoundingClientRect();

      u.uTextRect.value.set(
        (copyRect.left-fieldRect.left-TEXT_PADDING)/w,
        (copyRect.top-fieldRect.top-TEXT_PADDING)/h,
        (Math.ceil(copyRect.width)+TEXT_PADDING*2)/w,
        (Math.ceil(copyRect.height)+TEXT_PADDING*2)/h
      );

      u.uTextVisible.value = 1;

    } else {

      u.uTextVisible.value = 0;
    }

    renderer.render(scene,camera);

    copy.classList.toggle(
      "is-mask-active",
      progress > 0.00001
    );
  }

  if (document.fonts) {

    document.fonts.ready.then(() => {

      textDirty = true;

      render(true);
    });
  }

  // =====================================================
  // INITIALIZE THREE.JS
  // =====================================================

  async function init() {

    try {

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: "low-power"
      });

      const loader = new THREE.TextureLoader();

      const [noise,sdf] = await Promise.all([

        loader.loadAsync(
          new URL(
            "./assets/casting/noise.png",
            import.meta.url
          ).href
        ),

        loader.loadAsync(
          new URL(
            "./assets/casting/silhouette.png",
            import.meta.url
          ).href
        )
      ]);

      for (const texture of [noise,sdf]) {

        texture.colorSpace = THREE.NoColorSpace;
        texture.flipY = false;

        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;

        texture.generateMipmaps = false;
        texture.needsUpdate = true;
      }

      material = new THREE.ShaderMaterial({

        uniforms: {

          uNoise: { value: noise },
          uSdf: { value: sdf },

          uProgress: { value: 0 },

          uTextMask: { value: textTexture },

          uTextRect: {
            value: new THREE.Vector4(0,0,1,1)
          },

          uTextVisible: { value: 0 },

          uAspect: { value: 1.7778 },

          uRx: { value: 1650 },
          uRy: { value: 1700 },
          uAmp: { value: 0 },

          uGemMax: {
            value: new THREE.Vector3(
              98.22462,
              84.40693,
              91.5
            )
          },

          uSpots: {
            value: new Float32Array(40*4)
          },

          uIslands: {
            value: new Float32Array(7*4)
          }
        },

        vertexShader,
        fragmentShader,

        depthTest: false,
        depthWrite: false,
        toneMapped: false
      });

      scene = new THREE.Scene();

      camera = new THREE.OrthographicCamera(
        -1,1,1,-1,0,1
      );

      const mesh = new THREE.Mesh(

        new THREE.PlaneGeometry(2,2),

        material
      );

      mesh.frustumCulled = false;

      scene.add(mesh);

      ready = true;

      render(true);

      canvas.style.visibility = "visible";

    } catch (error) {

      console.warn(
        "Simuero casting: shader unavailable",
        error
      );

      failed = true;

      fallback();
    }
  }

  // =====================================================
  // REDUCED MOTION
  // =====================================================

  if (reduced) {

    progress = 1;

    fallback();

    field.style.opacity = ".16";

  } else {

    // =====================================================
    // TEXT ENTRANCE — SAME ANIMATION AS WAX
    // =====================================================

    textEntrance = gsap.fromTo(

      copy.children,

      {
        y: 38,
        autoAlpha: 0,
        filter: "blur(4px)"
      },

      {
        y: 0,
        autoAlpha: 1,
        filter: "blur(0px)",

        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",

        scrollTrigger: {

          trigger: section,
          start: "top 50%",
          toggleActions: "play none none reverse"

        }
      }
    );

    // =====================================================
    // SCROLL CONTROL — FORWARD AND REVERSE
    // =====================================================

    function update(self) {

      // Transformation from white screen to ring

      const forward = clamp(
        self.progress / END
      );

      // Reverse the same transformation

      const reverse = clamp(
        (self.progress-DISSOLVE_START) /
        (1-DISSOLVE_START)
      );

      progress = Math.min(
        forward,
        1-reverse
      );

      // Independent text movement

      const exit = clamp(
        (self.progress-END)/(1-END)
      );

      const offset =
        exit * field.clientHeight * 0.85;

      copy.style.transform =
        `translate(-50%, -50%)
         translateY(${-offset}px)`;

      copy.style.textShadow = "none";

      render();
    }

    ScrollTrigger.create({

      trigger: section,

      start: "top top",
      end: "bottom bottom",

      invalidateOnRefresh: true,

      onUpdate: update,
      onRefresh: update
    });

    // Load the shader only when approaching chapter 05

    if ("IntersectionObserver" in window) {

      const watcher = new IntersectionObserver(

        entries => {

          if (
            entries.some(e => e.isIntersecting)
          ) {

            watcher.disconnect();

            init();
          }
        },

        {
          rootMargin: "150% 0px"
        }
      );

      watcher.observe(section);

    } else {

      init();
    }

    // =====================================================
    // RESPONSIVE
    // =====================================================

    if ("ResizeObserver" in window) {

      new ResizeObserver(

        () => render(true)

      ).observe(field);

    } else {

      window.addEventListener(
        "resize",
        () => render(true)
      );
    }
  }
}