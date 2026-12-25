/* Aditya Pandey — portfolio interactions (no dependencies) */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- topbar + progress ---------- */
  const topbar = $("#topbar");
  const progressBar = $("#progressBar");
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      if (topbar) topbar.classList.toggle("scrolled", y > 16);
      if (progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : "0%";
      }
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  const menuBtn = $("#menuBtn");
  const drawer = $("#drawer");
  const setDrawer = (open) => {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("open", open);
    drawer.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  };
  menuBtn?.addEventListener("click", () => setDrawer(menuBtn.getAttribute("aria-expanded") !== "true"));
  drawer?.addEventListener("click", (e) => { if (e.target.closest("a")) setDrawer(false); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });

  /* ---------- smooth in-page scroll with offset ---------- */
  const scrollToId = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 62;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };

  /* ---------- reveal on scroll (scroll-driven so nothing is ever stuck hidden) ---------- */
  let revealQueue = Array.from(document.querySelectorAll("[data-reveal]"));
  if (reduceMotion) {
    revealQueue.forEach((el) => el.classList.add("in"));
    revealQueue = [];
  } else {
    let revealTick = false;
    const checkReveals = () => {
      revealTick = false;
      const limit = window.innerHeight * 0.94;
      revealQueue = revealQueue.filter((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < limit) {
          el.classList.add("in");
          return false;
        }
        return true;
      });
      if (!revealQueue.length) {
        window.removeEventListener("scroll", onRevealScroll);
        window.removeEventListener("resize", onRevealScroll);
      }
    };
    const onRevealScroll = () => {
      if (revealTick) return;
      revealTick = true;
      requestAnimationFrame(checkReveals);
    };
    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll);
    checkReveals();
  }

  /* ---------- active nav link ---------- */
  const navLinks = $$(".nav a[data-nav]");
  const sections = navLinks
    .map((a) => document.getElementById(a.dataset.nav))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => {
          a.setAttribute("aria-current", a.dataset.nav === entry.target.id ? "true" : "false");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- typewriter ---------- */
  const typeEl = $("#typewriter");
  const roles = ["web developer", "UI/UX enthusiast", "React & TypeScript dev", "B.Tech CSE student"];
  if (typeEl) {
    if (reduceMotion) {
      typeEl.textContent = roles[0];
    } else {
      let roleIndex = 0, charIndex = 0, deleting = false;
      const tick = () => {
        const word = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typeEl.textContent = word.slice(0, charIndex);
        let delay = deleting ? 45 : 85;
        if (!deleting && charIndex === word.length) { deleting = true; delay = 1600; }
        else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 320; }
        window.setTimeout(tick, delay);
      };
      window.setTimeout(tick, 700);
    }
  }

  /* ---------- hero particle network ---------- */
  const canvas = $("#net");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, dpr = 1;
    let nodes = [];
    let raf = null;
    let visible = true;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(16, Math.min(64, Math.round((width * height) / 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const linkDist = Math.min(150, Math.max(90, width / 9));
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            ctx.strokeStyle = `rgba(201,169,107,${0.16 * (1 - dist / linkDist)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(241,234,224,.42)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };

    build();
    start();

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { stop(); build(); start(); }, 180);
    });
    document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });

    const hero = $("#home");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        visible ? start() : stop();
      }, { threshold: 0.02 }).observe(hero);
    }
  }

  /* ---------- pointer effects: cursor glow, spotlight, tilt, magnetic ---------- */
  if (finePointer && !reduceMotion) {
    const glow = $("#cursorGlow");
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2, cx = gx, cy = gy, glowRaf = null;

    const loopGlow = () => {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      if (glow) glow.style.transform = `translate(${cx - 260}px, ${cy - 260}px)`;
      glowRaf = requestAnimationFrame(loopGlow);
    };

    window.addEventListener("pointermove", (e) => {
      gx = e.clientX; gy = e.clientY;
      if (glow && !glowRaf) {
        glow.style.opacity = "1";
        glowRaf = requestAnimationFrame(loopGlow);
      }
    }, { passive: true });
    window.addEventListener("pointerleave", () => { if (glow) glow.style.opacity = "0"; });

    // spotlight cards
    $$(".spotlight").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }, { passive: true });
    });

    // 3d tilt
    $$(".tilt").forEach((el) => {
      const strength = el.classList.contains("portrait-frame") ? 5 : 4;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateZ(0)`;
      }, { passive: true });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
        window.setTimeout(() => { el.style.transition = ""; }, 700);
      });
    });

    // magnetic buttons
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.22;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }, { passive: true });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .5s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
        window.setTimeout(() => { el.style.transition = ""; }, 500);
      });
    });
  }

  /* ---------- case studies ---------- */
  const caseStudies = {
    wicketx: {
      title: "WicketX — live cricket scores",
      overview: "A free live cricket scores web app covering men's and women's international and franchise cricket, live at wicketx.onrender.com.",
      problem: "Cricket score APIs are expensive or rate-limited. I wanted a project that shows real live scores, commentary and records at zero running cost.",
      approach: "The frontend is a single-page React app. The backend is a self-hosted Python API built with FastAPI: it fetches the source pages, parses the structured match data embedded in them, caches results in memory with short TTLs and serves clean JSON. No paid API keys.",
      design: "A dark, mobile-first layout: top navigation for Matches, Schedule, Series, Teams, News, Rankings and Compare, live and recent score cards on the homepage, and English and Hindi options.",
      tech: ["React", "JavaScript", "Python", "FastAPI", "httpx", "BeautifulSoup", "Render"],
      features: [
        "Live and recent scores with ball-by-ball commentary and full scorecards",
        "Schedule, series, teams and player compare",
        "ICC rankings for men's and women's cricket",
        "Cricket news and career records",
        "Dark theme, mobile-first layout, English and Hindi",
      ],
      challenges: "The source pages change shape without notice, so the parser reads the structured match data embedded in the page instead of screen-scraping layout HTML. Caching with different TTLs (15 seconds for live games, longer for completed lists) keeps responses fast without hammering the source.",
      outcome: "A working public live-scores platform built end to end: scraper, API, frontend and deployment on Render's free tier.",
      links: [["Live site", "https://wicketx.onrender.com"], ["GitHub", "https://github.com/adityapandey187/wicketx-cricket"]],
    },
    techpath: {
      title: "TechPath — tech learning platform",
      overview: "A learning platform for tech students, live at techpath-mu.vercel.app: roadmaps, careers, project ideas, resources and an AI assistant.",
      problem: "Students picking a tech path get scattered advice. TechPath puts roadmaps, careers and project ideas in one place, with an assistant to answer questions.",
      approach: "A React and TypeScript single-page app built with Vite and deployed on Vercel, with accounts and saved progress through Supabase. The assistant, PathAI, calls the Google Gemini API from a serverless function so the key stays server-side.",
      design: "A dashboard-style layout with top navigation for Roadmaps, Careers, Projects, Resources and the AI assistant, plus a personal dashboard.",
      tech: ["React", "TypeScript", "Vite", "Supabase", "Google Gemini API", "Vercel"],
      features: [
        "102 learning roadmaps with topics, practice and free resources",
        "Career pages with India salary ranges",
        "Project ideas and curated free resources",
        "PathAI, an AI assistant that knows your progress",
        "Accounts with progress tracking and a dashboard",
      ],
      challenges: "Structuring a large amount of roadmap and career content so it stays navigable, and wiring accounts so progress follows the user across devices.",
      outcome: "A live platform with sign-up, saved progress and an AI assistant. One known limitation: deep links such as opening a roadmap URL directly return a 404 because the deployment is missing a single-page-app rewrite rule.",
      links: [["Live site", "https://techpath-mu.vercel.app"]],
    },
    portfolio: {
      title: "This portfolio — rebuilt from scratch",
      overview: "The site you're reading. A single page with scroll motion, tilt cards and a case-study reader, built with hand-written HTML, CSS and JavaScript and hosted on GitHub Pages.",
      problem: "The previous version leaned on a framework and a component library for what is, in the end, one scrolling page. That cost bundle size on a phone and made every design change slower than it needed to be.",
      approach: "No framework and no build step: semantic HTML, one stylesheet and one small script, served straight from GitHub Pages. Motion uses CSS transitions plus a little JavaScript for scroll reveals, pointer tilt and a canvas particle field in the hero.",
      design: "A warm, restrained palette: deep espresso, ivory type and a single champagne accent, with one italic serif for contrast. Cards, thin borders and generous spacing instead of gradients everywhere.",
      tech: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
      features: [
        "Scroll reveals, tilt cards and a pointer-tracked spotlight",
        "A canvas particle field that pauses when it's off-screen",
        "A ribbed lenticular lens on the showcase and portrait: sweep to slide a closer layer into place",
        "Case-study reader with hash links you can share",
        "Keyboard support, focus states and a reduced-motion path",
        "No framework, no build step, nothing to hydrate",
      ],
      challenges: "Keeping the motion smooth on a mid-range phone: every effect runs on transform and opacity, the particle count scales with the viewport, and all of it switches off under prefers-reduced-motion.",
      outcome: "A page that loads fast, works with the keyboard, and still looks considered on a 390px screen.",
      links: [["GitHub", "https://github.com/adityapandey187/my-portfolio"]],
    },
  };

  const caseEl = $("#case");
  const caseBody = $("#caseBody");
  const caseClose = $("#caseClose");
  let lastFocus = null;

  const renderCase = (slug) => {
    const data = caseStudies[slug];
    if (!data || !caseBody) return false;
    const block = (label, text) => text ? `<h3>${label}</h3><p>${text}</p>` : "";
    caseBody.innerHTML = `
      <p class="case-kicker">Case study</p>
      <h2 id="caseTitle">${data.title}</h2>
      ${block("Overview", data.overview)}
      ${block("The problem", data.problem)}
      ${block("How I built it", data.approach)}
      ${block("Design", data.design)}
      <h3>Stack</h3>
      <ul class="tags">${data.tech.map((t) => `<li>${t}</li>`).join("")}</ul>
      <h3>What it does</h3>
      <ul>${data.features.map((f) => `<li>${f}</li>`).join("")}</ul>
      ${block("What was hard", data.challenges)}
      ${block("Outcome", data.outcome)}
      <div class="case-links">
        ${data.links.map(([label, href]) => `<a class="link-u" href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`).join("")}
      </div>`;
    return true;
  };

  const openCase = (slug, push = true) => {
    if (!renderCase(slug) || !caseEl) return;
    lastFocus = document.activeElement;
    caseEl.hidden = false;
    caseEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("case-open");
    if (push) history.pushState({ case: slug }, "", `#/case-studies/${slug}`);
    caseClose?.focus();
    if (caseEl) caseEl.querySelector(".case-panel").scrollTop = 0;
  };

  const closeCase = (push = true) => {
    if (!caseEl || caseEl.hidden) return;
    caseEl.hidden = true;
    caseEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("case-open");
    if (push) history.pushState({}, "", "#work");
    if (lastFocus instanceof HTMLElement) lastFocus.focus();
  };

  const syncFromHash = () => {
    const match = window.location.hash.match(/^#\/case-studies\/([a-z-]+)$/);
    if (match && caseStudies[match[1]]) openCase(match[1], false);
    else closeCase(false);
  };

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#/case-studies/"]');
    if (!link) return;
    e.preventDefault();
    const slug = link.getAttribute("href").split("/").pop();
    openCase(slug);
  });
  caseClose?.addEventListener("click", () => closeCase());
  caseEl?.addEventListener("click", (e) => { if (e.target === caseEl) closeCase(); });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && caseEl && !caseEl.hidden) closeCase();
  });
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  /* ---------- in-page anchors (with drawer + case handling) ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href === "#" || href.startsWith("#/")) return;
    const id = href.slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    if (caseEl && !caseEl.hidden) closeCase(false);
    setDrawer(false);
    history.pushState({}, "", href);
    scrollToId(id);
  });

  /* ---------- contact form ---------- */
  const form = $("#inquiry");
  const status = $("#formStatus");
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const INBOX = "adityapandey451807@gmail.com";

  const setError = (name, msg) => {
    const field = form?.querySelector(`[data-err="${name}"]`);
    const wrap = field?.closest(".field");
    if (field) field.textContent = msg || "";
    wrap?.classList.toggle("invalid", Boolean(msg));
  };

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = {
      name: $("#f-name").value.trim(),
      email: $("#f-email").value.trim(),
      type: $("#f-type").value,
      budget: $("#f-budget").value,
      message: $("#f-msg").value.trim(),
      company: $("#f-company").value,
    };
    if (data.company) return; // honeypot

    const errors = {};
    if (!data.name) errors.name = "Please enter your name.";
    if (!data.email) errors.email = "Please enter your email address.";
    else if (!emailRe.test(data.email)) errors.email = "That doesn't look like a valid email address.";
    if (!data.type) errors.type = "Please choose a project type.";
    if (!data.budget) errors.budget = "Please choose a budget range.";
    if (!data.message) errors.message = "Please describe your project in a few words.";

    ["name", "email", "type", "budget", "message"].forEach((k) => setError(k, errors[k]));
    if (Object.keys(errors).length) {
      const first = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
      first?.focus();
      return;
    }

    const subject = encodeURIComponent(`Project inquiry: ${data.type} — ${data.name}`);
    const body = encodeURIComponent(
      `Project type: ${data.type}\nEstimated budget: ${data.budget}\n\n${data.message}\n\n— ${data.name} (${data.email})`
    );
    if (status) status.textContent = "Opening your email app with the message filled in…";
    window.setTimeout(() => {
      window.location.href = `mailto:${INBOX}?subject=${subject}&body=${body}`;
      if (status) status.textContent = "Your email app should be open. Press send there to deliver the message.";
    }, 220);
  });

  form?.addEventListener("input", (e) => {
    const name = e.target.getAttribute("name");
    if (name) setError(name, "");
    if (status) status.textContent = "";
  });
})();

/* =========================================================
   Lenticular lens + showcase carousel + scroll band
   Original implementation. No third-party component code.
   ========================================================= */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (t) => t * t * (3 - 2 * t);

  const aspectCache = new Map();
  const loadAspect = (src) =>
    new Promise((resolve) => {
      if (aspectCache.has(src)) return resolve(aspectCache.get(src));
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const a = (img.naturalWidth || 16) / (img.naturalHeight || 10);
        aspectCache.set(src, a);
        resolve(a);
      };
      img.onerror = () => {
        aspectCache.set(src, 16 / 10);
        resolve(16 / 10);
      };
      img.src = src;
    });

  class Lens {
    constructor(root) {
      this.root = root;
      this.layerA = root.querySelector(".lens-layer.a");
      this.layerB = root.querySelector(".lens-layer.b");
      this.foil = root.querySelector(".lens-foil");
      this.src = root.dataset.src;
      this.zoom = parseFloat(root.dataset.zoom || "1.18");
      this.fx = parseFloat(root.dataset.fx || "0.5");
      this.fy = parseFloat(root.dataset.fy || "0.5");
      this.filterB = root.dataset.filterB || "";
      this.aspect = 16 / 10;
      this.n = 0;
      this.builtW = 0;
      this.builtH = 0;
      this.ribsA = [];
      this.ribsB = [];
      this.sweep = 0.5;
      this.target = 0.5;
      this.lastInput = -1e9;
      this.raf = null;
      this.visible = true;
      this.dragging = false;
      this.built = false;
      if (!this.layerA || !this.src) return;
      loadAspect(this.src).then((a) => {
        this.aspect = a;
        this.build();
      });
      this.bind();
      this.watch();
    }

    bind() {
      const el = this.root;
      el.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch" && !this.dragging) return;
          const r = el.getBoundingClientRect();
          if (!r.width) return;
          this.target = clamp((e.clientX - r.left) / r.width, 0.02, 0.98);
          this.lastInput = performance.now();
          this.start();
        },
        { passive: true }
      );
      el.addEventListener(
        "pointerdown",
        (e) => {
          if (e.pointerType === "mouse") return;
          this.dragging = true;
          this.lastInput = performance.now();
          this.start();
        },
        { passive: true }
      );
      const stop = () => {
        this.dragging = false;
        this.lastInput = performance.now();
      };
      el.addEventListener("pointerup", stop, { passive: true });
      el.addEventListener("pointercancel", stop, { passive: true });
      el.addEventListener(
        "pointerleave",
        (e) => {
          if (e.pointerType === "mouse") this.lastInput = performance.now() - 2600;
        },
        { passive: true }
      );
    }

    watch() {
      if (!("IntersectionObserver" in window)) return;
      new IntersectionObserver(
        (entries) => {
          this.visible = entries[0].isIntersecting;
          if (this.visible) this.start();
          else this.stop();
        },
        { threshold: 0.05 }
      ).observe(this.root);
    }

    build() {
      const W = this.root.clientWidth;
      const H = this.root.clientHeight;
      if (!W || !H) return;
      const n = W < 520 ? 28 : W < 900 ? 40 : 64;
      if (this.built && this.n === n && Math.abs(this.builtW - W) < 1 && Math.abs(this.builtH - H) < 1) {
        this.render(true);
        return;
      }
      this.n = n;
      this.builtW = W;
      this.builtH = H;
      const ribW = W / n;
      const bgWA = Math.max(W, H * this.aspect);
      const bgHA = bgWA / this.aspect;
      const bgWB = bgWA * this.zoom;
      const bgHB = bgWB / this.aspect;
      const fragA = document.createDocumentFragment();
      const fragB = document.createDocumentFragment();
      this.ribsA = [];
      this.ribsB = [];
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n;

        const a = document.createElement("div");
        a.className = "rib";
        a.style.backgroundImage = `url("${this.src}")`;
        a.style.backgroundSize = `${bgWA.toFixed(2)}px ${bgHA.toFixed(2)}px`;
        const ax = -(c * bgWA - ribW / 2);
        const ay = bgHA > H ? (H - bgHA) / 2 : 0;
        a.style.backgroundPosition = `${ax.toFixed(2)}px ${ay.toFixed(2)}px`;
        fragA.appendChild(a);
        this.ribsA.push(a);

        if (reduceMotion || !this.layerB) continue;
        const b = document.createElement("div");
        b.className = "rib";
        b.style.backgroundImage = `url("${this.src}")`;
        b.style.backgroundSize = `${bgWB.toFixed(2)}px ${bgHB.toFixed(2)}px`;
        // layer B is the same framing, magnified about the visible centre,
        // so the sweep reads as a lens shifting focus, not a second image.
        const xf = 0.5 + (c - 0.5) / this.zoom;
        let bx = -(xf * bgWB - ribW / 2);
        bx = clamp(bx, -(bgWB - ribW), 0);
        const yfA = bgHA > H ? H / 2 / bgHA : 0.5;
        let by = -(yfA * bgHB - H / 2);
        by = bgHB > H ? clamp(by, -(bgHB - H), 0) : (H - bgHB) / 2;
        b.style.backgroundPosition = `${bx.toFixed(2)}px ${by.toFixed(2)}px`;
        if (this.filterB) b.style.filter = this.filterB;
        fragB.appendChild(b);
        this.ribsB.push(b);
      }
      this.layerA.replaceChildren(fragA);
      if (this.layerB) this.layerB.replaceChildren(fragB);
      this.built = true;
      this.render(true);
    }

    render() {
      const s = this.sweep;
      const n = this.n;
      const band = 0.11;
      for (let i = 0; i < n; i++) {
        const b = this.ribsB[i];
        if (!b) continue;
        const c = (i + 0.5) / n;
        const d = Math.abs(c - s);
        const f = d < band ? smooth(1 - d / band) : 0;
        b.style.opacity = (f * 0.85).toFixed(3);
        b.style.transform = `translateX(${((c - s) * 6).toFixed(2)}px)`;
      }
      if (this.foil) this.foil.style.setProperty("--foil", `${(s * 100).toFixed(2)}%`);
    }

    step() {
      this.raf = null;
      if (!this.visible || document.hidden) return;
      const now = performance.now();
      const idle = now - this.lastInput > 2400;
      if (idle && !reduceMotion) {
        this.target = 0.5 + 0.42 * Math.sin(now / 2200);
      }
      const delta = this.target - this.sweep;
      this.sweep += delta * 0.12;
      this.render();
      if (idle || Math.abs(delta) > 0.0015) this.raf = requestAnimationFrame(() => this.step());
    }

    start() {
      if (reduceMotion) return;
      if (!this.raf) this.raf = requestAnimationFrame(() => this.step());
    }

    stop() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    refresh() {
      this.build();
      this.start();
    }
  }

  const lenses = [];
  document.querySelectorAll(".lens").forEach((root) => lenses.push(new Lens(root)));

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => lenses.forEach((l) => l.refresh()), 200);
  });

  /* ---------- showcase carousel ---------- */
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll(".lens-slide"));
    const dots = Array.from(carousel.querySelectorAll(".lens-dot"));
    const counter = carousel.querySelector(".lens-count");
    const prev = carousel.querySelector('[data-lens-prev]');
    const next = carousel.querySelector('[data-lens-next]');
    let index = 0;
    let timer = null;
    let locked = false;
    let inView = true;

    const pad = (v) => String(v).padStart(2, "0");

    const show = (i, fromUser) => {
      if (!slides.length) return;
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        const active = k === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === index)));
      if (counter) counter.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
      if (fromUser) locked = true;
    };

    const schedule = () => {
      clearInterval(timer);
      if (reduceMotion || locked) return;
      timer = setInterval(() => {
        if (!inView || document.hidden) return;
        show(index + 1);
      }, 6800);
    };

    prev?.addEventListener("click", () => {
      show(index - 1, true);
      schedule();
    });
    next?.addEventListener("click", () => {
      show(index + 1, true);
      schedule();
    });
    dots.forEach((d, k) =>
      d.addEventListener("click", () => {
        show(k, true);
        schedule();
      })
    );
    carousel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        show(index + 1, true);
        schedule();
        e.preventDefault();
      }
      if (e.key === "ArrowLeft") {
        show(index - 1, true);
        schedule();
        e.preventDefault();
      }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
        },
        { threshold: 0.15 }
      ).observe(carousel);
    }
    show(0);
    schedule();
  }

  /* ---------- scroll-linked kinetic band ---------- */
  const kinetic = document.querySelector(".kinetic");
  const track = kinetic?.querySelector(".kinetic-track");
  if (kinetic && track && !reduceMotion) {
    let queued = false;
    const update = () => {
      queued = false;
      const rect = kinetic.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
      track.style.setProperty("--kx", ((1 - 2 * p) * 150).toFixed(1));
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }
})();
