/* ATLAS — animations de tout le site.
   - fine barre de progression de lecture sous l'en-tête ;
   - contenus qui apparaissent au défilement (blocs, puis cartes et listes en cascade) ;
   (V4 : apparitions en fondu court, sans montée mot par mot, sans chiffres
   qui défilent ni boutons aimantés, pour supprimer tout effet de tremblement.)
   Rien n'est masqué sans JavaScript ; tout est désactivé si le mouvement est réduit. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const main = document.querySelector("main");
  if (!main) return;
  const HERO = ".page-hero, .hero, .school-hero";

  /* ---------- Barre de progression de lecture ---------- */
  const bar = document.createElement("div");
  bar.className = "read-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let barRaf = 0;
  const setBar = () => {
    barRaf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener("scroll", () => { if (!barRaf) barRaf = requestAnimationFrame(setBar); }, { passive: true });
  addEventListener("resize", setBar, { passive: true });
  setBar();

  /* ---------- Apparition au défilement ---------- */
  // Les éléments qui entrent ensemble dans l'écran forment une vague : le décalage
  // est calculé au moment de l'apparition (et non selon la position dans la liste),
  // pour qu'aucune carte n'arrive en retard quand on fait défiler vite.
  const io = new IntersectionObserver((entries) => {
    const batch = entries.filter((en) => en.isIntersecting)
      .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left));
    batch.forEach((en, i) => {
      const el = en.target;
      io.unobserve(el);
      el.style.setProperty("--m-i", Math.min(i, 6));
      requestAnimationFrame(() => el.classList.add("is-in"));
      // une fois arrivé, l'élément retrouve ses styles et transitions d'origine
      let done = false;
      const clean = () => {
        if (done) return;
        done = true;
        el.classList.remove("m-r", "is-in");
        el.style.removeProperty("--m-i");
      };
      el.addEventListener("transitionend", (e) => { if (e.target === el && e.propertyName === "translate") clean(); });
      setTimeout(clean, 1000 + Math.min(i, 6) * 50);
    });
  }, { rootMargin: "0px 0px -3% 0px", threshold: 0 });

  const SKIP = "script, style, template, [hidden], .sr-only, .hero-compass, canvas, .load-more, .q-head, .quiz *";
  const STAGGER_SEL = ".cards-grid, .dir-grid, .fav-grid, .school-strip, .r-list, .grid-cards, .types-grid, .top-list, .stamps, .kpis, .paths, .badges, .subtests, .steps, .dash-grid, .sector-grid, .loc-list, .score-marks";

  function tag(el, i = 0) {
    if (el.nodeType !== 1 || el.matches(SKIP) || el.classList.contains("m-r")) return;
    el.classList.add("m-r");
    io.observe(el);
  }
  function isStagger(el) {
    if (el.matches(STAGGER_SEL)) return true;
    if (el.children.length < 3 || el.children.length > 60) return false;
    const d = getComputedStyle(el).display;
    return d === "grid" || (d === "flex" && getComputedStyle(el).flexWrap === "wrap");
  }
  function scanBlock(el) {
    if (el.nodeType !== 1 || el.matches(SKIP)) return;
    if (isStagger(el)) {
      el.setAttribute("data-m-stagger", "");
      [...el.children].forEach((c, i) => tag(c, i));
    } else if (el.matches(".article, .article__body, .split, .catalog, .catalog__main")) {
      [...el.children].forEach(scanBlock);
    } else {
      tag(el);
    }
  }
  main.querySelectorAll("section").forEach((sec) => {
    if (sec.matches(HERO) || sec.closest(HERO) || sec.matches(".quiz")) return;
    sec.querySelectorAll(":scope > .wrap").forEach((w) => [...w.children].forEach(scanBlock));
  });
  // listes déjà marquées dans les grilles dynamiques (catalogue, annuaire…)
  STAGGER_SEL.split(",").forEach((s) => main.querySelectorAll(s.trim()).forEach((g) => {
    if (g.closest(HERO) || g.hasAttribute("data-m-stagger")) return;
    g.setAttribute("data-m-stagger", "");
    [...g.children].forEach((c, i) => tag(c, i));
  }));

  // contenus ajoutés plus tard (filtres, « afficher plus », résultats du questionnaire)
  new MutationObserver((muts) => {
    const fresh = new Map();
    muts.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      const parent = n.parentElement;
      if (parent && (parent.hasAttribute("data-m-stagger") || parent.matches(STAGGER_SEL))) {
        parent.setAttribute("data-m-stagger", "");
        fresh.set(parent, (fresh.get(parent) || 0) + 1);
        tag(n, fresh.get(parent) - 1);
      }
      n.querySelectorAll && n.querySelectorAll(STAGGER_SEL).forEach((g) => {
        g.setAttribute("data-m-stagger", "");
        [...g.children].forEach((c, i) => tag(c, i));
      });
    }));
  }).observe(main, { childList: true, subtree: true });

  /* ---------- Titres mot par mot ---------- */
  function splitWords(h) {
    if (h.hasAttribute("data-m-words") || h.closest(HERO) || h.closest(".quiz, .book, .modal")) return;
    const frag = document.createDocumentFragment();
    let i = 0;
    const wrap = (node) => {
      const w = document.createElement("span");
      w.className = "m-w";
      const inner = document.createElement("span");
      inner.style.setProperty("--w", i++);
      inner.appendChild(node);
      w.appendChild(inner);
      return w;
    };
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(part) : wrap(document.createTextNode(part)));
        });
      } else if (n.nodeType === 1 && !n.matches("button, a, input")) {
        frag.appendChild(wrap(n));
      } else {
        frag.appendChild(n);
      }
    });
    h.textContent = "";
    h.appendChild(frag);
    h.setAttribute("data-m-words", "");
    const hio = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      hio.disconnect();
      h.classList.add("m-words-in");
      setTimeout(() => h.classList.add("m-words-done"), 900 + i * 60);
    }, { rootMargin: "0px 0px -8% 0px" });
    hio.observe(h);
  }
  // V4 : la montée mot par mot des titres est désactivée (effet de tremblement) ;
  // les titres apparaissent en fondu avec leur bloc.
  void splitWords;

  /* ---------- Chiffres clés (désactivé en V4 : la largeur variable faisait trembler la ligne) ---------- */
  void countUp;
  const NUM_SEL = ".kpis strong, .big, .num, .dash-grid strong, .badges strong";
  function countUp(root) {
    const els = root.matches(NUM_SEL) ? [root] : [...root.querySelectorAll(NUM_SEL)];
    els.forEach((el) => {
      if (el.dataset.mCounted || el.children.length) return;
      const raw = el.textContent.trim();
      const m = raw.match(/^(\D{0,3})(\d{1,3}(?:[\s  ]\d{3})*|\d{1,5})(\D{0,12})$/);
      if (!m) return;
      const target = parseInt(m[2].replace(/\D/g, ""), 10);
      if (!target || target < 3) return;
      el.dataset.mCounted = "1";
      const fmt = (v) => m[1] + (target >= 1000 ? v.toLocaleString("fr-FR") : String(v)) + m[3];
      const t0 = performance.now(), dur = Math.min(1400, 600 + target * 8);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* V4 : boutons aimantés retirés (le bouton bougeait sous le curseur). */
})();
