/* ============================================================
   Ops Console — interactions
   Boot sequence · live Belfast clock · scroll reveal · progress · nav
   No dependencies. Respects prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- 1. Boot sequence (signature) -------------------------- */
  var boot = document.getElementById("boot");
  var bootlog = document.getElementById("bootlog");
  // Play only once per browser session, and never under reduced-motion.
  var seenBoot = false;
  try { seenBoot = sessionStorage.getItem("booted") === "1"; } catch (e) {}

  if (boot) {
    if (reduceMotion || seenBoot) {
      boot.parentNode.removeChild(boot);
    } else {
      runBoot();
    }
  }

  function runBoot() {
    var lines = [
      "> shane@belfast: initialising profile…",
      "> mounting /about /work /homelab /experience … <span class='ok'>ok</span>",
      "> loading services [<span class='pri'>6</span>] … <span class='ok'>ok</span>",
      "> establishing uplink … <span class='ok'>ok</span>",
      "> status: <span class='ok'>ready</span>"
    ];
    var i = 0;
    function next() {
      if (i >= lines.length) {
        setTimeout(function () {
          boot.classList.add("done");
          setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 480);
        }, 320);
        return;
      }
      var el = document.createElement("div");
      el.className = "ln";
      el.innerHTML = lines[i];
      bootlog.appendChild(el);
      // force reflow then show for a fade-in
      void el.offsetWidth;
      el.classList.add("show");
      i++;
      setTimeout(next, 230);
    }
    try { sessionStorage.setItem("booted", "1"); } catch (e) {}
    next();
  }

  /* ---- 2. Live Belfast clock --------------------------------- */
  var clockEl = document.getElementById("clock");
  var panelTime = document.getElementById("paneltime");
  function fmtBelfast() {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
      }).format(new Date());
    } catch (e) {
      return new Date().toTimeString().slice(0, 8);
    }
  }
  function tick() {
    var t = fmtBelfast();
    if (clockEl) clockEl.innerHTML = '<span class="dot">●</span> ' + t + " BELFAST";
    if (panelTime) panelTime.textContent = t;
  }
  tick();
  setInterval(tick, 1000);

  /* ---- 3. Scroll progress bar -------------------------------- */
  var bar = document.getElementById("progress");
  function updateProgress() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = pct + "%";
  }

  /* ---- 4. Reveal-on-scroll ----------------------------------- */
  var revealEls = document.querySelectorAll(".reveal, .stagger");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---- 4b. Mobile nav toggle ----------------------------------
     Independent of the active-section highlighting below: this only
     toggles the "open" class / aria-expanded state, it never touches
     the "active" class those links get, so the two features don't fight. */
  var navToggle = document.getElementById("navtoggle");
  var navList = document.getElementById("navlist");
  if (navToggle && navList) {
    navToggle.addEventListener("click", function () {
      var willOpen = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(willOpen));
      navList.classList.toggle("open", willOpen);
    });
    // Close the menu once a link is chosen, so the dropdown doesn't linger.
    navList.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navToggle.setAttribute("aria-expanded", "false");
        navList.classList.remove("open");
      }
    });
  }

  /* ---- 5. Active-section nav --------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("nav a"));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  function updateActiveNav() {
    var pos = window.scrollY + 110;
    var current = sections[0];
    sections.forEach(function (sec) { if (sec.offsetTop <= pos) current = sec; });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", current && a.getAttribute("href") === "#" + current.id);
    });
  }

  /* ---- 6. rAF-throttled scroll ------------------------------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateProgress(); updateActiveNav(); ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateProgress();
  updateActiveNav();
})();
