/* Kitchen Garden: 3D scene (uses Three.js r149, stored in vendor/three.min.js).
   Everything is drawn from code: no image files, nothing to download.
   The game (index.html) talks to this file through window.Garden3D. */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) { window.Garden3D = { init: function () { return false; } }; return; }

  if (T.ColorManagement) T.ColorManagement.legacyMode = false; /* hex colours behave like normal screen colours */
  var COLS = 6, ROWS = 6, CELL = 1.18, SOIL_Y = 0.30, PLANT_SCALE = 1.45;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function rng(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- procedural textures (painted on a hidden canvas) ---------- */
  function canvasTex(w, h, draw, repeat) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  function soilTexture() {
    return canvasTex(256, 256, function (g, w, h) {
      var r = rng(7);
      g.fillStyle = '#6b4a33'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 7000; i++) {
        g.fillStyle = 'hsla(' + (20 + r() * 12) + ',' + (22 + r() * 22) + '%,' + (14 + r() * 22) + '%,' + (0.35 + r() * 0.5) + ')';
        g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 2, 0, 6.283); g.fill();
      }
      for (i = 0; i < 160; i++) {
        g.fillStyle = 'hsla(30,12%,' + (40 + r() * 20) + '%,0.55)';
        g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 2.2, 0.8 + r() * 1.6, r() * 3, 0, 6.283); g.fill();
      }
    }, [1, 1]);
  }
  function grassTexture() {
    return canvasTex(512, 512, function (g, w, h) {
      var r = rng(11);
      g.fillStyle = '#5c9346'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 16000; i++) {
        var x = r() * w, y = r() * h;
        g.strokeStyle = 'hsla(' + (92 + r() * 22) + ',' + (34 + r() * 16) + '%,' + (30 + r() * 16) + '%,0.55)';
        g.lineWidth = 0.8 + r() * 0.6;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 5); g.stroke();
      }
    }, [34, 34]);
  }
  function woodTexture() {
    return canvasTex(256, 256, function (g, w, h) {
      var r = rng(3);
      g.fillStyle = '#b88852'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) {
        var y = r() * h;
        g.strokeStyle = 'rgba(' + (70 + r() * 40) + ',' + (40 + r() * 25) + ',20,' + (0.06 + r() * 0.16) + ')';
        g.lineWidth = 0.6 + r() * 2;
        g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w / 2, y + (r() - 0.5) * 8, w, y + (r() - 0.5) * 6); g.stroke();
      }
      for (i = 0; i < 3; i++) {
        var kx = r() * w, ky = r() * h;
        for (var k = 5; k > 0; k--) {
          g.strokeStyle = 'rgba(80,45,20,' + (0.12 + k * 0.03) + ')'; g.lineWidth = 1.2;
          g.beginPath(); g.ellipse(kx, ky, k * 4, k * 2, 0, 0, 6.283); g.stroke();
        }
      }
    }, [1, 1]);
  }
  function glowTexture(inner, outer) {
    return canvasTex(128, 128, function (g, w, h) {
      var gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, inner); gr.addColorStop(1, outer);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }
  function cloudTexture() {
    return canvasTex(256, 128, function (g, w, h) {
      var r = rng(21);
      for (var i = 0; i < 22; i++) {
        var x = 50 + r() * 156, y = 40 + r() * 50, rad = 22 + r() * 30;
        var gr = g.createRadialGradient(x, y, 2, x, y, rad);
        gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
      }
    });
  }
  function iconTexture(kind) {
    return canvasTex(64, 64, function (g) {
      if (kind === 'alert') {
        g.fillStyle = '#e0553f'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 26, 0, 6.283); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.font = '700 40px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 35);
      } else if (kind === 'ready') {
        g.fillStyle = '#ffd45a'; g.strokeStyle = '#b58a00'; g.lineWidth = 3; g.beginPath();
        for (var i = 0; i < 10; i++) {
          var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 11 : 26;
          g.lineTo(32 + Math.cos(a) * rr, 33 + Math.sin(a) * rr);
        }
        g.closePath(); g.fill(); g.stroke();
      } else {
        g.fillStyle = '#5aa9d6'; g.strokeStyle = '#2c6c93'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(32, 6, 12, 30, 12, 40); g.arc(32, 40, 20, Math.PI, 0, true);
        g.bezierCurveTo(52, 30, 32, 6, 32, 6); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 42, 11, 2.3, 3.3, false); g.stroke();
      }
    });
  }

  /* leaves are painted once per kind; each plant reuses them */
  function leafOutline(g, jag, halfW, tipPow) {
    var i, t, y, hw;
    g.beginPath(); g.moveTo(128, 252);
    for (i = 0; i <= 28; i++) {
      t = i / 28; y = 252 - 244 * t;
      hw = halfW * Math.sin(Math.PI * Math.pow(t, tipPow)) * (1 + jag * Math.sin(t * 34));
      g.lineTo(128 - hw, y);
    }
    for (i = 28; i >= 0; i--) {
      t = i / 28; y = 252 - 244 * t;
      hw = halfW * Math.sin(Math.PI * Math.pow(t, tipPow)) * (1 + jag * Math.sin(t * 34 + 1.2));
      g.lineTo(128 + hw, y);
    }
    g.closePath();
  }
  function paintLeaf(g, light, dark, jag, halfW, tipPow, veins) {
    leafOutline(g, jag, halfW, tipPow);
    var gr = g.createLinearGradient(128 - halfW, 0, 128 + halfW, 0);
    gr.addColorStop(0, dark); gr.addColorStop(0.5, light); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(20,50,20,.55)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(225,245,185,.85)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(128, 252); g.lineTo(128, 24); g.stroke();
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(225,245,185,.4)';
    for (var i = 1; i <= veins; i++) {
      var y = 244 - i * (200 / veins);
      g.beginPath(); g.moveTo(128, y); g.lineTo(128 - halfW * 0.8, y - 34); g.moveTo(128, y); g.lineTo(128 + halfW * 0.8, y - 34); g.stroke();
    }
  }
  function paintFeathery(g, light, dark, pairs, fine) {
    g.strokeStyle = dark; g.lineWidth = fine ? 2 : 3;
    g.beginPath(); g.moveTo(128, 252); g.lineTo(128, 26); g.stroke();
    for (var i = 0; i < pairs; i++) {
      var y = 235 - i * (200 / pairs), size = (fine ? 36 : 44) * (1 - i / (pairs * 1.5));
      for (var s = -1; s <= 1; s += 2) {
        g.save(); g.translate(128, y); g.rotate(s * 0.95); g.fillStyle = light;
        if (fine) {
          g.strokeStyle = light; g.lineWidth = 2;
          for (var k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(-s * 2 + (k - 2) * 7, -size); g.stroke(); }
        } else {
          for (k = 0; k < 3; k++) { g.beginPath(); g.ellipse((k - 1) * size * 0.3, -size * (0.45 + 0.1 * (k % 2)), size * 0.2, size * 0.5, (k - 1) * 0.5, 0, 6.283); g.fill(); }
        }
        g.restore();
      }
    }
    g.fillStyle = light; g.beginPath(); g.ellipse(128, 36, fine ? 8 : 18, fine ? 22 : 26, 0, 0, 6.283); g.fill();
  }
  var leafCache = {};
  function leafTexture(kind) {
    if (leafCache[kind]) return leafCache[kind];
    leafCache[kind] = canvasTex(256, 256, function (g) {
      if (kind === 'tomato') paintLeaf(g, '#4c9648', '#2d7036', 0.16, 96, 0.8, 6);
      else if (kind === 'spinach') paintLeaf(g, '#2f8a44', '#1f5f33', 0.02, 108, 0.75, 7);
      else if (kind === 'chilli') paintLeaf(g, '#3f8f45', '#2a6a35', 0.03, 62, 0.85, 5);
      else if (kind === 'coriander') paintFeathery(g, '#74b85c', '#4f8f42', 5, false);
      else if (kind === 'carrot') paintFeathery(g, '#6aae56', '#4a8a3c', 8, true);
      else if (kind === 'lettuce') paintLeaf(g, '#a3d977', '#62a64b', 0.12, 112, 0.7, 6);
      else if (kind === 'radish') paintLeaf(g, '#58a455', '#2f6e3a', 0.2, 84, 0.8, 6);
      else if (kind === 'basil') paintLeaf(g, '#48a64d', '#2c6f35', 0.02, 74, 0.8, 6);
      else if (kind === 'mint') paintLeaf(g, '#5fb572', '#357a4a', 0.14, 66, 0.8, 7);
      else if (kind === 'parsley') paintFeathery(g, '#52a047', '#357a35', 6, false);
      else if (kind === 'marigold') paintFeathery(g, '#5a9a48', '#3d7a36', 6, true);
      else if (kind === 'sunflower') paintLeaf(g, '#55a346', '#2f6e2c', 0.05, 118, 0.75, 7);
      else if (kind === 'cosmos') paintFeathery(g, '#7cba5e', '#4f8f42', 9, true);
      else if (kind === 'nasturtium') paintLeaf(g, '#62b044', '#3a7a30', 0.01, 120, 0.45, 8);
      else { /* blade */
        var gr = g.createLinearGradient(0, 252, 0, 0); gr.addColorStop(0, '#3e7a2c'); gr.addColorStop(1, '#9fd25a');
        g.fillStyle = gr; g.beginPath(); g.moveTo(104, 252); g.quadraticCurveTo(120, 120, 128, 6); g.quadraticCurveTo(142, 130, 152, 252); g.closePath(); g.fill();
      }
    });
    return leafCache[kind];
  }
  var matCache = {};
  function leafMat(kind, wilt) {
    var k = kind + (wilt ? ':w' : '');
    if (matCache[k]) return matCache[k];
    matCache[k] = new T.MeshStandardMaterial({
      map: leafTexture(kind), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.62, metalness: 0,
      color: wilt ? 0xb5b98e : 0xffffff
    });
    return matCache[k];
  }

  /* ---------- optional AI-made photo textures (assets/*.webp) ----------
     Browsers refuse photo textures when a page is opened straight from disk (file://),
     so photos are used on the live site only; otherwise the drawn versions above stay. */
  var CAN_LOAD = /^https?:$/.test(location.protocol);
  function loadPhoto(file, done) {
    if (!CAN_LOAD) return;
    new T.TextureLoader().load('assets/' + file, function (t) {
      t.encoding = T.sRGBEncoding; t.anisotropy = 8; done(t);
    }, undefined, function () { /* missing file: keep the drawn version */ });
  }
  function upgradeLeaf(kind, tex) {
    [leafMat(kind, false), leafMat(kind, true)].forEach(function (m) {
      m.map = tex; m.userData.square = true; m.alphaTest = 0.5; m.needsUpdate = true;
    });
  }
  function repeatTex(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }

  /* ---------- plant models (drawn from code) ---------- */
  var leafGeo = new T.PlaneGeometry(1, 1); leafGeo.translate(0, 0.5, 0);
  var stemMat = new T.MeshStandardMaterial({ color: 0x5f8238, roughness: 0.8 });
  var stemMatWilt = new T.MeshStandardMaterial({ color: 0x8a9363, roughness: 0.9 });

  /* a leaf that starts at x,y,z and reaches outward: az turns it around, alpha tilts it up from flat */
  function addLeaf(grp, mat, w, h, x, y, z, az, alpha) {
    if (mat.userData.square) w = h;           /* photo leaves are square pictures, leaf fills the height */
    var m = new T.Mesh(leafGeo, mat);
    m.scale.set(w, h, 1); m.position.set(x, y, z);
    m.rotation.order = 'YXZ'; m.rotation.y = az; m.rotation.x = Math.PI / 2 - alpha;
    m.castShadow = true; m.receiveShadow = true;
    grp.add(m); return m;
  }
  function compound(grp, mat, size, x, y, z, az, alpha) {
    if (mat.userData.square) { addLeaf(grp, mat, 0, size * 1.55, x, y, z, az, alpha); return; }  /* the photo is a whole compound leaf */
    addLeaf(grp, mat, size * 0.7, size, x, y, z, az, alpha);
    addLeaf(grp, mat, size * 0.5, size * 0.7, x, y, z, az + 0.75, alpha + 0.12);
    addLeaf(grp, mat, size * 0.5, size * 0.7, x, y, z, az - 0.75, alpha + 0.12);
  }
  function stemTube(pts, r0, wilt) {
    var curve = new T.CatmullRomCurve3(pts);
    var m = new T.Mesh(new T.TubeGeometry(curve, 10, r0, 6, false), wilt ? stemMatWilt : stemMat);
    m.castShadow = true; return { mesh: m, curve: curve };
  }
  function lerpColor(a, b, t) { return new T.Color(a).lerp(new T.Color(b), t); }

  function buildTomato(g, wilt, r) {
    var grp = new T.Group(), H = lerp(0.14, 0.95, Math.pow(g, 0.8)), lean = (r() - 0.5) * 0.12;
    var st = stemTube([new T.Vector3(0, 0, 0), new T.Vector3(lean * 0.4, H * 0.35, 0), new T.Vector3(lean * 0.8, H * 0.7, lean * 0.3), new T.Vector3(lean, H, 0)], lerp(0.012, 0.022, g), wilt);
    grp.add(st.mesh);
    var n = Math.max(2, Math.round(lerp(2, 13, g))), mat = leafMat('tomato', wilt), droop = wilt ? 0.7 : 0;
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n, p = st.curve.getPoint(clamp(lerp(0.12, 1, t), 0, 1));
      compound(grp, mat, lerp(0.17, 0.34, Math.min(1, g * 1.2)) * (1 - 0.3 * t), p.x, p.y, p.z, i * 2.399 + r(), lerp(-0.05, 0.55, t) - droop);
    }
    if (g > 0.5) {
      var prog = clamp((g - 0.5) / 0.5, 0, 1), nf = Math.round(lerp(1, 5, prog));
      for (i = 0; i < nf; i++) {
        var q = st.curve.getPoint(lerp(0.3, 0.62, r())), a = r() * 6.283, rad = 0.07 + r() * 0.08;
        var col = g >= 0.98 ? lerpColor(0xb3281b, 0xc7351f, r()) : lerpColor(0x6fa03c, 0xe0892f, prog * 0.8);
        var f = new T.Mesh(new T.SphereGeometry(lerp(0.04, 0.085, prog), 14, 12), new T.MeshStandardMaterial({ color: col, roughness: 0.32 }));
        f.position.set(q.x + Math.cos(a) * rad, q.y - 0.02, q.z + Math.sin(a) * rad); f.castShadow = true; grp.add(f);
        var cap = new T.Mesh(new T.ConeGeometry(0.03, 0.02, 5), stemMat); cap.position.set(f.position.x, f.position.y + lerp(0.034, 0.068, prog), f.position.z); grp.add(cap);
      }
    }
    return { group: grp, height: H };
  }
  function buildChilli(g, wilt, r) {
    var grp = new T.Group(), H = lerp(0.12, 0.68, Math.pow(g, 0.8)), lean = (r() - 0.5) * 0.1;
    var st = stemTube([new T.Vector3(0, 0, 0), new T.Vector3(lean * 0.5, H * 0.5, 0), new T.Vector3(lean, H, 0)], lerp(0.01, 0.018, g), wilt);
    grp.add(st.mesh);
    var n = Math.max(3, Math.round(lerp(3, 24, g))), mat = leafMat('chilli', wilt), droop = wilt ? 0.7 : 0;
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n, p = st.curve.getPoint(lerp(0.1, 1, t));
      addLeaf(grp, mat, lerp(0.09, 0.15, g), lerp(0.16, 0.26, g) * (mat.userData.square ? 1.15 : 1), p.x, p.y, p.z, i * 2.399 + r(), lerp(0.1, 0.8, t) - droop);
    }
    if (g > 0.5) {
      var prog = clamp((g - 0.5) / 0.5, 0, 1), nf = Math.round(lerp(1, 7, prog));
      var geo = new T.ConeGeometry(0.022, 0.17, 8); geo.translate(0, -0.085, 0); geo.rotateX(Math.PI);
      for (i = 0; i < nf; i++) {
        var q = st.curve.getPoint(lerp(0.25, 0.8, r())), a = r() * 6.283;
        var m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: g >= 0.98 ? 0xa82216 : lerpColor(0x4f9a3a, 0xc8361f, prog), roughness: 0.3 }));
        m.position.set(q.x + Math.cos(a) * 0.06, q.y, q.z + Math.sin(a) * 0.06); m.rotation.z = (r() - 0.5) * 0.5; m.rotation.y = a; m.castShadow = true;
        grp.add(m);
      }
    }
    return { group: grp, height: H };
  }
  function buildRosette(kind, g, wilt, r, opts) {
    var grp = new T.Group(), n = Math.max(3, Math.round(lerp(opts.n0, opts.n1, g))), mat = leafMat(kind, wilt);
    for (var i = 0; i < n; i++) {
      var size = lerp(opts.s0, opts.s1, g) * (0.75 + r() * 0.4);
      addLeaf(grp, mat, size * opts.aspect, size, 0, 0.01 + i * 0.002, 0, i * 2.399 + r() * 0.5, lerp(opts.a0, opts.a1, r()) - (wilt ? 0.55 : 0));
    }
    return { group: grp, height: lerp(opts.s0, opts.s1, g) * 0.8 };
  }
  function buildCarrot(g, wilt, r) {
    var out = buildRosette('carrot', g, wilt, r, { n0: 4, n1: 14, s0: 0.14, s1: 0.58, aspect: 0.55, a0: 0.95, a1: 1.3 });
    if (g > 0.55) {
      var prog = clamp((g - 0.55) / 0.45, 0, 1);
      var s = new T.Mesh(new T.SphereGeometry(lerp(0.03, 0.075, prog), 14, 10), new T.MeshStandardMaterial({ color: 0xee8a2b, roughness: 0.55 }));
      s.scale.set(1, 0.45, 1); s.position.y = 0.005; s.castShadow = true; out.group.add(s);
    }
    return out;
  }
  var ROSETTES = {
    coriander: { n0: 4, n1: 18, s0: 0.13, s1: 0.42, aspect: 0.9, a0: 0.85, a1: 1.3 },
    spinach: { n0: 3, n1: 14, s0: 0.12, s1: 0.4, aspect: 0.85, a0: 0.15, a1: 0.65 },
    lettuce: { n0: 5, n1: 20, s0: 0.12, s1: 0.36, aspect: 0.95, a0: 0.2, a1: 0.7 },
    basil: { n0: 4, n1: 18, s0: 0.1, s1: 0.3, aspect: 0.72, a0: 0.9, a1: 1.3 },
    mint: { n0: 5, n1: 24, s0: 0.08, s1: 0.25, aspect: 0.65, a0: 0.85, a1: 1.25 },
    parsley: { n0: 4, n1: 16, s0: 0.12, s1: 0.38, aspect: 0.85, a0: 0.8, a1: 1.3 }
  };
  var FLOWERS = {
    marigold: { leaf: 'marigold', h0: 0.1, h1: 0.42, n: 14, lw: 0.07, lh: 0.17, head: 0xf59f1b, center: 0xc2410c, R: 0.085, petals: 12, rings: 2, heads: 3, sr: 0.012, cr: 0.4 },
    sunflower: { leaf: 'sunflower', h0: 0.15, h1: 1.15, n: 12, lw: 0.16, lh: 0.3, head: 0xf6c90e, center: 0x5b3a1a, R: 0.2, petals: 18, rings: 1, heads: 1, sr: 0.03, cr: 0.62 },
    cosmos: { leaf: 'cosmos', h0: 0.12, h1: 0.75, n: 16, lw: 0.05, lh: 0.2, head: 0xe879b9, center: 0xf6c90e, R: 0.1, petals: 8, rings: 1, heads: 3, sr: 0.012, cr: 0.3 },
    nasturtium: { leaf: 'nasturtium', h0: 0.1, h1: 0.3, n: 12, lw: 0.15, lh: 0.14, head: 0xf97316, center: 0xdc2626, R: 0.08, petals: 5, rings: 1, heads: 3, sr: 0.012, cr: 0.3 }
  };
  function buildRadish(g, wilt, r) {
    var out = buildRosette('radish', g, wilt, r, { n0: 4, n1: 12, s0: 0.12, s1: 0.32, aspect: 0.6, a0: 0.5, a1: 1.0 });
    if (g > 0.5) {
      var prog = clamp((g - 0.5) / 0.5, 0, 1);
      var s = new T.Mesh(new T.SphereGeometry(lerp(0.025, 0.06, prog), 14, 10), new T.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.45 }));
      s.scale.set(1, 0.85, 1); s.position.y = 0.018; s.castShadow = true; out.group.add(s);
    }
    return out;
  }
  function buildFlower(kind, g, wilt, r, o) {
    var grp = new T.Group(), H = lerp(o.h0, o.h1, Math.pow(g, 0.8)), lean = (r() - 0.5) * 0.1, i;
    var st = stemTube([new T.Vector3(0, 0, 0), new T.Vector3(lean * 0.5, H * 0.5, 0), new T.Vector3(lean, H, 0)], lerp(0.008, o.sr, g), wilt);
    grp.add(st.mesh);
    var n = Math.max(3, Math.round(lerp(3, o.n, g))), mat = leafMat(o.leaf, wilt), droop = wilt ? 0.7 : 0;
    for (i = 0; i < n; i++) {
      var t = (i + 0.5) / n, p = st.curve.getPoint(lerp(0.08, 0.95, t));
      addLeaf(grp, mat, lerp(o.lw * 0.5, o.lw, g), lerp(o.lh * 0.5, o.lh, g), p.x, p.y, p.z, i * 2.399 + r(), lerp(0.2, 0.9, t) - droop);
    }
    if (g > 0.5) {
      var prog = clamp((g - 0.5) / 0.5, 0, 1), bloom = g >= 0.98;
      var col = bloom ? new T.Color(o.head) : lerpColor(0x7bb04a, o.head, prog * 0.9);
      var mHead = new T.MeshStandardMaterial({ color: col, roughness: 0.5, side: T.DoubleSide });
      var mMid = new T.MeshStandardMaterial({ color: bloom ? o.center : lerpColor(0x7bb04a, o.center, prog), roughness: 0.7 });
      var geo = new T.SphereGeometry(1, 8, 6);
      for (var h = 0; h < o.heads; h++) {
        var q = h === 0 ? st.curve.getPoint(1) : st.curve.getPoint(lerp(0.55, 0.8, r()));
        var a0 = r() * 6.283, off = h === 0 ? 0 : 0.06 + r() * 0.05, R = lerp(o.R * 0.35, o.R, prog) * (h === 0 ? 1 : 0.8);
        var head = new T.Group();
        head.position.set(q.x + Math.cos(a0) * off, q.y + 0.012, q.z + Math.sin(a0) * off);
        head.rotation.x = wilt ? 0.9 : (h === 0 ? -0.15 : -0.45 + r() * 0.3); head.rotation.y = a0;
        for (var ring = 0; ring < o.rings; ring++) {
          var rr = R * (ring === 0 ? 1 : 0.62);
          for (var k = 0; k < o.petals; k++) {
            var an = k / o.petals * 6.283 + ring * 0.3, pm = new T.Mesh(geo, mHead);
            pm.scale.set(rr * 0.5, rr * 0.1, rr * Math.min(0.3, 1.6 / o.petals)); pm.position.set(Math.cos(an) * rr * 0.62, ring * 0.008, Math.sin(an) * rr * 0.62); pm.rotation.y = -an;
            head.add(pm);
          }
        }
        var mid = new T.Mesh(geo, mMid); mid.scale.set(R * o.cr, R * o.cr * 0.55, R * o.cr); mid.position.y = 0.01; head.add(mid);
        grp.add(head);
      }
    }
    return { group: grp, height: H };
  }
  function buildPlant(key, g, wilt, seed) {
    var r = rng(seed);
    if (key === 'radish') return buildRadish(g, wilt, r);
    if (FLOWERS[key]) return buildFlower(key, g, wilt, r, FLOWERS[key]);
    if (ROSETTES[key]) return buildRosette(key, g, wilt, r, ROSETTES[key]);
    if (key === 'tomato') return buildTomato(g, wilt, r);
    if (key === 'chilli') return buildChilli(g, wilt, r);
    if (key === 'coriander') return buildRosette('coriander', g, wilt, r, { n0: 4, n1: 18, s0: 0.13, s1: 0.42, aspect: 0.9, a0: 0.85, a1: 1.3 });
    if (key === 'spinach') return buildRosette('spinach', g, wilt, r, { n0: 3, n1: 14, s0: 0.12, s1: 0.4, aspect: 0.85, a0: 0.15, a1: 0.65 });
    return buildCarrot(g, wilt, r);
  }
  function buildWeeds(seed, age) {
    var grp = new T.Group(), r = rng(seed), mat = leafMat('blade', false);
    [[0.3, 0.3], [-0.32, 0.26]].forEach(function (c) {
      for (var i = 0; i < 12; i++) {
        var h = 0.16 + r() * 0.16;
        addLeaf(grp, mat, 0.06 + r() * 0.03, h * (1 + (age || 0) * 0.55), c[0] + (r() - 0.5) * 0.14, 0, c[1] + (r() - 0.5) * 0.14, r() * 6.283, 1.0 + r() * 0.5);
      }
    });
    return grp;
  }


  /* ---------- the cow: built from simple shapes, black and white, walks and grazes ---------- */
  function cowTexture() {
    return canvasTex(256, 256, function (g, w, h) {
      var r = rng(42); g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2724';
      for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 38, 14 + r() * 28, r() * 3, 0, 6.283); g.fill(); }
    });
  }
  function buildCow() {
    var grp = new T.Group();
    var skin = new T.MeshStandardMaterial({ map: cowTexture(), roughness: 0.85 });
    var white = new T.MeshStandardMaterial({ color: 0xf3f0e8, roughness: 0.85 }), dark = new T.MeshStandardMaterial({ color: 0x2b2724, roughness: 0.9 });
    var pink = new T.MeshStandardMaterial({ color: 0xe9a8a0, roughness: 0.8 }), horn = new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.6 });
    function part(geo, mat, x, y, z, parent) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || grp).add(m); return m; }
    part(new T.SphereGeometry(0.5, 24, 16), skin, 0, 0.78, 0).scale.set(0.62, 0.52, 1.05);
    part(new T.SphereGeometry(0.14, 12, 10), pink, 0, 0.5, -0.3).scale.set(1, 0.8, 1);
    var legs = [];
    [[-0.21, 0.42], [0.21, 0.42], [-0.21, -0.42], [0.21, -0.42]].forEach(function (q) {
      var piv = new T.Group(); piv.position.set(q[0], 0.52, q[1]); grp.add(piv);
      part(new T.CylinderGeometry(0.075, 0.062, 0.5, 10), white, 0, -0.25, 0, piv); part(new T.CylinderGeometry(0.07, 0.07, 0.07, 10), dark, 0, -0.5, 0, piv); legs.push(piv);
    });
    var neck = new T.Group(); neck.position.set(0, 0.88, 0.7); grp.add(neck);
    var head = new T.Group(); head.position.set(0, 0.04, 0.2); neck.add(head);
    part(new T.BoxGeometry(0.34, 0.32, 0.4), skin, 0, 0, 0.04, head);
    part(new T.BoxGeometry(0.27, 0.2, 0.16), pink, 0, -0.08, 0.3, head);
    [-0.07, 0.07].forEach(function (x) { part(new T.SphereGeometry(0.025, 8, 6), dark, x, -0.06, 0.385, head); });
    [-0.15, 0.15].forEach(function (x) { part(new T.SphereGeometry(0.028, 8, 6), dark, x, 0.07, 0.2, head); });
    [-1, 1].forEach(function (sd) {
      var ear = part(new T.SphereGeometry(0.1, 10, 8), dark, sd * 0.23, 0.08, -0.02, head); ear.scale.set(0.8, 0.35, 0.55); ear.rotation.z = sd * 0.5;
      var hn = part(new T.ConeGeometry(0.03, 0.15, 8), horn, sd * 0.13, 0.22, -0.02, head); hn.rotation.z = -sd * 0.5;
    });
    var tail = new T.Group(); tail.position.set(0, 0.95, -0.52); grp.add(tail);
    part(new T.CylinderGeometry(0.022, 0.022, 0.55, 6), dark, 0, -0.27, 0, tail); part(new T.SphereGeometry(0.06, 8, 6), dark, 0, -0.56, 0, tail);
    var alert = new T.Sprite(new T.SpriteMaterial({ map: iconTexture('alert'), transparent: true, depthTest: false })); alert.scale.set(0.5, 0.5, 1); alert.position.set(0, 2.0, 0.2); alert.renderOrder = 11; grp.add(alert);
    return { group: grp, legs: legs, neck: neck, tail: tail, alert: alert, phase: 0, heading: 0, t: null };
  }
  function gx(x) { return (x - (COLS - 1) / 2) * CELL; }
  function gz(y) { return (y - (ROWS - 1) / 2) * CELL; }
  /* the game tells us where the cow is, in plot units (column, row); null removes her */
  function setCow(c) {
    if (!W) return;
    if (!c) { if (W.cow) { W.scene.remove(W.cow.group); W.cow = null; } return; }
    if (!W.cow) { W.cow = buildCow(); W.cow.group.scale.setScalar(1.5); W.scene.add(W.cow.group); W.cow.group.position.set(gx(c.x), 0, gz(c.y)); W.cow.heading = c.heading || 0; W.cow.group.rotation.y = W.cow.heading; }
    W.cow.t = c;
  }
  function animateCow(dt, t) {
    var cw = W.cow; if (!cw || !cw.t) return; var tg = cw.t, k = Math.min(1, dt * 6), pos = cw.group.position;
    pos.x += (gx(tg.x) - pos.x) * k; pos.z += (gz(tg.y) - pos.z) * k;
    var dh = Math.atan2(Math.sin(tg.heading - cw.heading), Math.cos(tg.heading - cw.heading)); cw.heading += dh * Math.min(1, dt * 5); cw.group.rotation.y = cw.heading;
    var amp = tg.moving ? (tg.flee ? 0.85 : 0.5) : 0; cw.phase += dt * (tg.moving ? (tg.flee ? 14 : 6) : 0);
    cw.legs.forEach(function (l, i) { l.rotation.x = Math.sin(cw.phase + (i === 0 || i === 3 ? 0 : Math.PI)) * amp; });
    pos.y = tg.moving ? Math.abs(Math.sin(cw.phase)) * 0.035 : 0;
    var nt = tg.grazing ? 0.95 + Math.sin(t * 7) * 0.06 : -0.05 + Math.sin(t * 1.2) * 0.03; cw.neck.rotation.x += (nt - cw.neck.rotation.x) * Math.min(1, dt * 5);
    cw.tail.rotation.z = Math.sin(t * 3) * 0.4;
    cw.alert.visible = !!tg.alert; cw.alert.position.y = 2.0 + Math.sin(t * 5) * 0.08;
  }

  /* ---------- the scene ---------- */
  var W = null; // all live state

  function sampleStops(stops, v) {
    for (var i = 0; i < stops.length - 1; i++) {
      if (v >= stops[i][0] && v <= stops[i + 1][0]) {
        return new T.Color(stops[i][1]).lerp(new T.Color(stops[i + 1][1]), (v - stops[i][0]) / (stops[i + 1][0] - stops[i][0]));
      }
    }
    return new T.Color(stops[stops.length - 1][1]);
  }
  var SKY_TOP = [[0, '#ee9a52'], [18, '#86b4dc'], [38, '#5fa8e6'], [55, '#a9bccb'], [78, '#7d8ea0'], [100, '#4f5d6d']];
  var SKY_HOR = [[0, '#ffd49a'], [18, '#f6d9ae'], [38, '#cfe8f7'], [55, '#dfe6ea'], [78, '#b4bfc8'], [100, '#8d99a4']];
  var SUN_COL = [[0, '#ffb066'], [18, '#ffc98a'], [38, '#fff3dc'], [55, '#f0f3f7'], [78, '#c7d2de'], [100, '#aab6c4']];
  var SUN_ELEV = [[0, 72], [20, 28], [50, 52], [100, 58]];

  function sampleNum(stops, v) {
    for (var i = 0; i < stops.length - 1; i++) {
      if (v >= stops[i][0] && v <= stops[i + 1][0]) return lerp(stops[i][1], stops[i + 1][1], (v - stops[i][0]) / (stops[i + 1][0] - stops[i][0]));
    }
    return stops[stops.length - 1][1];
  }
  var smooth = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var NIGHT_TOP = new T.Color('#071026'), NIGHT_HOR = new T.Color('#1b2a4a'), WARM_HOR = new T.Color('#ff9a62');
  /* f = fraction of the 90-second day. The day starts at 07:00 and runs 24 hours. */
  function dayState(f) {
    var h = (7 + 24 * f) % 24, u = (h - 6) / 14, out = { hour: h };
    if (u >= 0 && u <= 1) {
      out.dayAmt = smooth(u / 0.14) * smooth((1 - u) / 0.14);
      out.elev = 6 + 64 * Math.sin(Math.PI * u); out.az = lerp(-1.25, 2.25, u);
    } else {
      var m = clamp(((h - 20 + 24) % 24) / 10, 0, 1);
      out.dayAmt = 0; out.elev = 8 + 52 * Math.sin(Math.PI * m); out.az = lerp(-1.25, 2.25, m);
    }
    return out;
  }
  function dirFrom(elevDeg, az) {
    var e = elevDeg * Math.PI / 180; return new T.Vector3(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az));
  }
  function applyLighting(v) {
    var sunAmt = clamp(1 - (v - 30) / 40, 0, 1), rain = clamp((v - 52) / 48, 0, 1), hot = clamp((12 - v) / 12, 0, 1);
    var ds = dayState(W.fCur), dayAmt = ds.dayAmt, night = 1 - dayAmt, moonMode = dayAmt < 0.35;
    var lowSun = clamp(1 - ds.elev / 32, 0, 1) * dayAmt;
    var top = sampleStops(SKY_TOP, v).lerp(new T.Color('#c9748a'), lowSun * 0.35).lerp(NIGHT_TOP, night);
    var hor = sampleStops(SKY_HOR, v).lerp(WARM_HOR, lowSun * 0.85).lerp(NIGHT_HOR, night);
    W.skyMat.uniforms.top.value.copy(top); W.skyMat.uniforms.hor.value.copy(hor);
    W.scene.fog.color.copy(hor); W.scene.fog.near = lerp(22, 12, rain); W.scene.fog.far = lerp(70, 42, rain);
    /* sun by day, moon by night: the one directional light is whichever is up */
    var dayI = (0.45 + 2.0 * sunAmt) * dayAmt, moonI = 1.5 * (1 - 0.4 * rain) * night;
    var sunElev = clamp(ds.elev + (sampleNum(SUN_ELEV, v) - 52) * 0.35 * dayAmt, 8, 80);
    var sunDir = dirFrom(sunElev, ds.az), moonDir = dirFrom(ds.elev, ds.az + Math.PI);
    if (moonMode) { W.sun.color.set(0xa9bcff); W.sun.intensity = moonI + dayI; W.sun.position.copy(moonDir).multiplyScalar(22); }
    else { W.sun.color.copy(sampleStops(SUN_COL, v)).lerp(new T.Color(0xff9a55), lowSun * 0.7); W.sun.intensity = dayI; W.sun.position.copy(sunDir).multiplyScalar(22); }
    W.hemi.color.copy(top); W.hemi.groundColor.set(0x5a4a38).lerp(new T.Color(0x2a2c3a), night);
    W.hemi.intensity = lerp(0.62, 0.7 + 0.35 * rain, dayAmt);
    W.sunSprite.position.copy(sunDir).multiplyScalar(70);
    W.sunSprite.material.opacity = clamp(sunAmt * 1.1, 0, 1) * dayAmt; W.sunSprite.scale.setScalar(lerp(18, 30, hot));
    W.sunSprite.material.color.set(hot > 0.4 ? 0xffb35a : 0xfff1c4).lerp(new T.Color(0xff8a4a), lowSun * 0.6);
    W.moonSprite.position.copy(moonDir).multiplyScalar(70); W.moonSprite.material.opacity = clamp(night * (1 - 0.8 * rain), 0, 1);
    W.stars.material.opacity = clamp(night * 1.3 - rain - 0.15, 0, 0.95);
    W.rainAmt = rain; W.wind = 0.5 + rain * 1.4 + hot * 0.3;
    W.renderer.toneMappingExposure = lerp(0.95, 0.85, rain) * (1 + 0.45 * night);
    var dark = (1 - v * 0.0034) * (0.3 + 0.7 * dayAmt);
    W.clouds.forEach(function (c) {
      c.material.opacity = clamp((v - c.userData.start) / 35, 0, 1) * 0.92;
      c.material.color.setRGB(dark, dark, dark * 1.04);
    });
    var n = Math.floor(rain * W.rainN);
    W.rain.geometry.setDrawRange(0, n * 2);
    W.rain.visible = n > 0;
  }

  function init(container, cb, layout) {
    if (layout) { COLS = layout.cols || COLS; ROWS = layout.rows || ROWS; }
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;
    var scene = new T.Scene();
    W = { renderer: renderer, scene: scene, cb: cb || {}, container: container, plots: [], selected: -1, vCur: 40, vTarget: 40, fCur: 0, fTarget: 0, fx: [], t0: performance.now() };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
    container.appendChild(renderer.domElement);
    scene.fog = new T.Fog(0xcfe8f7, 22, 70);

    W.camera = new T.PerspectiveCamera(38, 4 / 3, 0.1, 200);
    W.cam = { az: 0.5, pol: 1.26, dist: 9.4, tAz: 0.5, tPol: 1.26, tDist: 9.4 };
    W.target = new T.Vector3(0, 0.7, 0.4);
    W.bedW = COLS * CELL + 0.7; W.bedD = ROWS * CELL + 0.7;

    /* sky dome + sun + clouds */
    W.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x6fb3e8) }, hor: { value: new T.Color(0xcfe8f7) } },
      vertexShader: 'varying float vy; void main(){ vy = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying float vy; void main(){ float t = smoothstep(-0.05, 0.6, vy); gl_FragColor = vec4(mix(hor, top, t), 1.0); }'
    });
    var dome = new T.Mesh(new T.SphereGeometry(100, 32, 16), W.skyMat); scene.add(dome);
    W.sunSprite = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('rgba(255,250,220,1)', 'rgba(255,220,120,0)'), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
    scene.add(W.sunSprite);
    W.moonSprite = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('rgba(240,246,255,1)', 'rgba(170,195,255,0)'), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
    W.moonSprite.scale.setScalar(9); scene.add(W.moonSprite);
    var sr = rng(77), sp = new Float32Array(600 * 3);
    for (var si = 0; si < 600; si++) {
      var sa = sr() * 6.283, sy = 0.06 + sr() * 0.94, sq = Math.sqrt(1 - sy * sy);
      sp.set([Math.cos(sa) * sq * 92, sy * 92, Math.sin(sa) * sq * 92], si * 3);
    }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    W.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    scene.add(W.stars);
    var cloudMap = cloudTexture(); W.clouds = [];
    for (var i = 0; i < 8; i++) {
      var c = new T.Sprite(new T.SpriteMaterial({ map: cloudMap, transparent: true, depthWrite: false, fog: false }));
      var a = i * 0.9 + 0.3, d = 55 + (i % 3) * 8;
      c.position.set(Math.sin(a) * d, 14 + (i % 4) * 4.5, -Math.cos(a) * d * 0.9 - 8);
      c.scale.set(34 + (i % 3) * 10, 17 + (i % 3) * 5, 1);
      c.userData.start = 6 + i * 6; c.userData.speed = 0.25 + (i % 4) * 0.1;
      scene.add(c); W.clouds.push(c);
    }

    /* lights */
    W.hemi = new T.HemisphereLight(0xbfd9f2, 0x5a4a38, 0.8); scene.add(W.hemi);
    W.sun = new T.DirectionalLight(0xfff0d0, 2); W.sun.castShadow = true;
    W.sun.shadow.mapSize.set(2048, 2048);
    var sc = W.sun.shadow.camera; sc.left = -9.5; sc.right = 9.5; sc.top = 9.5; sc.bottom = -9.5; sc.near = 1; sc.far = 60;
    W.sun.shadow.bias = -0.0006; W.sun.shadow.normalBias = 0.02; W.sun.shadow.radius = 3;
    scene.add(W.sun); scene.add(W.sun.target);

    /* ground */
    W.groundMat = new T.MeshStandardMaterial({ map: grassTexture(), roughness: 1 });
    var ground = new T.Mesh(new T.CircleGeometry(60, 48), W.groundMat);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    /* raised wooden bed */
    var wood = woodTexture(), woodMat = new T.MeshStandardMaterial({ map: wood, roughness: 0.85 });
    W.woodMats = [woodMat];
    var lenX = COLS * CELL + 0.1, lenZ = ROWS * CELL + 0.1, thick = 0.16, hgt = 0.5;
    function box(w, h, d, x, y, z, mat) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
    box(lenX + thick * 2, hgt, thick, 0, hgt / 2, lenZ / 2 + thick / 2, woodMat);
    box(lenX + thick * 2, hgt, thick, 0, hgt / 2, -lenZ / 2 - thick / 2, woodMat);
    box(thick, hgt, lenZ, lenX / 2 + thick / 2, hgt / 2, 0, woodMat);
    box(thick, hgt, lenZ, -lenX / 2 - thick / 2, hgt / 2, 0, woodMat);
    var capMat = new T.MeshStandardMaterial({ map: wood, color: 0xe3c79b, roughness: 0.8 }); W.capMat = capMat;
    box(lenX + thick * 2 + 0.12, 0.05, 0.24, 0, hgt + 0.02, lenZ / 2 + thick / 2, capMat);
    box(lenX + thick * 2 + 0.12, 0.05, 0.24, 0, hgt + 0.02, -lenZ / 2 - thick / 2, capMat);
    box(0.24, 0.05, lenZ + 0.12, lenX / 2 + thick / 2, hgt + 0.02, 0, capMat);
    box(0.24, 0.05, lenZ + 0.12, -lenX / 2 - thick / 2, hgt + 0.02, 0, capMat);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) { box(0.22, hgt + 0.1, 0.22, s[0] * (lenX / 2 + thick / 2), (hgt + 0.1) / 2, s[1] * (lenZ / 2 + thick / 2), woodMat); });
    box(lenX, 0.3, lenZ, 0, SOIL_Y - 0.17, 0, new T.MeshStandardMaterial({ color: 0x2a1d14, roughness: 1 }));

    /* soil plots: lumpy mounds you can tap */
    var soilTex = soilTexture(), pickables = []; W.soilMats = []; W.soilBase = new T.Color(0xf2dcc4);
    for (i = 0; i < COLS * ROWS; i++) {
      var col = i % COLS, row = Math.floor(i / COLS), px = (col - (COLS - 1) / 2) * CELL, pz = (row - (ROWS - 1) / 2) * CELL;
      var geo = new T.PlaneGeometry(CELL - 0.08, CELL - 0.08, 14, 14); geo.rotateX(-Math.PI / 2);
      var pos = geo.attributes.position, rr = rng(100 + i), half = (CELL - 0.08) / 2;
      for (var k = 0; k < pos.count; k++) {
        var x = pos.getX(k), z = pos.getZ(k), edge = Math.max(Math.abs(x), Math.abs(z)) / half;
        pos.setY(k, 0.05 * (1 - edge * edge) + (rr() - 0.5) * 0.018);
      }
      geo.computeVertexNormals();
      var soilMat = new T.MeshStandardMaterial({ map: soilTex, roughness: 1, color: 0xf2dcc4 }); W.soilMats.push(soilMat);
      var soil = new T.Mesh(geo, soilMat);
      soil.position.set(px, SOIL_Y, pz); soil.receiveShadow = true; soil.userData.plot = i;
      scene.add(soil); pickables.push(soil);
      var holder = new T.Group(); holder.position.set(px, SOIL_Y + 0.03, pz); scene.add(holder);
      var ready = new T.Sprite(new T.SpriteMaterial({ map: iconTexture('ready'), transparent: true, depthTest: false })); ready.scale.set(0.3, 0.3, 1); ready.visible = false; ready.renderOrder = 10; scene.add(ready);
      var thirsty = new T.Sprite(new T.SpriteMaterial({ map: iconTexture('thirsty'), transparent: true, depthTest: false })); thirsty.scale.set(0.26, 0.26, 1); thirsty.visible = false; thirsty.renderOrder = 10; scene.add(thirsty);
      W.plots.push({ px: px, pz: pz, soil: soil, holder: holder, plantGroup: null, weedGroup: null, sig: '', height: 0.3, tint: new T.Color(0xf2dcc4), ready: ready, thirsty: thirsty, born: 0, fresh: false, seed: i });
    }
    W.pickables = pickables;

    /* selection outline */
    var h = (CELL - 0.04) / 2, ringGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(-h, 0, -h), new T.Vector3(h, 0, -h), new T.Vector3(h, 0, h), new T.Vector3(-h, 0, h)]);
    W.ring = new T.LineLoop(ringGeo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true })); W.ring.visible = false; W.ring.renderOrder = 9; scene.add(W.ring);

    /* scenery: fence, watering can, crate, stones */
    var fenceMat = new T.MeshStandardMaterial({ map: wood, color: 0xd9bb8c, roughness: 0.9 });
    var railMat = new T.MeshStandardMaterial({ map: wood, color: 0xd9bb8c, roughness: 0.9 }); W.fenceMat = fenceMat; W.railMat = railMat;
    for (i = -7; i <= 7; i++) {
      box(0.16, 1.3, 0.1, i * 1.3, 0.65, -8.5, fenceMat);
    }
    box(21, 0.1, 0.06, 0, 1.05, -8.58, railMat); box(21, 0.1, 0.06, 0, 0.5, -8.58, railMat);
    var tin = new T.MeshStandardMaterial({ color: 0x9fb2bf, metalness: 0.65, roughness: 0.38 });
    var can = new T.Mesh(new T.CylinderGeometry(0.2, 0.23, 0.34, 20), tin); can.position.set(5.6, 0.17, 3.2); can.castShadow = true; scene.add(can);
    var spout = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 0.4, 10), tin); spout.position.set(5.35, 0.34, 3.2); spout.rotation.z = 0.9; spout.castShadow = true; scene.add(spout);
    var handle = new T.Mesh(new T.TorusGeometry(0.15, 0.018, 8, 18, Math.PI), tin); handle.position.set(5.6, 0.3, 3.2); handle.rotation.z = -0.3; handle.castShadow = true; scene.add(handle);
    var crateMat = new T.MeshStandardMaterial({ map: wood, color: 0xcfa675, roughness: 0.9 }); W.crateMat = crateMat;
    box(0.7, 0.05, 0.5, -5.6, 0.03, 3.3, crateMat);
    box(0.7, 0.3, 0.05, -5.6, 0.17, 3.54, crateMat); box(0.7, 0.3, 0.05, -5.6, 0.17, 3.06, crateMat);
    box(0.05, 0.3, 0.5, -5.93, 0.17, 3.3, crateMat); box(0.05, 0.3, 0.5, -5.27, 0.17, 3.3, crateMat);
    var stoneMat = new T.MeshStandardMaterial({ color: 0x77736b, roughness: 0.95 });
    for (i = 0; i < 4; i++) {
      var stone = new T.Mesh(new T.CylinderGeometry(0.24 + (i % 2) * 0.04, 0.27, 0.05, 9), stoneMat);
      stone.position.set(-0.5 + i * 0.55, 0.025, 5.5 + (i % 2) * 0.2); stone.rotation.y = i; stone.receiveShadow = true; stone.castShadow = true; scene.add(stone);
    }

    /* falling rain */
    W.rainN = 1500; var rp = new Float32Array(W.rainN * 6), rs = new Float32Array(W.rainN);
    var rr2 = rng(5);
    for (i = 0; i < W.rainN; i++) {
      var rx = (rr2() - 0.5) * 22, ry = rr2() * 11, rz = (rr2() - 0.5) * 22;
      rp.set([rx, ry, rz, rx - 0.05, ry - 0.55, rz], i * 6); rs[i] = 9 + rr2() * 4;
    }
    var rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
    W.rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xd6e8f8, transparent: true, opacity: 0.5, fog: false }));
    W.rain.frustumCulled = false; W.rainSpeed = rs; scene.add(W.rain);

    /* particle pool for little effects (water, harvest sparkles, soil puffs) */
    var pg = new T.SphereGeometry(0.03, 6, 5);
    for (i = 0; i < 70; i++) {
      var pm = new T.Mesh(pg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true })); pm.visible = false; scene.add(pm);
      W.fx.push({ m: pm, vel: new T.Vector3(), life: 0, max: 1, g: 0 });
    }

    /* swap in the AI-made photo textures when they arrive (live site only) */
    loadPhoto('soil.webp', function (t) {
      repeatTex(t, 1.4, 1.4); W.soilBase.set(0xffffff);
      W.soilMats.forEach(function (m) { m.map = t; m.color.set(0xffffff); m.needsUpdate = true; });
      W.plots.forEach(function (pl) { pl.soil.material.color.set(0xffffff); });
    });
    loadPhoto('wood.webp', function (t) {
      [W.woodMats[0]].forEach(function (m) { m.map = t; m.color.set(0xe3b883); m.needsUpdate = true; });
      W.capMat.map = t; W.capMat.color.set(0xf1d2a6); W.capMat.needsUpdate = true;
      W.crateMat.map = t; W.crateMat.color.set(0xd9b080); W.crateMat.needsUpdate = true;
      W.railMat.map = t; W.railMat.color.set(0xd9b080); W.railMat.needsUpdate = true;
      var post = t.clone(); post.center.set(0.5, 0.5); post.rotation = Math.PI / 2; post.needsUpdate = true;
      W.fenceMat.map = post; W.fenceMat.color.set(0xd9b080); W.fenceMat.needsUpdate = true;
    });
    loadPhoto('grass.webp', function (t) { repeatTex(t, 24, 24); W.groundMat.map = t; W.groundMat.needsUpdate = true; });
    var pending = 0, rebuildSoon = function () {
      if (pending) return; pending = 1;
      setTimeout(function () { pending = 0; W.plots.forEach(function (pl) { pl.sig = ''; }); if (W.lastS) sync(W.lastS, W.lastPlants, W.lastThirsty); }, 60);
    };
    ['tomato', 'spinach', 'chilli', 'coriander', 'carrot'].forEach(function (k) {
      loadPhoto('leaf-' + k + '.webp', function (t) { upgradeLeaf(k, t); rebuildSoon(); });
    });

    applyLighting(40);
    bindControls();
    var ro = new ResizeObserver(resize); ro.observe(container); resize();
    renderer.setAnimationLoop(frame);
    return true;
  }

  function resize() {
    if (!W) return;
    var w = Math.max(200, W.container.clientWidth), h = Math.max(200, W.container.clientHeight);
    W.renderer.setSize(w, h, false);
    W.camera.aspect = w / h;
    /* keep the whole bed in view: move the camera back on tall, narrow screens, and look down more steeply there */
    var need = (W.bedW + 2.2) / (2 * Math.tan(19 * Math.PI / 180) * (w / h));
    W.fitDist = Math.max(1.5, need / 9.4);
    if (!W.userMoved) { var pol = w / h < 0.9 ? 1.0 : 1.26; W.cam.pol = W.cam.tPol = pol; }
    W.camera.updateProjectionMatrix();
  }

  /* ---------- look-around controls: drag to turn, wheel or pinch to zoom ---------- */
  function bindControls() {
    var el = W.renderer.domElement, ptrs = {}, down = null, pinch = 0;
    el.addEventListener('pointerdown', function (e) {
      el.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      down = { x: e.clientX, y: e.clientY, moved: 0, n: Object.keys(ptrs).length, button: e.button };
      pinch = pinchDist(ptrs);
    });
    el.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId];
      if (!p) { hover(e); return; }
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      var n = Object.keys(ptrs).length;
      if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      if (n === 1) { W.userMoved = true; W.cam.tAz -= dx * 0.006; W.cam.tPol = clamp(W.cam.tPol - dy * 0.005, 0.35, 1.28); }
      else if (n === 2) { var d = pinchDist(ptrs); if (pinch) W.cam.tDist = clamp(W.cam.tDist * (pinch / d), 3.2, 14); pinch = d; }
    });
    function end(e) {
      var wasClick = down && down.button === 0 && down.moved < 6 && down.n === 1 && e.type === 'pointerup';
      delete ptrs[e.pointerId];
      if (wasClick) { var i = pick(e); if (i === -2) { if (W.cb.onCow) W.cb.onCow(); } else if (i >= 0 && W.cb.onPick) W.cb.onPick(i); }
      down = null; pinch = 0;
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', function (e) { e.preventDefault(); W.cam.tDist = clamp(W.cam.tDist * (1 + e.deltaY * 0.0012), 3.2, 14); }, { passive: false });
    el.addEventListener('pointerleave', function () { if (W.cb.onHover) W.cb.onHover(-1); });
  }
  function pinchDist(p) {
    var k = Object.keys(p); if (k.length < 2) return 0;
    return Math.hypot(p[k[0]].x - p[k[1]].x, p[k[0]].y - p[k[1]].y);
  }
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(e) {
    var r = W.renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, W.camera);
    if (W.cow && ray.intersectObject(W.cow.group, true).filter(function (h) { return !h.object.isSprite; }).length) return -2;   // the cow is on top
    var objs = W.pickables.slice();
    W.plots.forEach(function (p) { if (p.plantGroup) objs.push(p.plantGroup); });
    var hits = ray.intersectObjects(objs, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      while (o) { if (typeof o.userData.plot === 'number') return o.userData.plot; o = o.parent; }
    }
    return -1;
  }
  var hoverQueued = false, lastHoverEvent = null;
  function hover(e) {
    lastHoverEvent = e;
    if (hoverQueued) return; hoverQueued = true;
    requestAnimationFrame(function () {
      hoverQueued = false;
      if (W && lastHoverEvent && W.cb.onHover) { var i = pick(lastHoverEvent); if (i >= 0) W.cb.onHover(i); }
    });
  }

  /* ---------- game state -> scene ---------- */
  function disposeGroup(g) {
    g.traverse(function (o) { if (o.geometry && o.geometry !== leafGeo) o.geometry.dispose(); if (o.material && !o.material.map && o.material !== stemMat && o.material !== stemMatWilt) o.material.dispose(); });
  }
  function sync(S, PLANTS, thirsty) {
    if (!W) return;
    W.lastS = S; W.lastPlants = PLANTS; W.lastThirsty = thirsty;
    S.plots.forEach(function (p, i) {
      var pl = W.plots[i], P = p.plant && (typeof PLANTS === 'function' ? PLANTS(p) : PLANTS[p.plant]);
      var g = P ? clamp(p.growth / P.days, 0.02, 1) : 0, wilt = !!P && (p.health < 55 || p.water < 25);
      var sig = (P ? p.plant + '|' + Math.round(g * 14) + '|' + (wilt ? 1 : 0) : 'none') + '|' + (p.weeds ? 1 + Math.min(9, p.weedAge || 0) : 0);
      if (sig !== pl.sig) {
        var prevKey = pl.sig.split('|')[0], newKey = P ? p.plant : 'none';
        if (pl.plantGroup) { pl.holder.remove(pl.plantGroup); disposeGroup(pl.plantGroup); pl.plantGroup = null; }
        if (pl.weedGroup) { pl.holder.remove(pl.weedGroup); disposeGroup(pl.weedGroup); pl.weedGroup = null; }
        pl.height = 0.3;
        if (P) {
          var built = buildPlant(p.plant, g, wilt, 1000 + i * 31 + p.plant.length * 7);
          built.group.userData.plot = i; pl.plantGroup = built.group; pl.height = built.height; pl.holder.add(built.group);
          if (prevKey !== newKey) { pl.born = performance.now(); pl.fresh = true; }
        }
        if (p.weeds) { pl.weedGroup = buildWeeds(500 + i, p.weedAge || 0); pl.weedGroup.userData.plot = i; pl.holder.add(pl.weedGroup); }
        pl.sig = sig;
      }
      /* wetter soil looks darker */
      var wet = P ? clamp(p.water / 100, 0, 1) : 0.35;
      pl.tint.copy(W.soilBase).lerp(new T.Color(0x6a5547), wet * 0.85);
      pl.ready.visible = !!P && p.growth >= P.days;
      pl.thirsty.visible = !!P && (thirsty ? thirsty(p) : p.water < 30);
    });
  }
  function setSelected(i) {
    if (!W) return;
    W.selected = i;
    if (i >= 0) { var p = W.plots[i]; W.ring.position.set(p.px, SOIL_Y + 0.075, p.pz); }
    W.ring.visible = i >= 0;
  }
  function setSky(v) { if (W) W.vTarget = v; }
  function setTime(f) { if (W) W.fTarget = clamp(f, 0, 0.9999); }

  function burst(i, kind) {
    var pl = W.plots[i], n = kind === 'water' ? 22 : 16, used = 0;
    for (var k = 0; k < W.fx.length && used < n; k++) {
      var f = W.fx[k]; if (f.life > 0) continue; used++;
      var m = f.m; m.visible = true; m.material.opacity = 1;
      if (kind === 'water') {
        m.material.color.set(0x7fc4ee); m.position.set(pl.px + (Math.random() - 0.5) * 0.7, SOIL_Y + 1.2 + Math.random() * 0.4, pl.pz + (Math.random() - 0.5) * 0.7);
        f.vel.set(0, -1.2 - Math.random(), 0); f.g = -5; f.max = f.life = 0.75;
      } else if (kind === 'harvest') {
        m.material.color.set(0xffd45a); m.position.set(pl.px, SOIL_Y + 0.2 + pl.height * 0.6, pl.pz);
        f.vel.set((Math.random() - 0.5) * 1.2, 1.4 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2); f.g = -3.5; f.max = f.life = 1.0;
      } else if (kind === 'munch') {
        m.material.color.set(0x7fbf5a); m.position.set(pl.px + (Math.random() - 0.5) * 0.5, SOIL_Y + 0.3 + pl.height * 0.8, pl.pz + (Math.random() - 0.5) * 0.5);
        f.vel.set((Math.random() - 0.5) * 1.4, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 1.4); f.g = -4; f.max = f.life = 0.8;
      } else if (kind === 'poof') {
        m.material.color.set(0xe9e2d0); m.position.set(pl.px + (Math.random() - 0.5) * 0.9, SOIL_Y + 0.15, pl.pz + (Math.random() - 0.5) * 0.9);
        f.vel.set((Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 1.6); f.g = -2.5; f.max = f.life = 0.9;
      } else if (kind === 'lime' || kind === 'sulphur') {
        m.material.color.set(kind === 'lime' ? 0xf6f4ec : 0xf2d13c); m.position.set(pl.px + (Math.random() - 0.5) * 0.7, SOIL_Y + 0.7 + Math.random() * 0.3, pl.pz + (Math.random() - 0.5) * 0.7);
        f.vel.set((Math.random() - 0.5) * 0.5, -0.3 - Math.random() * 0.4, (Math.random() - 0.5) * 0.5); f.g = -1.2; f.max = f.life = 0.9;
      } else if (kind === 'weed') {
        m.material.color.set(0x8bbf4f); m.position.set(pl.px + (Math.random() - 0.5) * 0.6, SOIL_Y + 0.12, pl.pz + (Math.random() - 0.5) * 0.6);
        f.vel.set((Math.random() - 0.5) * 0.8, 1 + Math.random(), (Math.random() - 0.5) * 0.8); f.g = -4; f.max = f.life = 0.7;
      } else {
        m.material.color.set(0x8a6a4a); m.position.set(pl.px + (Math.random() - 0.5) * 0.4, SOIL_Y + 0.1, pl.pz + (Math.random() - 0.5) * 0.4);
        f.vel.set((Math.random() - 0.5) * 0.7, 0.8 + Math.random() * 0.6, (Math.random() - 0.5) * 0.7); f.g = -3; f.max = f.life = 0.6;
      }
    }
  }

  /* ---------- animation loop ---------- */
  var lastT = 0, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    if (!W || document.hidden) return;
    var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; var t = now / 1000;
    /* smooth sky + camera */
    var changed = false;
    if (Math.abs(W.vCur - W.vTarget) > 0.02) { W.vCur += (W.vTarget - W.vCur) * Math.min(1, dt * 6); changed = true; }
    if (W.fCur !== W.fTarget) {
      var df = W.fTarget - W.fCur;
      W.fCur = (Math.abs(df) > 0.5 || Math.abs(df) < 0.0004) ? W.fTarget : W.fCur + df * Math.min(1, dt * 10);
      changed = true;
    }
    if (changed || W.needsLight) { applyLighting(W.vCur); W.needsLight = false; }
    var c = W.cam, k = Math.min(1, dt * 8);
    c.az += (c.tAz - c.az) * k; c.pol += (c.tPol - c.pol) * k; c.dist += (c.tDist - c.dist) * k;
    var d = c.dist * (W.fitDist || 1);
    W.camera.position.set(W.target.x + d * Math.sin(c.pol) * Math.sin(c.az), W.target.y + d * Math.cos(c.pol), W.target.z + d * Math.sin(c.pol) * Math.cos(c.az));
    W.camera.lookAt(W.target);
    /* clouds drift, rain falls */
    W.clouds.forEach(function (cl) { cl.position.x += cl.userData.speed * dt * (reduce ? 0 : 1); if (cl.position.x > 90) cl.position.x = -90; });
    if (W.rain.visible && !reduce) {
      var pa = W.rain.geometry.attributes.position.array, n = Math.floor(W.rainAmt * W.rainN);
      for (var i = 0; i < n; i++) {
        var o = i * 6, dy = W.rainSpeed[i] * dt;
        pa[o + 1] -= dy; pa[o + 4] -= dy;
        if (pa[o + 4] < 0.2) { pa[o + 1] += 11; pa[o + 4] += 11; }
      }
      W.rain.geometry.attributes.position.needsUpdate = true;
    }
    /* plants sway, pop in, icons bob */
    W.plots.forEach(function (pl, i) {
      pl.soil.material.color.lerp(pl.tint, 0.1);
      var g = pl.plantGroup;
      if (g) {
        var sway = reduce ? 0 : Math.sin(t * 1.4 + i * 1.7) * 0.022 * W.wind;
        g.rotation.z = sway; g.rotation.x = reduce ? 0 : Math.cos(t * 1.1 + i) * 0.015 * W.wind;
        if (pl.fresh) {
          var a = clamp((now - pl.born) / 450, 0, 1), s = a < 1 ? 0.25 + 0.75 * (1 - Math.pow(1 - a, 3)) + Math.sin(a * 3.14) * 0.08 : 1;
          g.scale.setScalar(s * PLANT_SCALE); if (a >= 1) pl.fresh = false;
        } else if (g.scale.x !== PLANT_SCALE) g.scale.setScalar(PLANT_SCALE);
      }
      var bob = Math.sin(t * 2.4 + i) * 0.03, y = SOIL_Y + 0.3 + pl.height * PLANT_SCALE;
      var both = pl.ready.visible && pl.thirsty.visible, off = both ? 0.17 : 0;
      pl.ready.position.set(pl.px - off, y + bob, pl.pz); pl.thirsty.position.set(pl.px + off, y + bob, pl.pz);
    });
    if (W.ring.visible) W.ring.material.opacity = 0.65 + 0.3 * Math.sin(t * 3);
    animateCow(dt, t);
    /* little effects */
    W.fx.forEach(function (f) {
      if (f.life <= 0) return;
      f.life -= dt; if (f.life <= 0) { f.m.visible = false; return; }
      f.vel.y += f.g * dt; f.m.position.addScaledVector(f.vel, dt); f.m.material.opacity = clamp(f.life / f.max * 1.4, 0, 1);
    });
    W.renderer.render(W.scene, W.camera);
  }

  /* a still copy of what the player sees, without the floating icons and the selection outline */
  function snapshot() {
    if (!W) return null;
    var vis = W.plots.map(function (pl) { return [pl.ready.visible, pl.thirsty.visible]; }), ring = W.ring.visible;
    W.plots.forEach(function (pl) { pl.ready.visible = false; pl.thirsty.visible = false; });
    W.ring.visible = false;
    W.renderer.render(W.scene, W.camera);
    var src = W.renderer.domElement, c = document.createElement('canvas');
    c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
    W.plots.forEach(function (pl, i) { pl.ready.visible = vis[i][0]; pl.thirsty.visible = vis[i][1]; });
    W.ring.visible = ring;
    return c;
  }

  /* where a plot's plant is on screen (pixels inside the 3D area), so the page can float a button above it */
  function project(i) {
    if (!W || !W.plots[i]) return null;
    var pl = W.plots[i], v = new T.Vector3(pl.px, SOIL_Y + 0.3 + pl.height * PLANT_SCALE + 0.2, pl.pz);
    v.project(W.camera);
    return { x: (v.x * 0.5 + 0.5) * W.container.clientWidth, y: (-v.y * 0.5 + 0.5) * W.container.clientHeight, behind: v.z > 1 };
  }

  window.Garden3D = { snapshot: snapshot, project: project,
    init: init, sync: sync, setSelected: setSelected, setSky: setSky, setTime: setTime, setCow: setCow,
    fx: function (kind, i) { if (W) burst(i, kind); },
    pickedAt: function () { return -1; },
    _debug: function () { return W; }
  };
})();
