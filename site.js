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
      const strength = el.classList.contains("portrait-frame") ? 3 : 2.6;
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
        const x = (e.clientX - r.left - r.width / 2) * 0.07;
        const y = (e.clientY - r.top - r.height / 2) * 0.10;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }, { passive: true });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .5s var(--ease)";
        el.style.transform = "";
        window.setTimeout(() => { el.style.transition = ""; }, 500);
      });
      // press feedback must survive the inline magnet transform
      el.addEventListener("pointerdown", () => {
        el.style.transition = "transform 140ms cubic-bezier(.23,1,.32,1)";
        el.style.transform = "scale(.985)";
      });
      const release = () => {
        el.style.transform = "";
        window.setTimeout(() => { el.style.transition = ""; }, 200);
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
    });
  }

  /* ---------- featured work: settle once, then drift with the page ---------- */
  const featured = document.querySelector(".work-card:first-child .work-media img");
  if (featured && !reduceMotion) {
    let drift = 0;
    let settle = 0;
    let raf = null;
    let seen = false;
    const render = () => {
      raf = null;
      const scale = (1.05 - 0.05 * settle).toFixed(4);
      featured.style.transform = `translate3d(0,${drift.toFixed(2)}px,0) scale(${scale})`;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(render); };
    const onFeaturedScroll = () => {
      const r = featured.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      drift = Math.max(-12, Math.min(12, -p * 22));
      if (!seen && r.top < vh * 0.92) {
        seen = true;
        const t0 = performance.now();
        const tick = (now) => {
          const raw = Math.min(1, (now - t0) / 900);
          settle = 1 - Math.pow(1 - raw, 3);
          queue();
          if (raw < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      queue();
    };
    window.addEventListener("scroll", onFeaturedScroll, { passive: true });
    window.addEventListener("resize", onFeaturedScroll);
    onFeaturedScroll();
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
