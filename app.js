// AURON install guide: starfield + orb, section nav, copy buttons, step progress, active step in sidebar, image zoom.
(function () {
  "use strict";
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };


  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Starfield background
  (function () {
    var c = document.getElementById("stars"); if (!c || !c.getContext) return;
    var x = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), w, h, stars = [];
    function size() {
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      var n = Math.round(innerWidth * innerHeight / 3600); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.1 + .25) * dpr, a: Math.random() * .7 + .15, t: Math.random() * 6.28, s: Math.random() * .02 + .004, v: (Math.random() * .08 + .02) * dpr });
    }
    function draw() {
      x.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i]; s.t += s.s; if (!reduce) { s.y -= s.v; if (s.y < 0) s.y = h; }
        x.globalAlpha = s.a * (.6 + .4 * Math.sin(s.t));
        x.fillStyle = i % 9 === 0 ? "#7ff7ff" : "#ffffff";
        x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(draw);
    }
    size(); addEventListener("resize", size); draw();
  })();

  // Hero orb: a breathing particle sphere wrapped in orbit rings
  (function () {
    var c = document.getElementById("orb"); if (!c || !c.getContext) return;
    var x = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), S, N = 1400, pts = [];
    var g = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    var rings = [[.2, .3, 1.32], [1.1, -.4, 1.22], [-.7, .9, 1.4], [.5, 1.6, 1.15], [1.5, .2, 1.28]];
    function size() { var b = c.getBoundingClientRect(); S = c.width = c.height = Math.round(b.width * dpr); }
    var t = 0, mx = 0, my = 0;
    addEventListener("pointermove", function (e) { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); });
    function draw() {
      t += .006;
      x.clearRect(0, 0, S, S);
      var cx = S / 2, cy = S / 2, R = S * .3;
      var ay = t + mx * .6, ax = .35 + my * .4, ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
      // outer halo circle
      x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = dpr;
      x.beginPath(); x.arc(cx, cy, S * .48, 0, 6.283); x.stroke();
      // particle shell, gently deformed into lobes
      for (var i = 0; i < N; i++) {
        var p = pts[i], k = 1 + .18 * Math.sin(3 * p[1] * Math.PI + t * 2) * Math.cos(2 * Math.atan2(p[2], p[0]) + t);
        var X = p[0] * k * 1.15, Y = p[1] * k * .82, Z = p[2] * k;
        var x1 = X * ca - Z * sa, z1 = X * sa + Z * ca, y1 = Y * cb - z1 * sb, z2 = Y * sb + z1 * cb;
        var d = (z2 + 1.4) / 2.8, px = cx + x1 * R, py = cy + y1 * R;
        x.fillStyle = "rgba(" + (190 + 65 * d | 0) + ",255,255," + (.14 + .78 * d * d).toFixed(3) + ")";
        x.fillRect(px, py, dpr * (.6 + d), dpr * (.6 + d));
      }
      // core glow
      var gr = x.createRadialGradient(cx, cy, 0, cx, cy, R * .9);
      gr.addColorStop(0, "rgba(0,240,255,.22)"); gr.addColorStop(1, "rgba(0,240,255,0)");
      x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, R * .9, 0, 6.283); x.fill();
      // orbit rings with travelling sparks
      for (var j = 0; j < rings.length; j++) {
        var rg = rings[j], rx = rg[0] + t * .25 * (j % 2 ? -1 : 1), rz = rg[1], rr = R * rg[2];
        var c1 = Math.cos(rx), s1 = Math.sin(rx), c2 = Math.cos(rz), s2 = Math.sin(rz);
        x.beginPath();
        for (var a = 0; a <= 64; a++) {
          var an = a / 64 * 6.283, X2 = Math.cos(an), Y2 = Math.sin(an) * .32;
          var yy = Y2 * c1, zz = Y2 * s1, xx = X2 * c2 - yy * s2; yy = X2 * s2 + yy * c2;
          a ? x.lineTo(cx + xx * rr, cy + yy * rr) : x.moveTo(cx + xx * rr, cy + yy * rr);
        }
        x.strokeStyle = "rgba(220,250,255,.16)"; x.lineWidth = dpr * .8; x.stroke();
        for (var q = 0; q < 2; q++) {
          var an2 = t * (1.2 + j * .15) + q * Math.PI + j, X3 = Math.cos(an2), Y3 = Math.sin(an2) * .32;
          var y3 = Y3 * c1, x3 = X3 * c2 - y3 * s2; y3 = X3 * s2 + y3 * c2;
          x.fillStyle = "#fff"; x.shadowColor = "#00f0ff"; x.shadowBlur = 12 * dpr;
          x.beginPath(); x.arc(cx + x3 * rr, cy + y3 * rr, 1.8 * dpr, 0, 6.283); x.fill(); x.shadowBlur = 0;
        }
      }
      if (!reduce) requestAnimationFrame(draw);
    }
    size(); addEventListener("resize", size); draw();
  })();

  // Active section in the top nav and the right rail
  var secs = Array.prototype.slice.call(document.querySelectorAll("[data-sec]"));
  function markSection() {
    var cur = secs[0].getAttribute("data-sec"), line = innerHeight * .4;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < line) cur = s.getAttribute("data-sec"); });
    document.querySelectorAll("[data-nav]").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === cur); });
    document.querySelectorAll("[data-rail]").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-rail") === cur); });
  }
  addEventListener("scroll", markSection, { passive: true }); markSection();

  // Fade sections in as they scroll into view
  if ("IntersectionObserver" in window && !reduce) {
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".panel, .card, .step, .res-card").forEach(function (el) { el.classList.add("reveal"); rv.observe(el); });
  }

  // Windows / macOS switch
  function setOS(o) {
    root.dataset.os = o;
    document.querySelectorAll("[data-os-pick]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-os-pick") === o)); });
  }
  setOS(root.dataset.os === "mac" ? "mac" : "win");
  document.querySelectorAll("[data-os-pick]").forEach(function (b) {
    b.addEventListener("click", function () { var o = b.getAttribute("data-os-pick"); setOS(o); store.set("auron-os", o); });
  });

  // Copy buttons
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.querySelectorAll("pre > code").forEach(function (code) {
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "copy-btn"; btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy command");
    btn.addEventListener("click", function () {
      var text = code.textContent.replace(/\n$/, "");
      var done = function () {
        btn.textContent = "Copied ✓"; btn.classList.add("done");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
    code.parentElement.appendChild(btn);
  });

  // Progress ("I finished this step")
  var boxes = Array.prototype.slice.call(document.querySelectorAll("input[data-done]"));
  var total = boxes.length;
  var saved = {};
  try { saved = JSON.parse(store.get("auron-progress") || "{}") || {}; } catch (e) {}
  function render() {
    var n = 0;
    boxes.forEach(function (b) {
      var id = b.getAttribute("data-done");
      var sec = document.getElementById("step-" + id);
      var link = document.querySelector('.toc a[href="#step-' + id + '"]');
      if (sec) sec.classList.toggle("is-done", b.checked);
      if (link) link.classList.toggle("done", b.checked);
      if (b.checked) n++;
    });
    document.getElementById("progressFill").style.width = (n / total * 100) + "%";
    document.getElementById("progressLabel").textContent = n + " of " + total + " done";
    document.getElementById("celebrate").hidden = n !== total;
  }
  boxes.forEach(function (b) {
    b.checked = !!saved[b.getAttribute("data-done")];
    b.addEventListener("change", function () {
      saved[b.getAttribute("data-done")] = b.checked;
      store.set("auron-progress", JSON.stringify(saved));
      render();
    });
  });
  render();

  // Highlight the step on screen
  var links = {};
  document.querySelectorAll(".toc a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
          links[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { obs.observe(s); });
  }

  // Tap an image to see it bigger
  document.querySelectorAll("figure img").forEach(function (img) {
    img.addEventListener("click", function () {
      var o = document.createElement("div");
      o.className = "zoom"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", img.alt);
      var big = document.createElement("img"); big.src = img.src; big.alt = img.alt;
      o.appendChild(big);
      var close = function () { o.remove(); document.removeEventListener("keydown", esc); };
      var esc = function (e) { if (e.key === "Escape") close(); };
      o.addEventListener("click", close); document.addEventListener("keydown", esc);
      document.body.appendChild(o);
    });
  });

  // Resources: filter by file type, and a 3D preview that loads only when asked for
  var chips = document.querySelectorAll("[data-filter]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      document.querySelectorAll(".res-card").forEach(function (card) {
        card.hidden = f !== "all" && card.getAttribute("data-format") !== f;
      });
    });
  });
  var viewer = null;
  document.querySelectorAll("[data-preview]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".res-card");
      var opener = btn;
      viewer = viewer || import("./viewer.js");
      viewer.then(function (v) {
        v.open({
          url: card.getAttribute("data-model"),
          format: card.getAttribute("data-format"),
          name: card.getAttribute("data-name"),
          meta: card.querySelector(".res-kind").textContent + " · " + card.getAttribute("data-format").toUpperCase(),
          onClose: function () { opener.focus(); }
        });
      }, function () {
        viewer = null;
        location.href = card.getAttribute("data-model");   // no 3D support: just download it
      });
    });
  });

  // Links to a help answer (e.g. #sac) open it
  function openFromHash() {
    var id = location.hash.slice(1);
    var el = id && document.getElementById(id);
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView({ block: "start" }); }
  }
  window.addEventListener("hashchange", openFromHash);
  if (document.readyState === "complete") openFromHash(); else window.addEventListener("load", openFromHash);
})();
