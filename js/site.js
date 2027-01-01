(function () {
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav-toggle");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setNavSolid() {
    if (!nav) return;
    nav.classList.toggle("is-solid", window.scrollY > 12 || nav.classList.contains("is-open"));
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
      document.body.style.overflow = open ? "hidden" : "";
      setNavSolid();
    });

    document.querySelectorAll(".site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
        document.body.style.overflow = "";
        setNavSolid();
      });
    });
  }

  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.22, rootMargin: "0px 0px -12% 0px" }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  }

  var parallaxItems = document.querySelectorAll(".hero-media, .panel-media, .chapter-media");
  var ticking = false;

  var innerPage = document.body.classList.contains("inner");
  var lastTransforms = [];

  function updateParallax() {
    ticking = false;
    if (reduceMotion) return;
    var vh = window.innerHeight || 1;
    if (innerPage) {
      var updates = [];
      parallaxItems.forEach(function (el, index) {
        var host = el.parentElement || el;
        var rect = host.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= vh) return;
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        var shift = Math.max(-22, Math.min(22, progress * 16));
        var transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
        if (lastTransforms[index] !== transform) {
          updates.push({ el: el, index: index, transform: transform });
        }
      });
      updates.forEach(function (update) {
        update.el.style.transform = update.transform;
        lastTransforms[update.index] = update.transform;
      });
      return;
    }
    parallaxItems.forEach(function (el) {
      var host = el.parentElement || el;
      var rect = host.getBoundingClientRect();
      var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      var shift = Math.max(-22, Math.min(22, progress * 16));
      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    });
  }

  function onScroll() {
    setNavSolid();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  setNavSolid();
  updateParallax();
})();
