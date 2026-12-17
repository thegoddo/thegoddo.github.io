// Procedural koi pond: steering simulation + Canvas 2D rendering.
// No image assets — every fish is drawn from its spine each frame.
(() => {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const N = 16;                 // spine points along the body
  const BODY = 0.72;            // share of total length that is body (rest is tail fin)

  // ---------- Varieties ----------
  const RED = "#E4402B";
  function blobs(color, count, tMin, tMax, spread) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const t = rand(tMin, tMax), s = rand(-spread, spread), r = rand(0.55, 0.95);
      for (let k = 0; k < 4; k++) {
        out.push({ t: t + rand(-0.05, 0.05), s: s + rand(-0.3, 0.3), r: r * rand(0.6, 1), color });
      }
    }
    return out;
  }
  const VARIETIES = [
    { // kohaku: white with red patches
      base: "#F5EFE7", dorsal: "rgba(255,255,255,.55)",
      fin: "rgba(246,238,230,.62)", ray: "rgba(255,255,255,.4)",
      patches: () => blobs(RED, 3, 0.04, 0.7, 0.45),
    },
    { // tancho: white with a single red crown
      base: "#F4F0EA", dorsal: "rgba(255,255,255,.55)",
      fin: "rgba(240,236,232,.6)", ray: "rgba(255,255,255,.4)",
      patches: () => [{ t: 0.08, s: 0, r: 0.62, color: RED }],
    },
    { // showa: black with red and white
      base: "#1D1F26", dorsal: "rgba(60,64,78,.8)",
      fin: "rgba(40,42,52,.55)", ray: "rgba(230,230,240,.25)",
      patches: () => [...blobs(RED, 2, 0.05, 0.55, 0.4), ...blobs("#F1ECE4", 2, 0.1, 0.7, 0.7)],
    },
    { // ogon: metallic gold
      base: "#E7AE45", dorsal: "rgba(255,226,150,.7)",
      fin: "rgba(240,190,90,.55)", ray: "rgba(255,236,180,.45)",
      patches: () => [],
      sheen: true,
    },
    { // asagi: blue-grey back with orange flanks
      base: "#8FA4BC", dorsal: "rgba(200,214,230,.6)",
      fin: "rgba(232,120,70,.55)", ray: "rgba(255,200,160,.4)",
      patches: () => [
        { t: 0.03, s: 0, r: 0.7, color: "#E9ECEF" },
        ...blobs("#E2703A", 2, 0.15, 0.65, 0).map((p, i) => ({ ...p, s: i % 2 ? 1 : -1 })),
      ],
    },
  ];

  // ---------- Fish ----------
  function makeFish(W, H, len, variety, sprite) {
    const x = rand(W * 0.2, W * 0.8), y = rand(H * 0.2, H * 0.8), h = rand(-Math.PI, Math.PI);
    // A painted sprite spans the whole spine (tail fin included); drawn fish add the tail separately.
    const seg = (len * (sprite ? 1 : BODY)) / (N - 1);
    const pts = [], rp = [];
    for (let i = 0; i < N; i++) {
      pts.push({ x: x - Math.cos(h) * seg * i, y: y - Math.sin(h) * seg * i });
      rp.push({ x: 0, y: 0 });
    }
    return {
      pts, rp, ang: new Float32Array(N), seg, len,
      width: len * (sprite ? 0.075 : 0.1), heading: h, turnVel: 0,
      base: len * (sprite ? 0.17 : 0.22), speed: len * 0.2,
      phase: rand(0, TAU),
      wander: { x, y }, wanderT: 0,
      variety, patches: variety.patches(),
      sprite, mesh: sprite ? new Float32Array((COLS + 1) * (ROWS + 1) * 2) : null,
      look: null, mirror: false, girth: 1, age: 0,
    };
  }

  // ---------- Painted sprites: a texture bent along the spine ----------
  // Sprite rules: head pointing right, tail on the left, transparent background,
  // body centerline at the vertical middle, cropped tight from tail tip to nose.
  const COLS = 48, ROWS = 16;
  const FADE_IN = 0.5; // seconds for a painted fish to appear once its image is ready
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

  function meshPositions(f) {
    // girth makes a fish slimmer or plumper; a negative sign mirrors its pattern
    const out = f.mesh, H = f.len * f.sprite.aspect * f.girth * (f.mirror ? -1 : 1);
    for (let c = 0; c <= COLS; c++) {
      const u = c / COLS, s = at(f, 1 - u);
      const tx = Math.cos(s.ang), ty = Math.sin(s.ang);
      for (let r = 0; r <= ROWS; r++) {
        const d = r / ROWS - 0.5;
        const fin = smooth(0.17, 0.46, Math.abs(d)); // 0 on the body, 1 at fin tips
        // fins ripple and sweep back a little when the fish turns
        const off = d * H + Math.sin(f.phase * 1.4 + u * 7 + d * 6) * f.len * 0.012 * fin;
        const along = Math.sin(f.phase * 1.1 + u * 5) * f.len * 0.006 * fin - Math.abs(f.turnVel) * f.len * 0.02 * fin;
        const i = (r * (COLS + 1) + c) * 2;
        out[i] = s.x + s.nx * off + tx * along;
        out[i + 1] = s.y + s.ny * off + ty * along;
      }
    }
  }

  const VS = `attribute vec2 aPos; attribute vec2 aUv;
uniform vec2 uRes; uniform vec2 uOffset; varying vec2 vUv;
void main(){ vec2 p = (aPos + uOffset) / uRes * 2.0 - 1.0; gl_Position = vec4(p.x, -p.y, 0.0, 1.0); vUv = aUv; }`;
  // Recoloring: strongly saturated warm pixels (the koi's patches) are swapped for uPatch,
  // keeping their light and shade; everything else (white body, fins) is multiplied by uTint.
  const FS = `precision mediump float;
uniform sampler2D uTex; uniform float uShadow; uniform vec4 uColor; varying vec2 vUv;
uniform vec3 uPatch; uniform float uPatchMix; uniform vec3 uTint; uniform float uFade;
void main(){ vec4 t = texture2D(uTex, vUv);
  if (uShadow > 0.5) { float a = t.a * uColor.a * uFade; gl_FragColor = vec4(uColor.rgb * a, a); return; }
  if (t.a < 0.001) { gl_FragColor = t; return; }
  vec3 c = t.rgb / t.a;
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
  float patchMask = smoothstep(0.22, 0.5, sat) * step(c.b, c.g) * step(c.g, c.r + 0.02);
  vec3 recolor = uPatch * clamp(mx / 0.92, 0.45, 1.15);
  c = mix(c, recolor, patchMask * uPatchMix);
  c *= mix(uTint, vec3(1.0), patchMask * uPatchMix);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0) * t.a, t.a) * uFade; }`;

  // Looks applied when one painted image is reused for several fish.
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const LOOKS = [
    { patch: null, tint: [1, 1, 1] },                         // original
    { patch: hex("#F2A23A"), tint: [1.0, 0.97, 0.9] },        // gold patches, warm cream body
    { patch: hex("#24252B"), tint: [0.96, 0.98, 1.0] },       // sumi: black patches, cool pearl body
    { patch: hex("#B81E2C"), tint: [1.0, 0.95, 0.9] },        // deep crimson
    { patch: hex("#F3D7C2"), tint: [1.0, 0.99, 0.97] },       // platinum: patches fade to pale peach
  ];

  function createGL(canvas, sprites) {
    const opts = { alpha: true, premultipliedAlpha: true, antialias: true };
    const gl = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
    if (!gl) return null;
    gl.getError(); // after a lost context, the first call only reports that old loss
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const L = {
      aPos: gl.getAttribLocation(prog, "aPos"), aUv: gl.getAttribLocation(prog, "aUv"),
      uRes: gl.getUniformLocation(prog, "uRes"), uOffset: gl.getUniformLocation(prog, "uOffset"),
      uShadow: gl.getUniformLocation(prog, "uShadow"), uColor: gl.getUniformLocation(prog, "uColor"),
      uTex: gl.getUniformLocation(prog, "uTex"),
      uPatch: gl.getUniformLocation(prog, "uPatch"), uPatchMix: gl.getUniformLocation(prog, "uPatchMix"),
      uTint: gl.getUniformLocation(prog, "uTint"), uFade: gl.getUniformLocation(prog, "uFade"),
    };
    const uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2), idx = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const i = (r * (COLS + 1) + c) * 2; uv[i] = c / COLS; uv[i + 1] = r / ROWS;
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + 1, d = a + COLS + 1, e = d + 1;
      idx.push(a, b, e, a, e, d);
    }
    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(L.aUv); gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 2, gl.FLOAT, false, 0, 0);
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const textures = []; // by sprite index
    const addSprite = (s) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures[s.index] = t;
    };
    sprites.forEach(addSprite);
    if (gl.getError() !== gl.NO_ERROR) return null;

    return {
      addSprite,
      begin(W, H) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(L.uRes, W, H);
      },
      draw(f, ox, oy, shadow) {
        gl.bindTexture(gl.TEXTURE_2D, textures[f.sprite.index]);
        gl.uniform1i(L.uTex, 0);
        gl.uniform2f(L.uOffset, ox, oy);
        gl.uniform1f(L.uShadow, shadow ? 1 : 0);
        gl.uniform4f(L.uColor, 38 / 255, 20 / 255, 8 / 255, 0.6);
        const look = f.look || LOOKS[0];
        gl.uniform3fv(L.uPatch, look.patch || [0, 0, 0]);
        gl.uniform1f(L.uPatchMix, look.patch ? 1 : 0);
        gl.uniform3fv(L.uTint, look.tint);
        gl.uniform1f(L.uFade, clamp(f.age / FADE_IN, 0, 1));
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, f.mesh, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(L.aPos, 2, gl.FLOAT, false, 0, 0);
        gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
      },
    };
  }

  // Load sprite images and copy each into a power-of-two canvas so mipmaps work everywhere.
  // Returns one promise per image (null if it fails), so a slow image doesn't hold back the others.
  function loadSprites(list) {
    return list.map((item, index) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth >= 1500 ? 2048 : 1024;
        const c = document.createElement("canvas");
        c.width = w; c.height = w / 2;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve({ canvas: c, aspect: img.naturalHeight / img.naturalWidth, index });
      };
      img.onerror = () => { console.warn("Koi sprite failed to load:", item.src); resolve(null); };
      img.src = item.src;
    }));
  }

  function widthAt(f, t) {
    const s = Math.sin(Math.PI * clamp((t + 0.12) / 1.16, 0, 1));
    return f.width * Math.max(0.17, Math.pow(s, 0.65) * (1 - 0.52 * t));
  }

  // Sample the rendered spine at fractional t (0 = head, 1 = tail root).
  function at(f, t) {
    const u = clamp(t, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(u)), k = u - i;
    const a = f.rp[i], b = f.rp[i + 1];
    const ang = f.ang[i] + wrap(f.ang[i + 1] - f.ang[i]) * k;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang, nx: -Math.sin(ang), ny: Math.cos(ang), w: widthAt(f, t) };
  }

  function update(f, dt, W, H, school, food, slow) {
    const head = f.pts[0];
    let goal = null, nd = Infinity;
    for (const p of food) {
      if (p.eaten) continue;
      const d = Math.hypot(p.x - head.x, p.y - head.y);
      if (d < nd) { nd = d; goal = p; }
    }
    let tx, ty;
    if (goal) { tx = goal.x; ty = goal.y; }
    else {
      f.wanderT -= dt;
      if (f.wanderT <= 0 || Math.hypot(f.wander.x - head.x, f.wander.y - head.y) < f.len * 0.3) {
        f.wander = { x: rand(W * 0.12, W * 0.88), y: rand(H * 0.12, H * 0.88) };
        f.wanderT = rand(5, 11);
      }
      tx = f.wander.x; ty = f.wander.y;
    }
    let desired = Math.atan2(ty - head.y, tx - head.x);

    // keep clear of other fish
    for (const o of school) {
      if (o === f) continue;
      const R = (f.width + o.width) * 1.7;
      for (let i = 0; i < N; i += 3) {
        const p = o.pts[i], dx = head.x - p.x, dy = head.y - p.y, d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) desired = wrap(desired + wrap(Math.atan2(dy, dx) - desired) * ((R - d) / R) * 0.6);
      }
    }
    // turn back from the edges
    const m = f.len * 0.3;
    const over = Math.max(m - head.x, head.x - (W - m), m - head.y, head.y - (H - m), 0);
    if (over > 0) {
      const c = Math.atan2(H / 2 - head.y, W / 2 - head.x);
      desired = wrap(desired + wrap(c - desired) * clamp(0.4 + over / m, 0, 1));
    }

    const diff = wrap(desired - f.heading);
    const maxTurn = goal ? 2.6 : 0.85 + (over > 0 ? 1 : 0);
    const tv = clamp(diff * (goal ? 3 : 1.2), -maxTurn, maxTurn);
    f.turnVel += (tv - f.turnVel) * Math.min(1, dt * 3);
    f.heading = wrap(f.heading + f.turnVel * dt);

    const facing = (1 + Math.cos(diff)) / 2;
    const want = goal ? f.len * (0.45 + 0.7 * clamp(nd / f.len, 0, 1)) * (0.35 + 0.65 * facing) : f.base;
    f.speed += (want * (slow ? 0.5 : 1) - f.speed) * Math.min(1, dt * (goal ? 2.5 : 0.8));
    const sf = f.speed / f.base;
    f.phase += dt * (2.2 + sf * 1.8);

    head.x += Math.cos(f.heading) * f.speed * dt;
    head.y += Math.sin(f.heading) * f.speed * dt;

    // follow-the-leader spine with a bend limit so the body curves smoothly
    let prev = f.heading;
    for (let i = 1; i < N; i++) {
      const a = f.pts[i - 1], b = f.pts[i];
      let ang = Math.atan2(a.y - b.y, a.x - b.x);
      const d = wrap(ang - prev), lim = 0.2;
      if (d > lim) ang = prev + lim; else if (d < -lim) ang = prev - lim;
      b.x = a.x - Math.cos(ang) * f.seg;
      b.y = a.y - Math.sin(ang) * f.seg;
      prev = ang;
    }

    // swimming undulation, stronger toward the tail
    const amp = f.len * 0.03 * clamp(0.6 + 0.4 * sf, 0.6, 1.6);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const a = i === 0 ? f.pts[0] : f.pts[i - 1], b = i === 0 ? f.pts[1] : f.pts[i];
      const ang = Math.atan2(a.y - b.y, a.x - b.x);
      const off = Math.sin(f.phase - t * TAU * 0.85) * amp * (0.08 + 0.92 * t * t);
      f.rp[i].x = f.pts[i].x - Math.sin(ang) * off;
      f.rp[i].y = f.pts[i].y + Math.cos(ang) * off;
    }
    for (let i = 0; i < N; i++) {
      const a = f.rp[Math.max(0, i - 1)], b = f.rp[Math.min(N - 1, i + 1)];
      f.ang[i] = Math.atan2(a.y - b.y, a.x - b.x);
    }

    if (goal && nd < f.width * 1.3) { goal.eaten = true; return goal; }
    return null;
  }

  // ---------- Drawing ----------
  function smoothClosed(ctx, P) {
    const n = P.length;
    ctx.moveTo((P[n - 1].x + P[0].x) / 2, (P[n - 1].y + P[0].y) / 2);
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
    }
    ctx.closePath();
  }

  function bodyPath(ctx, f) {
    const L = [], R = [];
    for (let i = 0; i < N; i++) {
      const s = at(f, i / (N - 1));
      L.push({ x: s.x + s.nx * s.w, y: s.y + s.ny * s.w });
      R.push({ x: s.x - s.nx * s.w, y: s.y - s.ny * s.w });
    }
    const h = at(f, 0), fx = Math.cos(h.ang), fy = Math.sin(h.ang);
    const nose = { x: h.x + fx * f.width * 0.55, y: h.y + fy * f.width * 0.55 };
    ctx.beginPath();
    smoothClosed(ctx, [nose, ...L, ...R.reverse()]);
  }

  function petal(ctx, bx, by, ang, length, breadth) {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    const tx = bx + dx * length, ty = by + dy * length;
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(
      bx + dx * length * 0.25 + nx * breadth * 1.1, by + dy * length * 0.25 + ny * breadth * 1.1,
      tx + nx * breadth * 0.9 - dx * length * 0.15, ty + ny * breadth * 0.9 - dy * length * 0.15,
      tx, ty);
    ctx.bezierCurveTo(
      tx - nx * breadth * 0.15, ty - ny * breadth * 0.15,
      bx + dx * length * 0.35 - nx * breadth * 0.2, by + dy * length * 0.35 - ny * breadth * 0.2,
      bx, by);
  }

  function fins(f) {
    const out = [];
    const flap = Math.sin(f.phase * 0.6) * 0.16;
    for (const s of [1, -1]) {
      const p = at(f, 0.2);
      out.push({ x: p.x + p.nx * s * p.w * 0.75, y: p.y + p.ny * s * p.w * 0.75,
        ang: p.ang + s * (Math.PI / 2 + 0.6 + flap * s - f.turnVel * 0.12 * s), L: f.len * 0.17, B: f.len * 0.055 * s });
      const q = at(f, 0.56);
      out.push({ x: q.x + q.nx * s * q.w * 0.7, y: q.y + q.ny * s * q.w * 0.7,
        ang: q.ang + s * (Math.PI / 2 + 0.85 - flap * 0.5 * s), L: f.len * 0.085, B: f.len * 0.03 * s });
    }
    return out;
  }

  function tailPath(ctx, f) {
    const b = at(f, 1);
    const swing = Math.sin(f.phase - TAU * 0.85 - 0.7) * 0.32;
    const back = b.ang + Math.PI + swing;
    const L = f.len * (1 - BODY) * 1.15;
    const pt = (a, r) => ({ x: b.x + Math.cos(back + a) * r, y: b.y + Math.sin(back + a) * r });
    const tipA = pt(0.48, L), tipB = pt(-0.48, L), notch = pt(0, L * 0.5);
    const cA1 = pt(0.75, L * 0.45), cA2 = pt(0.22, L * 0.95);
    const cB1 = pt(-0.22, L * 0.95), cB2 = pt(-0.75, L * 0.45);
    ctx.moveTo(b.x, b.y);
    ctx.quadraticCurveTo(cA1.x, cA1.y, tipA.x, tipA.y);
    ctx.quadraticCurveTo(cA2.x, cA2.y, notch.x, notch.y);
    ctx.quadraticCurveTo(cB1.x, cB1.y, tipB.x, tipB.y);
    ctx.quadraticCurveTo(cB2.x, cB2.y, b.x, b.y);
    return { b, back, L };
  }

  function drawShadow(ctx, f) {
    ctx.beginPath();
    for (const fn of fins(f)) petal(ctx, fn.x, fn.y, fn.ang, fn.L, fn.B);
    tailPath(ctx, f);
    ctx.fill();
    bodyPath(ctx, f);
    ctx.fill();
  }

  function drawFish(ctx, f) {
    const v = f.variety;
    // fins and tail sit under the body
    ctx.fillStyle = v.fin;
    ctx.strokeStyle = v.ray;
    ctx.lineWidth = 1;
    for (const fn of fins(f)) {
      ctx.beginPath(); petal(ctx, fn.x, fn.y, fn.ang, fn.L, fn.B); ctx.fill();
      ctx.beginPath();
      for (let k = -1; k <= 1; k++) {
        const a = fn.ang + k * 0.12 + (fn.B > 0 ? 0.1 : -0.1);
        ctx.moveTo(fn.x, fn.y);
        ctx.lineTo(fn.x + Math.cos(a) * fn.L * 0.85, fn.y + Math.sin(a) * fn.L * 0.85);
      }
      ctx.stroke();
    }
    ctx.beginPath();
    const tail = tailPath(ctx, f);
    ctx.fill();
    ctx.beginPath();
    for (let k = -3; k <= 3; k++) {
      const a = tail.back + k * 0.13;
      const r = tail.L * (0.75 - Math.abs(k) * 0.02);
      ctx.moveTo(tail.b.x, tail.b.y);
      ctx.lineTo(tail.b.x + Math.cos(a) * r, tail.b.y + Math.sin(a) * r);
    }
    ctx.stroke();

    // body
    bodyPath(ctx, f);
    ctx.fillStyle = v.base;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (const p of f.patches) {
      const s = at(f, p.t);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(s.x + s.nx * p.s * s.w, s.y + s.ny * p.s * s.w, p.r * s.w, 0, TAU);
      ctx.fill();
    }
    // scale texture
    ctx.strokeStyle = "rgba(10,20,40,.1)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let t = 0.12; t < 0.95; t += 0.055) {
      const s = at(f, t), r = Math.max(2, f.width * 0.16);
      for (let k = -2; k <= 2; k++) {
        const o = (k * 0.35 + ((Math.round(t / 0.055) % 2) * 0.17)) * s.w;
        const cx = s.x + s.nx * o, cy = s.y + s.ny * o;
        const back = s.ang + Math.PI;
        ctx.moveTo(cx + Math.cos(back - 1) * r, cy + Math.sin(back - 1) * r);
        ctx.arc(cx, cy, r, back - 1, back + 1, false);
      }
    }
    ctx.stroke();
    // rounded volume: dark rim, light ridge
    bodyPath(ctx, f);
    ctx.lineWidth = f.width * 0.5;
    ctx.strokeStyle = "rgba(8,18,40,.22)";
    ctx.stroke();
    ctx.beginPath();
    for (let t = 0.04; t <= 0.85; t += 0.05) {
      const s = at(f, t);
      t === 0.04 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y);
    }
    ctx.lineCap = "round";
    ctx.lineWidth = f.width * (v.sheen ? 0.7 : 0.45);
    ctx.strokeStyle = v.sheen ? "rgba(255,240,200,.35)" : "rgba(255,255,255,.16)";
    ctx.stroke();
    ctx.restore();

    // dorsal fin
    ctx.beginPath();
    for (let t = 0.3; t <= 0.64; t += 0.04) {
      const s = at(f, t);
      t === 0.3 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y);
    }
    ctx.lineCap = "round";
    ctx.lineWidth = f.width * 0.16;
    ctx.strokeStyle = v.dorsal;
    ctx.stroke();

    // eyes
    const e = at(f, 0.05);
    for (const s of [1, -1]) {
      const ex = e.x + e.nx * s * e.w * 0.62, ey = e.y + e.ny * s * e.w * 0.62;
      ctx.fillStyle = "#14161c";
      ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.6, f.width * 0.1), 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath(); ctx.arc(ex - 0.6, ey - 0.6, Math.max(0.6, f.width * 0.035), 0, TAU); ctx.fill();
    }
  }

  // ---------- Pond ----------
  // Canvas stack, bottom to top: shadows (CSS-blurred), fish, surface (pellets + ripples).
  // With sprites + WebGL the fish and shadows are painted textures; otherwise fish are drawn in 2D.
  async function create({ fishCanvas, shadowCanvas, surfaceCanvas, sprites = [], onEat }) {
    // At most 5 painted fish. Start with the first image that arrives; the rest join as they load.
    const loading = loadSprites(sprites.slice(0, 5));
    const first = await Promise.any(loading.map((p) => p.then((s) => s || Promise.reject()))).catch(() => null);
    let painted = first ? [first] : [];
    let glShadow = null, glFish = null;
    if (painted.length) {
      try {
        glShadow = createGL(shadowCanvas, painted);
        glFish = glShadow && createGL(fishCanvas, painted);
      } catch (err) {
        // e.g. page opened from file:// — the browser blocks image pixels; serve over http instead
        console.warn("Painted koi unavailable, using drawn koi:", err);
      }
      if (!glShadow || !glFish) painted = [];
    }
    const useGL = painted.length > 0;
    const fctx = surfaceCanvas.getContext("2d");
    // if WebGL already claimed the shadow canvas but the fish canvas failed, skip shadows
    const sctx = useGL ? null : (glShadow ? null : shadowCanvas.getContext("2d"));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, dpr = 1, school = [], food = [], ripples = [], last = performance.now(), raf = 0;

    const fishLen = () => useGL
      ? clamp(Math.min(W * (W < 640 ? 0.8 : 0.38), H * 0.55), 190, 430)
      : clamp(Math.min(W * (W < 640 ? 0.62 : 0.3), H * 0.42), 150, 330);
    // Clearly different sizes and builds: one big fish, a few mid, one small.
    const SIZES = [1, 0.74, 0.86, 0.6, 0.68];
    const GIRTHS = [1, 0.88, 1.1, 0.94, 1.04];

    function addFish(i, sprite) {
      const f = makeFish(W, H, fishLen() * SIZES[i], VARIETIES[i % VARIETIES.length], sprite);
      if (sprite) f.girth = GIRTHS[i];
      school.push(f);
      return f;
    }

    // One fish per painted image; three when drawn in code.
    function populate() {
      school = [];
      if (useGL) for (const s of painted) addFish(s.index, s);
      else for (let i = 0; i < 3; i++) addFish(i, null);
      // settle the spines before the first frame
      for (let k = 0; k < 30; k++) for (const f of school) update(f, 1 / 60, W, H, school, [], false);
    }

    function resize() {
      const r = surfaceCanvas.getBoundingClientRect();
      const prevW = W;
      W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [fishCanvas, shadowCanvas, surfaceCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sctx) sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!school.length || Math.abs(W - prevW) / Math.max(1, prevW) > 0.3) populate();
    }

    function ripple(x, y, strength = 1) {
      ripples.push({ x, y, age: 0, life: 2.4 + strength, max: 70 + 90 * strength, strength });
    }

    function feed(x, y) {
      food.push({ x, y, age: 0, eaten: false });
      ripple(x, y, 1);
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const slow = reduce.matches;

      for (const f of school) {
        f.age += dt;
        const eaten = update(f, dt, W, H, school, food, slow);
        if (eaten) { ripple(eaten.x, eaten.y, 0.45); onEat && onEat(); }
      }
      for (const p of food) p.age += dt;
      food = food.filter((p) => !p.eaten && p.age < 9);
      for (const r of ripples) r.age += dt;
      ripples = ripples.filter((r) => r.age < r.life);

      fctx.clearRect(0, 0, W, H);
      const order = [...school].sort((a, b) => a.len - b.len);

      if (useGL) {
        for (const f of school) meshPositions(f);
        if (glShadow) {
          glShadow.begin(W, H);
          for (const f of school) glShadow.draw(f, f.len * 0.05, f.len * 0.08, true);
        }
        if (glFish) {
          glFish.begin(W, H);
          for (const f of order) glFish.draw(f, 0, 0, false);
        }
      } else if (sctx) {
        // shadows on the pond floor
        sctx.clearRect(0, 0, W, H);
        sctx.fillStyle = "rgba(38,20,8,.6)";
        for (const f of school) {
          sctx.save();
          sctx.translate(f.len * 0.07, f.len * 0.11);
          drawShadow(sctx, f);
          sctx.restore();
        }
      }

      // pellets, sinking slowly
      for (const p of food) {
        const k = clamp(1 - p.age / 9, 0, 1);
        fctx.globalAlpha = 0.35 + 0.65 * k;
        fctx.fillStyle = "#C98F45";
        fctx.beginPath(); fctx.arc(p.x, p.y, 2.2 + 1.6 * k, 0, TAU); fctx.fill();
      }
      fctx.globalAlpha = 1;

      if (!useGL) for (const f of order) drawFish(fctx, f);

      // surface ripples
      for (const r of ripples) {
        const k = r.age / r.life;
        const ease = 1 - Math.pow(1 - k, 2.2);
        const rings = slow ? 1 : 3;
        for (let i = 0; i < rings; i++) {
          const rad = r.max * ease * (1 - i * 0.22);
          if (rad <= 1) continue;
          fctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.55 * r.strength * (1 - i * 0.25)})`;
          fctx.lineWidth = 1.6 - i * 0.4;
          fctx.beginPath(); fctx.ellipse(r.x, r.y, rad, rad * 0.92, 0, 0, TAU); fctx.stroke();
        }
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);

    if (useGL) {
      for (const p of loading) p.then((s) => {
        if (!s || s === first) return;
        painted.push(s);
        if (glShadow) glShadow.addSprite(s);
        if (glFish) glFish.addSprite(s);
        const f = addFish(s.index, s);
        for (let k = 0; k < 30; k++) update(f, 1 / 60, W, H, school, [], false); // settle its spine
      });

      // The browser can drop a WebGL context (sleep, driver reset, low memory), and everything
      // uploaded to it. Stop drawing until it comes back, then upload it all again.
      const recover = (canvas, set) => {
        canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); set(null); });
        canvas.addEventListener("webglcontextrestored", () => {
          try { set(createGL(canvas, painted)); } catch (err) { console.warn("Koi could not be restored:", err); }
        });
      };
      recover(shadowCanvas, (g) => { glShadow = g; });
      recover(fishCanvas, (g) => { glFish = g; });
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    raf = requestAnimationFrame(frame);

    return { feed, ripple, painted: useGL };
  }

  window.Pond = { create };
})();
