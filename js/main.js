// Bright Choice Steel Works — interactions (v3, drafting-paper system)

(function () {
  var nav = document.getElementById('nav');
  var burger = document.getElementById('navBurger');
  var links = document.getElementById('navLinks');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- nav: background + hide on scroll down ----------
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (y > 24) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    if (links && links.classList.contains('open')) {
      nav.classList.remove('nav-hidden');
    } else if (y > 180 && y > lastY + 6) {
      nav.classList.add('nav-hidden');
    } else if (y < lastY - 4 || y <= 180) {
      nav.classList.remove('nav-hidden');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- mobile menu ----------
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---------- scroll reveals ----------
  var revealed = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- footer form → WhatsApp ----------
  var waForm = document.getElementById('waForm');
  if (waForm) {
    waForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('waInput');
      var v = (input && input.value ? input.value : '').trim();
      var msg = v
        ? 'Hello Bright Choice Steel Works — I need a quote: ' + v
        : 'Hello Bright Choice Steel Works — I\'d like a quote.';
      window.open('https://wa.me/971527202650?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  // ---------- current year ----------
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // ---------- workshop open/closed (Mon–Sat 08–18, Asia/Dubai) ----------
  var statusEl = document.getElementById('shopStatus');
  var dotEl = document.getElementById('shopDot');
  if (statusEl) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dubai', hour12: false, weekday: 'short', hour: 'numeric'
      }).formatToParts(new Date());
      var wd = '', hr = 0;
      parts.forEach(function (p) {
        if (p.type === 'weekday') wd = p.value;
        if (p.type === 'hour') hr = parseInt(p.value, 10);
      });
      var open = wd !== 'Sun' && hr >= 8 && hr < 18;
      statusEl.textContent = open
        ? 'Workshop open — until 18:00'
        : 'Workshop closed — Mon – Sat, 08:00 – 18:00';
      if (!open && dotEl) dotEl.classList.add('is-closed');
    } catch (e) { /* keep static hours text */ }
  }

  // ---------- 3D helpers ----------
  function makeRenderer(canvas) {
    var r;
    try {
      r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return null; }
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    return r;
  }

  // procedural "studio" environment → real reflections on the metal
  function studioEnv(renderer) {
    var ec = document.createElement('canvas');
    ec.width = 512; ec.height = 256;
    var g = ec.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.42, '#e2e7ec');
    grad.addColorStop(0.62, '#a7b0b9');
    grad.addColorStop(1, '#5d656e');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(60, 24, 120, 42); g.fillRect(300, 18, 150, 36);
    g.fillStyle = 'rgba(240,137,31,0.5)'; g.fillRect(418, 118, 94, 62);
    g.fillStyle = 'rgba(23,163,143,0.22)'; g.fillRect(28, 150, 84, 52);
    var tex = new THREE.CanvasTexture(ec);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    var pmrem = new THREE.PMREMGenerator(renderer);
    return pmrem.fromEquirectangular(tex).texture;
  }

  function runLoop(el, frame, renderOnce) {
    if (reduced) { renderOnce(); return; }
    var running = true;
    (function loop() {
      if (!running) return;
      frame();
      requestAnimationFrame(loop);
    })();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var was = running;
          running = entry.isIntersecting;
          if (running && !was) (function loop() {
            if (!running) return;
            frame();
            requestAnimationFrame(loop);
          })();
        });
      }, { threshold: 0.02 }).observe(el);
    }
  }

  // ---------- hero: brushed-steel pillars with ember stripes ----------
  function initPillars() {
    if (typeof THREE === 'undefined') return;
    var stage = document.getElementById('stage');
    var canvas = document.getElementById('beamCanvas');
    var shadow = document.getElementById('stageShadow');
    if (!stage || !canvas) return;

    var renderer = makeRenderer(canvas);
    if (!renderer) return;
    stage.classList.add('has-3d');

    var scene = new THREE.Scene();
    scene.environment = studioEnv(renderer);
    var cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    cam.position.set(0, 0.15, 9.6);

    // brushed-metal roughness texture (vertical grain)
    var bc = document.createElement('canvas');
    bc.width = 256; bc.height = 256;
    var bg = bc.getContext('2d');
    bg.fillStyle = '#7d7d7d'; bg.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 1400; i++) {
      var x = Math.random() * 256;
      bg.strokeStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.04 + Math.random() * 0.1) + ')';
      bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, 256); bg.stroke();
    }
    var brushed = new THREE.CanvasTexture(bc);
    brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
    brushed.repeat.set(2, 3);

    var steelMat = new THREE.MeshStandardMaterial({
      color: 0x9AA3B0, metalness: 0.9, roughness: 0.5, roughnessMap: brushed, envMapIntensity: 0.85
    });
    // 0xFF2500 in linear space encodes to ~#FF6A00 on screen (r149 sRGB output)
    var stripeMat = new THREE.MeshBasicMaterial({ color: 0xFF2500 });
    stripeMat.toneMapped = false;
    var glowMat = new THREE.MeshBasicMaterial({
      color: 0xFF2500, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false
    });
    glowMat.toneMapped = false;

    // twin steel plates with a glowing ember core in the seam (reads from all angles)
    function makePillar() {
      var p = new THREE.Group();
      var edgeMat = new THREE.LineBasicMaterial({ color: 0xE6EDF4, transparent: true, opacity: 0.16 });
      [-0.37, 0.37].forEach(function (x) {
        var plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.4, 0.95), steelMat);
        plate.position.x = x;
        p.add(plate);
        var edges = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry), edgeMat);
        edges.position.x = x;
        p.add(edges);
      });
      var core = new THREE.Mesh(new THREE.BoxGeometry(0.12, 6.4, 0.6), stripeMat);
      p.add(core);
      [0.5, -0.5].forEach(function (z) {
        var glow = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 6.4), glowMat);
        glow.position.set(0, 0, z);
        if (z < 0) glow.rotation.y = Math.PI;
        p.add(glow);
      });
      return p;
    }

    var world = new THREE.Group();
    var left = makePillar();
    var right = makePillar();
    world.add(left); world.add(right);
    scene.add(world);

    scene.add(new THREE.AmbientLight(0xdfe7ee, 0.32));
    var key = new THREE.DirectionalLight(0xffffff, 0.95); key.position.set(4, 7, 6); scene.add(key);
    var warm = new THREE.PointLight(0xF0891F, 0.2, 40); warm.position.set(0, -3, 5); scene.add(warm);
    var teal = new THREE.PointLight(0x17A38F, 0.25, 40); teal.position.set(6, 3, -2); scene.add(teal);

    var tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      ty = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
    }, { passive: true });

    var spread = 3.4;
    function size() {
      var r = stage.getBoundingClientRect();
      if (r.width < 2) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / r.height;
      cam.updateProjectionMatrix();
      spread = Math.min(4.6, Math.max(1.9, 1.62 * cam.aspect + 0.35));
    }
    size();
    window.addEventListener('resize', size);

    var t = 0;
    function frame() {
      t += 0.016;
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      var prog = window.__beamProg || 0;

      // left pillar: further out, sitting LOW; spins continuously
      left.position.set(-spread * 1.18 * (1 + prog * 0.25), -1.5 + Math.sin(t * 0.6) * 0.1 + prog * 0.4, 0.55);
      left.rotation.y = 0.5 + t * 0.38 + cx * 0.3 + prog * 0.6;
      left.rotation.x = 0.03 + cy * 0.08;

      // right pillar: further out, hanging HIGH; spins the other way
      right.position.set(spread * 1.5 * (1 + prog * 0.25), 1.6 + Math.cos(t * 0.5) * 0.1 + prog * 0.5, -1.3);
      right.rotation.y = -0.5 - t * 0.32 - cx * 0.25 - prog * 0.6;
      right.rotation.x = -0.02 - cy * 0.07;

      world.rotation.x = cy * 0.05;
      world.rotation.y = cx * 0.06;

      if (shadow) shadow.style.opacity = String(0.7 + Math.sin(t * 0.8) * 0.12 - prog * 0.5);
      renderer.render(scene, cam);
    }
    runLoop(stage, frame, function () { size(); frame(); renderer.render(scene, cam); });
  }
  initPillars();

  // ---------- CTA: molten steel blob, wobbles under the cursor ----------
  function initBlob() {
    if (typeof THREE === 'undefined') return;
    var canvas = document.getElementById('blobCanvas');
    if (!canvas) return;
    var host = canvas.parentElement;

    var renderer = makeRenderer(canvas);
    if (!renderer) return;

    var scene = new THREE.Scene();
    scene.environment = studioEnv(renderer);
    var cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 6.4);

    var geo = new THREE.SphereGeometry(1.5, 96, 64);
    var base = geo.attributes.position.array.slice();
    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: 0x0C151F, metalness: 0.97, roughness: 0.18, envMapIntensity: 0.5
    }));
    scene.add(mesh);

    scene.add(new THREE.AmbientLight(0x8fa2b8, 0.25));
    var warm = new THREE.PointLight(0xF0891F, 1.5, 40); warm.position.set(3, 1.5, 3.5); scene.add(warm);
    var teal = new THREE.PointLight(0x17A38F, 0.5, 40); teal.position.set(-3.5, -1.5, 2.5); scene.add(teal);
    var key = new THREE.DirectionalLight(0xE8EFF6, 0.35); key.position.set(-2, 5, 4); scene.add(key);

    // compact 3D value noise
    function hash(n) { var s = Math.sin(n) * 43758.5453123; return s - Math.floor(s); }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function smooth(f) { return f * f * (3 - 2 * f); }
    function noise3(x, y, z) {
      var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      var xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
      function h(i, j, k) { return hash((xi + i) * 157.31 + (yi + j) * 113.97 + (zi + k) * 271.7); }
      return lerp(
        lerp(lerp(h(0, 0, 0), h(1, 0, 0), xf), lerp(h(0, 1, 0), h(1, 1, 0), xf), yf),
        lerp(lerp(h(0, 0, 1), h(1, 0, 1), xf), lerp(h(0, 1, 1), h(1, 1, 1), xf), yf),
        zf
      ) * 2 - 1;
    }

    var tx = 0, cxa = 0.16;
    window.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      var inside = e.clientY > r.top - 80 && e.clientY < r.bottom + 80;
      tx = inside ? 0.34 : 0.16; // wobble harder when the cursor is near
    }, { passive: true });

    var offX = 2.2;
    function size() {
      var r = host.getBoundingClientRect();
      if (r.width < 2) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / r.height;
      cam.updateProjectionMatrix();
      offX = cam.aspect > 1.15 ? 2.3 : 0;
      mesh.position.set(offX, cam.aspect > 1.15 ? -0.2 : -1.9, 0);
      var s = cam.aspect > 1.15 ? 1 : 0.72;
      mesh.scale.set(s, s, s);
    }
    size();
    window.addEventListener('resize', size);

    var t = 0;
    function frame() {
      t += 0.016;
      cxa += (tx - cxa) * 0.03;
      var pos = geo.attributes.position;
      var arr = pos.array;
      var tt = t * 0.38;
      for (var i = 0; i < arr.length; i += 3) {
        var ox = base[i], oy = base[i + 1], oz = base[i + 2];
        var n = noise3(ox * 1.15 + tt, oy * 1.15 + tt * 0.8, oz * 1.15 - tt * 0.6);
        var d = 1 + n * cxa;
        arr[i] = ox * d; arr[i + 1] = oy * d; arr[i + 2] = oz * d;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      mesh.rotation.y = t * 0.12;
      renderer.render(scene, cam);
    }
    runLoop(host, frame, function () { size(); frame(); });
  }
  initBlob();

  // ---------- scroll choreography: Lenis + GSAP ----------
  function initMotion() {
    var hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

    // no-GSAP / reduced fallback: scene chips must be visible
    if (reduced || !hasGsap) {
      document.querySelectorAll('.s-chip, .s-card').forEach(function (el) { el.style.opacity = '1'; });
      if (reduced) return;
    }

    var lenis = null;
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }
      });
      document.documentElement.classList.add('has-lenis');

      if (hasGsap) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
      }

      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href');
          if (id && id.length > 1 && document.querySelector(id)) {
            e.preventDefault();
            lenis.scrollTo(id, { offset: -76, duration: 1.35 });
          }
        });
      });
    }

    if (!hasGsap) return;
    gsap.registerPlugin(ScrollTrigger);

    // release intro keyframes so scrubs can own transforms
    document.querySelectorAll('.fade-up').forEach(function (el) {
      el.addEventListener('animationend', function () {
        el.classList.remove('fade-up', 'd1', 'd2', 'd3', 'd4', 'd5');
        el.style.opacity = '1';
      }, { once: true });
    });

    // hero: beam takes extra rotation/lift as you scroll away (see frame())
    ScrollTrigger.create({
      trigger: '.hero-shell', start: 'top top', end: 'bottom top', scrub: 0.35,
      onUpdate: function (st) { window.__beamProg = st.progress; }
    });

    // hero chips: slow float loops
    gsap.utils.toArray('.stage .chip, .stage .chip-card').forEach(function (el, i) {
      gsap.to(el, {
        y: (i % 2 ? 12 : -12),
        duration: 3.2 + i * 0.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });
    });

    // pinned statement scene — chips drift through in two waves
    var isDesktop = window.matchMedia('(min-width: 900px)').matches;
    var waveA = ['.sp-1', '.sp-2', '.sp-3', '.sp-4'];
    var waveB = ['.sp-5', '.sp-6', '.sp-7', '.sp-8'];

    if (isDesktop && document.getElementById('scene')) {
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#scene',
          start: 'top top+=8',
          end: '+=160%',
          pin: true,
          scrub: 0.45,
          anticipatePin: 1
        }
      });
      tl.fromTo(waveA.join(','), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.28 }, 0.04)
        .to(waveA.join(','), { autoAlpha: 0.28, y: -26, stagger: 0.05, duration: 0.24 }, 0.5)
        .fromTo(waveB.join(','), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.28 }, 0.52);
    } else {
      // mobile: no pin, just show the first wave
      gsap.set(waveA.join(','), { autoAlpha: 1 });
    }

    // footer ghost parallax
    gsap.fromTo('.ghost', { yPercent: 36 }, {
      yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 }
    });
  }
  initMotion();
})();
