/* Skill web: Faris in the centre, skills hanging on spring "threads".
   Nodes shoot out on load, sway, dodge the pointer, and swing back when dragged. */
(function () {
  "use strict";

  var root = document.getElementById("skillWeb");
  if (!root) return;

  var HUBS = [
    { id: "paid", en: "Paid media", ar: "الإعلانات المدفوعة",
      kids: [["Meta Ads"], ["TikTok Ads"], ["Snapchat Ads"], ["Google Ads"]] },
    { id: "data", en: "Tracking & data", ar: "التتبّع والبيانات",
      kids: [["AppsFlyer"], ["SKAN"], ["GA4 + GTM"], ["Meta CAPI"], ["Mixpanel"]] },
    { id: "ai", en: "AI agents", ar: "وكلاء الذكاء الاصطناعي",
      kids: [["Claude Code"], ["MCP servers", "خوادم MCP"], ["Voice agents", "وكلاء صوت"], ["RAG"]] },
    { id: "auto", en: "Automation", ar: "الأتمتة",
      kids: [["n8n"], ["Make"], ["WhatsApp flows", "مسارات واتساب"], ["CRM & outbound", "CRM وتواصل"]] },
    { id: "creative", en: "Creative & CRO", ar: "الإبداع والتحويل",
      kids: [["Creative testing", "اختبار الإعلانات"], ["Hooks & angles", "زوايا الرسائل"], ["Landing pages", "صفحات الهبوط"], ["Shopify"]] }
  ];

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var svg = root.querySelector("svg");
  var gRings = document.createElementNS(NS, "g");
  var gThreads = document.createElementNS(NS, "g");
  gRings.setAttribute("class", "web-rings");
  gThreads.setAttribute("class", "web-threads");
  svg.appendChild(gRings); svg.appendChild(gThreads);

  var nodes = [];   // {el, parent, hub, rest:{x,y}, p:{x,y}, v:{x,y}, w,h, path, delay, phase}
  var activeHub = null, W = 0, H = 0, cx = 0, cy = 0, t0 = performance.now();
  var ringPaths = [];

  function lang() { return document.documentElement.lang === "ar" ? "ar" : "en"; }

  function makeNode(text, cls, parent, hub, i) {
    var el = document.createElement(cls === "hub" ? "button" : "span");
    el.className = "web-node web-" + cls;
    if (cls === "hub") { el.type = "button"; el.setAttribute("aria-pressed", "false"); }
    el.textContent = text;
    root.appendChild(el);
    var path = document.createElementNS(NS, "path");
    path.setAttribute("class", "thread thread-" + cls);
    gThreads.appendChild(path);
    var n = { el: el, cls: cls, parent: parent, hub: hub, rest: { x: 0, y: 0 }, p: { x: 0, y: 0 }, v: { x: 0, y: 0 },
      w: 0, h: 0, path: path, delay: i * 70, phase: Math.random() * 6.28, born: false, drag: false };
    nodes.push(n);
    return n;
  }

  HUBS.forEach(function (h, hi) {
    var hub = makeNode(h.en, "hub", null, h, hi);
    h.node = hub;
    h.kidNodes = h.kids.map(function (k, ki) {
      var n = makeNode(k[0], "kid", hub, h, 5 + hi * 4 + ki);
      n.label = k; return n;
    });
    // keyboard activation; pointer taps are handled in pointerup (pointer capture retargets clicks)
    hub.el.addEventListener("click", function (e) { if (e.detail === 0) toggleHub(h); });
  });

  for (var r = 0; r < 3; r++) {
    var rp = document.createElementNS(NS, "path");
    gRings.appendChild(rp); ringPaths.push(rp);
  }

  function setLabels() {
    var l = lang();
    HUBS.forEach(function (h) {
      h.node.el.textContent = h[l];
      h.kidNodes.forEach(function (n) { n.el.textContent = l === "ar" && n.label[1] ? n.label[1] : n.label[0]; });
    });
    measure(); layout();
  }

  function toggleHub(h) {
    setActive(activeHub === h ? null : h, true);
    (window.dataLayer = window.dataLayer || []).push({ event: "skill_web_hub", hub: h.id });
  }

  var small = false;
  function setActive(h, manual) {
    if (!h && small) h = HUBS[0];
    activeHub = h;
    if (manual) userPicked = true;
    root.classList.toggle("has-active", !!h);
    HUBS.forEach(function (x) {
      var on = x === h;
      x.node.el.classList.toggle("is-on", on);
      x.node.el.setAttribute("aria-pressed", on ? "true" : "false");
      x.kidNodes.forEach(function (n) {
        n.el.classList.toggle("is-on", on); n.path.classList.toggle("is-on", on);
        n.hidden = small && !on;
        n.el.classList.toggle("is-hidden", n.hidden); n.path.classList.toggle("is-hidden", n.hidden);
      });
      x.node.path.classList.toggle("is-on", on);
    });
  }

  function measure() {
    nodes.forEach(function (n) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
  }

  // Rest positions on an ellipse: hubs on the inner ring, their skills fanned out on the outer ring
  function layout() {
    W = root.clientWidth; H = root.clientHeight; cx = W / 2; cy = H / 2;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var wasSmall = small;
    small = W < 520;
    root.classList.toggle("is-small", small);
    if (small !== wasSmall) setActive(activeHub, false);
    var rhx = W * (small ? .27 : .25), rhy = H * (small ? .27 : .26);
    var rkx = W * .47, rky = H * .46;
    HUBS.forEach(function (h, i) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / HUBS.length) + .25;
      h.angle = a;
      h.node.rest = { x: cx + Math.cos(a) * rhx, y: cy + Math.sin(a) * rhy };
      var k = h.kidNodes.length, spread = small ? 1.5 : 1.0;
      h.kidNodes.forEach(function (n, j) {
        var b = a + (k === 1 ? 0 : (j / (k - 1) - .5) * spread);
        var rr = j % 2 ? 1 : .84;   // stagger so neighbouring labels don't collide
        n.rest = { x: cx + Math.cos(b) * rkx * rr, y: cy + Math.sin(b) * rky * rr };
      });
    });
    // keep every label fully inside the frame
    nodes.forEach(function (n) {
      var hw = n.w / 2 + 4, hh = n.h / 2 + 4;
      n.rest.x = Math.max(hw, Math.min(W - hw, n.rest.x));
      n.rest.y = Math.max(hh, Math.min(H - hh, n.rest.y));
    });
    nodes.forEach(function (n) {
      if (!n.born || reduce) { n.p.x = reduce ? n.rest.x : cx; n.p.y = reduce ? n.rest.y : cy; }
    });
  }

  // pointer: nodes dodge it; dragging pulls a node on its thread
  var pointer = { x: -9999, y: -9999 }, dragged = null;
  function local(e) { var b = root.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  root.addEventListener("pointermove", function (e) {
    var prev = pointer;
    pointer = local(e);
    if (dragged) {
      dragged.moved += Math.abs(pointer.x - prev.x) + Math.abs(pointer.y - prev.y);
      dragged.p.x = pointer.x; dragged.p.y = pointer.y;
    }
  });
  root.addEventListener("pointerleave", function () { pointer = { x: -9999, y: -9999 }; });
  root.addEventListener("pointerdown", function (e) {
    var el = e.target.closest(".web-node");
    if (!el) return;
    dragged = nodes.filter(function (n) { return n.el === el; })[0];
    dragged.drag = true; dragged.moved = 0;
    pointer = local(e);
    root.setPointerCapture(e.pointerId);
  });
  function release() { if (dragged) { dragged.drag = false; dragged = null; } }
  root.addEventListener("pointerup", function () {
    if (dragged && dragged.cls === "hub" && dragged.moved < 30) toggleHub(dragged.hub);
    release();
  });
  root.addEventListener("pointercancel", release);

  function thread(path, a, b, n) {
    // a sagging thread: control point below the midpoint, pushed sideways by the node's velocity
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var len = Math.hypot(b.x - a.x, b.y - a.y);
    var sag = Math.min(18, len * .06);
    var qx = mx - n.v.x * 3, qy = my + sag - n.v.y * 3;
    path.setAttribute("d", "M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + "Q" + qx.toFixed(1) + " " + qy.toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
  }

  function rings() {
    // spider-web spiral: points along each centre→hub spoke joined by inward-bowed arcs
    [.42, .7, 1.0].forEach(function (f, ri) {
      var pts = HUBS.map(function (h) { var p = h.node.p; return { x: cx + (p.x - cx) * f, y: cy + (p.y - cy) * f }; });
      var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var qx = mx + (cx - mx) * .22, qy = my + (cy - my) * .22;
        d += "Q" + qx.toFixed(1) + " " + qy.toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1);
      }
      ringPaths[ri].setAttribute("d", d);
    });
  }

  var lastCycle = 0, cycleIdx = -1, userPicked = false, visible = true;
  var last = 0;
  function physics(now) {
    var t = (now - t0) / 1000;
    nodes.forEach(function (n) {
      if (!n.born) { if (now - t0 > 350 + n.delay) n.born = true; else return; }
      if (n.drag) { n.v.x = n.v.y = 0; return; }
      if (n.hidden) { n.p.x = n.parent.p.x; n.p.y = n.parent.p.y; n.v.x = n.v.y = 0; return; }
      // kids follow their hub's displacement, so dragging a hub swings its whole cluster
      var tx = n.rest.x, ty = n.rest.y;
      if (n.parent) { tx += (n.parent.p.x - n.parent.rest.x) * .85; ty += (n.parent.p.y - n.parent.rest.y) * .85; }
      if (!reduce) { tx += Math.sin(t * .9 + n.phase) * 3.5; ty += Math.cos(t * .7 + n.phase) * 4.5; }
      var ax = (tx - n.p.x) * .045, ay = (ty - n.p.y) * .045;
      var dx = n.p.x - pointer.x, dy = n.p.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000 && d2 > 1) { var f = (9000 - d2) / 9000 * 1.6, d = Math.sqrt(d2); ax += dx / d * f; ay += dy / d * f; }
      n.v.x = (n.v.x + ax) * .88; n.v.y = (n.v.y + ay) * .88;
      n.p.x += n.v.x; n.p.y += n.v.y;
    });
    // labels push each other apart like physical tags, so none sits on top of another
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i]; if (!a.born || a.hidden) continue;
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j]; if (!b.born || b.hidden) continue;
        var ox = (a.w + b.w) / 2 + 6 - Math.abs(a.p.x - b.p.x);
        var oy = (a.h + b.h) / 2 + 4 - Math.abs(a.p.y - b.p.y);
        if (ox <= 0 || oy <= 0) continue;
        var sx = a.p.x < b.p.x ? -1 : 1, sy = a.p.y < b.p.y ? -1 : 1;
        // push along the shallower overlap; the hub moves less than a skill
        var wa = a.cls === "hub" ? .25 : .5, wb = b.cls === "hub" ? .25 : .5;
        if (ox < oy * 2.2) { a.v.x += sx * ox * wa * .25; b.v.x -= sx * ox * wb * .25; }
        else { a.v.y += sy * oy * wa * .25; b.v.y -= sy * oy * wb * .25; }
      }
    }
    nodes.forEach(function (n) {
      if (n.drag) return;
      var hw = n.w / 2 + 2, hh = n.h / 2 + 2;
      if (n.p.x < hw) { n.p.x = hw; n.v.x = Math.abs(n.v.x) * .3; }
      if (n.p.x > W - hw) { n.p.x = W - hw; n.v.x = -Math.abs(n.v.x) * .3; }
      if (n.p.y < hh) { n.p.y = hh; n.v.y = Math.abs(n.v.y) * .3; }
      if (n.p.y > H - hh) { n.p.y = H - hh; n.v.y = -Math.abs(n.v.y) * .3; }
    });
  }

  function step(now) {
    // fixed 60 Hz physics, sub-stepped when frames arrive slowly (busy phones, background tabs)
    var n = last ? Math.min(30, Math.max(1, Math.round((now - last) / 16.7))) : 1;
    last = now;
    for (var i = 0; i < n; i++) physics(now - (n - 1 - i) * 16.7);
    nodes.forEach(function (n) {
      n.el.style.transform = "translate(" + (n.p.x - n.w / 2).toFixed(1) + "px," + (n.p.y - n.h / 2).toFixed(1) + "px)";
      n.el.style.opacity = n.born ? 1 : 0;
      var from = n.parent ? n.parent.p : { x: cx, y: cy };
      thread(n.path, from, n.p, n);
    });
    rings();
    // gently cycle the highlighted group until the visitor picks one
    if (!userPicked && !reduce && now - lastCycle > (small ? 3200 : 2600) && now - t0 > (small ? 3000 : 2200)) {
      lastCycle = now; cycleIdx = (cycleIdx + 1) % HUBS.length; setActive(HUBS[cycleIdx], false);
    }
    if (visible) requestAnimationFrame(step);
  }

  setLabels();
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); layout(); }).observe(root);
  new MutationObserver(setLabels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting;
      if (visible && !was) requestAnimationFrame(step);
    }).observe(root);
  }
  requestAnimationFrame(step);
})();
