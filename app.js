(function () {
  const BIO = 'Lead developer of Cocos Creator 3.x tooling. Building Harbors — a local-first multi-agent workbench.';

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('vsj-theme', theme); } catch (e) {}
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      setTheme(next);
      showToast(`Switched to ${next} mode`);
    });
  }

  // Copy bio button
  function copyBio() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(BIO).then(() => showToast('Bio copied to clipboard')).catch(() => showToast('Copy failed'));
    } else {
      showToast(BIO);
    }
  }
  const copyBioBtn = document.getElementById('copy-bio-btn');
  if (copyBioBtn) copyBioBtn.addEventListener('click', copyBio);

  // Interactive Harbors agent tabs
  const agentInfo = {
    claude: {
      cmd: 'harbors attach --host local --worktree feat/workbench',
      meta: 'connected · persistent pty · sqlite state ready',
      label: 'Claude Code',
      note: 'isolated git worktree · zero terminal clutter'
    },
    codex: {
      cmd: 'harbors spawn codex --worktree feat/engine-tools',
      meta: 'worktree ready · branch isolated from main',
      label: 'Codex',
      note: 'reviewable diff · durable session history'
    },
    agy: {
      cmd: 'harbors attach --agent antigravity --profile default',
      meta: 'multi-host hub online · low-overhead session',
      label: 'Antigravity',
      note: 'shared project context · seamless handoff'
    },
    acp: {
      cmd: 'harbors connect --protocol acp --node remote-dev',
      meta: 'acp bridge active · persistent stream',
      label: 'ACP',
      note: 'extensible agent protocol · local-first control'
    }
  };

  const screenEl = document.getElementById('agent-screen');
  const tabs = document.querySelectorAll('.node-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const info = agentInfo[tab.dataset.agent];
      if (info && screenEl) {
        screenEl.innerHTML =
          `<div class="term-line"><span class="prompt">$</span> ${info.cmd}</div>` +
          `<div class="term-line dim">${info.meta}</div>` +
          `<div class="term-line"><span class="tag tag-cyan">agent</span> ${info.label} session attached</div>` +
          `<div class="term-line dim">${info.note}</div>`;
      }
    });
  });

  // Command palette
  const commands = [
    { label: 'Explore Harbors', meta: 'itharbors/harbors', action: () => window.open('https://github.com/itharbors/harbors', '_blank', 'noreferrer') },
    { label: 'Open itharbors Organization', meta: 'github.com/itharbors', action: () => window.open('https://github.com/itharbors', '_blank', 'noreferrer') },
    { label: 'Open GitHub Profile', meta: 'github.com/VisualSJ', action: () => window.open('https://github.com/VisualSJ', '_blank', 'noreferrer') },
    { label: 'Open cocos Organization', meta: 'github.com/cocos', action: () => window.open('https://github.com/cocos', '_blank', 'noreferrer') },
    { label: 'Open cocos2d Organization', meta: 'github.com/cocos2d', action: () => window.open('https://github.com/cocos2d', '_blank', 'noreferrer') },
    { label: 'Open electron-utils Organization', meta: 'github.com/electron-utils', action: () => window.open('https://github.com/electron-utils', '_blank', 'noreferrer') },
    { label: 'Jump to Building', meta: '#building', action: () => { location.hash = 'building'; } },
    { label: 'Jump to Open Source', meta: '#opensource', action: () => { location.hash = 'opensource'; } },
    { label: 'Toggle Dark / Light Theme', meta: 'theme', action: () => { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); } },
    { label: 'Copy GitHub Bio', meta: 'clipboard', action: copyBio }
  ];

  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdTrigger = document.getElementById('cmd-trigger');
  let filtered = commands.slice();
  let selectedIdx = 0;

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('li');
      empty.className = 'cmd-item';
      empty.textContent = 'No matching commands';
      cmdList.appendChild(empty);
      return;
    }
    filtered.forEach((cmd, idx) => {
      const li = document.createElement('li');
      li.className = 'cmd-item' + (idx === selectedIdx ? ' selected' : '');
      li.innerHTML = `<span>${cmd.label}</span><small>${cmd.meta}</small>`;
      li.addEventListener('click', () => {
        closePalette();
        cmd.action();
      });
      cmdList.appendChild(li);
    });
  }

  function openPalette() {
    if (!cmdBackdrop || !cmdInput) return;
    cmdBackdrop.hidden = false;
    cmdInput.value = '';
    filtered = commands.slice();
    selectedIdx = 0;
    renderCommands();
    setTimeout(() => cmdInput.focus(), 0);
  }

  function closePalette() {
    if (cmdBackdrop) cmdBackdrop.hidden = true;
  }

  if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closePalette();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
      selectedIdx = 0;
      renderCommands();
    });
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(selectedIdx + 1, Math.max(filtered.length - 1, 0));
        renderCommands();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(selectedIdx - 1, 0);
        renderCommands();
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        const cmd = filtered[selectedIdx];
        closePalette();
        cmd.action();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.hidden) openPalette(); else closePalette();
    } else if (e.key === 'Escape' && cmdBackdrop && !cmdBackdrop.hidden) {
      closePalette();
    }
  });

  // Interactive Harbor Node & Gizmo Grid Canvas
  const canvas = document.getElementById('harbor-canvas');
  const coordsEl = document.getElementById('cursor-coords');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let ripples = [];
  const pointer = { x: -9999, y: -9999, active: false };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.max(Math.floor((width * height) / 26000), 22), 56);
    if (!nodes.length || Math.abs(nodes.length - count) > 8) {
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: 1.6 + Math.random() * 1.4
      }));
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    if (coordsEl) {
      const px = String(Math.round(e.clientX)).padStart(3, '0');
      const py = String(Math.round(e.clientY)).padStart(3, '0');
      coordsEl.textContent = `x:${px} y:${py}`;
    }
  });
  window.addEventListener('mouseleave', () => { pointer.active = false; });
  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, .cmd-dialog')) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 4, alpha: 0.65 });
  });

  function drawFrame() {
    const isLight = currentTheme() === 'light';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.045)' : 'rgba(148, 163, 184, 0.05)';
    const nodeColor = isLight ? 'rgba(2, 132, 199, 0.45)' : 'rgba(56, 189, 248, 0.50)';
    const lineRgb = isLight ? '2, 132, 199' : '56, 189, 248';
    const accent2Rgb = isLight ? '79, 70, 229' : '129, 140, 248';

    ctx.clearRect(0, 0, width, height);

    // Blueprint grid
    const step = 48;
    ctx.beginPath();
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Update & draw nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reducedMotion) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const alpha = (1 - dist / 145) * (isLight ? 0.16 : 0.20);
          ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      // Connect to cursor
      if (pointer.active) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 190) {
          const alpha = (1 - dist / 190) * (isLight ? 0.28 : 0.34);
          ctx.strokeStyle = `rgba(${accent2Rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle editor gizmo reticle at cursor
    if (pointer.active) {
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      ctx.strokeStyle = `rgba(${lineRgb}, ${isLight ? 0.30 : 0.32})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, 0); ctx.lineTo(-8, 0);
      ctx.moveTo(8, 0); ctx.lineTo(22, 0);
      ctx.moveTo(0, -22); ctx.lineTo(0, -8);
      ctx.moveTo(0, 8); ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();
    }

    // Beacon ripples
    ripples = ripples.filter((r) => r.alpha > 0.02);
    for (const r of ripples) {
      r.r += 2.8;
      r.alpha *= 0.965;
      ctx.strokeStyle = `rgba(${lineRgb}, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!reducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  }

  resize();
  drawFrame();
})();
