(function () {
  const BIO = 'Lead developer of Cocos Creator 3.x tooling. Building Harbors — a local-first multi-agent workbench.';

  // ---- Node Data (strictly factual, no PR counts, no chukong) ----
  const NODES = [
    {
      id: 'harbors',
      label: 'harbors',
      badge: 'FLAGSHIP',
      color: '#38bdf8',
      orbitR: 2.35,
      angle: 0.3,
      height: 0.72,
      speed: 0.35,
      size: 0.24,
      desc: 'Local-first multi-host, multi-agent workspace and persistent terminal (Claude Code, Codex, Antigravity, ACP) with isolated Git worktrees.',
      tags: ['Apache-2.0', 'TypeScript', 'Node.js', 'SQLite'],
      url: 'https://github.com/itharbors/harbors'
    },
    {
      id: 'itharbors',
      label: 'itharbors',
      badge: 'MY ORGANIZATION',
      color: '#818cf8',
      orbitR: 2.8,
      angle: 1.55,
      height: 0.15,
      speed: 0.26,
      size: 0.22,
      desc: 'My open-source organization for Harbors, agent-tools, magnet plugin runtime, and modular TypeScript libraries.',
      tags: ['harbors', 'agent-tools', 'magnet', 'libraries'],
      url: 'https://itharbors.github.io'
    },
    {
      id: 'cocos',
      label: 'cocos',
      badge: 'CREATOR 3.X LEAD',
      color: '#34d399',
      orbitR: 3.1,
      angle: 2.85,
      height: 0.95,
      speed: 0.20,
      size: 0.23,
      desc: 'Led development of Cocos Creator 3.x editor & developer tooling. Contributed to cocos-engine and cocos-docs.',
      tags: ['Cocos Creator 3.x', 'cocos-engine', 'cocos-docs'],
      url: 'https://github.com/cocos'
    },
    {
      id: 'cocos2d',
      label: 'cocos2d',
      badge: 'MEMBER',
      color: '#fbbf24',
      orbitR: 2.55,
      angle: 4.1,
      height: -0.25,
      speed: 0.30,
      size: 0.19,
      desc: 'Member & contributor across cocos2d and cocos2d-x organizations, including cocos2d-html5 and cocos2d-x.',
      tags: ['cocos2d-html5', 'cocos2d-x', 'Engine'],
      url: 'https://github.com/cocos2d'
    },
    {
      id: 'electron',
      label: 'electron-utils',
      badge: 'MEMBER',
      color: '#c084fc',
      orbitR: 3.35,
      angle: 5.25,
      height: 0.42,
      speed: 0.22,
      size: 0.19,
      desc: 'Member & contributor to utilities built for Electron desktop and editor developers.',
      tags: ['Electron', 'Desktop Tooling'],
      url: 'https://github.com/electron-utils'
    }
  ];

  // ---- Toast ----
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2100);
  }

  // ---- Theme ----
  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('vsj-theme', t); } catch (e) {}
  }
  document.getElementById('theme-toggle').addEventListener('click', () => {
    setTheme(isLight() ? 'dark' : 'light');
  });

  // ---- Camera State ----
  const cam = {
    yaw: 0.62,
    pitch: 0.40,
    dist: 8.6,
    targetYaw: 0.62,
    targetPitch: 0.40,
    targetDist: 8.6,
    fov: 680,
    autoSpeed: 0.45,
    wireframe: false,
    showGrid: true,
    showGlow: true
  };

  let dragging = false;
  let lastX = 0, lastY = 0;
  let pointerMoved = false;
  let pointerX = -9999, pointerY = -9999;
  let hoveredNode = null;
  let selectedId = null;
  let time = 0;
  const ripples = [];
  let projectedNodes = [];

  // ---- 3D Math Helpers ----
  function rotY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
  }
  function rotX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
  }
  function transform(p) {
    let v = rotY(p, cam.yaw);
    v = rotX(v, cam.pitch);
    return v;
  }
  function project(p, cx, cy) {
    const v = transform(p);
    const z = v[2] + cam.dist;
    if (z <= 0.25) return null;
    const scale = cam.fov / z;
    return { x: cx + v[0] * scale, y: cy - v[1] * scale, z, scale };
  }

  // ---- Central Procedural 3D Lighthouse / Crystal Monolith ----
  function buildCrystal(radius, height, segs, yOff) {
    const top = [0, yOff + height, 0];
    const bot = [0, yOff - height * 0.55, 0];
    const ring = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      ring.push([Math.cos(a) * radius, yOff, Math.sin(a) * radius]);
    }
    const faces = [];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      faces.push([top, ring[j], ring[i]]);
      faces.push([bot, ring[i], ring[j]]);
    }
    return faces;
  }

  function buildPlatform(radius, thick, segs, yTop) {
    const yBot = yTop - thick;
    const topRing = [], botRing = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      topRing.push([Math.cos(a) * radius, yTop, Math.sin(a) * radius]);
      botRing.push([Math.cos(a) * radius * 1.06, yBot, Math.sin(a) * radius * 1.06]);
    }
    const faces = [];
    const center = [0, yTop, 0];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      faces.push([center, topRing[j], topRing[i]]);
      faces.push([topRing[i], topRing[j], botRing[j], botRing[i]]);
    }
    return faces;
  }

  const crystalFaces = buildCrystal(0.68, 1.35, 6, 0.52);
  const innerOcta = buildCrystal(0.32, 0.56, 4, 0.52);
  const basePlate = buildPlatform(1.38, 0.24, 6, -0.36);

  function shadeColor(hex, factor, alpha) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function faceNormal(verts) {
    const a = verts[0], b = verts[1], c = verts[2];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }

  // ---- Main Canvas ----
  const canvas = document.getElementById('scene-canvas');
  const ctx = canvas.getContext('2d');
  const gizmoCanvas = document.getElementById('gizmo-canvas');
  const gctx = gizmoCanvas.getContext('2d');
  const tipEl = document.getElementById('node-tip');
  const fpsEl = document.getElementById('fps-readout');
  const camReadout = document.getElementById('cam-readout');

  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gs = gizmoCanvas.clientWidth || 112;
    gizmoCanvas.width = gs * dpr;
    gizmoCanvas.height = gs * dpr;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Pointer / Wheel Controls ----
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    pointerMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) > 3) pointerMoved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    cam.targetYaw += dx * 0.0075;
    cam.targetPitch = Math.max(-0.25, Math.min(1.48, cam.targetPitch + dy * 0.0065));
  });

  window.addEventListener('pointerup', (e) => {
    if (dragging && !pointerMoved) {
      if (hoveredNode) {
        selectNode(hoveredNode.id);
      } else {
        ripples.push({ r: 0.25, alpha: 0.8 });
      }
    }
    dragging = false;
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.targetDist = Math.max(4.6, Math.min(15, cam.targetDist + e.deltaY * 0.005));
  }, { passive: false });

  // ---- Orientation Gizmo Click-to-Snap ----
  let gizmoAxesProjected = [];
  gizmoCanvas.addEventListener('click', (e) => {
    const rect = gizmoCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best = null, bestD = 18;
    for (const a of gizmoAxesProjected) {
      const d = Math.hypot(mx - a.x, my - a.y);
      if (d < bestD) { bestD = d; best = a; }
    }
    if (!best) return;
    if (best.axis === 'X') { cam.targetYaw = -Math.PI / 2; cam.targetPitch = 0.08; toast('Snap: X axis'); }
    if (best.axis === 'Y') { cam.targetPitch = 1.46; toast('Snap: Top (Y)'); }
    if (best.axis === 'Z') { cam.targetYaw = 0; cam.targetPitch = 0.08; toast('Snap: Z axis'); }
  });

  // ---- Node Selection UI ----
  const nodeCard = document.getElementById('node-card');
  const ncBadge = document.getElementById('nc-badge');
  const ncTitle = document.getElementById('nc-title');
  const ncDesc = document.getElementById('nc-desc');
  const ncTags = document.getElementById('nc-tags');
  const ncLink = document.getElementById('nc-link');

  function selectNode(id) {
    const node = NODES.find((n) => n.id === id);
    if (!node) return;
    selectedId = id;
    document.querySelectorAll('.node-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.focus === id);
    });
    ncBadge.textContent = node.badge;
    ncBadge.style.color = node.color;
    ncTitle.textContent = node.label;
    ncDesc.textContent = node.desc;
    ncTags.innerHTML = node.tags.map((t) => `<span>${t}</span>`).join('');
    ncLink.href = node.url;
    nodeCard.hidden = false;

    // Smoothly orbit toward selected node
    const worldAngle = node.angle + time * node.speed;
    cam.targetYaw = -worldAngle + Math.PI / 2;
    cam.targetPitch = Math.max(0.28, Math.min(0.65, 0.36 + node.height * 0.14));
    cam.targetDist = 7.1;
  }

  function clearSelection() {
    selectedId = null;
    nodeCard.hidden = true;
    document.querySelectorAll('.node-pill').forEach((b) => b.classList.remove('active'));
  }

  function resetView() {
    clearSelection();
    cam.targetYaw = 0.62;
    cam.targetPitch = 0.40;
    cam.targetDist = 8.6;
  }

  document.getElementById('nc-close').addEventListener('click', clearSelection);
  document.getElementById('nc-reset').addEventListener('click', resetView);
  document.querySelectorAll('.node-pill').forEach((b) => {
    b.addEventListener('click', () => selectNode(b.dataset.focus));
  });

  // ---- Dock & Inspector ----
  document.querySelectorAll('.dock-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.view;
      document.querySelectorAll('.dock-btn[data-view]').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      if (v === 'persp') { cam.targetYaw = 0.62; cam.targetPitch = 0.40; cam.targetDist = 8.6; }
      if (v === 'top') { cam.targetPitch = 1.46; cam.targetDist = 9.4; }
      if (v === 'front') { cam.targetYaw = 0; cam.targetPitch = 0.08; cam.targetDist = 8.4; }
      if (v === 'reset') { resetView(); document.querySelector('.dock-btn[data-view="persp"]').classList.add('active'); btn.classList.remove('active'); }
    });
  });

  const inspPanel = document.getElementById('inspector-panel');
  const inspToggle = document.getElementById('insp-toggle');
  inspToggle.addEventListener('click', () => {
    inspPanel.hidden = !inspPanel.hidden;
    inspToggle.classList.toggle('active', !inspPanel.hidden);
  });

  document.getElementById('ctrl-speed').addEventListener('input', (e) => { cam.autoSpeed = parseFloat(e.target.value); });
  document.getElementById('ctrl-fov').addEventListener('input', (e) => { cam.fov = parseFloat(e.target.value); });

  const wireBtn = document.getElementById('tog-wire');
  const gridBtn = document.getElementById('tog-grid');
  const glowBtn = document.getElementById('tog-glow');
  wireBtn.addEventListener('click', () => { cam.wireframe = !cam.wireframe; wireBtn.classList.toggle('active', cam.wireframe); });
  gridBtn.addEventListener('click', () => { cam.showGrid = !cam.showGrid; gridBtn.classList.toggle('active', cam.showGrid); });
  glowBtn.addEventListener('click', () => { cam.showGlow = !cam.showGlow; glowBtn.classList.toggle('active', cam.showGlow); });

  // ---- Command Palette ----
  const commands = [
    ...NODES.map((n) => ({ label: `Focus ${n.label}`, meta: n.badge, action: () => selectNode(n.id) })),
    { label: 'Toggle Wireframe Mode', meta: 'viewport', action: () => wireBtn.click() },
    { label: 'Toggle Inspector Panel', meta: 'panel', action: () => inspToggle.click() },
    { label: 'Snap Top View (Y)', meta: 'camera', action: () => { cam.targetPitch = 1.46; } },
    { label: 'Reset Camera', meta: 'camera', action: resetView },
    { label: 'Open itharbors Product Site', meta: 'itharbors.github.io', action: () => window.open('https://itharbors.github.io', '_blank', 'noreferrer') },
    { label: 'Open GitHub Profile', meta: 'github.com/VisualSJ', action: () => window.open('https://github.com/VisualSJ', '_blank', 'noreferrer') },
    { label: 'Copy GitHub Bio', meta: 'clipboard', action: () => { navigator.clipboard?.writeText(BIO); toast('Bio copied'); } },
    { label: 'Toggle Dark / Light Theme', meta: 'theme', action: () => setTheme(isLight() ? 'dark' : 'light') }
  ];

  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  let filtered = commands.slice(), selIdx = 0;

  function renderCmds() {
    cmdList.innerHTML = '';
    filtered.forEach((c, i) => {
      const li = document.createElement('li');
      li.className = 'cmd-item' + (i === selIdx ? ' selected' : '');
      li.innerHTML = `<span>${c.label}</span><small>${c.meta}</small>`;
      li.addEventListener('click', () => { cmdBackdrop.hidden = true; c.action(); });
      cmdList.appendChild(li);
    });
  }
  function openPalette() {
    cmdBackdrop.hidden = false;
    cmdInput.value = '';
    filtered = commands.slice();
    selIdx = 0;
    renderCmds();
    setTimeout(() => cmdInput.focus(), 0);
  }
  document.getElementById('cmd-trigger').addEventListener('click', openPalette);
  cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) cmdBackdrop.hidden = true; });
  cmdInput.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
    selIdx = 0;
    renderCmds();
  });
  cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); selIdx = Math.min(selIdx + 1, Math.max(filtered.length - 1, 0)); renderCmds(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); selIdx = Math.max(selIdx - 1, 0); renderCmds(); }
    if (e.key === 'Enter' && filtered[selIdx]) { e.preventDefault(); const c = filtered[selIdx]; cmdBackdrop.hidden = true; c.action(); }
  });
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdBackdrop.hidden ? openPalette() : (cmdBackdrop.hidden = true); }
    if (e.key === 'Escape') { cmdBackdrop.hidden = true; }
  });

  // ---- Draw Helpers ----
  function drawGrid(cx, cy, light) {
    const extent = 7;
    const step = 1;
    ctx.lineWidth = 1;
    for (let i = -extent; i <= extent; i += step) {
      const a = project([i, -0.60, -extent], cx, cy);
      const b = project([i, -0.60, extent], cx, cy);
      const fade = 1 - Math.abs(i) / (extent + 1.5);
      if (a && b) {
        ctx.strokeStyle = light
          ? `rgba(15, 23, 42, ${(0.075 * fade).toFixed(3)})`
          : `rgba(148, 163, 184, ${(0.085 * fade).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const c = project([-extent, -0.60, i], cx, cy);
      const d = project([extent, -0.60, i], cx, cy);
      if (c && d) {
        ctx.strokeStyle = light
          ? `rgba(15, 23, 42, ${(0.075 * fade).toFixed(3)})`
          : `rgba(148, 163, 184, ${(0.085 * fade).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    }

    // World Origin RGB Axes
    const o = project([0, -0.59, 0], cx, cy);
    const axes = [
      { end: [2.1, -0.59, 0], color: light ? '#ef4444' : '#f87171', label: 'X' },
      { end: [0, 2.25, 0], color: light ? '#16a34a' : '#4ade80', label: 'Y' },
      { end: [0, -0.59, 2.1], color: light ? '#2563eb' : '#60a5fa', label: 'Z' }
    ];
    if (o) {
      axes.forEach((ax) => {
        const p = project(ax.end, cx, cy);
        if (!p) return;
        ctx.strokeStyle = ax.color;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = ax.color;
        ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(ax.label, p.x + 5, p.y + 3);
        ctx.globalAlpha = 1;
      });
    }
  }

  function drawRing(radius, y, cx, cy, stroke, dash, width) {
    const segs = 72;
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width || 1;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const p = project([Math.cos(a) * radius, y, Math.sin(a) * radius], cx, cy);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPolyMesh(faces, spinAngle, bobY, colorHex, cx, cy, alphaBase, edgeColor) {
    const transformed = [];
    for (const face of faces) {
      const wv = face.map((v) => {
        const rv = rotY(v, spinAngle);
        return [rv[0], rv[1] + bobY, rv[2]];
      });
      const pv = wv.map((v) => project(v, cx, cy));
      if (pv.some((p) => !p)) continue;
      const avgZ = pv.reduce((s, p) => s + p.z, 0) / pv.length;
      const n = faceNormal(wv);
      const lightDir = [0.55, 0.75, 0.36];
      const dot = Math.max(0.18, Math.min(1, n[0] * lightDir[0] + n[1] * lightDir[1] + n[2] * lightDir[2] + 0.25));
      transformed.push({ pv, avgZ, dot });
    }
    transformed.sort((a, b) => b.avgZ - a.avgZ);

    for (const f of transformed) {
      ctx.beginPath();
      f.pv.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      if (!cam.wireframe) {
        ctx.fillStyle = shadeColor(colorHex, 0.55 + f.dot * 0.72, alphaBase);
        ctx.fill();
      }
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = cam.wireframe ? 1.25 : 0.9;
      ctx.stroke();
    }
  }

  function drawGizmo(light) {
    const gs = gizmoCanvas.clientWidth || 112;
    const c = gs / 2;
    const r = gs * 0.33;
    gctx.clearRect(0, 0, gs, gs);

    gctx.strokeStyle = light ? 'rgba(15,23,42,0.12)' : 'rgba(148,163,184,0.16)';
    gctx.fillStyle = light ? 'rgba(255,255,255,0.55)' : 'rgba(10,18,34,0.55)';
    gctx.lineWidth = 1;
    gctx.beginPath();
    gctx.arc(c, c, r + 10, 0, Math.PI * 2);
    gctx.fill();
    gctx.stroke();

    const defs = [
      { axis: 'X', v: [1, 0, 0], col: light ? '#ef4444' : '#f87171' },
      { axis: 'Y', v: [0, 1, 0], col: light ? '#16a34a' : '#4ade80' },
      { axis: 'Z', v: [0, 0, 1], col: light ? '#2563eb' : '#60a5fa' }
    ].map((d) => {
      const tv = transform(d.v);
      return { axis: d.axis, col: d.col, x: c + tv[0] * r, y: c - tv[1] * r, z: tv[2] };
    }).sort((a, b) => b.z - a.z);

    gizmoAxesProjected = defs;
    for (const a of defs) {
      gctx.strokeStyle = a.col;
      gctx.lineWidth = 2;
      gctx.beginPath();
      gctx.moveTo(c, c);
      gctx.lineTo(a.x, a.y);
      gctx.stroke();

      gctx.fillStyle = a.col;
      gctx.beginPath();
      gctx.arc(a.x, a.y, 9, 0, Math.PI * 2);
      gctx.fill();

      gctx.fillStyle = '#ffffff';
      gctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.fillText(a.axis, a.x, a.y + 0.5);
    }
  }

  // ---- Main Render Loop ----
  let lastT = performance.now();
  let frameCount = 0, fpsAcc = 0;

  function render(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    time += dt;

    frameCount++;
    fpsAcc += dt;
    if (fpsAcc >= 0.45) {
      const fps = Math.round(frameCount / fpsAcc);
      if (fpsEl) fpsEl.textContent = `${fps} FPS`;
      frameCount = 0;
      fpsAcc = 0;
    }

    if (!dragging && !selectedId) {
      cam.targetYaw += dt * cam.autoSpeed * 0.25;
    }
    cam.yaw += (cam.targetYaw - cam.yaw) * 0.08;
    cam.pitch += (cam.targetPitch - cam.pitch) * 0.08;
    cam.dist += (cam.targetDist - cam.dist) * 0.08;

    if (camReadout) {
      const yd = Math.round(((cam.yaw * 180) / Math.PI) % 360);
      const pd = Math.round((cam.pitch * 180) / Math.PI);
      camReadout.textContent = `${yd}° / ${pd}°`;
    }

    const light = isLight();
    const cx = W * 0.53;
    const cy = H * 0.48;

    ctx.clearRect(0, 0, W, H);

    // Subtle radial backdrop glow
    if (cam.showGlow) {
      const grad = ctx.createRadialGradient(cx, cy - 20, 20, cx, cy, Math.max(W, H) * 0.55);
      if (light) {
        grad.addColorStop(0, 'rgba(2, 132, 199, 0.16)');
        grad.addColorStop(0.45, 'rgba(79, 70, 229, 0.06)');
        grad.addColorStop(1, 'rgba(238, 244, 251, 0)');
      } else {
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
        grad.addColorStop(0.45, 'rgba(99, 102, 241, 0.07)');
        grad.addColorStop(1, 'rgba(5, 10, 20, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    if (cam.showGrid) drawGrid(cx, cy, light);

    // Orbit rings on ground plane
    drawRing(2.35, -0.58, cx, cy, light ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.22)', [4, 7], 1);
    drawRing(3.15, -0.58, cx, cy, light ? 'rgba(79,70,229,0.16)' : 'rgba(129,140,248,0.16)', [2, 8], 1);

    // Click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dt * 3.8;
      rp.alpha *= 0.945;
      drawRing(rp.r, -0.56, cx, cy, light ? `rgba(2,132,199,${rp.alpha.toFixed(3)})` : `rgba(56,189,248,${rp.alpha.toFixed(3)})`, null, 1.8);
      if (rp.alpha < 0.03) ripples.splice(i, 1);
    }

    // Center platform & crystal monolith
    const bob = Math.sin(time * 1.4) * 0.10;
    const baseEdge = light ? 'rgba(2,132,199,0.34)' : 'rgba(56,189,248,0.35)';
    drawPolyMesh(basePlate, time * 0.08, 0, light ? '#cbd5e1' : '#1e293b', cx, cy, 0.72, baseEdge);
    drawPolyMesh(crystalFaces, time * 0.28, bob, light ? '#0284c7' : '#38bdf8', cx, cy, cam.wireframe ? 0 : 0.26, light ? 'rgba(2,132,199,0.75)' : 'rgba(125,211,252,0.72)');
    drawPolyMesh(innerOcta, -time * 0.65, bob, light ? '#4f46e5' : '#818cf8', cx, cy, cam.wireframe ? 0 : 0.62, light ? 'rgba(67,56,202,0.9)' : 'rgba(199,210,254,0.9)');

    // Core beacon glow
    const coreP = project([0, 0.52 + bob, 0], cx, cy);
    if (coreP && cam.showGlow) {
      const g = ctx.createRadialGradient(coreP.x, coreP.y, 2, coreP.x, coreP.y, 58);
      g.addColorStop(0, light ? 'rgba(2,132,199,0.45)' : 'rgba(56,189,248,0.58)');
      g.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(coreP.x, coreP.y, 58, 0, Math.PI * 2); ctx.fill();
    }

    // Orbiting Satellite Nodes + Arcs + Signal Packets
    projectedNodes = [];
    for (const node of NODES) {
      const a = node.angle + time * node.speed * (cam.autoSpeed > 0 ? 1 : 0);
      const wx = Math.cos(a) * node.orbitR;
      const wz = Math.sin(a) * node.orbitR;
      const wy = node.height + Math.sin(time * 1.6 + node.angle) * 0.14;
      const np = project([wx, wy, wz], cx, cy);
      const gp = project([wx, -0.58, wz], cx, cy);
      if (!np) continue;

      // Ground drop line
      if (gp) {
        ctx.strokeStyle = shadeColor(node.color, 1, 0.25);
        ctx.setLineDash([2, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(np.x, np.y); ctx.lineTo(gp.x, gp.y); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Arc to center crystal + traveling packet
      if (coreP) {
        const mx = (coreP.x + np.x) / 2;
        const my = Math.min(coreP.y, np.y) - 36;
        ctx.strokeStyle = shadeColor(node.color, 1, selectedId === node.id ? 0.72 : 0.30);
        ctx.lineWidth = selectedId === node.id ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(coreP.x, coreP.y);
        ctx.quadraticCurveTo(mx, my, np.x, np.y);
        ctx.stroke();

        const u = (time * 0.45 + node.angle) % 1;
        const px = (1 - u) * (1 - u) * coreP.x + 2 * (1 - u) * u * mx + u * u * np.x;
        const py = (1 - u) * (1 - u) * coreP.y + 2 * (1 - u) * u * my + u * u * np.y;
        ctx.fillStyle = node.color;
        ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
      }

      projectedNodes.push({ node, x: np.x, y: np.y, z: np.z, r: Math.max(7, node.size * np.scale * 0.72) });
    }

    // Painter sort nodes back-to-front
    projectedNodes.sort((a, b) => b.z - a.z);

    // Hit test hover
    hoveredNode = null;
    for (let i = projectedNodes.length - 1; i >= 0; i--) {
      const pn = projectedNodes[i];
      if (Math.hypot(pointerX - pn.x, pointerY - pn.y) < pn.r + 12) {
        hoveredNode = pn.node;
        break;
      }
    }

    for (const pn of projectedNodes) {
      const isHot = (hoveredNode && hoveredNode.id === pn.node.id) || selectedId === pn.node.id;
      if (cam.showGlow || isHot) {
        const g = ctx.createRadialGradient(pn.x, pn.y, 1, pn.x, pn.y, pn.r * (isHot ? 3.2 : 2.3));
        g.addColorStop(0, shadeColor(pn.node.color, 1, isHot ? 0.55 : 0.30));
        g.addColorStop(1, shadeColor(pn.node.color, 1, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(pn.x, pn.y, pn.r * (isHot ? 3.2 : 2.3), 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = light ? '#ffffff' : '#0f172a';
      ctx.strokeStyle = pn.node.color;
      ctx.lineWidth = isHot ? 2.6 : 1.8;
      ctx.beginPath(); ctx.arc(pn.x, pn.y, isHot ? pn.r + 2 : pn.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = pn.node.color;
      ctx.beginPath(); ctx.arc(pn.x, pn.y, pn.r * 0.42, 0, Math.PI * 2); ctx.fill();

      // Label
      ctx.font = '600 11px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = light ? (isHot ? '#0f172a' : '#334155') : (isHot ? '#f8fafc' : '#cbd5e1');
      ctx.fillText(pn.node.label, pn.x, pn.y + pn.r + 16);
    }

    // Hover tooltip & cursor
    if (hoveredNode && !dragging) {
      canvas.style.cursor = 'pointer';
      tipEl.hidden = false;
      tipEl.textContent = `${hoveredNode.label} · click to inspect`;
      tipEl.style.left = pointerX + 'px';
      tipEl.style.top = pointerY + 'px';
    } else {
      canvas.style.cursor = dragging ? 'grabbing' : 'grab';
      tipEl.hidden = true;
    }

    drawGizmo(light);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
