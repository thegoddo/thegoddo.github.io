(() => {
  const data = window.PORTFOLIO;
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") node.textContent = v;
      else if (k === "class") node.className = v;
      else node.setAttribute(k, v);
    }
    for (const c of [].concat(children)) if (c) node.append(c);
    return node;
  }

  // ---------- Identity ----------
  const fullName = `${data.name.first} ${data.name.last}`;
  document.title = fullName;
  $("name-first").textContent = data.name.first;
  $("name-last").textContent = data.name.last;
  $("role").textContent = data.role;
  $("location").textContent = data.location;

  // ---------- Sound ----------
  // Recorded water touch (audio/water.mp3: 2 s cut from the Pixabay clip, faded and leveled).
  let audio = null, waterBuf = null, soundOn = false;
  const soundBtn = $("sound");
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    if (soundOn && !audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      fetch("audio/water.mp3")
        .then((r) => r.arrayBuffer())
        .then((data) => audio.decodeAudioData(data))
        .then((buf) => { waterBuf = buf; })
        .catch((err) => console.warn("Water sound failed to load:", err));
    }
    if (audio && audio.state === "suspended") audio.resume();
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.textContent = soundOn ? "Sound on" : "Sound off";
  });

  // rate: higher = brighter and shorter (small splash), lower = deeper (big splash)
  function plop(rate = 1, { length = 2, volume = 0.8 } = {}) {
    if (!soundOn || !audio || !waterBuf) return;
    const t = audio.currentTime;
    const src = audio.createBufferSource(), g = audio.createGain();
    src.buffer = waterBuf;
    // slight random pitch so repeated taps don't sound identical
    src.playbackRate.value = rate * (0.93 + Math.random() * 0.14);
    const dur = length / src.playbackRate.value;
    const fade = Math.min(0.3, dur / 2);
    g.gain.setValueAtTime(volume, t);
    g.gain.setValueAtTime(volume, t + dur - fade);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(g).connect(audio.destination);
    src.start(t, 0, length);
    src.stop(t + dur + 0.05);
  }

  // ---------- Pond ----------
  const pondEl = $("pond");
  // Placeholder until the pond is ready (it may wait for koi images to load).
  let pond = { feed() {}, ripple() {} };
  window.Pond.create({
    fishCanvas: $("fish-canvas"),
    shadowCanvas: $("shadow-canvas"),
    surfaceCanvas: $("surface-canvas"),
    sprites: data.koi || [],
    onEat: () => plop(1.35, { length: 0.5, volume: 0.35 }), // a small sip at the surface
  }).then((p) => { pond = p; });

  const hint = $("hint");
  pondEl.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a")) return;
    const r = pondEl.getBoundingClientRect();
    pond.feed(e.clientX - r.left, e.clientY - r.top);
    plop();
    hint.classList.add("is-done");
  });

  // ---------- Lily pads ----------
  const SECTIONS = [
    { id: "work", label: "Work", title: "Selected work" },
    { id: "about", label: "About", title: "About" },
    { id: "contact", label: "Contact", title: "Contact" },
  ];

  // Flat, split lily pad: a heart-shaped dip at the top, narrow slits cut into the rim,
  // a lighter crescent along one side, pale patches, darker veins and a scatter of dots.
  const PAD = { base: "#5A9C17", rim: "#6DAF1B", patch: "#6DAF1B", vein: "#478A12", dot: "#8FBB5F" };
  const rad = (d) => (d * Math.PI) / 180;
  const pt = (deg, r) => [100 + Math.cos(rad(deg)) * r, 100 + Math.sin(rad(deg)) * r];
  const f = (n) => n.toFixed(1);

  function padOutline() {
    // [angle, depth as a fraction of the radius]; angle 0 = right, -90 = top.
    const slits = [[-100, 0.5], [-52, 0.3], [-148, 0.3], [-178, 0.22], [148, 0.3], [96, 0.42], [72, 0.26], [24, 0.3], [-14, 0.44]];
    const W = 2.2; // half-width of a slit at the rim, in degrees
    const R = (deg) => {
      const t = rad(deg);
      const dip = 1 - 0.2 * Math.exp(-(((deg + 100) / 12) ** 2)); // heart notch at the top
      return 88 * dip * (1 + 0.025 * Math.sin(3 * t + 1) + 0.015 * Math.sin(5 * t));
    };
    const verts = []; // [angle, radius]
    for (let a = -180; a < 180; a += 2) {
      if (!slits.some(([sa]) => Math.abs(a - sa) <= W + 0.5)) verts.push([a, R(a)]);
    }
    slits.forEach(([sa, depth]) => verts.push([sa - W, R(sa - W)], [sa, R(sa) * (1 - depth)], [sa + W, R(sa + W)]));
    verts.sort((p, q) => p[0] - q[0]);
    return `M${verts.map(([a, r]) => pt(a, r).map(f).join(" ")).join("L")}Z`;
  }
  const PAD_D = padOutline();

  // A soft, tapered blob pointing away from the centre.
  function radialBlob(deg, r0, r1, w) {
    const [x0, y0] = pt(deg, r0), [x1, y1] = pt(deg, r1);
    const [mx, my] = pt(deg, (r0 + r1) / 2);
    const nx = -Math.sin(rad(deg)), ny = Math.cos(rad(deg));
    return `M${f(x0)} ${f(y0)}Q${f(mx + nx * w)} ${f(my + ny * w)} ${f(x1)} ${f(y1)}Q${f(mx - nx * w)} ${f(my - ny * w)} ${f(x0)} ${f(y0)}Z`;
  }

  let padUid = 0;
  function padSVG() {
    const id = `padc${padUid++}`;
    const patches = [[-128, 26, 72, 17], [-30, 28, 70, 16], [180, 24, 66, 15], [48, 28, 72, 16], [120, 26, 74, 17]]
      .map(([a, r0, r1, w]) => `<path d="${radialBlob(a, r0, r1, w)}"/>`).join("");
    const veins = [-80, -5, 160, 82, -160, 20]
      .map((a, i) => `<path d="${radialBlob(a, 18, [62, 64, 58, 66, 52, 50][i], 3.2)}"/>`).join("");
    const dots = [[-140, 72, 4.5], [-128, 60, 2.8], [-30, 70, 3.6], [-22, 78, 2.4], [168, 72, 4.2], [176, 58, 2.6],
      [32, 68, 4.4], [40, 56, 2.4], [100, 76, 4], [88, 64, 2.4], [-100, 30, 2], [-70, 22, 2.6]]
      .map(([a, r, s]) => { const [x, y] = pt(a, r); return `<circle cx="${f(x)}" cy="${f(y)}" r="${s}"/>`; }).join("");
    return `<svg class="pad-art" viewBox="0 0 200 200" aria-hidden="true">
      <defs><clipPath id="${id}"><path d="${PAD_D}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <rect width="200" height="200" fill="${PAD.rim}"/>
        <ellipse cx="90" cy="94" rx="84" ry="80" fill="${PAD.base}"/>
        <g fill="${PAD.patch}">${patches}</g>
        <g fill="${PAD.vein}">${veins}</g>
        <g fill="${PAD.dot}">${dots}</g>
      </g>
    </svg>`;
  }

  const padsEl = $("pads");
  const pads = SECTIONS.map((s, i) => {
    const b = el("button", { class: "pad", type: "button", "aria-haspopup": "dialog", "data-section": s.id });
    b.innerHTML = padSVG();
    b.append(el("span", { class: "pad-label", text: s.label }));
    b.style.setProperty("--r", `${[-18, 34, 112][i]}deg`);
    b.style.setProperty("--d", `${[9, 11, 8][i]}s`);
    b.style.setProperty("--delay", `${[-2, -6, -4][i]}s`);
    b.addEventListener("click", () => {
      const r = b.getBoundingClientRect();
      pond.ripple(r.left + r.width / 2, r.top + r.height / 2, 1.4);
      plop(0.7);
      openPanel(s, b);
    });
    padsEl.append(b);
    return b;
  });

  function layoutPads() {
    const W = window.innerWidth, H = window.innerHeight;
    const base = Math.max(120, Math.min(Math.min(W, H) * 0.34, 280));
    const wide = W >= 820;
    const spots = wide
      ? [{ x: 0.66, y: 0.32, k: 1 }, { x: 0.86, y: 0.62, k: 0.74 }, { x: 0.6, y: 0.76, k: 0.64 }]
      : [{ x: 0.66, y: 0.58, k: 1 }, { x: 0.28, y: 0.7, k: 0.78 }, { x: 0.68, y: 0.83, k: 0.7 }];
    pads.forEach((p, i) => {
      const s = spots[i];
      p.style.setProperty("--x", `${s.x * 100}%`);
      p.style.setProperty("--y", `${s.y * 100}%`);
      p.style.setProperty("--s", `${Math.round(base * (wide ? 1 : 0.9) * s.k)}px`);
    });
  }
  layoutPads();
  window.addEventListener("resize", layoutPads);

  // ---------- Panel ----------
  const panel = $("panel"), scrim = $("scrim"), body = $("panel-body");
  let returnFocus = null;

  // The panel's left side is a leaf edge: a gentle outward curve with V slits cut in,
  // like the pads. `inset` pulls the whole edge right, which leaves the lighter rim showing.
  function leafEdge(inset) {
    const curve = (y) => (1 - Math.sin(Math.PI * y)) ** 1.6; // 1 at the corners, 0 mid-height
    const x = (y, extra = "0px") => `calc(var(--edge) * ${curve(y).toFixed(3)} + ${inset} + ${extra})`;
    const slits = [0.22, 0.47, 0.71, 0.9], h = 0.006; // centres and half-heights, as fractions of height
    const left = []; // [y, x]
    for (let i = 0; i <= 50; i++) {
      const y = i / 50;
      if (!slits.some((s) => Math.abs(y - s) <= h + 0.005)) left.push([y, x(y)]);
    }
    slits.forEach((s) => left.push([s - h, x(s - h)], [s, x(s, "var(--notch)")], [s + h, x(s + h)]));
    left.sort((a, b) => b[0] - a[0]); // bottom to top, continuing clockwise from the right side
    return `polygon(100% 0, 100% 100%, ${left.map(([y, px]) => `${px} ${(y * 100).toFixed(2)}%`).join(", ")})`;
  }
  panel.style.setProperty("--leaf-edge", leafEdge("0px"));
  panel.style.setProperty("--leaf-edge-inner", leafEdge("var(--rim)"));

  function renderWork() {
    const list = el("ul", { class: "works" });
    data.works.forEach((w, i) => {
      const detailId = `work-${i}`;
      const row = el("button", { class: "work-row", type: "button", "aria-expanded": "false", "aria-controls": detailId }, [
        el("span", { class: "work-title", text: w.title }),
        el("span", { class: "work-year", text: w.year }),
        el("span", { class: "work-meta", text: `${w.summary} · ${w.type}` }),
      ]);
      const detail = el("div", { class: "work-detail", id: detailId }, [
        el("p", { text: w.details }),
        w.link ? el("a", { href: w.link, target: "_blank", rel: "noreferrer", text: "View on GitHub" }) : null,
      ]);
      detail.hidden = true;
      row.addEventListener("click", () => {
        const open = row.getAttribute("aria-expanded") === "true";
        row.setAttribute("aria-expanded", String(!open));
        detail.hidden = open;
      });
      list.append(el("li", { class: "work" }, [row, detail]));
    });
    return list;
  }

  function renderAbout() {
    const frag = document.createDocumentFragment();
    data.about.paragraphs.forEach((p) => frag.append(el("p", { text: p })));
    const dl = el("dl", { class: "facts" });
    data.about.facts.forEach((f) => dl.append(el("dt", { text: f.label }), el("dd", { text: f.value })));
    frag.append(dl);
    return frag;
  }

  function renderContact() {
    const c = data.contact;
    const frag = document.createDocumentFragment();
    frag.append(el("p", { text: c.note }));
    frag.append(el("a", { class: "email", href: `mailto:${c.email}`, text: c.email }));
    const ul = el("ul", { class: "contact-links" });
    c.links.forEach((l) => ul.append(el("li", {}, el("a", { href: l.url, target: "_blank", rel: "noreferrer", text: l.label }))));
    frag.append(ul);
    return frag;
  }

  const RENDER = { work: renderWork, about: renderAbout, contact: renderContact };

  function openPanel(section, trigger) {
    returnFocus = trigger;
    $("panel-title").textContent = section.title;
    body.replaceChildren(RENDER[section.id]());
    body.parentElement.scrollTop = 0;
    panel.inert = false;
    scrim.hidden = false;
    requestAnimationFrame(() => {
      panel.classList.add("is-open");
      scrim.classList.add("is-open");
    });
    $("close").focus({ preventScroll: true });
  }

  function closePanel() {
    if (!panel.classList.contains("is-open")) return;
    panel.classList.remove("is-open");
    scrim.classList.remove("is-open");
    panel.inert = true;
    setTimeout(() => { scrim.hidden = true; }, 400);
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }

  $("close").addEventListener("click", closePanel);
  scrim.addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });
})();
