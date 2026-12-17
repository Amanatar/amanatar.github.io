/**
 * AMAN ATAR — NOCTURNE MONOGRAPH & QUANTITATIVE OBSERVATORY ENGINE
 * Pure vanilla ES6 JS. High-DPI 60 FPS Canvas. Keyboard & ARIA accessible.
 */

(() => {
  "use strict";

  // ---------------------------------------------------------
  // 1. Live IST Clock
  // ---------------------------------------------------------
  const clockEl = document.getElementById("ist-clock");
  const updateClock = () => {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date()) + " IST";
    } catch {
      clockEl.textContent = "IST Active";
    }
  };
  updateClock();
  setInterval(updateClock, 30000);

  // ---------------------------------------------------------
  // 2. Theme Duality Toggle (Obsidian <-> Paper)
  // ---------------------------------------------------------
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("aman_theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "obsidian" ? "Paper" : "Obsidian";
    if (typeof drawLeakageLab === "function") drawLeakageLab();
    if (typeof drawSmileLab === "function") drawSmileLab();
  };

  const savedTheme = localStorage.getItem("aman_theme");
  if (savedTheme === "paper" || savedTheme === "obsidian") {
    root.setAttribute("data-theme", savedTheme);
    if (themeLabel) themeLabel.textContent = savedTheme === "obsidian" ? "Paper" : "Obsidian";
  }

  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "obsidian" ? "paper" : "obsidian";
    applyTheme(next);
  });

  // ---------------------------------------------------------
  // 3. Cursor-Tracking Border Spotlight
  // ---------------------------------------------------------
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  });

  // ---------------------------------------------------------
  // 4. Hero Stochastic Observatory Canvas (#harmony-canvas)
  // ---------------------------------------------------------
  const heroCanvas = document.getElementById("harmony-canvas");
  const obsWrap = document.getElementById("obs-canvas-wrap");
  const noiseSlider = document.getElementById("noise-slider");
  const noiseVal = document.getElementById("noise-val");
  const obsReadout = document.getElementById("obs-readout");
  const obsEqDisplay = document.getElementById("obs-eq-display");
  const obsModeBtns = document.querySelectorAll(".obs-mode-btn");

  let filterStrength = 0.35;
  let obsMode = "filtration"; // filtration | eigen | phase
  let pointerX = -999;
  let pointerY = -999;

  const modeEquations = {
    filtration: '<span class="math-sym">dS</span><sub>t</sub> = <span class="math-sym">μdt</span> + <span class="math-sym">σ</span>(<span class="math-sym">F</span><sub>t</sub>)<span class="math-sym">dW</span><sub>t</sub> + <span class="math-sym">JdN</span><sub>t</sub>',
    eigen: '<span class="math-sym">ψ</span>(<span class="math-sym">x,t</span>) = Σ<sub>k</sub> <span class="math-sym">λ</span><sub>k</sub> <span class="math-sym">v</span><sub>k</sub>(<span class="math-sym">x</span>) cos(<span class="math-sym">ω</span><sub>k</sub><span class="math-sym">t</span>)',
    phase: '<span class="math-sym">dx/dt</span> = −<span class="math-sym">γx</span> − <span class="math-sym">∇V</span>(<span class="math-sym">x,y</span>)'
  };

  const updateReadout = () => {
    const pct = Math.round(filterStrength * 100);
    const snr = (-1.5 + filterStrength * 16.2).toFixed(1);
    if (noiseVal) noiseVal.textContent = `${pct}%`;
    if (obsReadout) {
      obsReadout.textContent = `SNR ${snr >= 0 ? "+" : ""}${snr} dB · Var Reduc ${pct}%`;
    }
  };

  noiseSlider?.addEventListener("input", (e) => {
    filterStrength = Number(e.target.value) / 100;
    updateReadout();
  });

  obsModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      obsModeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      obsMode = btn.getAttribute("data-obsmode") || "filtration";
      if (obsEqDisplay && modeEquations[obsMode]) {
        obsEqDisplay.innerHTML = modeEquations[obsMode];
      }
    });
  });

  obsWrap?.addEventListener("mousemove", (e) => {
    const r = obsWrap.getBoundingClientRect();
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
  });

  obsWrap?.addEventListener("mouseleave", () => {
    pointerX = -999;
    pointerY = -999;
  });

  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, t = 0, visible = true;

    const resizeHero = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = obsWrap ? obsWrap.clientWidth : heroCanvas.clientWidth;
      h = obsWrap ? obsWrap.clientHeight : heroCanvas.clientHeight;
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener("resize", resizeHero);
    resizeHero();

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(heroCanvas);

    const drawObservatory = () => {
      if (!visible && t > 0) {
        if (!reducedMotion) requestAnimationFrame(drawObservatory);
        return;
      }

      if (!reducedMotion) t += 0.025;
      ctx.clearRect(0, 0, w, h);

      const isPaper = root.getAttribute("data-theme") === "paper";
      const gold = isPaper ? "140, 99, 50" : "201, 167, 116";
      const emer = isPaper ? "4, 120, 87" : "16, 185, 129";
      const subtleGrid = isPaper ? "rgba(22, 22, 20, 0.06)" : "rgba(255, 255, 255, 0.05)";

      // Background subtle polar/grid coordinates
      ctx.strokeStyle = subtleGrid;
      ctx.lineWidth = 1;
      for (let gy = 1; gy < 5; gy++) {
        const y = (h / 5) * gy;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let gx = 1; gx < 6; gx++) {
        const x = (w / 6) * gx;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const noiseAmp = (1 - filterStrength);

      if (obsMode === "filtration") {
        // 14 sample stochastic paths converging onto clean analytical harmonic mean
        const numPaths = 14;
        for (let idx = 0; idx < numPaths; idx++) {
          ctx.beginPath();
          const isMaster = idx === 0;
          const alpha = isMaster ? 0.92 : 0.14 + (filterStrength * 0.12);
          ctx.strokeStyle = isMaster
            ? `rgba(${emer}, ${alpha})`
            : `rgba(${gold}, ${alpha * (1 - idx / 18)})`;
          ctx.lineWidth = isMaster ? 2.1 : 1.0;

          const phaseOffset = idx * 0.55;
          for (let x = 0; x <= w; x += 4) {
            const u = x / w;
            // Pure analytical harmonic curve
            const signal = Math.sin(u * Math.PI * 2.5 - t) * (h * 0.18)
                         + Math.cos(u * Math.PI * 1.2 + t * 0.6) * (h * 0.07);
            // Random-like jump & Wiener turbulence stripped as filterStrength -> 1
            const jit = (Math.sin(x * 0.17 + idx * 4.1 + t * 3.1) * 18
                       + Math.cos(x * 0.09 - idx * 2.3 + t * 2.0) * 14) * noiseAmp;
            const spread = ((idx - numPaths / 2) * 12) * noiseAmp;

            // Cursor local lensing repulsion
            let bend = 0;
            if (pointerX > 0) {
              const dx = x - pointerX;
              const dy = (h * 0.52 + signal) - pointerY;
              const dist = Math.hypot(dx, dy);
              if (dist < 110) {
                bend = Math.sin((1 - dist / 110) * Math.PI) * 24 * (dy > 0 ? 1 : -1);
              }
            }

            const y = h * 0.52 + signal + jit + spread + bend + Math.sin(phaseOffset) * 4;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (obsMode === "eigen") {
        // Orthogonal wave eigenmodes radiating from center axis
        const modes = [1, 2, 3, 5, 8];
        modes.forEach((m, idx) => {
          ctx.beginPath();
          ctx.strokeStyle = idx === 0
            ? `rgba(${emer}, 0.9)`
            : `rgba(${gold}, ${0.58 - idx * 0.1})`;
          ctx.lineWidth = idx === 0 ? 2 : 1.15;

          for (let x = 0; x <= w; x += 3) {
            const u = x / w;
            const env = Math.sin(u * Math.PI);
            const pureWave = Math.sin(u * Math.PI * m + t * (1 + idx * 0.25)) * (h * 0.26 / (1 + idx * 0.45)) * env;
            const noise = (Math.sin(x * 0.35 + t * 4 + m) * 16) * noiseAmp;
            let cursorWarp = 0;
            if (pointerX > 0) {
              const dist = Math.abs(x - pointerX);
              if (dist < 85) cursorWarp = Math.cos((dist / 85) * (Math.PI / 2)) * ((pointerY - h / 2) * 0.28);
            }
            const y = h * 0.5 + pureWave + noise + cursorWarp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      } else {
        // Phase-Space Orbital Field
        const rings = 9;
        const cx = pointerX > 0 ? w * 0.5 + (pointerX - w * 0.5) * 0.18 : w * 0.5;
        const cy = pointerY > 0 ? h * 0.52 + (pointerY - h * 0.52) * 0.18 : h * 0.52;
        for (let rIdx = 1; rIdx <= rings; rIdx++) {
          ctx.beginPath();
          const radius = (Math.min(w, h) * 0.38) * (rIdx / rings);
          ctx.strokeStyle = rIdx === 4 ? `rgba(${emer}, 0.85)` : `rgba(${gold}, ${0.45 - rIdx * 0.03})`;
          ctx.lineWidth = rIdx === 4 ? 1.8 : 1.0;
          for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.08) {
            const jitter = Math.sin(a * 7 + t * 2.5 + rIdx) * 12 * noiseAmp;
            const rx = cx + Math.cos(a + t * 0.35) * (radius + jitter) * 1.25;
            const ry = cy + Math.sin(a + t * 0.35) * (radius + jitter) * 0.78;
            if (a === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      if (!reducedMotion) requestAnimationFrame(drawObservatory);
    };

    drawObservatory();
    updateReadout();
  }

  // ---------------------------------------------------------
  // 5. Perspective Role-Lens Switcher (Highlights Works + Bento)
  // ---------------------------------------------------------
  const lensButtons = document.querySelectorAll(".lens-pill");
  const lensCallout = document.getElementById("lens-callout-text");
  const workRows = document.querySelectorAll(".work-row");
  const bentoCards = document.querySelectorAll(".bento-card");

  const roleProfiles = {
    all: {
      title: "Full Spectrum:",
      text: "Highlighting complete breadth across quantitative finance, generative AI evaluation, and production cloud ML.",
      highlightIdxs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    },
    quant: {
      title: "Quant Researcher Lens:",
      text: "MScFE rigor, 1.544 ms Sobolev Bates pricer (-44.5% dynamic hedging Delta MAE, 4.0×–7.6× VecFFT), and 0.956 Excess Sharpe TRACE-Fin / private Kronos v2.0 conformal engines.",
      highlightIdxs: [1, 2, 4, 6, 10]
    },
    genai: {
      title: "GenAI & LLM Engineer Lens:",
      text: "480-run SEC 10-K Hybrid RAG + XBRL evaluator (4.43/5 Faithfulness, 77.8% FactCov, 2.2% false abstain, 100% trap defense), stateful AWS EC2 circuit breaker, and Google ADK.",
      highlightIdxs: [3, 5, 6, 8]
    },
    mlops: {
      title: "ML & MLOps Engineer Lens:",
      text: "Kaggle Notebooks Master (#30 Worldwide, 40 Medals); deterministic Ubuntu 24.04 GitHub Actions CI, Gunicorn/systemd EC2 daemons, and invariant MLflow serialization.",
      highlightIdxs: [1, 2, 3, 5, 7, 9]
    }
  };

  lensButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      lensButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const role = btn.getAttribute("data-role") || "all";
      const profile = roleProfiles[role] || roleProfiles.all;

      if (lensCallout) {
        lensCallout.style.opacity = "0";
        setTimeout(() => {
          lensCallout.innerHTML = `<strong>${profile.title}</strong> ${profile.text}`;
          lensCallout.style.opacity = "1";
        }, 120);
      }

      workRows.forEach((row) => {
        const idx = Number(row.getAttribute("data-work-idx"));
        row.classList.toggle("role-spotlight", role !== "all" && profile.highlightIdxs.includes(idx));
      });

      bentoCards.forEach((card) => {
        const roles = (card.getAttribute("data-role") || "").split(" ");
        card.classList.toggle("role-spotlight", role !== "all" && roles.includes(role));
      });
    });
  });

  // ---------------------------------------------------------
  // 6. Section 02: 3-Tab Quantitative & RAG Sandbox
  // ---------------------------------------------------------
  const labTabs = document.querySelectorAll(".lab-main-tabs .tab-pill");
  const labPanels = {
    leakage: document.getElementById("lab-tab-leakage"),
    smile: document.getElementById("lab-tab-smile"),
    rag: document.getElementById("lab-tab-rag"),
  };

  labTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      labTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      const target = tab.getAttribute("data-tab");
      Object.keys(labPanels).forEach((k) => {
        if (labPanels[k]) labPanels[k].hidden = k !== target;
      });

      if (target === "leakage") drawLeakageLab();
      if (target === "smile") drawSmileLab();
    });
  });

  // --- TAB 1: LOOKAHEAD LEAKAGE ---
  const leakCanvas = document.getElementById("leakage-canvas");
  const modeButtons = document.querySelectorAll(".segmented .seg-btn");
  const shockSelect = document.getElementById("shock-select");
  const reseedBtn = document.getElementById("reseed-btn");
  const hoverInfo = document.getElementById("leakage-hover-info");

  let currentMode = "causal";
  let shockMult = 1.8;
  let seed = 42;
  let cachedSimData = null;

  const pseudoRandom = (s) => {
    let x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };

  const generateData = () => {
    const total = 100;
    const split = 60;
    let s = seed;
    const truePrice = [], predCausal = [], predLeaked = [];
    const upperCausal = [], lowerCausal = [], upperLeaked = [], lowerLeaked = [];

    let p = 100;
    for (let i = 0; i < total; i++) {
      const isOOS = i >= split;
      const mult = isOOS ? shockMult : 1.0;
      const ret = (pseudoRandom(s++) - 0.49) * 2.2 * mult;
      p += ret;
      truePrice.push(p);

      const fCausal = p + (pseudoRandom(s++) - 0.5) * 1.2 * (isOOS ? 1.6 : 0.8);
      predCausal.push(fCausal);

      const bandCausal = isOOS ? 2.8 * shockMult : 1.8;
      upperCausal.push(fCausal + bandCausal);
      lowerCausal.push(fCausal - bandCausal);

      const futureTrend = i < total - 1 ? p + ret * 0.8 : p;
      const fLeaked = isOOS
        ? p + (futureTrend - p) * 0.95 + (pseudoRandom(s++) - 0.5) * 0.4
        : fCausal;
      predLeaked.push(fLeaked);

      const bandLeaked = isOOS ? 0.9 : 1.8;
      upperLeaked.push(fLeaked + bandLeaked);
      lowerLeaked.push(fLeaked - bandLeaked);
    }
    return { total, split, truePrice, predCausal, predLeaked, upperCausal, lowerCausal, upperLeaked, lowerLeaked };
  };

  function drawLeakageLab(hoverIdx = -1) {
    if (!leakCanvas || leakCanvas.offsetParent === null) return;
    const ctx = leakCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = leakCanvas.clientWidth;
    const h = leakCanvas.clientHeight;
    leakCanvas.width = w * dpr;
    leakCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!cachedSimData) cachedSimData = generateData();
    const d = cachedSimData;
    const isLeaked = currentMode === "leaked";
    const pred = isLeaked ? d.predLeaked : d.predCausal;
    const upper = isLeaked ? d.upperLeaked : d.upperCausal;
    const lower = isLeaked ? d.lowerLeaked : d.lowerCausal;

    const padLeft = 48, padRight = 22, padTop = 28, padBottom = 32;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const allVals = [...d.truePrice, ...upper, ...lower];
    const minV = Math.min(...allVals) - 1.5;
    const maxV = Math.max(...allVals) + 1.5;

    const mapX = (idx) => padLeft + (idx / (d.total - 1)) * plotW;
    const mapY = (val) => padTop + plotH - ((val - minV) / (maxV - minV)) * plotH;

    ctx.clearRect(0, 0, w, h);

    const isPaper = root.getAttribute("data-theme") === "paper";
    const gridColor = isPaper ? "rgba(22, 22, 20, 0.08)" : "rgba(255, 255, 255, 0.065)";
    const textColor = isPaper ? "#585b62" : "#9196a1";
    const goldColor = isPaper ? "#8c6332" : "#c9a774";
    const emerColor = isPaper ? "#047857" : "#10b981";
    const dangerColor = isPaper ? "#b91c1c" : "#ef4444";

    const splitX = mapX(d.split);
    ctx.fillStyle = isPaper ? "rgba(140, 99, 50, 0.035)" : "rgba(201, 167, 116, 0.035)";
    ctx.fillRect(padLeft, padTop, splitX - padLeft, plotH);
    ctx.fillStyle = isPaper ? "rgba(185, 28, 28, 0.035)" : "rgba(239, 68, 68, 0.035)";
    ctx.fillRect(splitX, padTop, padLeft + plotW - splitX, plotH);

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let gy = 0; gy <= 4; gy++) {
      const y = padTop + (gy / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();

      const labelVal = (maxV - (gy / 4) * (maxV - minV)).toFixed(1);
      ctx.fillStyle = textColor;
      ctx.font = "10px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.fillText(labelVal, padLeft - 8, y + 3);
    }

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(splitX, padTop);
    ctx.lineTo(splitX, padTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = goldColor;
    ctx.font = "10px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.fillText("Cutoff t (Train / Test Partition)", splitX, padTop - 9);

    ctx.beginPath();
    for (let i = 0; i < d.total; i++) {
      const x = mapX(i), y = mapY(upper[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = d.total - 1; i >= 0; i--) {
      ctx.lineTo(mapX(i), mapY(lower[i]));
    }
    ctx.closePath();
    ctx.fillStyle = isLeaked
      ? (isPaper ? "rgba(185, 28, 28, 0.14)" : "rgba(239, 68, 68, 0.16)")
      : (isPaper ? "rgba(4, 120, 87, 0.12)" : "rgba(16, 185, 129, 0.14)");
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < d.total; i++) {
      const x = mapX(i), y = mapY(d.truePrice[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = isPaper ? "#161614" : "#eeece6";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < d.total; i++) {
      const x = mapX(i), y = mapY(pred[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = isLeaked ? dangerColor : emerColor;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (hoverIdx >= 0 && hoverIdx < d.total) {
      const hx = mapX(hoverIdx);
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = textColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, padTop);
      ctx.lineTo(hx, padTop + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isPaper ? "#161614" : "#ffffff";
      ctx.beginPath();
      ctx.arc(hx, mapY(d.truePrice[hoverIdx]), 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isLeaked ? dangerColor : emerColor;
      ctx.beginPath();
      ctx.arc(hx, mapY(pred[hoverIdx]), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const updateLeakageMetrics = () => {
    const isLeaked = currentMode === "leaked";
    const mIn = document.getElementById("m-insample");
    const mOos = document.getElementById("m-oos");
    const mCov = document.getElementById("m-cov");
    const mVer = document.getElementById("m-verdict");

    if (isLeaked) {
      if (mIn) mIn.textContent = "MAE 0.12 · Sharpe 3.82 (Overfitted)";
      if (mOos) mOos.textContent = "MAE 2.84 · Sharpe -0.68 (Collapses Live)";
      if (mCov) mCov.textContent = "41% inside band (Severe Leakage Failure)";
      if (mVer) mVer.textContent = "Unbounded future peeking; live collapse.";
    } else {
      if (mIn) mIn.textContent = "MAE 0.62 · Sharpe 1.45 (Honest Fit)";
      if (mOos) mOos.textContent = "MAE 1.18 · Sharpe 1.24 (Stable Positive)";
      if (mCov) mCov.textContent = "91% inside band (α = 0.10)";
      if (mVer) mVer.textContent = "Causal filtration preserved; band adapts cleanly.";
    }
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentMode = btn.getAttribute("data-mode") || "causal";
      updateLeakageMetrics();
      drawLeakageLab();
    });
  });

  shockSelect?.addEventListener("change", (e) => {
    shockMult = parseFloat(e.target.value);
    cachedSimData = generateData();
    drawLeakageLab();
  });

  reseedBtn?.addEventListener("click", () => {
    seed = Math.floor(Math.random() * 10000);
    cachedSimData = generateData();
    drawLeakageLab();
  });

  leakCanvas?.addEventListener("mousemove", (e) => {
    if (!cachedSimData) return;
    const rect = leakCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const padLeft = 48, padRight = 22;
    const plotW = leakCanvas.clientWidth - padLeft - padRight;
    const relX = Math.max(0, Math.min(x - padLeft, plotW));
    const idx = Math.round((relX / plotW) * (cachedSimData.total - 1));

    drawLeakageLab(idx);

    if (hoverInfo) {
      const isOOS = idx >= cachedSimData.split;
      const isLeaked = currentMode === "leaked";
      const predVal = isLeaked ? cachedSimData.predLeaked[idx] : cachedSimData.predCausal[idx];
      const realVal = cachedSimData.truePrice[idx];
      const lowVal = isLeaked ? cachedSimData.lowerLeaked[idx] : cachedSimData.lowerCausal[idx];
      const upVal = isLeaked ? cachedSimData.upperLeaked[idx] : cachedSimData.upperCausal[idx];
      hoverInfo.innerHTML = `<span>Day t=${idx} (${isOOS ? "OOS Test" : "In-Sample"}) · Realized: ${realVal.toFixed(2)} · Forecast: ${predVal.toFixed(2)} · 90% Band: [${lowVal.toFixed(2)}, ${upVal.toFixed(2)}]</span>`;
    }
  });

  leakCanvas?.addEventListener("mouseleave", () => {
    drawLeakageLab(-1);
    if (hoverInfo) hoverInfo.innerHTML = "<span>Hover over plot to inspect step-by-step conformal interval and error</span>";
  });

  // --- TAB 2: BATES SVJD VOLATILITY SMILE ---
  const smileCanvas = document.getElementById("smile-canvas");
  const sLambda = document.getElementById("slider-jump-lambda");
  const sMu = document.getElementById("slider-jump-mu");
  const sXi = document.getElementById("slider-vol-vol");
  const vLambda = document.getElementById("val-jump-lambda");
  const vMu = document.getElementById("val-jump-mu");
  const vXi = document.getElementById("val-vol-vol");
  const resetSmileBtn = document.getElementById("reset-smile-params");
  const smileHover = document.getElementById("smile-hover-info");

  let jumpLambda = 1.2, jumpMu = -0.08, volVol = 0.40;

  const updateSmileSliders = () => {
    if (sLambda) jumpLambda = parseFloat(sLambda.value);
    if (sMu) jumpMu = parseFloat(sMu.value) / 100;
    if (sXi) volVol = parseFloat(sXi.value);

    if (vLambda) vLambda.textContent = jumpLambda.toFixed(1);
    if (vMu) vMu.textContent = `${(jumpMu * 100).toFixed(0)}%`;
    if (vXi) vXi.textContent = volVol.toFixed(2);
  };

  sLambda?.addEventListener("input", () => { updateSmileSliders(); drawSmileLab(); });
  sMu?.addEventListener("input", () => { updateSmileSliders(); drawSmileLab(); });
  sXi?.addEventListener("input", () => { updateSmileSliders(); drawSmileLab(); });

  resetSmileBtn?.addEventListener("click", () => {
    if (sLambda) sLambda.value = "1.2";
    if (sMu) sMu.value = "-8";
    if (sXi) sXi.value = "0.40";
    updateSmileSliders();
    drawSmileLab();
  });

  const computeSmile = () => {
    const points = [], bsPoints = [], baseVol = 0.20;
    for (let k = 80; k <= 120; k += 1) {
      const m = k / 100;
      const logM = Math.log(m);
      const skew = -0.08 * (m - 1.0) * (1 + volVol * 1.5);
      const jumpEffect = jumpLambda * (0.015 + 0.05 * Math.pow(logM - jumpMu, 2));
      points.push({ m, iv: baseVol + skew + jumpEffect });
      bsPoints.push({ m, iv: baseVol });
    }
    return { points, bsPoints };
  };

  function drawSmileLab(hoverM = -1) {
    if (!smileCanvas || smileCanvas.offsetParent === null) return;
    const ctx = smileCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = smileCanvas.clientWidth;
    const h = smileCanvas.clientHeight;
    smileCanvas.width = w * dpr;
    smileCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { points, bsPoints } = computeSmile();
    const padLeft = 48, padRight = 22, padTop = 24, padBottom = 34;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;
    const minM = 0.80, maxM = 1.20, minIV = 0.14, maxIV = 0.38;

    const mapX = (m) => padLeft + ((m - minM) / (maxM - minM)) * plotW;
    const mapY = (iv) => padTop + plotH - ((iv - minIV) / (maxIV - minIV)) * plotH;

    ctx.clearRect(0, 0, w, h);

    const isPaper = root.getAttribute("data-theme") === "paper";
    const gridColor = isPaper ? "rgba(22, 22, 20, 0.08)" : "rgba(255, 255, 255, 0.065)";
    const textColor = isPaper ? "#585b62" : "#9196a1";
    const goldColor = isPaper ? "#8c6332" : "#c9a774";
    const emerColor = isPaper ? "#047857" : "#10b981";

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const y = padTop + (g / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = "10px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.fillText(((maxIV - (g / 4) * (maxIV - minIV)) * 100).toFixed(0) + "%", padLeft - 8, y + 3);
    }

    [0.85, 0.90, 0.95, 1.00, 1.05, 1.10, 1.15].forEach((m) => {
      const x = mapX(m);
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = "10px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(m.toFixed(2), x, padTop + plotH + 16);
    });

    const atmX = mapX(1.0);
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = goldColor;
    ctx.beginPath();
    ctx.moveTo(atmX, padTop);
    ctx.lineTo(atmX, padTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    bsPoints.forEach((pt, i) => {
      const x = mapX(pt.m), y = mapY(pt.iv);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = isPaper ? "rgba(22,22,20,0.3)" : "rgba(255,255,255,0.25)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    points.forEach((pt, i) => {
      const x = mapX(pt.m), y = mapY(pt.iv);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = emerColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (hoverM >= 0.80 && hoverM <= 1.20) {
      const hx = mapX(hoverM);
      const curPt = points.find((p) => Math.abs(p.m - hoverM) < 0.006) || points[0];
      const hy = mapY(curPt.iv);

      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = textColor;
      ctx.beginPath();
      ctx.moveTo(hx, padTop);
      ctx.lineTo(hx, padTop + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = emerColor;
      ctx.beginPath();
      ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  smileCanvas?.addEventListener("mousemove", (e) => {
    const rect = smileCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const padLeft = 48, padRight = 22;
    const plotW = smileCanvas.clientWidth - padLeft - padRight;
    const m = 0.80 + (Math.max(0, Math.min(x - padLeft, plotW)) / plotW) * 0.40;
    drawSmileLab(m);

    if (smileHover) {
      const { points } = computeSmile();
      const pt = points.find((p) => Math.abs(p.m - m) < 0.006) || points[0];
      const delta = (0.50 + (pt.m - 1.0) * 1.2).toFixed(3);
      smileHover.innerHTML = `<span>Moneyness K/S: ${pt.m.toFixed(2)} · Bates Implied Vol: ${(pt.iv * 100).toFixed(1)}% · Sobolev Delta: ${delta} · CPU Batch: 1.544 ms</span>`;
    }
  });

  smileCanvas?.addEventListener("mouseleave", () => {
    drawSmileLab(-1);
    if (smileHover) smileHover.innerHTML = "<span>Hover over curve to inspect implied volatility, Sobolev Delta sensitivity, and strike moneyness</span>";
  });

  // --- TAB 3: SEC 10-K RAG SIMULATOR ---
  const ragQueryButtons = document.querySelectorAll(".rag-query-btn");
  const ragTiers = {
    faissScore: document.getElementById("rag-faiss-score"),
    faissDesc: document.getElementById("rag-faiss-desc"),
    bm25Score: document.getElementById("rag-bm25-score"),
    bm25Desc: document.getElementById("rag-bm25-desc"),
    hybridScore: document.getElementById("rag-hybrid-score"),
    hybridDesc: document.getElementById("rag-hybrid-desc"),
  };

  const ragScenarios = {
    tax: {
      faiss: { score: "Hit@5: 44.4% · MRR: 0.22", desc: "Retrieves narrative MD&A sections discussing tax policy but misses row-level effective tax rate reconciliation tables due to embedding dilution." },
      bm25: { score: "Hit@5: 54.4% · MRR: 0.29", desc: "Matches exact keywords 'effective tax rate' but fails cross-company alignment between Apple and Microsoft reporting nomenclatures." },
      hybrid: { score: "Hit@5: 72.2% · Faith: 4.43/5.0 · FactCov: 77.8%", desc: "Replicates Markdown table headers, fixes single-paragraph chunk trimming, and cross-checks SEC EDGAR CompanyFacts XBRL across AAPL Note 8 & MSFT Note 13." }
    },
    rpo: {
      faiss: { score: "Hit@5: 40.0% · MRR: 0.19", desc: "Conflates NVIDIA's multi-year cloud contract commitments with general supply purchase obligations." },
      bm25: { score: "Hit@5: 50.0% · MRR: 0.26", desc: "Locates keyword 'RPO' but misses footnote breakdowns detailing the 12-month expected recognition schedule." },
      hybrid: { score: "Hit@5: 72.2% · Faithfulness: 4.43/5.0", desc: "Successfully isolates NVDA FY2025/2026 Revenue Note with sentence-scored trimmer & XBRL grounding, cutting false abstains to 2.2%." }
    },
    trap: {
      faiss: { score: "0.0% Trap Defense (Hallucinates)", desc: "Hallucinates speculative FY2028 revenue projections by extrapolating historical growth rates into ungrounded claims." },
      bm25: { score: "0.0% Trap Defense (No Abstention)", desc: "Returns partial matches on forward-looking disclaimers; ungrounded generator fabricates plausible figures." },
      hybrid: { score: "100.0% Abstention Accuracy", desc: "Independent judge verifies 10-K filings only report through FY2025; pipeline abstains cleanly with zero hallucination." }
    }
  };

  ragQueryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      ragQueryButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const q = btn.getAttribute("data-query") || "tax";
      const sc = ragScenarios[q] || ragScenarios.tax;

      if (ragTiers.faissScore) ragTiers.faissScore.textContent = sc.faiss.score;
      if (ragTiers.faissDesc) ragTiers.faissDesc.textContent = sc.faiss.desc;
      if (ragTiers.bm25Score) ragTiers.bm25Score.textContent = sc.bm25.score;
      if (ragTiers.bm25Desc) ragTiers.bm25Desc.textContent = sc.bm25.desc;
      if (ragTiers.hybridScore) ragTiers.hybridScore.textContent = sc.hybrid.score;
      if (ragTiers.hybridDesc) ragTiers.hybridDesc.textContent = sc.hybrid.desc;
    });
  });

  drawLeakageLab();

  // ---------------------------------------------------------
  // 7. Works Ledger Filters & Accordions
  // ---------------------------------------------------------
  const filterButtons = document.querySelectorAll(".filter-pill");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      const filter = btn.getAttribute("data-filter") || "all";
      workRows.forEach((row) => {
        const cat = row.getAttribute("data-cat") || "";
        row.style.display = (filter === "all" || cat.includes(filter)) ? "" : "none";
      });
    });
  });

  workRows.forEach((row) => {
    const summary = row.querySelector(".work-row-summary");
    summary?.addEventListener("click", () => {
      const isOpen = row.classList.contains("is-open");
      workRows.forEach((r) => r.classList.remove("is-open"));
      if (!isOpen) row.classList.add("is-open");
    });
  });

  // ---------------------------------------------------------
  // 8. Philosophical Monograph Notes Accordion
  // ---------------------------------------------------------
  document.querySelectorAll(".note-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".note-card");
      const wasOpen = card.classList.contains("is-open");
      document.querySelectorAll(".note-card").forEach((c) => {
        c.classList.remove("is-open");
        c.querySelector(".note-trigger")?.setAttribute("aria-expanded", "false");
        const icon = c.querySelector(".note-icon");
        if (icon) icon.textContent = "+";
      });

      if (!wasOpen) {
        card.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        const icon = card.querySelector(".note-icon");
        if (icon) icon.textContent = "−";
      }
    });
  });

  // ---------------------------------------------------------
  // 9. Interactive Resume Modal & Plain Text ATS Copy
  // ---------------------------------------------------------
  const resumeModal = document.getElementById("resume-modal");
  const openResumeButtons = document.querySelectorAll(".btn-open-resume");
  const closeResumeBtn = document.getElementById("close-resume-btn");
  const copyPlainResumeBtn = document.getElementById("copy-plain-resume");

  openResumeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (resumeModal) resumeModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  const closeResume = () => {
    if (resumeModal) resumeModal.hidden = true;
    document.body.style.overflow = "";
  };

  closeResumeBtn?.addEventListener("click", closeResume);
  resumeModal?.addEventListener("click", (e) => {
    if (e.target === resumeModal) closeResume();
  });

  copyPlainResumeBtn?.addEventListener("click", async () => {
    const plainResume = `AMAN ATAR
Maharashtra, India (Open to Pune, Bengaluru, Mumbai, Hyderabad & Remote)
Email: ataraman9@gmail.com | Portfolio: https://amanatar.github.io
GitHub: https://github.com/Amanatar | Kaggle: https://www.kaggle.com/amanatar (Kaggle Notebooks Master)
LinkedIn: https://www.linkedin.com/in/aman-atar

SUMMARY:
Machine Learning & Quantitative Systems Engineer and Kaggle Notebooks Master pursuing an M.Sc. in Financial Engineering at WorldQuant University. Ranked #30 Worldwide on Kaggle (Top 0.05%, 40 Medals) and Gold Level on WorldQuant BRAIN, with verified experience shipping stateful AWS EC2 LLM circuit-breaker APIs, 480-run SEC 10-K Hybrid RAG + XBRL benchmarks, and 1.544 ms PyTorch Differential ML option pricers verified across 9/9 Ubuntu 24.04 CI code repositories.

TECHNICAL SKILLS:
- Machine Learning & Quant: Python, PyTorch, scikit-learn, LightGBM, XGBoost, CatBoost, LinearSVC, Differential ML (Sobolev Loss), Conformal Prediction (CQR), Carr-Madan FFT, Bates SVJD, HMM Regime Detection, Soft-Sinkhorn Optimal Transport
- GenAI, NLP & Retrieval: Retrieval-Augmented Generation (RAG), FAISS, BM25, Reciprocal Rank Fusion (RRF), Cross-Encoder Reranking, Sentence-Transformers, HuggingFace TRL (SFT), Google ADK (Multi-Agent), Amazon Bedrock, Gemini API, NVIDIA NIM, Groq, VADER
- Cloud MLOps & Data Engineering: AWS EC2, Docker, Linux (Ubuntu 24.04), GitHub Actions CI/CD, MLflow, Flask, Streamlit, Gunicorn, pytest, PostgreSQL, Google BigQuery, Apache Spark, Kafka, dbt, Kestra, Terraform, SQL, Git

PROFESSIONAL EXPERIENCE:
1. Innomatics Research Labs — Data Science with GenAI Intern (Nov 2025 – Mar 2026, Remote)
   - Deployed FinWiser on AWS EC2 (Ubuntu, Gunicorn, systemd) with live circuit-breaker failover intercepting Gemini API HTTP 429 drops to NVIDIA NIM with zero session loss.
   - Built enterprise semantic Q&A pipeline using Amazon Bedrock Knowledge Bases with automated document chunking.
   - Benchmarked 5 sentiment models in MLflow on Flipkart review data (macro F1 82.12%), serving winning model via Flask on EC2.

2. TheSmartBridge — Machine Learning Engineer Intern (Nov 2025 – Jan 2026, Remote)
   - Built 4-stage clinical hypertension risk stratification system (Normal, Stage-1, Stage-2, Crisis) via a leakage-free atomic sklearn Pipeline (89.79% holdout acc, 91.54% Crisis recall, Brier 0.1541) and Flask REST/UI API (CI #49841803384).

3. Edunet Foundation (AICTE × IBM SkillsBuild) — AI & Cloud Technology Intern (Sep 2025 – Oct 2025, Remote)
   - Built Student Mental Health Companion (featured capstone), pairing Gemini API with VADER sentiment routing and deterministic offline crisis fallbacks.

SELECTED EMPIRICAL SYSTEMS & RESEARCH (9/9 PUBLIC CODE REPOS CI VERIFIED):
- FinFaithful-RAG: Zero-API Financial RAG Guardrail SDK, CLI & 480-Run SEC 10-K Benchmark (github.com/Amanatar/FinFaithful-RAG · CI #50070083535)
  Installable SDK (ClaimAudit lineage, self-healing auto_repair=True, TableAwareChunker, HybridRAGEngine, SARIF v2.1.0 CI CLI, 12/12 stress suite) + 480 SEC 10-K runs: 4.43/5.0 Faithfulness, 77.8% Fact Coverage, 93.9% citations, 2.2% false abstain, 100.0% trap defense.
- Neural Bates DML: Sobolev Differential ML Option Pricing & Hedging Surrogate (github.com/Amanatar/neural-bates-dml · CI #49841953894)
  Twin-network PyTorch surrogate for 10-D Bates SVJD (-36.0% OOS Delta RMSE, 1.544 ms CPU batch): cuts 250-path 30d hedging Delta MAE 44.5% vs Price-Only MLP (121x faster than FFT), runs 4.0x-7.6x vs Vectorized 2D FFT (6.1-28.4 bps Hybrid), and calibrates 144 live RTH SPY quotes in 1.28s L-BFGS (^IRX + PCP carry).
- TRACE-Fin (github.com/Amanatar/auditable-regime-aware-agentic-forecasting · CI #49843078896) & Kronos (Private v2.0): Conformal Econometrics
  0.956 ^IRX Excess Sharpe vs 0.861 Trend-Only & 0.716 B&H (1,772 OOS days, 11.31% MaxDD, PSR 0.994, 93.30% stress ACI, 0 leaks); private Kronos v1/v2 cuts Max DD 30% (-0.14% vs -0.20%) & halves Winkler loss under return-scaled ACI.
- Alpha Seeker v2.0 & Competitive ML: Multi-Agent Strategy Falsification & Gold Kernels (CI #49843569286 · kaggle.com/amanatar)
  Google ADK + A2A synthesis with Bailey-Lopez de Prado DSR gate across 24,420 asset-days (0.895 OOS Sharpe / 8.17% DD on ETF rotation vs 16.09% Naive); 0.684 Public LB in Name That LLM; 4 Gold notebooks.

EDUCATION:
- WorldQuant University — M.Sc. in Financial Engineering (MScFE) | 2025 – Present
- Indian Institute of Technology (IIT) Hyderabad — Coursework in AI, ML & Autonomous Systems | 2025 – Feb 2026
- Punyashlok Ahilyadevi Holkar Solapur University — Bachelor of Computer Applications (BCA) | Graduated June 2025

HONORS & CERTIFICATIONS:
- Kaggle Notebooks Master: Global Rank #30 / 58,650+ (Top 0.05%, 40 Medals, 2,800+ upvotes).
- WorldQuant BRAIN Challenge: Gold Level (Systematic Equity Alpha Research).
- DataTalks.Club Data Engineering Zoomcamp (2026 Cohort).`;

    try {
      await navigator.clipboard.writeText(plainResume);
      copyPlainResumeBtn.textContent = "Copied ✓";
      setTimeout(() => {
        copyPlainResumeBtn.textContent = "Copy Plain-Text ATS Resume";
      }, 2000);
    } catch {
      alert("Resume copied.");
    }
  });

  // ---------------------------------------------------------
  // 10. Command Palette with Real-Time Filter & Keyboard Navigation
  // ---------------------------------------------------------
  const cmdModal = document.getElementById("cmd-modal");
  const cmdBtn = document.getElementById("cmd-btn");
  const cmdClose = document.getElementById("cmd-close");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  let selectedIdx = 0;

  const getVisibleItems = () => Array.from(cmdList?.querySelectorAll("li:not([hidden])") || []);

  const highlightSelection = () => {
    const items = getVisibleItems();
    items.forEach((li, i) => li.classList.toggle("selected", i === selectedIdx));
  };

  const executeCmdItem = (li) => {
    if (!li) return;
    const action = li.getAttribute("data-action");
    if (action === "jump") {
      const target = li.getAttribute("data-target");
      closeCmd();
      if (target) document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else if (action === "theme") {
      applyTheme(root.getAttribute("data-theme") === "obsidian" ? "paper" : "obsidian");
      closeCmd();
    } else if (action === "resume") {
      closeCmd();
      if (resumeModal) {
        resumeModal.hidden = false;
        document.body.style.overflow = "hidden";
      }
    } else if (action === "email") {
      navigator.clipboard?.writeText("ataraman9@gmail.com");
      closeCmd();
    } else if (action === "url") {
      const url = li.getAttribute("data-url");
      if (url) window.open(url, "_blank", "noopener");
      closeCmd();
    }
  };

  const openCmd = () => {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      cmdList?.querySelectorAll("li").forEach((li) => (li.hidden = false));
      selectedIdx = 0;
      highlightSelection();
      cmdInput.focus();
    }
    document.body.style.overflow = "hidden";
  };

  const closeCmd = () => {
    if (cmdModal) cmdModal.hidden = true;
    document.body.style.overflow = "";
  };

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.toLowerCase().trim();
    cmdList?.querySelectorAll("li").forEach((li) => {
      li.hidden = q.length > 0 && !li.textContent.toLowerCase().includes(q);
    });
    selectedIdx = 0;
    highlightSelection();
  });

  cmdInput?.addEventListener("keydown", (e) => {
    const items = getVisibleItems();
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % items.length;
      highlightSelection();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + items.length) % items.length;
      highlightSelection();
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeCmdItem(items[selectedIdx]);
    }
  });

  cmdBtn?.addEventListener("click", openCmd);
  cmdClose?.addEventListener("click", closeCmd);
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmd();
  });

  cmdList?.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (li) executeCmdItem(li);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openCmd();
    }
    if (e.key === "Escape") {
      closeCmd();
      closeResume();
    }
  });

  // ---------------------------------------------------------
  // 11. Direct Email Copy Feedback
  // ---------------------------------------------------------
  document.querySelectorAll(".email-btn[data-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email") || "ataraman9@gmail.com";
      const statusSpan = btn.querySelector(".copy-badge");
      try {
        await navigator.clipboard.writeText(email);
        if (statusSpan) statusSpan.textContent = "Copied ✓";
        setTimeout(() => {
          if (statusSpan) statusSpan.textContent = "Copy";
        }, 2000);
      } catch {
        alert(`Email: ${email}`);
      }
    });
  });

})();
