/* ASTRAL REQUIEM — procedural art v2.
   Dark-fantasy cosmic-gothic SVG: layered gradients, rim light, shadow sides,
   helmets/masks/glowing eyes (never round smiling faces), dense architecture.
   Every entity carries signature parts; scenes are multi-layer buildings. */
(function () {
'use strict';
var AR = window.AR = window.AR || {};
var UID = 0;
function hash(s) { s = String(s || 'x'); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function RNG(seed) { var a = hash(seed) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rgb(c) { c = String(c || '#888888').replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; var n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(c, d, t) { var a = rgb(c), b = rgb(d); function h(v) { v = Math.round(v); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + h(a[0] + (b[0] - a[0]) * t) + h(a[1] + (b[1] - a[1]) * t) + h(a[2] + (b[2] - a[2]) * t); }
function lite(c, t) { return mix(c, '#ffffff', t == null ? 0.35 : t); }
function dark(c, t) { return mix(c, '#0e0508', t == null ? 0.45 : t); }
var INK = '#11070a';
/* Round38 hand-drawn pass: heroes/enemies get reference-style thick ink.
   Main outlines (was 2.2-3) land at 4.6+, fine detail only x1.35 so rivets
   and vents do not blob. Applied as a post-pass on hero/enemy SVG only. */
function boldInk(svg, heroBoost) {
  /* round28: heroes get a further boost so armour plate outlines read as
     big hand-inked facets at battle size; enemies keep the round38 pass */
  return svg.replace(/stroke="(#11070a|#211218|#140a06|#1c0a08|#1d140a|#13060a|#0c0406|#170c08)" stroke-width="([0-9.]+)"/g,
    function (m, c, w) { w = parseFloat(w);
      var nw = heroBoost
        ? (w >= 2.2 ? Math.max(6.4, w * 2.3) : w >= 1.7 ? w * 2.7 : w * 1.6)
        : (w >= 2.2 ? Math.max(5.6, w * 2) : w >= 1.7 ? w * 2.4 : w * 1.5);
      return 'stroke="' + c + '" stroke-width="' + (Math.round(nw * 10) / 10) + '"'; });
}
/* round29 B-line: reference big-facet pass. Thick-ink flat plates laid over
   the fragmented detail: knight silver breastplate + red/gold plume + wide
   red cape + big shield sun; Sunshark round black body, pink back spikes,
   orange slit eyes, big fangs, claw shadows; Crownless God grey statue
   plates, gem crown band, purple slit eyes, claw pauldron. */
function r29Sun(ctx, cx, cy, r) {
  return rays(cx, cy, r * 0.52, r, 12, '#F4CE83', 0.98)
    + CI(cx, cy, r * 0.5, ctx.rad('#fff3c4', '#C69A50'), ' stroke="' + INK + '" stroke-width="3"')
    + CI(cx, cy, r * 0.2, '#D94D58', ' stroke="' + INK + '" stroke-width="2.2"');
}
/* round42 shield faces (blocks 18/22): the reference shield is a plain
   field with ONE small gold sun — a solid orb and eight straight tapered
   rays, no target rings, no dashed orbit, no red core. Repainting the
   whole face inside the hero/enemy overlay leaves shieldArt (shared
   with card art) untouched. Ray/orb strokes use brown, not INK, so the
   boldInk post-pass cannot fatten them into blobs. */
function r42SunFace(ctx, cx, cy, r) {
  var s = '';
  for (var i = 0; i < 8; i++) {
    var a = i / 8 * Math.PI * 2 - Math.PI / 2,
        len = r * (i % 2 ? 0.82 : 1), wdt = r * 0.085,
        bx = cx + Math.cos(a) * r * 0.3, by = cy + Math.sin(a) * r * 0.3,
        px = Math.cos(a + Math.PI / 2) * wdt, py = Math.sin(a + Math.PI / 2) * wdt;
    s += PG([[bx + px, by + py], [cx + Math.cos(a) * len, cy + Math.sin(a) * len], [bx - px, by - py]],
      ctx.grad('#F4CE83', '#d98a2e', 0.7, 1), ' stroke="#7a4a12" stroke-width="1.3" stroke-linejoin="round"');
  }
  s += CI(cx, cy, r * 0.34, ctx.rad('#ffe9a8', '#d98a2e'), ' stroke="#7a4a12" stroke-width="2"')
     + CI(cx - r * 0.11, cy - r * 0.12, r * 0.1, '#fff6da', ' opacity=".95"');
  return s;
}
function r42ShieldFace(ctx, x, y, w, h, field1, field2, rim) {
  function shieldPath(ix, iy, iw, ih) {
    return 'M' + ix + ' ' + iy + ' L' + (ix + iw) + ' ' + iy
      + ' L' + (ix + iw) + ' ' + (iy + ih * 0.42)
      + ' Q' + (ix + iw) + ' ' + (iy + ih * 0.82) + ' ' + (ix + iw / 2) + ' ' + (iy + ih)
      + ' Q' + ix + ' ' + (iy + ih * 0.82) + ' ' + ix + ' ' + (iy + ih * 0.42) + 'Z';
  }
  var s = P(shieldPath(x, y, w, h), ctx.grad(lite(rim, 0.3), dark(rim, 0.45), 0.8, 1),
      ' stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"');
  var ix = x + w * 0.09, iy = y + h * 0.055, iw = w * 0.82, ih = h * 0.885;
  s += P(shieldPath(ix, iy, iw, ih), ctx.grad(field1, field2, 0.72, 1),
      ' stroke="' + lite(rim, 0.45) + '" stroke-width="2.4" stroke-linejoin="round"');
  /* plain-field modelling only: lit left facet, shadow right facet */
  s += PG([[ix + 3, iy + 4], [x + w * 0.34, iy + 4], [x + w * 0.3, y + h * 0.78], [ix + 4, y + h * 0.6]],
      '#ffffff', ' opacity=".14"');
  s += PO('M' + (x + w * 0.66) + ' ' + iy + ' L' + (ix + iw) + ' ' + iy
      + ' L' + (ix + iw) + ' ' + (iy + ih * 0.42)
      + ' Q' + (ix + iw) + ' ' + (iy + ih * 0.82) + ' ' + (x + w / 2) + ' ' + (iy + ih)
      + ' Q' + (x + w * 0.64) + ' ' + (y + h * 0.62) + ' ' + (x + w * 0.66) + ' ' + iy + 'Z',
      '#000000', 0.26);
  s += LN(ix + 5, iy + 8, ix + 5, y + h * 0.58, '#ffffff', 3, 0.4);
  for (var i = 0; i < 5; i++)
    s += CI(x + w * (0.14 + i * 0.18), y + h * 0.032, 3.4, lite(rim, 0.55),
      ' stroke="#7a4a12" stroke-width="1.2"');
  s += r42SunFace(ctx, x + w / 2, y + h * 0.44, w * 0.36);
  return s;
}
/* Block 20 beast shadow: when a hooded humanoid enemy stands in the
   monster slot, a dark quadruped silhouette looms behind the robe —
   spiked back, merged head with one orange eye, stubby legs and white
   claw tips peeking past the cloak edges, ground ellipse aligned
   under its paws. Drawn before the humanoid body. */
function r42BeastShadow(ctx) {
  var s = EL(160, 310, 118, 11, '#000000', ' opacity=".5"');
  for (var i = 0; i < 6; i++) {
    var sx = 74 + i * 30, stop = 196 - Math.sin(i / 5 * Math.PI) * 22;
    s += PG([[sx - 12, 226], [sx, stop], [sx + 12, 226]], '#241a20',
      ' opacity=".82" stroke="#0c090b" stroke-width="2" stroke-linejoin="round"');
  }
  s += P('M44 288 Q34 226 92 210 Q152 194 212 206 Q256 214 278 238 Q292 262 268 282'
       + ' Q210 300 118 298 Q58 298 44 288Z', '#171216',
    ' opacity=".88" stroke="#0c090b" stroke-width="3" stroke-linejoin="round"');
  s += CI(262, 246, 5, '#ff8a2a', ' opacity=".95"')
     + P('M252 262 Q272 254 288 262 Q280 278 262 276 Q252 272 252 262Z', '#0c0406', ' opacity=".9"');
  for (var f = 0; f < 4; f++)
    s += PG([[260 + f * 8, 261], [266 + f * 8, 261], [263 + f * 8, 272]], '#ffffff',
      ' stroke="#4a3826" stroke-width="1" stroke-linejoin="round"');
  [76, 118, 196, 238].forEach(function (x) {
    s += EL(x, 309, 30, 7, '#000000', ' opacity=".55"');
    s += P('M' + (x - 15) + ' 282 L' + (x + 15) + ' 282 L' + (x + 13) + ' 306 L' + (x - 13) + ' 306Z',
      '#1d171c', ' opacity=".92" stroke="#0c090b" stroke-width="2.4" stroke-linejoin="round"');
    for (var t = -1; t <= 1; t++)
      s += PG([[x + t * 10 - 5, 304], [x + t * 10 + 5, 304], [x + t * 12, 315]], '#ffffff',
        ' stroke="#4a3826" stroke-width="1.2" stroke-linejoin="round"');
  });
  return s;
}
function r29Knight(ctx) {
  var s = '';
  /* Cape first: broad side falls plus a narrow centre fall. The centre
     fall stays visible in the gap between the separated legs, and the
     side falls cover the old straight tabard block so the new tapered
     torso and legs own the silhouette (no cylinder body). */
  s += P('M100 150 Q68 258 60 394 L106 394 Q100 282 114 176Z', ctx.grad('#c22a38', '#6d1424', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += P('M200 150 Q232 258 240 394 L194 394 Q200 282 186 176Z', ctx.grad('#b02434', '#5d1220', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += P('M138 284 L162 284 L165 394 L135 394Z', ctx.grad('#a8232f', '#4d0e1a', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"');
  s += LN(80, 214, 73, 382, '#F4CE83', 3, 0.65) + LN(220, 214, 227, 382, '#F4CE83', 3, 0.55)
     + LN(150, 302, 150, 386, '#3d0a14', 3, 0.8);
  /* Tapered arm sleeves with gold elbows, under the pauldrons. */
  s += PG([[82, 164], [112, 172], [104, 226], [74, 216]], ctx.grad('#e8e2d2', '#8f897c', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
  s += PG([[188, 172], [218, 164], [242, 214], [214, 228]], ctx.grad('#d8d2c2', '#7d7769', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
  s += CI(94, 222, 11, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="2.4"')
     + CI(228, 220, 11, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="2.4"');
  /* Breastplate: broad chest (x88-212) pinching to a narrow waist
     (x106-194) instead of straight cylinder sides. */
  s += P('M88 140 Q150 122 212 140 Q203 190 192 242 Q172 262 150 264 Q128 262 108 242 Q97 190 88 140Z',
    ctx.grad('#f6f2e6', '#8f897c', 0.78, 1), ' stroke="' + INK + '" stroke-width="3.2"');
  s += PG([[94, 146], [132, 136], [124, 238], [108, 240]], '#ffffff', ' opacity=".38"');
  s += PO('M176 134 Q202 138 212 140 Q209 196 194 242 Q180 254 164 260 Q178 196 176 134Z', '#000000', 0.2);
  s += P('M102 182 Q126 202 150 188 Q174 202 198 182', 'none', ' stroke="#5d574c" stroke-width="3" fill="none" opacity=".85"');
  s += P('M102 226 Q150 244 198 226', 'none', ' stroke="#5d574c" stroke-width="2.8" fill="none" opacity=".8"');
  s += LN(150, 140, 150, 250, '#ffffff', 2.6, 0.7)
     + LN(108, 154, 117, 234, '#8f897c', 2.4, 0.8) + LN(192, 154, 183, 234, '#6d675c', 2.4, 0.8);
  s += r42SunFace(ctx, 150, 196, 21);
  /* Belt cinched on the pinched waist, gold buckle and rivets. */
  s += P('M104 240 Q150 258 196 240 L194 266 Q150 282 106 266Z',
    ctx.grad('#7a1f2b', '#3d0f18', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += P('M107 247 Q150 264 193 247', 'none', ' stroke="#C69A50" stroke-width="3" fill="none"')
     + P('M108 261 Q150 277 192 261', 'none', ' stroke="#C69A50" stroke-width="2.6" fill="none" opacity=".85"');
  s += CI(122, 254, 4.5, '#F4CE83', ' stroke="' + INK + '" stroke-width="1.6"')
     + CI(178, 254, 4.5, '#F4CE83', ' stroke="' + INK + '" stroke-width="1.6"')
     + CI(150, 257, 13, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="2.4"')
     + CI(150, 257, 6, '#D94D58', ' stroke="' + INK + '" stroke-width="1.6"');
  /* Three flaring tasset plates below the belt. */
  s += PG([[104, 264], [140, 272], [136, 304], [98, 296]], ctx.grad('#d8d2c2', '#7d7769', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
  s += PG([[160, 272], [196, 264], [202, 296], [164, 304]], ctx.grad('#c9c2b0', '#6d675c', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
  s += PG([[134, 272], [166, 272], [169, 306], [131, 306]], ctx.grad('#f0ead8', '#98917f', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
  s += LN(102, 292, 134, 300, '#C69A50', 2.6, 0.9) + LN(166, 300, 198, 292, '#C69A50', 2.6, 0.9)
     + LN(136, 300, 164, 300, '#C69A50', 2.6, 0.9);
  /* Two separated legs: thigh plate, solid gold knee, greave and an
     outward sabaton each, red centre cape showing in the leg gap. */
  [-1, 1].forEach(function (dir) {
    var cx = 150 + dir * 28;
    s += P('M' + (cx - 21) + ' 300 L' + (cx + 21) + ' 300 L' + (cx + 18) + ' 338 L' + (cx - 18) + ' 338Z',
      ctx.grad(dir < 0 ? '#f0ead8' : '#d8d2c2', dir < 0 ? '#98917f' : '#7d7769', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[cx - 18, 303], [cx - 4, 303], [cx - 6, 335], [cx - 15, 335]], '#ffffff', ' opacity=".34"');
    s += LN(cx - 19, 319, cx + 19, 319, '#5d574c', 2.6, 0.85);
    s += P('M' + (cx - 17) + ' 352 L' + (cx + 17) + ' 352 L' + (cx + 15) + ' 376 L' + (cx - 15) + ' 376Z',
      ctx.grad(dir < 0 ? '#e8e2d2' : '#c9c2b0', dir < 0 ? '#8f897c' : '#6d675c', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="2.8"');
    s += LN(cx, 355, cx, 373, '#ffffff', 2.4, 0.65)
       + LN(cx - 15, 364, cx + 15, 364, '#5d574c', 2.4, 0.8);
    s += CI(cx, 343, 15, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="2.6"')
       + CI(cx - 4, 338, 5, '#fff3c4', ' opacity=".9"');
    s += PG([[cx - 16, 376], [cx + 16, 376], [cx + dir * 32, 389], [cx - dir * 14, 389]],
      ctx.grad('#d8d2c2', '#7d7769', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
    s += LN(cx - dir * 12, 385, cx + dir * 27, 385, '#C69A50', 2.6, 0.9);
  });
  /* Wide layered pauldrons: three stacked lames per shoulder, shoulder
     line x54-246 against the x106-194 waist, gold disc at the joint. */
  [-1, 1].forEach(function (dir) {
    var cx = 150 + dir * 62;
    /* one broad dome plate, then two crescent lame bands beneath it */
    s += P('M' + (cx - 42) + ' 148 Q' + (cx - 42) + ' 118 ' + cx + ' 116 Q' + (cx + 42) + ' 118 ' + (cx + 42) + ' 148'
      + ' Q' + cx + ' 160 ' + (cx - 42) + ' 148Z',
      ctx.grad('#f6f2e6', '#98917f', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += P('M' + (cx - 34) + ' 142 Q' + cx + ' 128 ' + (cx + 34) + ' 142', 'none',
      ' stroke="#ffffff" stroke-width="2.6" fill="none" opacity=".65"');
    [72, 62].forEach(function (w, i) {
      var y = 150 + i * 18;
      s += P('M' + (cx - w / 2) + ' ' + y + ' Q' + cx + ' ' + (y + 16) + ' ' + (cx + w / 2) + ' ' + y
        + ' L' + (cx + w / 2 - 4) + ' ' + (y + 14) + ' Q' + cx + ' ' + (y + 28) + ' ' + (cx - w / 2 + 4) + ' ' + (y + 14) + 'Z',
        ctx.grad(i ? '#d8d2c2' : '#e8e2d2', i ? '#6d675c' : '#8f897c', 0.75, 1),
        ' stroke="' + INK + '" stroke-width="2.8"');
      s += P('M' + (cx - w / 2 + 6) + ' ' + (y + 11) + ' Q' + cx + ' ' + (y + 23) + ' ' + (cx + w / 2 - 6) + ' ' + (y + 11),
        'none', ' stroke="#C69A50" stroke-width="2.4" fill="none" opacity=".85"');
    });
    /* gold rivets at the dome ends; the growth-stage shoulder gem
       sits at the joint, so no second disc is stacked under it */
    s += CI(cx - 32, 140, 5, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="1.8"')
       + CI(cx + 32, 140, 5, ctx.rad('#F4CE83', '#C69A50'), ' stroke="' + INK + '" stroke-width="1.8"');
  });
  /* Shield and sword redrawn over cape and pauldron edges. Block 18:
     reference face is plain violet under a thick gold rim with one
     small eight-ray gold sun — repainted whole so no target rings
     from the shared shieldArt emblem show through. */
  s += r42ShieldFace(ctx, 8, 188, 100, 146, '#6d4a9e', '#38215c', '#C69A50');
  s += sword(ctx, 246, 216, 186, 26, '#F0E4CC', '#C69A50');
  /* plume: gold sweep left, larger red sweep right */
  s += P('M150 60 Q102 4 54 20 Q94 32 108 58 Q82 46 62 64 Q102 78 132 94 L146 70Z', ctx.grad('#F4CE83', '#C69A50', 0.25, 1), ' stroke="' + INK + '" stroke-width="3.2"');
  s += P('M152 58 Q198 0 248 24 Q208 32 192 60 Q220 46 240 66 Q200 82 168 96 L154 70Z', ctx.grad('#e83a4a', '#8a1626', 0.8, 1), ' stroke="' + INK + '" stroke-width="3.2"');
  return s;
}
function r29Beast(ctx) {
  var s = '';
  /* Block 20 side profile: a second, shorter spike row behind the main
     crystals (bases buried by the body mass below), then ONE plain
     black quadruped silhouette — round rump left, back sloping up to
     a merged head right, no tail horn, no hooded-humanoid read. */
  for (var si = 0; si < 5; si++) {
    var sx = 80 + si * 38, stop = 84 - Math.sin(si / 4 * Math.PI) * 16;
    s += PG([[sx - 13, 130], [sx, stop], [sx + 13, 130]],
      ctx.grad('#8a3a5c', '#3d1626', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"');
  }
  s += P('M58 236 Q42 146 96 98 Q148 58 210 84 Q258 104 284 140 Q306 164 302 198'
       + ' Q298 234 254 250 Q188 266 104 256 Q68 252 58 236Z',
    ctx.grad('#453e44', '#141114', 0.78, 1), ' stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"');
  s += PO('M216 112 Q286 132 304 198 Q300 236 256 254 Q232 262 206 266 Q240 190 216 112Z', '#000000', 0.28);
  s += PG([[66, 196], [92, 138], [150, 112], [132, 196], [92, 228]], '#8d7f88', ' opacity=".2"');
  s += P('M52 210 Q44 156 88 130 Q142 100 206 112', 'none',
      ' stroke="#8a7f88" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"');
  /* rump crack + head separation arc, as in the reference */
  s += P('M96 150 L112 184 L98 220', 'none',
      ' stroke="#0c090b" stroke-width="3" fill="none" opacity=".85" stroke-linecap="round"');
  s += P('M226 126 Q206 176 226 230', 'none',
      ' stroke="#0c090b" stroke-width="3.4" fill="none" opacity=".8" stroke-linecap="round"');
  s += ST(150, 196, 6, '#F4CE83', 0.8) + ST(196, 158, 5, '#F4CE83', 0.7);
  /* Faceted back crystals: lit left facet, dark right facet, bright
     centre ridge and a cross-facet highlight line on every spike
     (coordinates mirror the spike row in beastBody). */
  for (var ci = 0; ci < 5; ci++) {
    var bx = 80 + ci * 38, by = 124 - Math.sin(ci / 4 * Math.PI) * 22,
        ax = 99 + ci * 38, ay = 62 - Math.sin(ci / 4 * Math.PI) * 32,
        ex = 118 + ci * 38, ey = 122 - Math.sin(ci / 4 * Math.PI) * 20,
        mx = (bx + ex) / 2, my = (by + ey) / 2;
    /* deep-magenta base repaint: reference spikes are dark wine, not
       the bright pink cones underneath */
    s += PG([[bx, by], [ax, ay], [ex, ey]], ctx.grad('#d97b9c', '#6e2442', 0.7, 1),
      ' stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"');
    s += PG([[bx, by], [ax, ay], [mx, my]], '#f6c3d4', ' opacity=".38"');
    s += PG([[ax, ay], [ex, ey], [mx, my]], '#5d2340', ' opacity=".45"');
    s += LN(ax, ay, mx, my, '#ffe3ee', 2.2, 0.75);
    s += LN(bx + (ax - bx) * 0.45, by + (ay - by) * 0.45,
            ex + (ax - ex) * 0.45, ey + (ay - ey) * 0.45, '#ffd7e6', 1.6, 0.5);
    s += LN(ax - 3, ay + 10, mx - 8, my - 14, '#ffffff', 1.8, 0.65);
  }
  /* Same facet treatment on the two head crystals. */
  s += PG([[232, 122], [218, 76], [254, 104]], ctx.grad('#c46a8d', '#5d2340', 0.7, 1),
      ' stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"')
     + PG([[268, 112], [276, 66], [292, 108]], ctx.grad('#c46a8d', '#5d2340', 0.7, 1),
      ' stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"');
  s += PG([[232, 122], [218, 76], [243, 113]], '#f6c3d4', ' opacity=".38"')
     + PG([[218, 76], [254, 104], [243, 113]], '#5d2340', ' opacity=".45"')
     + LN(218, 76, 243, 113, '#ffe3ee', 2.2, 0.75)
     + LN(226, 102, 238, 90, '#ffffff', 1.8, 0.6);
  s += PG([[268, 112], [276, 66], [280, 110]], '#f6c3d4', ' opacity=".5"')
     + PG([[276, 66], [292, 108], [280, 110]], '#5d2340', ' opacity=".45"')
     + LN(276, 66, 280, 110, '#ffe3ee', 2.2, 0.75)
     + LN(274, 84, 283, 96, '#ffffff', 1.8, 0.6);
  /* small orange slit eyes under heavy brows (reference scale, not
     the giant glowing wedges underneath). Brown fang strokes keep
     boldInk from eating the white. */
  s += EL(262, 154, 30, 10, '#ff7a1a', ' opacity=".22"');
  s += P('M238 150 L256 156 L240 161Z', '#ff8a2a') + P('M292 150 L274 156 L290 161Z', '#ff8a2a');
  s += LN(234, 140, 258, 148, INK, 4.4) + LN(296, 140, 272, 148, INK, 4.4);
  /* mouth at the snout edge, big white fangs */
  s += P('M240 194 Q272 182 302 194 Q294 224 262 224 Q244 214 240 194Z', '#16040a', ' stroke="' + INK + '" stroke-width="3"');
  for (var i = 0; i < 5; i++) s += PG([[250 + i * 11, 193], [258 + i * 11, 193], [254 + i * 11, 211]], '#ffffff', ' stroke="#4a3826" stroke-width="1.2" stroke-linejoin="round"');
  for (var j = 0; j < 4; j++) s += PG([[255 + j * 11, 220], [262 + j * 11, 220], [258 + j * 11, 206]], '#f6efdc', ' stroke="#4a3826" stroke-width="1.2" stroke-linejoin="round"');
  /* Block 29 claw shadow: one ground ellipse centred under the body
     plus a paw ellipse under EVERY paw, each centred exactly on its
     paw cx with claw-tip shadow ticks aligned to the claw tips, so
     projection and paws register instead of drifting apart. */
  s += EL(163, 315, 124, 12, '#000000', ' opacity=".48"');
  [82, 118, 188, 226].forEach(function (x) {
    s += EL(x, 315, 37, 8, '#000000', ' opacity=".55"');
    for (var t = -1; t <= 1; t++)
      s += LN(x + t * 17, 314, x + t * 21, 320, '#000000', 3.6, 0.6);
  });
  /* Four stubby near-rectangular legs (reference), far pair darker,
     each ending in a paw with three BIG white claw tips. Claw strokes
     are brown, not INK: boldInk fattened the old ink stroke until it
     ate the ivory fill and the claws read black. */
  [82, 118, 188, 226].forEach(function (x, k) {
    var far = k % 2 === 0,
        fill = ctx.grad(far ? '#332e33' : '#4a424a', far ? '#171417' : '#241f24', 0.75, 1),
        paw = ctx.grad(far ? '#3d373d' : '#554c54', far ? '#1d191d' : '#2e282e', 0.75, 1);
    s += EL(x, 246, 27, 23, fill);
    s += P('M' + (x - 24) + ' 240 L' + (x + 24) + ' 240 L' + (x + 20) + ' 297 L' + (x - 20) + ' 297Z',
      fill, ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
    s += PO('M' + (x + 5) + ' 244 L' + (x + 20) + ' 244 L' + (x + 17) + ' 297 L' + (x + 5) + ' 297Z', '#000000', 0.3);
    s += LN(x - 13, 252, x - 11, 290, '#a89aa2', 3, far ? 0.4 : 0.65);
    s += EL(x, 298, 27, 12, paw, ' stroke="' + INK + '" stroke-width="2.6"');
    s += LN(x - 8, 291, x - 8, 304, '#0c090b', 2.4, 0.9)
       + LN(x + 8, 291, x + 8, 304, '#0c090b', 2.4, 0.9);
    for (var t2 = -1; t2 <= 1; t2++) {
      s += PG([[x + t2 * 14 - 7.5, 301], [x + t2 * 14 + 7.5, 301], [x + t2 * 17, 318]],
        ctx.grad('#ffffff', '#c9b896', 0.7, 1),
        ' stroke="#4a3826" stroke-width="1.5" stroke-linejoin="round"');
      s += LN(x + t2 * 14 - 2, 304, x + t2 * 17 - 1, 314, '#ffffff', 2, 0.9);
    }
  });
  /* pelt finish: short brush strokes down the flank, deep belly
     shadow and a warm rim along the back (reference near-black body) */
  for (var fu2 = 0; fu2 < 22; fu2++) {
    var fx4 = 66 + (fu2 % 8) * 20, fy4 = 148 + Math.floor(fu2 / 8) * 34 + (fu2 % 3) * 7;
    s += LN(fx4, fy4, fx4 + 9, fy4 + 15, fu2 % 3 ? '#0c090b' : '#7a6a72', 2.6, 0.55);
  }
  s += PO('M52 240 Q130 266 232 256 Q180 276 96 270 Q58 264 52 240Z', '#000000', 0.38);
  s += P('M58 196 Q54 146 96 124 Q146 100 204 112', 'none',
      ' stroke="#c9a88a" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"');
  return s;
}
function r29God(ctx) {
  var s = '';
  /* Block 14 red flag: a swallowtail war banner on a gold pole behind
     the statue's left shoulder, gold sun on red, fringe at the hem.
     Drawn first in the front layer so claw shards, torso and shield
     overlap its right/bottom edges like the reference depth. */
  s += LN(18, 54, 18, 190, '#C69A50', 5);
  s += CI(18, 50, 7, ctx.rad('#F4CE83', '#C69A50'), ' stroke="#7a4a12" stroke-width="1.6"');
  s += P('M18 60 L56 60 L56 150 L37 135 L18 150Z',
    ctx.grad('#c22a38', '#6d1424', 0.75, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
  s += P('M23 66 L51 66 L51 140 L37 128 L23 140Z', 'none',
    ' stroke="#F4CE83" stroke-width="2.2" fill="none" opacity=".85"');
  s += r42SunFace(ctx, 37, 98, 16);
  for (var fi = 0; fi < 4; fi++) s += LN(24 + fi * 9, 146 - Math.abs(fi - 1.5) * 4, 24 + fi * 9, 156 - Math.abs(fi - 1.5) * 4, '#F4CE83', 2.4, 0.9);
  /* Claw/wing shards fanning behind BOTH shoulders (reference), grey
     stone-metal blades; right tips stop short of the sword blade. */
  for (var i = 0; i < 4; i++) {
    s += PG([[106, 110 + i * 21], [50 - i * 3, 126 + i * 23], [104, 138 + i * 21]],
      ctx.grad('#9a958a', '#45413b', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
    s += PG([[214, 110 + i * 21], [248 - i * 2, 124 + i * 22], [216, 138 + i * 21]],
      ctx.grad('#8a8478', '#3d3a34', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
  }
  /* Heavy arms hanging from the shoulders, red-brown gauntlet orbs;
     the left arm disappears behind the shield repainted last. */
  [-1, 1].forEach(function (dir) {
    var sx = 160 + dir * 54, hx = 160 + dir * 82;
    s += P('M' + (sx - 17) + ' 132 L' + (sx + 17) + ' 132 L' + (hx + 14) + ' 208 L' + (hx - 16) + ' 208Z',
      ctx.grad(dir < 0 ? '#8a8478' : '#7a756a', '#403d36', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
    s += LN(sx - 8, 142, hx - 8, 200, '#d8d2c2', 2.6, 0.55)
       + LN(sx - 15, 168, sx + 15, 168, '#2e2b26', 3, 0.85);
    s += CI(hx, 218, 13, ctx.grad('#a84a3e', '#5d241e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"')
       + CI(hx - 4, 213, 4, '#e8a090', ' opacity=".85"');
  });
  /* Block 22 heavy statue torso: ONE broad barrel breastplate as the
     dominant facet (not stacked caterpillar bands), lit left facet,
     shadow right facet, centre seam, pec arcs, small gold sun orb at
     the sternum, rivets at the corners. */
  s += P('M100 118 Q160 100 220 118 L214 206 Q160 226 106 206Z',
    ctx.grad('#8d8778', '#403c34', 0.78, 1), ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
  s += PG([[106, 122], [146, 112], [140, 210], [110, 204]], '#ffffff', ' opacity=".2"');
  s += PO('M184 108 Q210 112 220 118 L214 206 Q196 216 178 220 Q192 164 184 108Z', '#000000', 0.24);
  s += P('M108 122 Q160 108 212 122', 'none', ' stroke="#C69A50" stroke-width="3.4" fill="none" opacity=".9"');
  s += P('M112 156 Q136 174 160 162 Q184 174 208 156', 'none',
      ' stroke="#2e2b26" stroke-width="3.4" fill="none" opacity=".9"');
  s += LN(160, 112, 160, 214, '#d8d2c2', 3, 0.65);
  s += r42SunFace(ctx, 160, 164, 21);
  [[116, 130], [204, 130], [118, 198], [202, 198]].forEach(function (rv) {
    s += CI(rv[0], rv[1], 4, '#8a6535', ' stroke="#7a4a12" stroke-width="1.4"');
  });
  /* Two wide abdomen bands and a maroon belt under the breastplate. */
  [208, 234].forEach(function (y, k) {
    s += RC(110 + k * 4, y, 100 - k * 8, 24, ctx.grad(k ? '#7a756a' : '#8a8478', '#3d3a34', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="3" rx="7"');
    s += LN(116 + k * 4, y + 5, 204 - k * 4, y + 5, '#d8d2c2', 2.4, 0.5)
       + LN(160, y + 3, 160, y + 21, '#2e2b26', 2.6, 0.8);
  });
  s += RC(112, 258, 96, 15, ctx.grad('#7a1f2b', '#3d0f18', 0.7, 1),
    ' stroke="' + INK + '" stroke-width="2.8" rx="5"')
     + CI(160, 265, 9, ctx.rad('#F4CE83', '#C69A50'), ' stroke="#7a4a12" stroke-width="1.8"');
  /* Statue legs: thigh plates, big red-brown knee discs (reference),
     shin plates ending at the ground line. */
  [135, 185].forEach(function (x, k) {
    s += PG([[x - 19, 272], [x + 19, 272], [x + 16, 292], [x - 16, 292]],
      ctx.grad(k ? '#8a8478' : '#9d978a', '#45413b', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
    s += PG([[x - 15, 294], [x + 15, 294], [x + 17, 308], [x - 17, 308]],
      ctx.grad(k ? '#7a756a' : '#8a8478', '#3d3a34', 0.75, 1),
      ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
    s += CI(x, 292, 13, ctx.grad('#a84a3e', '#5d241e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"')
       + CI(x - 4, 287, 4, '#e8a090', ' opacity=".85"');
  });
  /* Layered pauldrons over both shoulder joints. */
  [-1, 1].forEach(function (dir) {
    var cx = 160 + dir * 56;
    s += P('M' + (cx - 30) + ' 132 Q' + (cx - 30) + ' 106 ' + cx + ' 104 Q' + (cx + 30) + ' 106 ' + (cx + 30) + ' 132'
        + ' Q' + cx + ' 142 ' + (cx - 30) + ' 132Z',
      ctx.grad('#aaa393', '#555149', 0.75, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
    s += P('M' + (cx - 24) + ' 128 Q' + cx + ' 138 ' + (cx + 24) + ' 128', 'none',
        ' stroke="#C69A50" stroke-width="2.6" fill="none" opacity=".9"');
    s += CI(cx, 118, 6, '#C69A50', ' stroke="#7a4a12" stroke-width="1.4"');
  });
  /* weathered-stone finish: chisel facets, pitting and a deeper
     right-side shadow so the statue plates are not flat grey */
  s += PO('M196 112 Q216 114 220 118 L214 206 Q198 218 184 222 Q198 166 196 112Z', '#000000', 0.2);
  [[118, 138, 138, 132], [124, 188, 146, 182], [186, 140, 204, 146], [182, 192, 200, 186],
   [122, 218, 144, 218], [182, 244, 202, 244]].forEach(function (ch) {
    s += LN(ch[0], ch[1], ch[2], ch[3], '#211d18', 2.4, 0.55)
       + LN(ch[0], ch[1] + 3, ch[2], ch[3] + 3, '#d8d2c2', 1.8, 0.4);
  });
  for (var sp3 = 0; sp3 < 14; sp3++)
    s += CI(112 + (sp3 % 5) * 24, 128 + Math.floor(sp3 / 5) * 42 + (sp3 % 2) * 9,
      2.6, sp3 % 3 ? '#2e2a24' : '#d8d2c2', ' opacity=".45"');
  /* Block 22 sun shield: plain grey field, red-brown rim, one small
     eight-ray gold sun — repainted over the shared emblem. */
  s += r42ShieldFace(ctx, 16, 176, 84, 122, '#9a958a', '#5d594f', '#8a3a2e');
  return s;
}
function r29GodEyes(ctx) {
  var s = EL(160, 84, 34, 12, '#b07fe8', ' opacity=".3"')
    + P('M132 80 L156 86 L134 92Z', '#c99af2') + P('M188 80 L164 86 L186 92Z', '#c99af2');
  /* Reference crown: one continuous band silhouette whose top edge
     rises into five short blunt teeth with flat tops, never a spiked
     crown. Shifted down 12 so the nameplate plaque sits above it. */
  s += PG([[98, 74], [98, 48], [104, 30], [116, 30], [122, 48], [128, 28], [140, 28],
           [146, 48], [152, 26], [168, 26], [174, 48], [180, 28], [192, 28], [198, 48],
           [204, 30], [216, 30], [222, 48], [222, 74]],
    ctx.grad('#8a8478', '#45413b', 0.7, 1),
    ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
  s += PO('M98 48 L104 30 L110 30 L110 74 L98 74Z', '#ffffff', 0.16)
     + PO('M196 48 L204 30 L216 30 L222 48 L222 74 L196 74Z', '#000000', 0.22);
  [110, 134, 160, 186, 210].forEach(function (tx) {
    s += LN(tx, 32, tx, 50, '#d8d2c2', 2, 0.6);
  });
  /* Gold trim line where the teeth meet the band, maroon bottom strip. */
  s += LN(102, 52, 218, 52, '#C69A50', 3, 0.95);
  s += RC(98, 66, 124, 8, ctx.grad('#7a1f2b', '#3d0f18', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" rx="3"');
  /* Five large faceted gems on the band: round reference orbs cut with
     facet chords, a centre ridge and a sparkle highlight. */
  ['#e88ab0', '#7fd4e8', '#F4CE83', '#b07fe8', '#e88ab0'].forEach(function (c, i) {
    var gx = 116 + i * 22, gy = 59;
    s += CI(gx, gy, 10.5, ctx.rad(lite(c, 0.55), dark(c, 0.3)), ' stroke="' + INK + '" stroke-width="2.2"');
    s += LN(gx - 7, gy - 7, gx + 7, gy - 7, '#ffffff', 1.5, 0.6)
       + LN(gx, gy - 10, gx - 6, gy + 8, '#ffffff', 1.5, 0.55)
       + LN(gx, gy - 10, gx + 6, gy + 8, '#ffffff', 1.5, 0.55)
       + CI(gx - 3, gy - 4, 2.4, '#ffffff', ' opacity=".95"');
  });
  /* Block 14 nameplate: dark green-gold pill plaque above the crown
     with a green orb seal and gold rune bars (no literal text, so it
     stays language-neutral like the rest of the entity art). */
  s += RC(92, 4, 136, 23, ctx.grad('#1d3325', '#0d1a12', 0.7, 1),
    ' stroke="#C69A50" stroke-width="2.6" rx="11"');
  s += CI(110, 15.5, 7.5, ctx.rad('#7fd4a8', '#2e6b45'), ' stroke="#C69A50" stroke-width="1.6"')
     + ST(110, 15.5, 4, '#eafff2', 0.95);
  [[126, 34], [166, 22], [194, 26]].forEach(function (bar) {
    s += RC(bar[0], 12.5, bar[1], 6, '#F4CE83', ' opacity=".92" rx="3"');
  });
  s += LN(126, 21.5, 196, 21.5, '#C69A50', 2, 0.7);
  return s;
}

function Ctx(seed) { this.p = 'g' + (++UID) + '_'; this.defs = []; this.r = RNG(seed); this.n = 0; }
Ctx.prototype.grad = function (c1, c2, x2, y2) { var id = this.p + (this.n++); this.defs.push('<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 0.7 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + mix(c1, c2, 0.55) + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>'); return 'url(#' + id + ')'; };
Ctx.prototype.rad = function (c1, c2) { var id = this.p + (this.n++); this.defs.push('<radialGradient id="' + id + '" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".6" stop-color="' + mix(c1, c2, 0.6) + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>'); return 'url(#' + id + ')'; };
Ctx.prototype.svg = function (vb, body, par, attrs) { return '<svg viewBox="' + vb + '" preserveAspectRatio="' + (par || 'xMidYMid meet') + '" xmlns="http://www.w3.org/2000/svg"' + (attrs || '') + '><defs>' + this.defs.join('') + '</defs>' + body + '</svg>'; };
function f(n) { return Math.round(n * 10) / 10; }
/* ---------- round20: asset spec registry (art bible section 54) ----------
   Vector masters: viewBox aspect matches the spec aspect, so the SVG is
   resolution-equivalent at (and beyond) the listed raster size. Every
   exported svg carries data-spec="kind:WxH" for acceptance tooling. */
var ART_SPEC = {
  titleBg: [2560, 1440], scene: [1920, 1080], heroPortrait: [1024, 1536],
  hero: [768, 1024], enemy: [768, 768], elite: [1024, 1024], boss: [1536, 1536],
  npc: [768, 1024], cardArt: [512, 640], relic: [256, 256], potion: [256, 256],
  status: [128, 128], intent: [128, 128], node: [128, 128], attr: [128, 128],
  icon: [128, 128], achievement: [256, 256], event: [1280, 720],
  summon: [512, 512], resonance: [512, 512], logo: [1280, 600], frame: [256, 256]
};
function specAttr(kind) { var s = ART_SPEC[kind]; return s ? ' data-spec="' + kind + ':' + s[0] + 'x' + s[1] + '"' : ''; }
function sizeAttr(size, ratio) {
  if (!size || !(+size > 0)) return '';
  var w = Math.round(+size), h = Math.round(w * (ratio || 1));
  return ' width="' + w + '" height="' + h + '"';
}
/* Round21 SMIL budget: an animated SVG <img> re-rasterizes the WHOLE
   entity on every frame its SMIL value changes (measured: battle idle
   28fps pre-SMIL -> ~9.5fps with continuous idle SMIL; cutting mote
   count alone changed nothing). Chrome skips the repaint while the
   SMIL value is unchanged, so every looping animation below is
   calcMode="discrete" with coarse steps (~0.5s): aura/ring/motes keep
   moving, but each entity repaints ~2x/s instead of 60x/s, staggered
   by seed so entities never repaint in the same frame. Settings are
   read at generation time from the html classes ui.js maintains
   (ar-reduce-motion folds in the OS preference; ar-particles-*):
   reduce-motion -> fully static layer, particles off/low -> 0/1
   motes. Cached keep-nodes keep their old art until regenerated. */
function artGate() {
  try {
    var c = document.documentElement && document.documentElement.classList;
    return { motion: !(c && c.contains('ar-reduce-motion')),
             motes: c && c.contains('ar-particles-off') ? 0
                  : c && c.contains('ar-particles-low') ? 1 : 3 };
  } catch (e) { return { motion: true, motes: 3 }; }
}
function smilSteps(n, fn) {
  var v = [], k = [];
  for (var i = 0; i < n; i++) { v.push(fn(i / n)); k.push((i / n).toFixed(3)); }
  return 'values="' + v.join(';') + '" keyTimes="' + k.join(';') + '" calcMode="discrete"';
}
/* Per-entity idle layer (SMIL, runs inside data-URI <img> art too):
   a slow-turning ground rune ring and rising motes (no body halo).
   Period/phase/mote layout derive from the entity seed, so no two
   entities idle in sync. Overlay only: the painted body stays static. */
function idleLayer(seed, cx, feetY, rx, color) {
  var h = hash(seed), r = RNG('idle' + seed), gate = artGate();
  /* one shared tick per entity: breathe+ring change on the tick,
     motes half a tick later, so repaints coalesce to 2 per tick */
  var tick = 0.65 + (h % 3) * 0.1, phase = (h % 40) / 10;
  var ringDur = (72 * tick).toFixed(1);
  var s = '<g class="ar-idle" data-anim="idle" pointer-events="none">';
  /* no body halo ellipse: ground ring + motes only, so the painted
     silhouette sits directly on the scene like the reference */
  /* ground rune ring: 5deg steps, seed-staggered begin */
  s += '<g transform="translate(' + cx + ' ' + feetY + ') scale(1 .26)"><g>'
     + (gate.motion
        ? '<animateTransform attributeName="transform" type="rotate" '
          + smilSteps(72, function (t) { return Math.round(t * 360); })
          + ' dur="' + ringDur + 's" begin="-' + phase + 's" repeatCount="indefinite"/>'
        : '')
     + CI(0, 0, rx, 'none', ' stroke="' + color + '" stroke-width="3" stroke-dasharray="14 9" opacity=".55"')
     + CI(0, 0, rx * 0.78, 'none', ' stroke="' + lite(color, 0.45) + '" stroke-width="2" stroke-dasharray="3 11" opacity=".6"');
  for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; s += ST(Math.cos(a) * rx * 0.89, Math.sin(a) * rx * 0.89, rx * 0.055, lite(color, 0.4), 0.8); }
  s += '</g></g>';
  /* rising motes: 3 (was 6), 14 steps over a longer rise */
  for (var m = 0; m < gate.motes; m++) {
    var mx = cx + (r() - 0.5) * rx * 1.7, my = feetY - r() * rx * 0.85, rise = rx * (0.55 + r() * 0.6);
    var md = (12 * tick).toFixed(1) + 's', mb = '-' + (phase + tick / 2).toFixed(2) + 's';
    if (gate.motion) {
      s += '<g opacity="0">' + CI(mx, my, 1.8 + r() * 2.4, m % 2 ? lite(color, 0.55) : '#f0e4cc')
         + '<animateTransform attributeName="transform" type="translate" '
         + smilSteps(12, function (t) { return '0 ' + f(-rise * t); })
         + ' dur="' + md + '" begin="' + mb + '" repeatCount="indefinite"/>'
         + '<animate attributeName="opacity" '
         + smilSteps(12, function (t) { return (Math.sin(t * Math.PI) * 0.85).toFixed(2); })
         + ' dur="' + md + '" begin="' + mb + '" repeatCount="indefinite"/></g>';
    } else {
      s += '<g opacity=".45">' + CI(mx, my - rise * 0.45, 1.8 + r() * 2.4, m % 2 ? lite(color, 0.55) : '#f0e4cc') + '</g>';
    }
  }
  return s + '</g>';
}
/* State pose layers: attack arc / hurt slash / death dissolve / victory
   rays / block ward. Rendered when a caller passes state; the live game
   also drives the same beats from the fighter classes (hooks below). */
var ART_STATES = ['idle', 'attack', 'hurt', 'death', 'victory', 'block'];
function stateLayer(state, cx, cy, w, hgt, color, dir) {
  if (!state || state === 'idle') return '';
  var s = '<g class="ar-state ar-state-' + state + '" data-anim="' + state + '" pointer-events="none">';
  if (state === 'attack') {
    var ax = cx + dir * w * 0.34;
    s += '<g><animateTransform attributeName="transform" type="rotate" values="' + (-dir * 26) + ' ' + ax + ' ' + cy + ';' + (dir * 30) + ' ' + ax + ' ' + cy + '" dur=".55s" fill="freeze"/>'
       + P('M' + ax + ' ' + (cy - hgt * 0.42) + ' Q' + (ax + dir * w * 0.34) + ' ' + cy + ' ' + ax + ' ' + (cy + hgt * 0.42)
         + ' Q' + (ax + dir * w * 0.1) + ' ' + cy + ' ' + ax + ' ' + (cy - hgt * 0.42) + 'Z', lite(color, 0.55), ' opacity=".75"')
       + P('M' + ax + ' ' + (cy - hgt * 0.3) + ' Q' + (ax + dir * w * 0.22) + ' ' + cy + ' ' + ax + ' ' + (cy + hgt * 0.3), 'none',
           ' stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"') + '</g>'
       + sparkles(new Ctx('atk' + cx), ax - w * 0.1, cy - hgt * 0.4, w * 0.3, hgt * 0.8, 8, ['#ffffff', lite(color, 0.6)], 3.4);
  } else if (state === 'hurt') {
    s += '<g opacity=".92"><animate attributeName="opacity" values=".95;.25;.8" dur=".5s" fill="freeze"/>'
       + LN(cx - w * 0.3, cy - hgt * 0.34, cx + w * 0.24, cy + hgt * 0.3, '#e05a6b', 9)
       + LN(cx - w * 0.3, cy - hgt * 0.34, cx + w * 0.24, cy + hgt * 0.3, '#ffffff', 3)
       + LN(cx + w * 0.3, cy - hgt * 0.26, cx - w * 0.18, cy + hgt * 0.36, '#d94d58', 7)
       + P('M' + cx + ' ' + (cy - hgt * 0.44) + ' L' + (cx - w * 0.08) + ' ' + (cy - hgt * 0.1) + ' L' + (cx + w * 0.06) + ' ' + (cy + hgt * 0.14)
         + ' L' + (cx - w * 0.04) + ' ' + (cy + hgt * 0.44), 'none', ' stroke="#13060a" stroke-width="4" fill="none" opacity=".8"') + '</g>';
  } else if (state === 'death') {
    s += EL(cx, cy, w * 0.52, hgt * 0.52, '#8a7a72', ' opacity=".34"');
    var r = RNG('death' + cx + cy);
    for (var i = 0; i < 14; i++) {
      var sx = cx + (r() - 0.5) * w * 0.9, sy = cy + (r() - 0.5) * hgt * 0.8, sz = 4 + r() * 9;
      s += '<g>' + PG([[sx, sy - sz], [sx + sz * 0.7, sy + sz * 0.6], [sx - sz * 0.7, sy + sz * 0.6]], i % 3 ? '#b6a38d' : lite(color, 0.3), ' opacity=".85"')
         + '<animateTransform attributeName="transform" type="translate" values="0 0;0 ' + f(hgt * 0.16) + '" dur="1.1s" fill="freeze"/></g>';
    }
    s += '<g>' + ST(cx, cy - hgt * 0.3, w * 0.09, '#f0e4cc', 0.9)
       + '<animate attributeName="opacity" values=".9;.2" dur="1.1s" fill="freeze"/></g>';
  } else if (state === 'victory') {
    s += '<g>' + rays(cx, cy - hgt * 0.18, w * 0.2, w * 0.52, 14, lite(color, 0.5), 0.5)
       + '<animate attributeName="opacity" values=".2;.85;.5" dur="1.4s" fill="freeze"/></g>'
       + sparkles(new Ctx('vic' + cx), cx - w * 0.45, cy - hgt * 0.55, w * 0.9, hgt * 0.9, 18, ['#ffd97a', '#ffffff', lite(color, 0.6)], 4);
  } else if (state === 'block') {
    var bx = cx + dir * w * 0.4;
    s += '<g>' + P('M' + bx + ' ' + (cy - hgt * 0.44) + ' Q' + (bx + dir * w * 0.2) + ' ' + cy + ' ' + bx + ' ' + (cy + hgt * 0.44)
       + ' Q' + (bx - dir * w * 0.06) + ' ' + cy + ' ' + bx + ' ' + (cy - hgt * 0.44) + 'Z', lite(color, 0.45), ' opacity=".5" stroke="#f0e4cc" stroke-width="3"')
       + '<animate attributeName="opacity" values=".15;.85;.6" dur=".6s" fill="freeze"/></g>';
  }
  return s + '</g>';
}
/* Wrap a painted entity: idle layer + state-pose body transform + state fx.
   geom: {cx, cy, feetY, rx, w, h, dir} in the entity viewBox units. */
function entityLayers(seed, body, geom, state, color) {
  state = ART_STATES.indexOf(state) >= 0 ? state : 'idle';
  var pose = '';
  if (state === 'attack') pose = ' transform="translate(' + f(geom.dir * geom.w * 0.045) + ' 0) rotate(' + f(geom.dir * 3.5) + ' ' + geom.cx + ' ' + geom.feetY + ')"';
  else if (state === 'hurt') pose = ' transform="translate(' + f(-geom.dir * geom.w * 0.04) + ' ' + f(geom.h * 0.012) + ') rotate(' + f(-geom.dir * 2.6) + ' ' + geom.cx + ' ' + geom.feetY + ')"';
  else if (state === 'death') pose = ' transform="translate(0 ' + f(geom.h * 0.05) + ')" opacity=".55"';
  else if (state === 'victory') pose = ' transform="translate(0 ' + f(-geom.h * 0.02) + ')"';
  return idleLayer(seed, geom.cx, geom.feetY, geom.rx, color)
    + '<g class="ar-body" data-state="' + state + '"' + pose + '>' + body + '</g>'
    + stateLayer(state, geom.cx, geom.cy, geom.w, geom.h, color, geom.dir);
}
/* Live-game CSS hooks, injected from art.js (style.css untouched): the
   fighter classes ui.js already toggles (.attacking/.hit/.dead) gain an
   arc sweep, a slash flash and a dissolve on top of the outer motion. */
function installAnimHooks() {
  try {
    if (typeof document === 'undefined' || !document.createElement) return;
    if (document.getElementById && document.getElementById('ar-anim-hooks')) return;
    var st = document.createElement('style');
    st.id = 'ar-anim-hooks';
    st.textContent =
      '.fighter .fig{position:relative}' +
      '.fighter .fig::after{content:"";position:absolute;inset:-4% -10%;pointer-events:none;opacity:0;z-index:3}' +
      '@keyframes arArcSweep{0%{opacity:0;transform:rotate(-52deg) scale(.82)}28%{opacity:.95}100%{opacity:0;transform:rotate(46deg) scale(1.06)}}' +
      '.fighter.attacking .fig::after{border-top:7px solid rgba(244,206,131,.95);border-right:3px solid rgba(255,255,255,.65);border-radius:50%;filter:drop-shadow(0 0 10px rgba(217,168,79,.85));animation:arArcSweep .58s ease-out both}' +
      '.fighter.enemy.attacking .fig::after{transform-origin:50% 50%;animation-name:arArcSweepL}' +
      '@keyframes arArcSweepL{0%{opacity:0;transform:scaleX(-1) rotate(-52deg) scale(.82)}28%{opacity:.95}100%{opacity:0;transform:scaleX(-1) rotate(46deg) scale(1.06)}}' +
      '@keyframes arSlashFlash{0%{opacity:0;transform:translateX(-16%) skewX(-14deg)}22%{opacity:.95}100%{opacity:0;transform:translateX(18%) skewX(-14deg)}}' +
      '.fighter.hit .fig::after{background:linear-gradient(104deg,transparent 38%,rgba(255,255,255,.9) 47%,rgba(217,77,88,.85) 52%,transparent 62%);animation:arSlashFlash .48s ease-out both}' +
      '@keyframes arDeathDissolve{0%{filter:grayscale(.2) brightness(1.5);transform:translateY(0) scale(1);opacity:1}55%{filter:grayscale(.85) blur(1.6px);transform:translateY(14px) scale(.97);opacity:.55}100%{filter:grayscale(1) blur(3.5px);transform:translateY(30px) scale(.93);opacity:.3}}' +
      '.fighter.dead:not(:has(.boss-death-shatter)) .fig img{animation:arDeathDissolve 1.15s ease-out both}' +
      '@keyframes arNpcBreathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
      '.npc-portrait .fig svg{animation:arNpcBreathe 4.6s ease-in-out infinite}' +
      '@keyframes arSummonGlow{0%,100%{opacity:.92}50%{opacity:1}}' +
      '.summon svg{animation:arSummonGlow 3.4s ease-in-out infinite}' +
      '@media (prefers-reduced-motion:reduce){.fighter.attacking .fig::after,.fighter.hit .fig::after,.fighter.dead .fig img,.npc-portrait .fig svg,.summon svg{animation:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { /* hooks are decorative: never break art */ }
  try {
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var seenBoss = {};
      var markBoss = function (root) {
        if (!root || root.nodeType !== 1) return;
        var list = [];
        if (root.classList && root.classList.contains('boss-fig')) list.push(root);
        if (root.querySelectorAll)
          list = list.concat([].slice.call(root.querySelectorAll('.fighter.enemy.boss-fig')));
        list.forEach(function (el) {
          var uid = el.getAttribute('data-enemy') || '';
          if (uid && !seenBoss[uid]) { seenBoss[uid] = 1; el.classList.add('boss-enter'); }
        });
      };
      new MutationObserver(function (muts) {
        muts.forEach(function (m) { [].forEach.call(m.addedNodes, markBoss); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  } catch (e) { /* entrance is decorative: never break art */ }
}
installAnimHooks();

function P(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function PO(d, fill, op) { return P(d, fill, ' opacity="' + op + '"'); }
function LN(x1, y1, x2, y2, c, w, op) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (op != null ? ' opacity="' + op + '"' : '') + '/>'; }
function CI(cx, cy, r, fill, extra) { return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function EL(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function RC(x, y, w, h, fill, extra) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function PG(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function ST(cx, cy, r, fill, op) { var d = 'M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * 0.16) + ' ' + (cy - r * 0.16) + ' ' + (cx + r) + ' ' + cy + ' Q' + (cx + r * 0.16) + ' ' + (cy + r * 0.16) + ' ' + cx + ' ' + (cy + r) + ' Q' + (cx - r * 0.16) + ' ' + (cy + r * 0.16) + ' ' + (cx - r) + ' ' + cy + ' Q' + (cx - r * 0.16) + ' ' + (cy - r * 0.16) + ' ' + cx + ' ' + (cy - r) + 'Z'; return P(d, fill, op != null ? ' opacity="' + op + '"' : ''); }
function sparkles(ctx, x, y, w, h, n, colors, rMax) { var s = ''; for (var i = 0; i < n; i++) { var px = x + ctx.r() * w, py = y + ctx.r() * h, r = 1 + ctx.r() * (rMax || 5); s += ctx.r() < 0.45 ? ST(px, py, r * 1.8, colors[i % colors.length], 0.35 + ctx.r() * 0.6) : CI(px, py, r * 0.5, colors[i % colors.length], ' opacity="' + (0.3 + ctx.r() * 0.65) + '"'); } return s; }
function shadow(cx, cy, rx) { return EL(cx, cy, rx, rx * 0.16, '#000000', ' opacity=".45"') + EL(cx, cy, rx * 0.62, rx * 0.1, '#000000', ' opacity=".5"'); }
function rays(cx, cy, r1, r2, n, c, op, a0, a1) { var s = ''; a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * i / n, w = (a1 - a0) / n * 0.32; s += PG([[cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2], [cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1]], c, ' opacity="' + op + '"'); } return s; }
function ringTicks(cx, cy, r, n, c, len, w, op) { var s = ''; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, l = i % 4 === 0 ? len * 1.7 : len; s += LN(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l), c, w, op); } return s; }
function runeCircle(cx, cy, r, c, op) { return CI(cx, cy, r, 'none', ' stroke="' + c + '" stroke-width="1.6" opacity="' + op + '"') + CI(cx, cy, r * 0.82, 'none', ' stroke="' + c + '" stroke-width="1" stroke-dasharray="5 7" opacity="' + op + '"') + ringTicks(cx, cy, r * 0.9, 24, c, r * 0.07, 1.6, op); }
function crystal(ctx, x, y, s, c, ang) { var g = ctx.grad(lite(c, 0.55), dark(c, 0.35), 0.2, 1); return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (ang || 0) + ')">' + PG([[0, -s], [s * 0.34, -s * 0.25], [s * 0.22, s * 0.7], [0, s], [-s * 0.22, s * 0.7], [-s * 0.34, -s * 0.25]], g, ' stroke="' + INK + '" stroke-width="2"') + PG([[0, -s], [s * 0.34, -s * 0.25], [0, s * 0.1]], lite(c, 0.65), ' opacity=".75"') + LN(0, -s, 0, s, lite(c, 0.8), 1.4, 0.8) + '</g>'; }
function crystalCluster(ctx, x, y, s, c) { return crystal(ctx, x - s * 0.5, y, s * 0.62, c, -18) + crystal(ctx, x + s * 0.52, y + s * 0.08, s * 0.5, lite(c, 0.15), 20) + crystal(ctx, x, y - s * 0.1, s, c, 2) + sparkles(ctx, x - s, y - s, s * 2, s * 1.4, 6, [lite(c, 0.6), '#ffffff'], 3); }
function flame(x, y, s, c1, c2) { return P('M' + x + ' ' + (y - s) + ' Q' + (x + s * 0.55) + ' ' + (y - s * 0.25) + ' ' + (x + s * 0.3) + ' ' + y + ' Q' + x + ' ' + (y + s * 0.28) + ' ' + (x - s * 0.3) + ' ' + y + ' Q' + (x - s * 0.55) + ' ' + (y - s * 0.3) + ' ' + x + ' ' + (y - s) + 'Z', c1, ' opacity=".92"') + P('M' + x + ' ' + (y - s * 0.55) + ' Q' + (x + s * 0.3) + ' ' + (y - s * 0.1) + ' ' + (x + s * 0.16) + ' ' + y + ' Q' + x + ' ' + (y + s * 0.16) + ' ' + (x - s * 0.16) + ' ' + y + ' Q' + (x - s * 0.3) + ' ' + (y - s * 0.15) + ' ' + x + ' ' + (y - s * 0.55) + 'Z', c2); }
function leaf(x, y, s, c, ang) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (ang || 0) + ')">' + P('M0 ' + (-s) + ' Q' + s * 0.7 + ' ' + (-s * 0.2) + ' 0 ' + s + ' Q' + (-s * 0.7) + ' ' + (-s * 0.2) + ' 0 ' + (-s) + 'Z', c, ' stroke="' + INK + '" stroke-width="1.4"') + LN(0, -s * 0.85, 0, s * 0.85, dark(c, 0.4), 1.3, 0.7) + '</g>'; }
function branch(ctx, x, y, len, ang, c, leafC) { var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">'; s += P('M0 0 Q' + len * 0.12 + ' ' + (-len * 0.5) + ' ' + len * 0.3 + ' ' + (-len) + ' L' + len * 0.38 + ' ' + (-len * 0.97) + ' Q' + len * 0.22 + ' ' + (-len * 0.45) + ' ' + len * 0.09 + ' 0Z', c); for (var i = 0; i < 5; i++) { var t = 0.3 + i * 0.16; s += leaf(len * 0.3 * t + (i % 2 ? 9 : -9), -len * t, 9 + ctx.r() * 6, leafC, i % 2 ? 55 : -55); } return s + '</g>'; }
function tentacle(x, y, len, dir, c, glow) { var ex = x + dir * len, ey = y - len * 0.55; var s = P('M' + x + ' ' + y + ' Q' + (x + dir * len * 0.7) + ' ' + (y + len * 0.15) + ' ' + ex + ' ' + ey + ' Q' + (x + dir * len * 0.55) + ' ' + (y - len * 0.18) + ' ' + x + ' ' + (y - len * 0.16) + 'Z', c, ' stroke="' + INK + '" stroke-width="2"'); for (var i = 1; i < 5; i++) { var t = i / 5; s += CI(x + dir * len * t * 0.92, y - len * 0.5 * t * t + len * 0.06, 3.4 - t * 1.6, glow, ' opacity=".85"'); } return s; }
function gear(ctx, cx, cy, r, c, teeth) { var s = ''; teeth = teeth || 10; for (var i = 0; i < teeth; i++) { var a = i / teeth * Math.PI * 2; s += '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + f(a * 180 / Math.PI) + ')">' + RC(-r * 0.13, -r * 1.18, r * 0.26, r * 0.34, dark(c, 0.15), ' stroke="' + INK + '" stroke-width="1.6"') + '</g>'; } s += CI(cx, cy, r, ctx.rad(lite(c, 0.4), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.4"') + CI(cx, cy, r * 0.68, 'none', ' stroke="' + dark(c, 0.45) + '" stroke-width="' + r * 0.16 + '" opacity=".8"'); for (var j = 0; j < 5; j++) { var b = j / 5 * Math.PI * 2 + 0.4; s += CI(cx + Math.cos(b) * r * 0.48, cy + Math.sin(b) * r * 0.48, r * 0.13, dark(c, 0.55)); } return s + CI(cx, cy, r * 0.24, lite(c, 0.5), ' stroke="' + INK + '" stroke-width="2"'); }
function chain(x1, y1, x2, y2, sag, c) { var s = '', n = 7; for (var i = 0; i <= n; i++) { var t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag; s += EL(x, y, 7.5, 5, 'none', ' stroke="' + c + '" stroke-width="3.2" transform="rotate(' + (i % 2 ? 55 : -25) + ' ' + f(x) + ' ' + f(y) + ')"'); } return s; }
function wing(ctx, x, y, s, dir, c1, c2) { var out = ''; for (var row = 0; row < 3; row++) { var n = 5 - row; for (var i = 0; i < n; i++) { var t = i / (n - 1 || 1), fx = x + dir * (t * s * (1 - row * 0.16)), fy = y - Math.sin(t * 1.25) * s * 0.52 + row * s * 0.17, fl = s * (0.76 - row * 0.16) * (0.55 + t * 0.6), ang = dir * (18 + t * 52) + (dir < 0 ? 180 : 0); out += '<g transform="translate(' + f(fx) + ' ' + f(fy) + ') rotate(' + f(ang) + ')">' + P('M0 0 Q' + fl * 0.32 + ' ' + (-fl * 0.16) + ' ' + fl + ' 0 Q' + fl * 0.3 + ' ' + fl * 0.2 + ' 0 ' + fl * 0.1 + 'Z', ctx.grad(lite(row ? c2 : c1, 0.25), dark(row ? c1 : c2, 0.3), 1, 0.3), ' stroke="' + INK + '" stroke-width="2.3"') + LN(2, 1, fl * 0.92, 0, lite(c1, 0.55), 1.2, 0.65) + '</g>'; } } return out; }
function sword(ctx, x, y, len, ang, blade, accent) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + PG([[0, -len], [len * 0.055, -len * 0.82], [len * 0.045, 0], [-len * 0.045, 0], [-len * 0.055, -len * 0.82]], ctx.grad(lite(blade, 0.6), dark(blade, 0.25), 1, 0.1), ' stroke="' + INK + '" stroke-width="2"') + PG([[0, -len], [len * 0.055, -len * 0.82], [len * 0.045, 0], [0, 0]], '#ffffff', ' opacity=".38"') + LN(0, -len * 0.94, 0, -4, accent, 2.6, 0.95) + P('M' + (-len * 0.17) + ' 4 Q0 ' + (-len * 0.06) + ' ' + len * 0.17 + ' 4 L' + len * 0.13 + ' ' + len * 0.07 + ' Q0 ' + len * 0.02 + ' ' + (-len * 0.13) + ' ' + len * 0.07 + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"') + RC(-len * 0.035, len * 0.06, len * 0.07, len * 0.17, '#2a1c12', ' stroke="' + INK + '" stroke-width="1.6"') + LN(-len * 0.035, len * 0.1, len * 0.035, len * 0.14, accent, 2) + LN(-len * 0.035, len * 0.16, len * 0.035, len * 0.2, accent, 2) + CI(0, len * 0.28, len * 0.055, ctx.rad(lite(accent, 0.7), dark(accent, 0.2)), ' stroke="' + INK + '" stroke-width="2"') + ST(0, -len * 0.55, len * 0.07, '#ffffff', 0.75) + '</g>'; }
function shieldArt(ctx, x, y, w, h, c, accent, emblem) { var d = 'M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.42) + ' Q' + (x + w) + ' ' + (y + h * 0.82) + ' ' + (x + w / 2) + ' ' + (y + h) + ' Q' + x + ' ' + (y + h * 0.82) + ' ' + x + ' ' + (y + h * 0.42) + 'Z'; var s = P(d, ctx.grad(dark(accent, 0.1), dark(accent, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="3"'); var ix = x + w * 0.1, iy = y + h * 0.07, iw = w * 0.8, ih = h * 0.84; s += P('M' + ix + ' ' + iy + ' L' + (ix + iw) + ' ' + iy + ' L' + (ix + iw) + ' ' + (iy + ih * 0.42) + ' Q' + (ix + iw) + ' ' + (iy + ih * 0.8) + ' ' + (ix + iw / 2) + ' ' + (iy + ih) + ' Q' + ix + ' ' + (iy + ih * 0.8) + ' ' + ix + ' ' + (iy + ih * 0.42) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.5), 0.75, 1), ' stroke="' + lite(accent, 0.35) + '" stroke-width="2"'); s += PO('M' + (x + w * 0.55) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.42) + ' Q' + (x + w) + ' ' + (y + h * 0.82) + ' ' + (x + w / 2) + ' ' + (y + h) + ' Q' + (x + w * 0.58) + ' ' + (y + h * 0.6) + ' ' + (x + w * 0.55) + ' ' + y + 'Z', '#000000', 0.28); s += LN(x + w * 0.16, y + h * 0.1, x + w * 0.16, y + h * 0.62, '#ffffff', 3, 0.4); for (var i = 0; i < 5; i++) s += CI(x + w * (0.12 + i * 0.19), y + h * 0.045, 3.8, lite(accent, 0.55), ' stroke="' + INK + '" stroke-width="1.4"'); var cx = x + w / 2, cy = y + h * 0.42; if (emblem === 'moon') s += P('M' + (cx + w * 0.16) + ' ' + (cy - h * 0.16) + ' A' + w * 0.2 + ' ' + w * 0.2 + ' 0 1 0 ' + (cx + w * 0.16) + ' ' + (cy + h * 0.16) + ' A' + w * 0.16 + ' ' + w * 0.16 + ' 0 1 1 ' + (cx + w * 0.16) + ' ' + (cy - h * 0.16) + 'Z', lite(accent, 0.55)); else if (emblem === 'eye') s += EL(cx, cy, w * 0.2, h * 0.1, '#f9f5ee') + CI(cx, cy, w * 0.08, accent) + CI(cx, cy, w * 0.035, INK); else if (emblem === 'leaf') s += leaf(cx, cy, h * 0.17, lite(accent, 0.3), 18); else { /* round28: full sun pattern engraved across the shield face — 12 long
     rays, dashed orbit ring, ring ticks and a big core disc */
    s += rays(cx, cy, w * 0.1, w * 0.35, 12, lite(accent, 0.5), 0.95)
       + rays(cx, cy, w * 0.1, w * 0.27, 12, lite(accent, 0.15), 0.8)
       + CI(cx, cy, w * 0.3, 'none', ' stroke="' + lite(accent, 0.45) + '" stroke-width="2.8" stroke-dasharray="7 6" opacity=".95"')
       + ringTicks(cx, cy, w * 0.335, 12, lite(accent, 0.55), w * 0.045, 2.6, 0.95)
       + CI(cx, cy, w * 0.15, ctx.rad('#fff3c4', accent), ' stroke="' + INK + '" stroke-width="2.6"')
       + CI(cx, cy, w * 0.085, 'none', ' stroke="' + dark(accent, 0.35) + '" stroke-width="2.2" opacity=".9"')
       + ST(cx, cy, w * 0.055, '#fff6da', 0.98)
       + P('M' + (cx - w * 0.3) + ' ' + (cy + h * 0.3) + ' Q' + cx + ' ' + (cy + h * 0.42) + ' ' + (cx + w * 0.3) + ' ' + (cy + h * 0.3), 'none', ' stroke="' + lite(accent, 0.4) + '" stroke-width="2.6" fill="none" opacity=".85"')
       + P('M' + (cx - w * 0.22) + ' ' + (cy + h * 0.38) + ' Q' + cx + ' ' + (cy + h * 0.48) + ' ' + (cx + w * 0.22) + ' ' + (cy + h * 0.38), 'none', ' stroke="' + lite(accent, 0.3) + '" stroke-width="2.2" fill="none" opacity=".8"'); } s += LN(x + w * 0.72, y + h * 0.18, x + w * 0.6, y + h * 0.34, INK, 2, 0.55) + LN(x + w * 0.3, y + h * 0.66, x + w * 0.42, y + h * 0.78, INK, 2, 0.45); return s; }
function staffArt(ctx, x, y, len, ang, wood, glow, kind) { var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">'; s += P('M-4 ' + len + ' Q-7 ' + len * 0.4 + ' -3 0 L4 0 Q7 ' + len * 0.45 + ' 4 ' + len + 'Z', ctx.grad(lite(wood, 0.3), dark(wood, 0.5), 1, 0.2), ' stroke="' + INK + '" stroke-width="2"'); for (var i = 0; i < 5; i++) s += LN(-4, len * (0.18 + i * 0.17), 4, len * (0.24 + i * 0.17), dark(wood, 0.55), 2, 0.8); if (kind === 'blackhole') { s += CI(0, -26, 24, ctx.rad('#542231', '#0b0306'), ' stroke="' + glow + '" stroke-width="2.4"') + EL(0, -26, 44, 13, 'none', ' stroke="' + glow + '" stroke-width="3" opacity=".85" transform="rotate(-18 0 -26)"') + EL(0, -26, 36, 9, 'none', ' stroke="' + lite(glow, 0.5) + '" stroke-width="2" stroke-dasharray="6 5" transform="rotate(14 0 -26)"'); for (var j = 0; j < 6; j++) s += crystal(ctx, Math.cos(j) * 40, -26 + Math.sin(j * 2.1) * 20, 9, glow, j * 40); } else if (kind === 'seed') { s += branch(ctx, -3, 6, 52, -32, wood, glow) + branch(ctx, 3, 6, 52, 32, wood, glow) + EL(0, -30, 19, 26, ctx.rad('#e8e4c8', dark(glow, 0.25)), ' stroke="' + INK + '" stroke-width="2.4"') + P('M0 -52 Q10 -30 0 -8 Q-10 -30 0 -52', 'none', ' stroke="' + lite(glow, 0.6) + '" stroke-width="2.4" fill="none"') + sparkles(ctx, -34, -62, 68, 60, 8, [glow, '#ffffff'], 3.4); } else if (kind === 'astrolabe') { s += CI(0, -34, 30, 'none', ' stroke="' + glow + '" stroke-width="3.4"') + EL(0, -34, 38, 14, 'none', ' stroke="' + lite(glow, 0.4) + '" stroke-width="2.6" transform="rotate(-24 0 -34)"') + EL(0, -34, 14, 38, 'none', ' stroke="' + lite(glow, 0.25) + '" stroke-width="2.2" transform="rotate(18 0 -34)"') + crystal(ctx, 0, -34, 20, glow, 0) + ringTicks(0, -34, 31, 12, glow, 5, 2, 0.9); } else { s += crystalCluster(ctx, 0, -30, 26, glow); } return s + '</g>'; }
function axeArt(ctx, x, y, len, ang, c, accent) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + RC(-4, -len * 0.2, 8, len, ctx.grad('#5a3d24', '#241408', 1, 0), ' stroke="' + INK + '" stroke-width="2"') + P('M4 ' + (-len * 0.34) + ' Q' + len * 0.42 + ' ' + (-len * 0.3) + ' ' + len * 0.4 + ' ' + len * 0.06 + ' Q' + len * 0.18 + ' ' + len * 0.02 + ' 4 ' + len * 0.08 + 'Z', ctx.grad(lite(c, 0.55), dark(c, 0.4), 1, 0.4), ' stroke="' + INK + '" stroke-width="2.6"') + P('M' + len * 0.34 + ' ' + (-len * 0.26) + ' Q' + len * 0.42 + ' ' + (-len * 0.08) + ' ' + len * 0.36 + ' ' + len * 0.02 + ' L' + len * 0.28 + ' ' + (-len * 0.1) + 'Z', '#ffffff', ' opacity=".5"') + CI(len * 0.14, -len * 0.12, 7, accent, ' stroke="' + INK + '" stroke-width="2"') + PG([[-4, -len * 0.3], [-len * 0.2, -len * 0.18], [-4, -len * 0.05]], dark(c, 0.2), ' stroke="' + INK + '" stroke-width="2"') + '</g>'; }
function bookArt(ctx, x, y, w, c, accent, open) { var h = w * 0.78; if (!open) return '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + RC(-w / 2, -h / 2, w, h, ctx.grad(lite(c, 0.3), dark(c, 0.5), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="4"') + RC(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 'none', ' stroke="' + accent + '" stroke-width="2" rx="3"') + ST(0, -h * 0.08, w * 0.2, accent) + LN(-w * 0.28, h * 0.22, w * 0.28, h * 0.22, accent, 2.4) + LN(-w * 0.2, h * 0.34, w * 0.2, h * 0.34, lite(accent, 0.3), 2) + RC(-w / 2, -h / 2, 9, h, dark(c, 0.55)) + '</g>'; var s = ''; for (var i = 0; i < 5; i++) { s += LN(-w * 0.42, -h * 0.22 + i * h * 0.13, -w * 0.1, -h * 0.28 + i * h * 0.13, '#6d5836', 2, 0.75) + LN(w * 0.1, -h * 0.28 + i * h * 0.13, w * 0.42, -h * 0.22 + i * h * 0.13, '#6d5836', 2, 0.75); } return '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + P('M0 ' + (-h * 0.32) + ' Q' + (-w * 0.3) + ' ' + (-h * 0.52) + ' ' + (-w / 2) + ' ' + (-h * 0.4) + ' L' + (-w / 2) + ' ' + h * 0.42 + ' Q' + (-w * 0.28) + ' ' + h * 0.3 + ' 0 ' + h * 0.46 + 'Z', ctx.grad('#f4e8c8', '#b49b68', 0.4, 1), ' stroke="' + INK + '" stroke-width="2.4"') + P('M0 ' + (-h * 0.32) + ' Q' + w * 0.3 + ' ' + (-h * 0.52) + ' ' + w / 2 + ' ' + (-h * 0.4) + ' L' + w / 2 + ' ' + h * 0.42 + ' Q' + w * 0.28 + ' ' + h * 0.3 + ' 0 ' + h * 0.46 + 'Z', ctx.grad('#fff6da', '#c9ae76', 0.6, 1), ' stroke="' + INK + '" stroke-width="2.4"') + s + ST(0, -h * 0.05, w * 0.13, accent, 0.9) + '</g>'; }
function crownArt(ctx, x, y, w, c, gems, broken) { var h = w * 0.52, s = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">'; var pts = [[-w / 2, h * 0.4], [-w / 2, -h * 0.32], [-w * 0.3, h * 0.02], [-w * 0.16, -h * 0.52], [0, -h * 0.05], [w * 0.18, -h * (broken ? 0.2 : 0.58)], [w * 0.32, h * 0.02], [w / 2, -h * 0.36], [w / 2, h * 0.4]]; s += PG(pts, ctx.grad(lite(c, 0.5), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"'); s += RC(-w / 2, h * 0.28, w, h * 0.2, dark(c, 0.35), ' stroke="' + INK + '" stroke-width="2"'); [-0.32, 0, 0.32].forEach(function (t, i) { s += CI(w * t, h * 0.12, w * 0.07, ctx.rad(lite(gems[i % gems.length], 0.6), dark(gems[i % gems.length], 0.25)), ' stroke="' + INK + '" stroke-width="1.8"'); }); s += LN(-w * 0.42, -h * 0.2, -w * 0.42, h * 0.3, '#ffffff', 3, 0.45); if (broken) s += LN(w * 0.12, -h * 0.2, w * 0.2, h * 0.1, INK, 2.4) + LN(w * 0.2, h * 0.1, w * 0.14, h * 0.34, INK, 2.4); return s + '</g>'; }
function haloRays(cx, cy, r, c, n) { return rays(cx, cy, r * 0.72, r, n || 16, c, 0.5) + CI(cx, cy, r * 0.74, 'none', ' stroke="' + c + '" stroke-width="2.6" opacity=".8"') + CI(cx, cy, r * 0.6, 'none', ' stroke="' + lite(c, 0.4) + '" stroke-width="1.4" stroke-dasharray="4 6" opacity=".7"'); }
function cloak(ctx, cx, top, w, h, c, accent) { var s = P('M' + (cx - w * 0.32) + ' ' + top + ' Q' + (cx - w * 0.62) + ' ' + (top + h * 0.5) + ' ' + (cx - w * 0.55) + ' ' + (top + h) + ' L' + (cx - w * 0.2) + ' ' + (top + h * 0.94) + ' L' + (cx - w * 0.05) + ' ' + (top + h) + ' L' + (cx + w * 0.14) + ' ' + (top + h * 0.93) + ' L' + (cx + w * 0.34) + ' ' + (top + h) + ' L' + (cx + w * 0.56) + ' ' + (top + h * 0.96) + ' Q' + (cx + w * 0.6) + ' ' + (top + h * 0.45) + ' ' + (cx + w * 0.32) + ' ' + top + ' Q' + cx + ' ' + (top - h * 0.05) + ' ' + (cx - w * 0.32) + ' ' + top + 'Z', ctx.grad(lite(c, 0.22), dark(c, 0.62), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"'); for (var i = -1; i <= 1; i++) s += P('M' + (cx + i * w * 0.26) + ' ' + (top + h * 0.12) + ' Q' + (cx + i * w * 0.2) + ' ' + (top + h * 0.55) + ' ' + (cx + i * w * 0.17) + ' ' + (top + h * 0.95), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="3" fill="none" opacity=".65"'); s += LN(cx - w * 0.5, top + h * 0.97, cx + w * 0.52, top + h * 0.95, accent, 2.4, 0.75); return s; }
function pauldron(ctx, x, y, s, dir, c, accent) { var out = ''; for (var i = 0; i < 3; i++) { var w = s * (1 - i * 0.17), yy = y + i * s * 0.3; out += P('M' + (x - w * 0.55) + ' ' + (yy + s * 0.42) + ' Q' + x + ' ' + (yy - s * 0.5) + ' ' + (x + w * 0.55) + ' ' + (yy + s * 0.42) + ' Q' + x + ' ' + (yy + s * 0.62) + ' ' + (x - w * 0.55) + ' ' + (yy + s * 0.42) + 'Z', ctx.grad(lite(c, 0.45 - i * 0.1), dark(c, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.9"'); out += PG([[x - w * 0.5, yy + s * 0.4], [x - w * 0.2, yy - s * 0.36], [x + w * 0.06, yy - s * 0.44], [x - w * 0.04, yy + s * 0.52]], lite(c, 0.55), ' opacity=".42"') + LN(x - w * 0.04, yy - s * 0.42, x - w * 0.04, yy + s * 0.52, dark(c, 0.5), 2.6, 0.8); out += LN(x - w * 0.4, yy + s * 0.36, x + w * 0.4, yy + s * 0.36, accent, 1.8, 0.7) + P('M' + (x - w * 0.42) + ' ' + (yy + s * 0.3) + ' Q' + (x - w * 0.3) + ' ' + (yy - s * 0.34) + ' ' + x + ' ' + (yy - s * 0.4), 'none', ' stroke="#ffffff" stroke-width="3" fill="none" opacity=".65"'); } out += PG([[x + dir * s * 0.42, y - s * 0.18], [x + dir * s * 0.85, y - s * 0.52], [x + dir * s * 0.55, y + s * 0.12]], ctx.grad(lite(accent, 0.4), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"'); return out; }
function breastplate(ctx, cx, y, w, h, c, accent, emblem) { var s = P('M' + (cx - w / 2) + ' ' + y + ' Q' + cx + ' ' + (y - h * 0.1) + ' ' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.72) + ' Q' + cx + ' ' + (y + h) + ' ' + (cx - w * 0.4) + ' ' + (y + h * 0.72) + 'Z', ctx.grad(lite(c, 0.42), dark(c, 0.52), 0.78, 1), ' stroke="' + INK + '" stroke-width="3.3"'); s += PG([[cx - w * 0.47, y + h * 0.05], [cx - w * 0.07, y + h * 0.01], [cx - w * 0.17, y + h * 0.54], [cx - w * 0.4, y + h * 0.7]], lite(c, 0.58), ' opacity=".45"') + PG([[cx - w * 0.17, y + h * 0.54], [cx + w * 0.2, y + h * 0.46], [cx + w * 0.34, y + h * 0.74], [cx - w * 0.05, y + h * 0.94]], lite(c, 0.3), ' opacity=".35"') + LN(cx - w * 0.07, y + h * 0.01, cx - w * 0.17, y + h * 0.54, dark(c, 0.52), 3, 0.85) + LN(cx - w * 0.17, y + h * 0.54, cx + w * 0.2, y + h * 0.46, dark(c, 0.52), 3, 0.85); s += PO('M' + (cx + w * 0.08) + ' ' + y + ' L' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.72) + ' Q' + cx + ' ' + (y + h) + ' ' + (cx + w * 0.02) + ' ' + (y + h * 0.8) + 'Z', '#000000', 0.3); s += P('M' + (cx - w * 0.4) + ' ' + (y + h * 0.3) + ' Q' + (cx - w * 0.18) + ' ' + (y + h * 0.48) + ' ' + cx + ' ' + (y + h * 0.34) + ' Q' + (cx + w * 0.18) + ' ' + (y + h * 0.48) + ' ' + (cx + w * 0.4) + ' ' + (y + h * 0.3), 'none', ' stroke="' + dark(c, 0.5) + '" stroke-width="2.6" fill="none" opacity=".8"'); for (var i = 0; i < 2; i++) s += LN(cx - w * (0.34 - i * 0.06), y + h * (0.58 + i * 0.2), cx + w * (0.34 - i * 0.06), y + h * (0.58 + i * 0.2), dark(c, 0.45), 3.4, 0.85); s += LN(cx, y + h * 0.08, cx, y + h * 0.9, lite(c, 0.55), 2.4, 0.7); s += LN(cx - w * 0.42, y + h * 0.06, cx - w * 0.34, y + h * 0.66, '#ffffff', 4.2, 0.68) + LN(cx - w * 0.3, y + h * 0.08, cx - w * 0.24, y + h * 0.5, '#f0e4cc', 2.6, 0.6) + ST(cx - w * 0.36, y + h * 0.14, w * 0.09, '#ffffff', 0.9); if (emblem === 'core') s += CI(cx, y + h * 0.36, w * 0.14, ctx.rad('#ffffff', accent), ' stroke="' + INK + '" stroke-width="2.4"') + runeCircle(cx, y + h * 0.36, w * 0.2, accent, 0.85); else if (emblem === 'moon') s += P('M' + (cx + w * 0.1) + ' ' + (y + h * 0.2) + ' A' + w * 0.15 + ' ' + w * 0.15 + ' 0 1 0 ' + (cx + w * 0.1) + ' ' + (y + h * 0.52) + ' A' + w * 0.12 + ' ' + w * 0.12 + ' 0 1 1 ' + (cx + w * 0.1) + ' ' + (y + h * 0.2) + 'Z', lite(accent, 0.5)); else if (emblem === 'leaf') s += leaf(cx, y + h * 0.36, h * 0.17, lite(accent, 0.35), 15); else if (emblem) s += rays(cx, y + h * 0.36, w * 0.06, w * 0.17, 8, lite(accent, 0.45), 0.95) + CI(cx, y + h * 0.36, w * 0.08, ctx.rad('#fff3c4', accent), ' stroke="' + INK + '" stroke-width="2"'); for (var j = 0; j < 3; j++) s += CI(cx - w * 0.36 + j * w * 0.36, y + h * 0.05, 3.8, lite(accent, 0.5), ' stroke="' + INK + '" stroke-width="1.6"'); return s; }
function armoredLegs(ctx, cx, y, h, c, accent, skirt) { var s = ''; if (skirt) { for (var i = -2; i <= 2; i++) s += PG([[cx + i * 17 - 10, y], [cx + i * 17 + 10, y], [cx + i * 19 + 7, y + h * 0.34], [cx + i * 19 - 7, y + h * 0.34]], ctx.grad(lite(c, 0.3), dark(c, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2"'); } [-1, 1].forEach(function (dir) { var lx = cx + dir * 24; s += P('M' + (lx - 15) + ' ' + y + ' L' + (lx + 15) + ' ' + y + ' L' + (lx + dir * 8 + 11) + ' ' + (y + h * 0.82) + ' L' + (lx + dir * 8 - 11) + ' ' + (y + h * 0.82) + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="3"'); s += PG([[lx - 13, y + 4], [lx - 2, y + 2], [lx + dir * 4 - 4, y + h * 0.8], [lx + dir * 8 - 10, y + h * 0.8]], lite(c, 0.5), ' opacity=".4"') + LN(lx - 2, y + 2, lx + dir * 4 - 4, y + h * 0.8, dark(c, 0.52), 2.6, 0.85); s += EL(lx + dir * 4, y + h * 0.48, 13, 11, ctx.grad(lite(accent, 0.35), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); s += LN(lx - 12, y + h * 0.3, lx + 12, y + h * 0.3, dark(c, 0.5), 2.2, 0.8) + LN(lx - 10, y + h * 0.68, lx + 13, y + h * 0.68, dark(c, 0.5), 2.2, 0.8); s += PG([[lx + dir * 8 - 13, y + h * 0.82], [lx + dir * 8 + 13, y + h * 0.82], [lx + dir * 22, y + h], [lx + dir * 8 - 15, y + h]], ctx.grad(lite(c, 0.25), dark(c, 0.6)), ' stroke="' + INK + '" stroke-width="2.9"'); }); return s; }
function robeBody(ctx, cx, y, w, h, c, accent, trim) { var s = P('M' + (cx - w * 0.34) + ' ' + y + ' Q' + cx + ' ' + (y - 12) + ' ' + (cx + w * 0.34) + ' ' + y + ' Q' + (cx + w * 0.46) + ' ' + (y + h * 0.55) + ' ' + (cx + w * 0.52) + ' ' + (y + h) + ' L' + (cx + w * 0.24) + ' ' + (y + h * 0.95) + ' L' + cx + ' ' + (y + h) + ' L' + (cx - w * 0.26) + ' ' + (y + h * 0.94) + ' L' + (cx - w * 0.52) + ' ' + (y + h) + ' Q' + (cx - w * 0.46) + ' ' + (y + h * 0.5) + ' ' + (cx - w * 0.34) + ' ' + y + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.6), 0.78, 1), ' stroke="' + INK + '" stroke-width="2.8"'); s += PO('M' + (cx + w * 0.05) + ' ' + y + ' L' + (cx + w * 0.34) + ' ' + y + ' Q' + (cx + w * 0.46) + ' ' + (y + h * 0.55) + ' ' + (cx + w * 0.52) + ' ' + (y + h) + ' L' + cx + ' ' + (y + h) + ' Q' + (cx + w * 0.08) + ' ' + (y + h * 0.5) + ' ' + (cx + w * 0.05) + ' ' + y + 'Z', '#000000', 0.3); for (var i = -1; i <= 1; i++) s += P('M' + (cx + i * w * 0.22) + ' ' + (y + h * 0.16) + ' Q' + (cx + i * w * 0.17) + ' ' + (y + h * 0.55) + ' ' + (cx + i * w * 0.19) + ' ' + (y + h * 0.96), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="2.6" fill="none" opacity=".6"'); s += P('M' + (cx - w * 0.2) + ' ' + y + ' L' + cx + ' ' + (y + h * 0.3) + ' L' + (cx + w * 0.2) + ' ' + y + ' L' + (cx + w * 0.1) + ' ' + (y - 4) + ' L' + cx + ' ' + (y + h * 0.18) + ' L' + (cx - w * 0.1) + ' ' + (y - 4) + 'Z', ctx.grad(lite(accent, 0.35), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"'); s += RC(cx - w * 0.3, y + h * 0.42, w * 0.6, 13, '#241408', ' stroke="' + accent + '" stroke-width="1.8"') + CI(cx, y + h * 0.42 + 6.5, 8, ctx.rad(lite(accent, 0.65), dark(accent, 0.25)), ' stroke="' + INK + '" stroke-width="2"'); if (trim) for (var j = 0; j < 7; j++) s += ST(cx - w * 0.36 + j * w * 0.12, y + h * 0.9, 5, lite(accent, 0.45), 0.85); return s; }
function arm(ctx, x, y, x2, y2, c, accent, gauntlet) { var mx = (x + x2) / 2, my = (y + y2) / 2 + 12; var s = P('M' + x + ' ' + y + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2, 'none', ' stroke="' + dark(c, 0.35) + '" stroke-width="21" fill="none" stroke-linecap="round"') + P('M' + x + ' ' + (y - 3) + ' Q' + mx + ' ' + (my - 4) + ' ' + x2 + ' ' + (y2 - 3), 'none', ' stroke="' + lite(c, 0.3) + '" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"'); s += CI(mx, my, 11, ctx.grad(lite(accent, 0.35), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); if (gauntlet) { s += CI(x2, y2, 12, ctx.grad(lite(c, 0.45), dark(c, 0.5)), ' stroke="' + INK + '" stroke-width="2.2"'); for (var i = -1; i <= 1; i++) s += LN(x2 + i * 6, y2 + 6, x2 + i * 7, y2 + 15, dark(c, 0.4), 3.4); } else s += CI(x2, y2, 8.5, '#c99b76', ' stroke="' + INK + '" stroke-width="1.8"'); return s; }
function eyesGlow(cx, cy, gap, c, r) { r = r || 3.4; return EL(cx - gap, cy, r * 1.7, r * 0.72, c) + EL(cx + gap, cy, r * 1.7, r * 0.72, c) + CI(cx - gap, cy, r * 0.55, '#ffffff') + CI(cx + gap, cy, r * 0.55, '#ffffff') + EL(cx, cy, gap * 2.6, r * 2.6, c, ' opacity=".16"'); }
function headArt(ctx, cx, cy, s, kind, c, accent, glow) { var g = ctx.grad(lite(c, 0.45), dark(c, 0.55), 0.75, 1), out = '';
  if (kind === 'helm') { out += P('M' + (cx - s * 0.52) + ' ' + (cy + s * 0.62) + ' L' + (cx - s * 0.5) + ' ' + (cy - s * 0.1) + ' Q' + (cx - s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + cx + ' ' + (cy - s * 0.86) + ' Q' + (cx + s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.1) + ' L' + (cx + s * 0.52) + ' ' + (cy + s * 0.62) + ' Q' + cx + ' ' + (cy + s * 0.82) + ' ' + (cx - s * 0.52) + ' ' + (cy + s * 0.62) + 'Z', g, ' stroke="' + INK + '" stroke-width="2.8"'); out += PO('M' + (cx + s * 0.08) + ' ' + (cy - s * 0.84) + ' Q' + (cx + s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.1) + ' L' + (cx + s * 0.52) + ' ' + (cy + s * 0.62) + ' Q' + (cx + s * 0.24) + ' ' + (cy + s * 0.74) + ' ' + (cx + s * 0.06) + ' ' + (cy + s * 0.7) + 'Z', '#000000', 0.32); out += RC(cx - s * 0.4, cy - s * 0.14, s * 0.8, s * 0.2, '#0e0508', ' rx="' + s * 0.08 + '"'); out += eyesGlow(cx, cy - s * 0.04, s * 0.2, glow, s * 0.07); for (var i = -1; i <= 1; i++) out += LN(cx + i * s * 0.21, cy + s * 0.24, cx + i * s * 0.21, cy + s * 0.52, dark(c, 0.6), 4.6); out += LN(cx, cy - s * 0.84, cx, cy - s * 0.2, lite(accent, 0.45), 3.4) + CI(cx, cy - s * 0.62, s * 0.1, ctx.rad('#ffffff', accent), ' stroke="' + INK + '" stroke-width="2"'); out += P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.95) + ' ' + (cy - s * 0.72) + ' ' + (cx - s * 1.02) + ' ' + (cy - s * 0.18) + ' Q' + (cx - s * 0.72) + ' ' + (cy - s * 0.3) + ' ' + (cx - s * 0.5) + ' ' + (cy - s * 0.08) + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); out += P('M' + (cx + s * 0.5) + ' ' + (cy - s * 0.42) + ' Q' + (cx + s * 0.95) + ' ' + (cy - s * 0.72) + ' ' + (cx + s * 1.02) + ' ' + (cy - s * 0.18) + ' Q' + (cx + s * 0.72) + ' ' + (cy - s * 0.3) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.08) + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); }
  else if (kind === 'hood') { out += P('M' + cx + ' ' + (cy - s * 0.95) + ' Q' + (cx + s * 0.78) + ' ' + (cy - s * 0.6) + ' ' + (cx + s * 0.72) + ' ' + (cy + s * 0.72) + ' L' + (cx + s * 0.4) + ' ' + (cy + s * 0.55) + ' Q' + (cx + s * 0.46) + ' ' + (cy - s * 0.2) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.46) + ' ' + (cy - s * 0.2) + ' ' + (cx - s * 0.4) + ' ' + (cy + s * 0.55) + ' L' + (cx - s * 0.72) + ' ' + (cy + s * 0.72) + ' Q' + (cx - s * 0.78) + ' ' + (cy - s * 0.6) + ' ' + cx + ' ' + (cy - s * 0.95) + 'Z', g, ' stroke="' + INK + '" stroke-width="2.8"'); out += EL(cx, cy + s * 0.08, s * 0.42, s * 0.52, '#0c0406'); out += eyesGlow(cx, cy - s * 0.02, s * 0.19, glow, s * 0.07); out += P('M' + (cx - s * 0.62) + ' ' + (cy - s * 0.5) + ' Q' + cx + ' ' + (cy - s * 0.95) + ' ' + (cx + s * 0.62) + ' ' + (cy - s * 0.5), 'none', ' stroke="' + lite(accent, 0.4) + '" stroke-width="3" fill="none" opacity=".85"'); }
  else if (kind === 'mask') { out += P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.55) + ' Q' + cx + ' ' + (cy - s * 0.9) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.55) + ' L' + (cx + s * 0.42) + ' ' + (cy + s * 0.3) + ' L' + cx + ' ' + (cy + s * 0.85) + ' L' + (cx - s * 0.42) + ' ' + (cy + s * 0.3) + 'Z', ctx.grad(lite(c, 0.55), dark(c, 0.45), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"'); out += PO('M' + cx + ' ' + (cy - s * 0.82) + ' Q' + (cx + s * 0.5) + ' ' + (cy - s * 0.55) + ' ' + (cx + s * 0.42) + ' ' + (cy + s * 0.3) + ' L' + cx + ' ' + (cy + s * 0.85) + 'Z', '#000000', 0.3); out += EL(cx - s * 0.2, cy - s * 0.08, s * 0.13, s * 0.07, '#0c0406', ' transform="rotate(-14 ' + (cx - s * 0.2) + ' ' + cy + ')"') + EL(cx + s * 0.2, cy - s * 0.08, s * 0.13, s * 0.07, '#0c0406', ' transform="rotate(14 ' + (cx + s * 0.2) + ' ' + cy + ')"'); out += eyesGlow(cx, cy - s * 0.08, s * 0.2, glow, s * 0.055); out += LN(cx, cy - s * 0.7, cx, cy + s * 0.62, dark(accent, 0.25), 2.4, 0.8) + P('M' + (cx - s * 0.34) + ' ' + (cy + s * 0.34) + ' Q' + cx + ' ' + (cy + s * 0.46) + ' ' + (cx + s * 0.34) + ' ' + (cy + s * 0.34), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="2.4" fill="none"'); out += ST(cx, cy - s * 0.5, s * 0.13, lite(accent, 0.55)); }
  else if (kind === 'skull') { out += EL(cx, cy - s * 0.08, s * 0.5, s * 0.58, ctx.rad('#f2ead2', '#8d7c58'), ' stroke="' + INK + '" stroke-width="2.8"'); out += RC(cx - s * 0.3, cy + s * 0.34, s * 0.6, s * 0.34, ctx.grad('#e6d9b8', '#7d6a44'), ' stroke="' + INK + '" stroke-width="2.4" rx="5"'); out += EL(cx - s * 0.2, cy - s * 0.06, s * 0.15, s * 0.19, '#0c0406') + EL(cx + s * 0.2, cy - s * 0.06, s * 0.15, s * 0.19, '#0c0406'); out += eyesGlow(cx, cy - s * 0.04, s * 0.2, glow, s * 0.06); out += PG([[cx, cy + s * 0.1], [cx - s * 0.09, cy + s * 0.32], [cx + s * 0.09, cy + s * 0.32]], '#0c0406'); for (var i2 = -2; i2 <= 2; i2++) out += LN(cx + i2 * s * 0.12, cy + s * 0.4, cx + i2 * s * 0.12, cy + s * 0.64, '#5d4c2c', 2.4); out += LN(cx - s * 0.34, cy - s * 0.5, cx - s * 0.18, cy - s * 0.28, '#6d5836', 2.2) + LN(cx + s * 0.3, cy - s * 0.56, cx + s * 0.2, cy - s * 0.34, '#6d5836', 2.2); }
  else if (kind === 'hair') { out += EL(cx, cy, s * 0.46, s * 0.58, ctx.grad('#8a6a52', '#3d2a1e', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"'); out += PO('M' + cx + ' ' + (cy - s * 0.58) + ' Q' + (cx + s * 0.46) + ' ' + (cy - s * 0.4) + ' ' + (cx + s * 0.44) + ' ' + cy + ' Q' + (cx + s * 0.4) + ' ' + (cy + s * 0.5) + ' ' + cx + ' ' + (cy + s * 0.58) + 'Z', '#000000', 0.35); out += P('M' + (cx - s * 0.55) + ' ' + (cy + s * 0.75) + ' Q' + (cx - s * 0.62) + ' ' + (cy - s * 0.55) + ' ' + cx + ' ' + (cy - s * 0.72) + ' Q' + (cx + s * 0.62) + ' ' + (cy - s * 0.55) + ' ' + (cx + s * 0.55) + ' ' + (cy + s * 0.75) + ' L' + (cx + s * 0.38) + ' ' + (cy + s * 0.5) + ' Q' + (cx + s * 0.42) + ' ' + (cy - s * 0.3) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.42) + ' ' + (cy - s * 0.3) + ' ' + (cx - s * 0.38) + ' ' + (cy + s * 0.5) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); out += eyesGlow(cx, cy - s * 0.04, s * 0.19, glow, s * 0.06); out += LN(cx - s * 0.12, cy + s * 0.34, cx + s * 0.12, cy + s * 0.34, '#2c1c12', 2.6); }
  else { out += EL(cx, cy, s * 0.48, s * 0.6, g, ' stroke="' + INK + '" stroke-width="2.8"') + eyesGlow(cx, cy, s * 0.2, glow, s * 0.07); }
  return out;
}

/* ---------- heroes ---------- */
var HERO_ACCENT = { dawn: '#ff7a1a', lunar: '#f0d070', void: '#b07fe8', verdant: '#3fae72' };
function growthBack(ctx, stage, accent) {
  if (!stage || stage < 3) return '';
  var s = haloRays(150, 104, stage >= 4 ? 118 : 104, accent, 20);
  s += CI(150, 104, stage >= 4 ? 76 : 66, 'none', ' stroke="' + lite(accent, 0.45) + '" stroke-width="4" opacity=".9"');
  s += CI(150, 104, stage >= 4 ? 88 : 78, 'none', ' stroke="' + accent + '" stroke-width="2.4" stroke-dasharray="7 9" opacity=".85"');
  for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; s += ST(150 + Math.cos(a) * 82, 104 + Math.sin(a) * 82, 7, lite(accent, 0.55), 0.95); }
  return s;
}
function growthFront(ctx, stage, accent) {
  if (!stage || stage < 2) return '';
  var s = '';
  /* stage 2+: bright gold/class trim — shoulder gems, chest medallion, hem band */
  s += CI(88, 150, 10, ctx.rad('#fff6da', accent), ' stroke="' + INK + '" stroke-width="2.6"');
  s += CI(212, 150, 10, ctx.rad('#fff6da', accent), ' stroke="' + INK + '" stroke-width="2.6"');
  s += ST(150, 196, 15, lite(accent, 0.4), 0.98) + CI(150, 196, 6, '#fff6da');
  s += P('M84 386 Q150 404 216 386 L212 402 Q150 418 88 402Z', ctx.grad(lite(accent, 0.35), dark(accent, 0.3), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  if (stage >= 3) { /* orbiting charms */
    for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2 + 0.4, cx = 150 + Math.cos(a) * 116, cy = 208 + Math.sin(a) * 128; s += CI(cx, cy, 8, ctx.rad('#ffffff', accent), ' stroke="' + INK + '" stroke-width="2"') + ST(cx, cy, 4.4, '#ffffff', 0.95); }
  }
  if (stage >= 4) { /* particle trail + rising sparks */
    for (var j = 0; j < 26; j++) { var px = 44 + ctx.r() * 212, py = 392 - ctx.r() * 330; s += j % 3 ? CI(px, py, 2 + ctx.r() * 3.4, lite(accent, 0.55), ' opacity=".9"') : ST(px, py, 6 + ctx.r() * 5, lite(accent, 0.45), 0.95); }
    s += P('M62 402 Q150 372 238 402 Q150 424 62 402Z', accent, ' opacity=".3"');
  }
  return s;
}
/* ---- h11 hand-drawn detail helpers (round 11, heroes + NPCs only) ---- */
var H11 = { ink: '#211218', deep: '#391923', brown: '#50302D', gold: '#C69A50', pale: '#F4CE83', ivory: '#F0E4CC', taupe: '#B6A38D', emerald: '#4D9B73', ruby: '#D94D58', royal: '#9864BD' };
function h11Rivets(x1, y1, x2, y2, n, c, r) { var s = ''; r = (r || 2.6) * 1.5; n = Math.max(2, Math.ceil(n / 2)); for (var i = 0; i < n; i++) { var t = n === 1 ? 0.5 : i / (n - 1), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; s += CI(x, y, r, c, ' stroke="' + H11.ink + '" stroke-width="1.1"') + CI(x - r * 0.35, y - r * 0.35, r * 0.34, H11.ivory); } return s; }
function h11Gem(ctx, x, y, r, c) { return CI(x, y, r * 1.28, 'none', ' stroke="' + H11.gold + '" stroke-width="' + Math.max(2, r * 0.3) + '"') + PG([[x, y - r], [x + r * 0.78, y - r * 0.3], [x + r * 0.5, y + r * 0.82], [x - r * 0.5, y + r * 0.82], [x - r * 0.78, y - r * 0.3]], ctx.grad(lite(c, 0.55), dark(c, 0.35), 0.25, 1), ' stroke="' + H11.ink + '" stroke-width="1.8" stroke-linejoin="round"') + PG([[x, y - r], [x + r * 0.78, y - r * 0.3], [x, y + r * 0.1]], lite(c, 0.7), ' opacity=".8"') + LN(x - r * 0.78, y - r * 0.3, x + r * 0.78, y - r * 0.3, H11.ivory, 1.6, 0.85) + ST(x - r * 0.4, y - r * 0.55, r * 0.42, H11.ivory, 0.95); }
function h11Band(ctx, x, y, w, h, c, accent) { var s = RC(x, y, w, h, ctx.grad(lite(c, 0.35), dark(c, 0.3), 0.6, 1), ' stroke="' + H11.ink + '" stroke-width="2" rx="3"') + LN(x + 3, y + 3, x + w - 3, y + 3, H11.ivory, 2, 0.75); var n = Math.max(3, Math.floor(w / 18)); for (var i = 0; i < n; i++) { var cx = x + w * (i + 0.5) / n; s += PG([[cx, y + h * 0.22], [cx + h * 0.3, y + h * 0.5], [cx, y + h * 0.78], [cx - h * 0.3, y + h * 0.5]], accent, ' stroke="' + H11.ink + '" stroke-width="1"'); } return s; }
function h11Cloak3(ctx, cx, top, w, h, outer, mid, inner, accent, sway) {
  sway = sway || 0; var s = '';
  function layer(ww, hh, dy, c, op) { return P('M' + (cx - ww * 0.3) + ' ' + (top + dy) + ' Q' + (cx - ww * 0.64 + sway * 0.4) + ' ' + (top + hh * 0.48) + ' ' + (cx - ww * 0.56 + sway) + ' ' + (top + hh) + ' L' + (cx - ww * 0.34 + sway) + ' ' + (top + hh * 0.93) + ' L' + (cx - ww * 0.14 + sway) + ' ' + (top + hh) + ' L' + (cx + ww * 0.08 + sway) + ' ' + (top + hh * 0.92) + ' L' + (cx + ww * 0.3 + sway) + ' ' + (top + hh) + ' L' + (cx + ww * 0.52 + sway) + ' ' + (top + hh * 0.94) + ' Q' + (cx + ww * 0.62) + ' ' + (top + hh * 0.42) + ' ' + (cx + ww * 0.3) + ' ' + (top + dy) + ' Q' + cx + ' ' + (top + dy - hh * 0.045) + ' ' + (cx - ww * 0.3) + ' ' + (top + dy) + 'Z', ctx.grad(lite(c, 0.24), dark(c, 0.55), 0.78, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"' + (op ? ' opacity="' + op + '"' : '')); }
  s += layer(w, h, 0, outer) + layer(w * 0.84, h * 0.94, 8, mid) + layer(w * 0.62, h * 0.86, 16, inner);
  for (var i = -2; i <= 2; i++) { var fx = cx + i * w * 0.19; s += P('M' + fx + ' ' + (top + h * 0.14) + ' Q' + (fx + i * 4 + sway * 0.5) + ' ' + (top + h * 0.55) + ' ' + (fx + sway + i * 2) + ' ' + (top + h * 0.9), 'none', ' stroke="' + dark(outer, 0.5) + '" stroke-width="3.2" fill="none" opacity=".55"'); if (i % 2 === 0) s += P('M' + (fx + 5) + ' ' + (top + h * 0.16) + ' Q' + (fx + 8 + sway * 0.5) + ' ' + (top + h * 0.55) + ' ' + (fx + 5 + sway) + ' ' + (top + h * 0.88), 'none', ' stroke="' + H11.ivory + '" stroke-width="2" fill="none" opacity=".38"'); }
  s += P('M' + (cx - w * 0.52 + sway) + ' ' + (top + h * 0.96) + ' Q' + (cx + sway) + ' ' + (top + h * 1.02) + ' ' + (cx + w * 0.5 + sway) + ' ' + (top + h * 0.92), 'none', ' stroke="' + accent + '" stroke-width="5" fill="none" opacity=".9"');
  s += h11Rivets(cx - w * 0.4 + sway, top + h * 0.93, cx + w * 0.4 + sway, top + h * 0.9, 7, H11.pale, 2.4);
  return s;
}
function h11Folds(cx, y, w, h, darkC, liteC, n, lean) { var s = ''; lean = lean || 0; for (var i = 0; i < n; i++) { var t = n === 1 ? 0.5 : i / (n - 1), x = cx - w / 2 + w * t; s += P('M' + x + ' ' + y + ' Q' + (x + lean * 0.4 + (t - 0.5) * 14) + ' ' + (y + h * 0.5) + ' ' + (x + lean + (t - 0.5) * 22) + ' ' + (y + h), 'none', ' stroke="' + darkC + '" stroke-width="3" fill="none" opacity=".5"'); s += P('M' + (x + 4) + ' ' + (y + 4) + ' Q' + (x + 6 + lean * 0.4) + ' ' + (y + h * 0.5) + ' ' + (x + 4 + lean) + ' ' + (y + h * 0.96), 'none', ' stroke="' + liteC + '" stroke-width="2" fill="none" opacity=".55"'); } return s; }
function h11Plates(ctx, cx, y, w, h, base, accent, rows) { var s = ''; for (var i = 0; i < rows; i++) { var t = i / rows, ww = w * (1 - t * 0.22), yy = y + h * t, hh = h / rows + 7; s += P('M' + (cx - ww / 2) + ' ' + yy + ' Q' + cx + ' ' + (yy + hh * 0.34) + ' ' + (cx + ww / 2) + ' ' + yy + ' L' + (cx + ww / 2 - 5) + ' ' + (yy + hh) + ' Q' + cx + ' ' + (yy + hh * 1.22) + ' ' + (cx - ww / 2 + 5) + ' ' + (yy + hh) + 'Z', ctx.grad(lite(base, 0.42 - t * 0.14), dark(base, 0.42), 0.78, 1), ' stroke="' + H11.ink + '" stroke-width="2.9"'); s += PG([[cx - ww / 2 + 3, yy + 3], [cx - ww * 0.07, yy + hh * 0.16], [cx - ww * 0.16, yy + hh * 0.95], [cx - ww / 2 + 7, yy + hh - 2]], lite(base, 0.55), ' opacity=".42"') + LN(cx - ww * 0.07, yy + hh * 0.16, cx - ww * 0.16, yy + hh * 0.95, dark(base, 0.52), 2.8, 0.85); s += LN(cx - ww * 0.4, yy + 5, cx + ww * 0.4, yy + 5, H11.ivory, 2.2, 0.55); s += h11Rivets(cx - ww * 0.42, yy + hh * 0.62, cx + ww * 0.42, yy + hh * 0.62, 5, accent, 2.3); } s += LN(cx, y - 2, cx, y + h + 4, lite(accent, 0.3), 3.4, 0.9); return s; }
function h11Emblem(ctx, cx, cy, r, kind, c, accent) {
  if (kind === 'moon') return P('M' + (cx + r * 0.55) + ' ' + (cy - r) + ' A' + r * 1.05 + ' ' + r * 1.05 + ' 0 1 0 ' + (cx + r * 0.55) + ' ' + (cy + r) + ' A' + r * 0.82 + ' ' + r * 0.82 + ' 0 1 1 ' + (cx + r * 0.55) + ' ' + (cy - r) + 'Z', ctx.grad(H11.pale, c, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="1.8"') + ST(cx + r * 0.62, cy - r * 0.55, r * 0.42, accent, 0.98);
  if (kind === 'leaf') return leaf(cx, cy, r * 1.15, c, 16) + leaf(cx - r * 0.55, cy + r * 0.3, r * 0.7, lite(c, 0.3), -38) + leaf(cx + r * 0.55, cy + r * 0.3, r * 0.7, dark(c, 0.15), 52);
  if (kind === 'core') return runeCircle(cx, cy, r * 1.15, accent, 0.9) + h11Gem(ctx, cx, cy, r * 0.72, c);
  if (kind === 'flame') return flame(cx, cy + r * 0.7, r * 1.7, c, H11.pale);
  if (kind === 'dice') return '<g transform="rotate(-12 ' + cx + ' ' + cy + ')">' + RC(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.2" rx="5"') + CI(cx - r * 0.4, cy - r * 0.4, r * 0.2, c) + CI(cx + r * 0.4, cy + r * 0.4, r * 0.2, c) + CI(cx, cy, r * 0.24, accent) + '</g>';
  if (kind === 'key') return CI(cx - r * 0.45, cy - r * 0.45, r * 0.5, 'none', ' stroke="' + c + '" stroke-width="' + r * 0.3 + '"') + LN(cx - r * 0.1, cy - r * 0.1, cx + r * 0.8, cy + r * 0.8, c, r * 0.3) + LN(cx + r * 0.45, cy + r * 0.45, cx + r * 0.85, cy + r * 0.2, c, r * 0.26) + LN(cx + r * 0.75, cy + r * 0.75, cx + r * 1.05, cy + r * 0.45, c, r * 0.26);
  return rays(cx, cy, r * 0.52, r * 1.25, 12, c, 0.95) + CI(cx, cy, r * 0.62, ctx.grad(H11.ivory, accent, 0.6, 1), ' stroke="' + H11.ink + '" stroke-width="2"') + ST(cx, cy, r * 0.36, c, 0.95);
}
function h11Tabard(ctx, cx, y, w, h, c, accent, emblem, emblemC) {
  var s = P('M' + (cx - w / 2) + ' ' + y + ' L' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.86) + ' L' + cx + ' ' + (y + h) + ' L' + (cx - w * 0.4) + ' ' + (y + h * 0.86) + 'Z', ctx.grad(lite(c, 0.32), dark(c, 0.34), 0.72, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"');
  s += P('M' + (cx - w / 2 + 7) + ' ' + (y + 6) + ' L' + (cx + w / 2 - 7) + ' ' + (y + 6) + ' L' + (cx + w * 0.35) + ' ' + (y + h * 0.82) + ' L' + cx + ' ' + (y + h - 9) + ' L' + (cx - w * 0.35) + ' ' + (y + h * 0.82) + 'Z', 'none', ' stroke="' + accent + '" stroke-width="4.4" fill="none" opacity=".95"');
  s += PO('M' + (cx + w * 0.08) + ' ' + y + ' L' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.86) + ' L' + cx + ' ' + (y + h) + 'Z', H11.deep, 0.18);
  s += h11Folds(cx, y + 12, w * 0.72, h * 0.78, dark(c, 0.45), H11.ivory, 4, 0);
  s += h11Emblem(ctx, cx, y + h * 0.36, Math.min(w, h) * 0.3, emblem, emblemC || accent, accent);
  s += h11Band(ctx, cx - w * 0.36, y + h * 0.66, w * 0.72, 13, H11.gold, emblemC || H11.ruby);
  s += LN(cx, y + 8, cx, y + h * 0.62, H11.gold, 3, 0.55) + h11Pattern(cx, y + h * 0.56, w * 0.56, emblemC || H11.ruby, emblem === 'leaf' ? 'leaf' : (emblem === 'moon' ? 'moon' : (emblem === 'flame' ? 'flame' : 'diamond')), 3);
  return s;
}
function h11Face(cx, cy, s, accent, mode) {
  var out = '';
  if (mode !== 'mask') out += EL(cx, cy + s * 0.02, s * 0.4, s * 0.52, mode === 'hood' ? mix(H11.brown, H11.ivory, 0.42) : mix(H11.taupe, H11.ivory, 0.55), ' opacity=".94"') + eyesGlow(cx, cy - s * 0.04, s * 0.19, H11.pale, s * 0.06);
  out += PO('M' + (cx + s * 0.1) + ' ' + (cy - s * 0.55) + ' Q' + (cx + s * 0.5) + ' ' + (cy - s * 0.2) + ' ' + (cx + s * 0.42) + ' ' + (cy + s * 0.3) + ' Q' + (cx + s * 0.24) + ' ' + (cy + s * 0.58) + ' ' + (cx + s * 0.02) + ' ' + (cy + s * 0.6) + ' Q' + (cx + s * 0.16) + ' ' + cy + ' ' + (cx + s * 0.1) + ' ' + (cy - s * 0.55) + 'Z', H11.deep, 0.34);
  out += LN(cx - s * 0.34, cy - s * 0.2, cx - s * 0.1, cy - s * 0.26, H11.ink, 3) + LN(cx + s * 0.1, cy - s * 0.26, cx + s * 0.34, cy - s * 0.2, H11.ink, 3);
  out += P('M' + cx + ' ' + (cy - s * 0.02) + ' L' + (cx - s * 0.07) + ' ' + (cy + s * 0.24) + ' Q' + cx + ' ' + (cy + s * 0.3) + ' ' + (cx + s * 0.08) + ' ' + (cy + s * 0.24), 'none', ' stroke="' + H11.brown + '" stroke-width="2.2" fill="none" opacity=".85"');
  out += P('M' + (cx - s * 0.16) + ' ' + (cy + s * 0.42) + ' Q' + cx + ' ' + (cy + s * 0.36) + ' ' + (cx + s * 0.16) + ' ' + (cy + s * 0.42) + ' Q' + cx + ' ' + (cy + s * 0.52) + ' ' + (cx - s * 0.16) + ' ' + (cy + s * 0.42) + 'Z', mode === 'mask' ? dark(accent, 0.3) : H11.ruby, ' opacity=".9"');
  out += EL(cx - s * 0.3, cy + s * 0.22, s * 0.13, s * 0.08, H11.ruby, ' opacity=".28"') + LN(cx - s * 0.42, cy - s * 0.3, cx - s * 0.4, cy + s * 0.34, H11.pale, 2.6, 0.8);
  if (mode === 'mask') out += P('M' + (cx - s * 0.4) + ' ' + (cy + s * 0.05) + ' Q' + (cx - s * 0.2) + ' ' + (cy + s * 0.18) + ' ' + (cx - s * 0.34) + ' ' + (cy + s * 0.42), 'none', ' stroke="' + accent + '" stroke-width="2.2" fill="none"') + P('M' + (cx + s * 0.4) + ' ' + (cy + s * 0.05) + ' Q' + (cx + s * 0.2) + ' ' + (cy + s * 0.18) + ' ' + (cx + s * 0.34) + ' ' + (cy + s * 0.42), 'none', ' stroke="' + accent + '" stroke-width="2.2" fill="none"') + h11Rivets(cx - s * 0.44, cy - s * 0.34, cx + s * 0.44, cy - s * 0.34, 5, H11.pale, 2);
  return out;
}
function h11Hair(cx, cy, s, c, accent, len) { var out = ''; [-1, 1].forEach(function (dir) { for (var i = 0; i < 4; i++) { var x = cx + dir * (s * 0.34 + i * s * 0.09); out += P('M' + x + ' ' + (cy - s * 0.42) + ' Q' + (x + dir * s * 0.22) + ' ' + (cy + len * 0.45) + ' ' + (x + dir * (6 - i * 3)) + ' ' + (cy + len - i * 9), 'none', ' stroke="' + (i % 2 ? lite(c, 0.4) : dark(c, 0.25)) + '" stroke-width="' + (5 - i * 0.7) + '" fill="none" stroke-linecap="round" opacity=".92"'); } out += h11Gem({ grad: function (a, b) { return a; } }, cx + dir * s * 0.52, cy + len * 0.32, 6, accent); }); return out; }
function h11Pattern(cx, y, w, c, kind, n) { var s = ''; for (var i = 0; i < n; i++) { var x = cx - w / 2 + w * (n === 1 ? 0.5 : i / (n - 1)); if (kind === 'moon') s += P('M' + (x + 3) + ' ' + (y - 7) + ' A7.5 7.5 0 1 0 ' + (x + 3) + ' ' + (y + 7) + ' A6 6 0 1 1 ' + (x + 3) + ' ' + (y - 7) + 'Z', c); else if (kind === 'leaf') s += leaf(x, y, 8, c, i % 2 ? 34 : -34); else if (kind === 'flame') s += flame(x, y + 7, 15, c, H11.pale); else if (kind === 'diamond') s += PG([[x, y - 8], [x + 6, y], [x, y + 8], [x - 6, y]], c, ' stroke="' + H11.ink + '" stroke-width="1"'); else s += ST(x, y, 7.5, c, 0.95); } return s; }
function h11Cracks(cx, y, w, h, c, n) { var s = ''; for (var i = 0; i < n; i++) { var x = cx - w / 2 + (i + 0.5) * w / n, dir = i % 2 ? 1 : -1; s += P('M' + x + ' ' + y + ' L' + (x + dir * 9) + ' ' + (y + h * 0.36) + ' L' + (x - dir * 5) + ' ' + (y + h * 0.68) + ' L' + (x + dir * 7) + ' ' + (y + h), 'none', ' stroke="' + c + '" stroke-width="2.6" fill="none" opacity=".95"'); s += ST(x + dir * 9, y + h * 0.36, 4.5, H11.ivory, 0.9); } return s; }
function h11Scroll(ctx, x, y, w, accent) { var s = RC(x - w / 2, y - 34, w, 68, ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.4" rx="5"'); s += EL(x - w / 2, y, 8, 34, ctx.grad(H11.pale, H11.gold, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2"') + EL(x + w / 2, y, 8, 34, ctx.grad(H11.pale, H11.gold, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2"'); for (var i = 0; i < 5; i++) s += LN(x - w * 0.34, y - 20 + i * 10, x + w * (0.1 + (i % 3) * 0.11), y - 20 + i * 10, H11.brown, 2, 0.8); s += ST(x + w * 0.26, y + 16, 9, accent, 0.95) + CI(x - w * 0.26, y + 18, 6, 'none', ' stroke="' + accent + '" stroke-width="2"'); return s; }
function h11Pouch(ctx, x, y, c, accent) { return P('M' + (x - 16) + ' ' + (y - 8) + ' Q' + x + ' ' + (y - 22) + ' ' + (x + 16) + ' ' + (y - 8) + ' Q' + (x + 24) + ' ' + (y + 22) + ' ' + x + ' ' + (y + 30) + ' Q' + (x - 24) + ' ' + (y + 22) + ' ' + (x - 16) + ' ' + (y - 8) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.45), 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.4"') + RC(x - 17, y - 14, 34, 9, H11.gold, ' stroke="' + H11.ink + '" stroke-width="1.8" rx="4"') + ST(x, y + 10, 9, accent, 0.95) + CI(x - 18, y + 26, 7, ctx.grad(H11.pale, H11.gold, 0.6, 1), ' stroke="' + H11.ink + '" stroke-width="1.8"') + CI(x + 19, y + 28, 6, ctx.grad(H11.pale, H11.gold, 0.6, 1), ' stroke="' + H11.ink + '" stroke-width="1.8"'); }
function h11KeyRing(x, y, accent) { var s = CI(x, y, 13, 'none', ' stroke="' + H11.gold + '" stroke-width="3.4"'); [[-12, 22, H11.ruby], [2, 30, H11.emerald], [15, 20, H11.royal]].forEach(function (k) { s += LN(x + k[0] * 0.4, y + 10, x + k[0], y + k[1], H11.pale, 3.4) + LN(x + k[0], y + k[1], x + k[0] + 8, y + k[1] - 4, H11.pale, 3) + CI(x + k[0], y + k[1] - 8, 4.6, k[2], ' stroke="' + H11.ink + '" stroke-width="1.2"'); }); return s + ST(x, y, 6, accent, 0.95); }
function h11Rim(d, c, w, op) { return P(d, 'none', ' stroke="' + c + '" stroke-width="' + (w || 3) + '" fill="none" stroke-linecap="round" opacity="' + (op == null ? 0.9 : op) + '"'); }
/* R55 character texture: deterministic hand-painted brush strokes +
   facet planes clipped to the body ellipse, warm light from upper-left,
   cool shadow lower-right. Static, no animation, alpha kept low so the
   silhouette and palette stay untouched. */
function r55Brush(cx, cy, rx, ry, seed, light) {
  var id = 'r55c' + (seed % 100000), s = '<clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/></clipPath>';
  s += '<g clip-path="url(#' + id + ')" pointer-events="none">';
  for (var i = 0; i < 86; i++) {
    var t = Math.sin(seed * 0.37 + i * 12.9898) * 43758.5453, r1 = t - Math.floor(t);
    var t2 = Math.sin(seed * 0.73 + i * 78.233) * 12543.21, r2 = t2 - Math.floor(t2);
    var x = cx + (r1 * 2 - 1) * rx * 0.92, y = cy + (r2 * 2 - 1) * ry * 0.94;
    var len = 9 + r1 * 24, ang = -0.9 + r2 * 0.8, warm = x < cx && y < cy;
    s += '<path d="M' + f(x) + ' ' + f(y) + ' q' + f(Math.cos(ang) * len * 0.5) + ' ' + f(Math.sin(ang) * len * 0.5 - 4) + ' ' + f(Math.cos(ang) * len) + ' ' + f(Math.sin(ang) * len) +
      '" fill="none" stroke="' + (warm ? (light || '#f0c98a') : '#120806') + '" stroke-width="' + f(1.6 + r2 * 3.2) +
      '" stroke-linecap="round" opacity="' + f(warm ? 0.1 + r1 * 0.1 : 0.08 + r1 * 0.1) + '"/>';
  }
  /* R71 pigment: granular paint flecks + short cross-hatching so
     armour, hide and stone stop reading as flat vector fills */
  for (var g = 0; g < 168; g++) {
    var gt = Math.sin(seed * 1.17 + g * 39.425) * 24634.63, gr1 = gt - Math.floor(gt);
    var gt2 = Math.sin(seed * 0.91 + g * 17.317) * 17321.17, gr2 = gt2 - Math.floor(gt2);
    var gx = cx + (gr1 * 2 - 1) * rx * 0.94, gy = cy + (gr2 * 2 - 1) * ry * 0.96;
    s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(0.8 + gr2 * 2.2) +
      '" ry="' + f(0.55 + gr1 * 1.25) + '" fill="' +
      (gx < cx && gy < cy ? '#ffe2b0' : (g % 3 ? '#0d0508' : (light || '#f0c98a'))) +
      '" opacity="' + f(0.05 + gr1 * 0.11) + '"/>';
  }
  for (var hh = 0; hh < 44; hh++) {
    var ht = Math.sin(seed * 1.53 + hh * 23.913) * 31245.31, hr1 = ht - Math.floor(ht);
    var ht2 = Math.sin(seed * 0.67 + hh * 51.731) * 12973.73, hr2 = ht2 - Math.floor(ht2);
    var hx = cx + (hr1 * 2 - 1) * rx * 0.88, hy = cy + (hr2 * 2 - 1) * ry * 0.9;
    var hlen = 7 + hr2 * 17, hdir = hh % 2 ? 1 : -1;
    s += '<path d="M' + f(hx) + ' ' + f(hy) + ' q' + f(hdir * hlen * 0.45) + ' ' +
      f(hlen * 0.28) + ' ' + f(hdir * hlen) + ' ' + f(hlen * 0.62) +
      '" fill="none" stroke="' + (hx < cx ? '#ffe9c4' : '#0a0406') +
      '" stroke-width="' + f(0.9 + hr1 * 1.5) + '" stroke-linecap="round" opacity="' +
      f(0.04 + hr2 * 0.06) + '"/>';
  }
  /* R74: no facet polygons / light-shadow ellipses here -- they read
     as a translucent oval halo around every figure vs the reference.
     Broken pigment only, clipped tight to the body ellipse. */
  /* R85 form strokes: short arcs following the body ellipse tangent
     so armour/hide/stone gain round volume (reference figures are
     modelled, not flat); warm upper-left, cool lower-right, plus
     broken rim segments inset from the silhouette -- no halo. */
  for (var fm = 0; fm < 64; fm++) {
    var ft = Math.sin(seed * 2.11 + fm * 27.319) * 39117.7, fr1 = ft - Math.floor(ft);
    var ft2 = Math.sin(seed * 1.71 + fm * 43.771) * 27431.3, fr2 = ft2 - Math.floor(ft2);
    var th = fr1 * 6.2832, rad = 0.34 + fr2 * 0.6;
    var px = cx + Math.cos(th) * rx * rad, py = cy + Math.sin(th) * ry * rad;
    var tx = -Math.sin(th) * rx, ty = Math.cos(th) * ry, tl = Math.sqrt(tx * tx + ty * ty) || 1;
    var fl = 12 + fr2 * 26, warm2 = px < cx + rx * 0.15 && py < cy + ry * 0.2;
    s += '<path d="M' + f(px) + ' ' + f(py) + ' q' + f(tx / tl * fl * 0.5 - Math.cos(th) * 3) + ' ' +
      f(ty / tl * fl * 0.5 - Math.sin(th) * 3) + ' ' + f(tx / tl * fl) + ' ' + f(ty / tl * fl) +
      '" fill="none" stroke="' + (warm2 ? '#ffdfae' : '#07030a') +
      '" stroke-width="' + f(1.4 + fr1 * 2.6) + '" stroke-linecap="round" opacity="' +
      f(warm2 ? 0.07 + fr2 * 0.09 : 0.09 + fr2 * 0.1) + '"/>';
  }
  for (var rm = 0; rm < 26; rm++) {
    var rt = Math.sin(seed * 2.71 + rm * 31.117) * 21943.9, rr1 = rt - Math.floor(rt);
    var a0 = 2.5 + rr1 * 2.6, a1 = a0 + 0.16 + rr1 * 0.22; /* left/top warm rim */
    s += '<path d="M' + f(cx + Math.cos(a0) * rx * 0.965) + ' ' + f(cy + Math.sin(a0) * ry * 0.965) +
      ' A' + f(rx * 0.965) + ' ' + f(ry * 0.965) + ' 0 0 1 ' +
      f(cx + Math.cos(a1) * rx * 0.965) + ' ' + f(cy + Math.sin(a1) * ry * 0.965) +
      '" fill="none" stroke="#ffc98a" stroke-width="' + f(1.6 + rr1 * 2.2) +
      '" stroke-linecap="round" opacity="' + f(0.14 + rr1 * 0.16) + '"/>';
    var b0 = -0.7 + rr1 * 1.9, b1 = b0 + 0.14 + rr1 * 0.2; /* right cool rim */
    s += '<path d="M' + f(cx + Math.cos(b0) * rx * 0.965) + ' ' + f(cy + Math.sin(b0) * ry * 0.965) +
      ' A' + f(rx * 0.965) + ' ' + f(ry * 0.965) + ' 0 0 1 ' +
      f(cx + Math.cos(b1) * rx * 0.965) + ' ' + f(cy + Math.sin(b1) * ry * 0.965) +
      '" fill="none" stroke="#9a7ad8" stroke-width="' + f(1.4 + rr1 * 1.8) +
      '" stroke-linecap="round" opacity="' + f(0.1 + rr1 * 0.12) + '"/>';
  }
  return s + '</g>';
}
function heroArt(charId, growthStage, state) {
  var stage = Math.max(1, Math.min(4, growthStage || 1));
  var accent = HERO_ACCENT[charId] || HERO_ACCENT.dawn;
  var ctx = new Ctx('hero' + charId), s = '';
  if (charId === 'lunar') {
    /* pose: floating weaver, body swept left, staff hand raised right */
    s += haloRays(150, 116, 104, H11.pale, 14);
    s += CI(150, 116, 88, 'none', ' stroke="' + H11.gold + '" stroke-width="7" opacity=".9"') + CI(150, 116, 76, 'none', ' stroke="' + H11.ivory + '" stroke-width="3" stroke-dasharray="4 8" opacity=".9"') + ringTicks(150, 116, 90, 24, H11.pale, 8, 2.6, 0.95);
    s += P('M204 38 A82 82 0 1 0 204 194 A64 64 0 1 1 204 38Z', ctx.grad(H11.ivory, H11.gold, 0.7, 1), ' opacity=".94" stroke="' + H11.ink + '" stroke-width="2"');
    for (var i = 0; i < 6; i++) s += crystal(ctx, 40 + i * 11, 116 + (i % 3) * 52, 17, i % 2 ? H11.royal : H11.ivory, -28 + i * 13);
    s += shadow(146, 400, 88) + h11Cloak3(ctx, 146, 130, 176, 266, H11.deep, H11.royal, H11.ivory, H11.gold, -14);
    s += robeBody(ctx, 146, 142, 130, 250, mix(H11.royal, H11.deep, 0.35), H11.pale, true);
    s += h11Tabard(ctx, 146, 150, 76, 190, H11.ivory, H11.gold, 'moon', H11.royal);
    s += h11Pattern(146, 356, 92, H11.pale, 'moon', 5) + h11Band(ctx, 104, 248, 84, 17, H11.gold, H11.royal);
    s += h11Gem(ctx, 146, 256, 13, H11.royal) + h11Gem(ctx, 104, 168, 10, H11.ruby) + h11Gem(ctx, 188, 168, 10, H11.emerald);
    s += arm(ctx, 102, 166, 58, 226, H11.deep, H11.gold, false) + arm(ctx, 192, 164, 240, 196, H11.deep, H11.gold, false);
    for (var j = 0; j < 5; j++) s += P('M58 226 Q146 ' + (182 + j * 28) + ' 240 196', 'none', ' stroke="' + (j % 2 ? H11.royal : H11.pale) + '" stroke-width="2.2" fill="none" opacity=".85"');
    s += staffArt(ctx, 246, 138, 206, 6, H11.brown, H11.pale, 'astrolabe') + h11Gem(ctx, 238, 92, 11, H11.royal);
    s += h11Hair(146, 100, 46, H11.ivory, H11.royal, 138);
    s += headArt(ctx, 146, 100, 47, 'mask', H11.ivory, H11.gold, H11.pale);
    s += PO('M146 56 Q190 66 188 108 Q186 140 146 146Z', H11.royal, 0.72) + h11Face(146, 100, 47, H11.gold, 'mask');
    s += h11Emblem(ctx, 146, 60, 15, 'moon', H11.gold, H11.ruby) + h11Rim('M104 66 Q92 150 100 244', H11.pale, 3.4, 0.9);
    s += PO('M186 150 Q204 260 196 390 L172 390 Q184 262 172 158Z', '#000000', 0.32) + P('M104 160 Q96 270 104 384', 'none', ' stroke="' + H11.pale + '" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"');
    s += sparkles(ctx, 26, 34, 248, 340, 24, [H11.pale, H11.ivory, H11.royal], 4);
  } else if (charId === 'void') {
    /* pose: hunched harbinger, huge right pauldron, claw hand low left */
    s += runeCircle(150, 192, 118, H11.royal, 0.55) + runeCircle(150, 192, 96, H11.gold, 0.4);
    s += tentacle(92, 258, 82, -1, H11.deep, H11.royal) + tentacle(208, 258, 82, 1, H11.deep, H11.royal) + tentacle(96, 166, 66, -1, H11.ink, H11.ruby) + tentacle(204, 166, 66, 1, H11.ink, H11.ruby);
    s += shadow(150, 400, 92) + h11Cloak3(ctx, 150, 128, 184, 268, H11.ink, H11.deep, mix(H11.royal, H11.deep, 0.45), H11.royal, 10);
    s += armoredLegs(ctx, 150, 268, 124, H11.brown, H11.royal, true);
    s += h11Plates(ctx, 150, 146, 124, 118, mix(H11.ruby, H11.deep, 0.45), H11.gold, 4);
    s += h11Tabard(ctx, 150, 150, 64, 150, H11.ivory, H11.gold, 'core', H11.royal);
    s += h11Cracks(150, 168, 92, 104, H11.royal, 4) + h11Gem(ctx, 150, 204, 17, H11.royal);
    for (var i2 = 0; i2 < 7; i2++) s += crystal(ctx, 202 + (i2 % 3) * 14, 140 + Math.floor(i2 / 3) * 36, 15, i2 % 2 ? H11.ruby : H11.royal, 22 + i2 * 10);
    s += pauldron(ctx, 86, 150, 44, -1, H11.brown, H11.gold) + pauldron(ctx, 214, 144, 60, 1, H11.deep, H11.royal);
    s += h11Rivets(64, 138, 108, 138, 5, H11.pale, 2.8) + h11Rivets(186, 128, 244, 128, 6, H11.pale, 3);
    s += arm(ctx, 90, 180, 52, 272, H11.deep, H11.royal, true) + arm(ctx, 212, 178, 246, 238, H11.ink, H11.gold, true);
    s += chain(92, 262, 208, 262, 28, H11.gold) + h11Gem(ctx, 150, 292, 11, H11.ruby);
    s += staffArt(ctx, 252, 136, 216, 6, H11.ink, H11.royal, 'blackhole');
    s += headArt(ctx, 150, 100, 47, 'hood', H11.deep, H11.royal, H11.pale);
    s += h11Face(150, 104, 40, H11.royal, 'hood') + P('M150 46 L180 94 L164 130 L150 90 L136 130 L120 94Z', ctx.grad(H11.brown, H11.ink, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.2"');
    s += crystal(ctx, 150, 52, 18, H11.royal, 0) + h11Gem(ctx, 150, 128, 9, H11.ruby) + h11Rim('M106 70 Q96 150 104 250', H11.royal, 3.6, 0.95);
    s += PO('M190 160 Q206 270 198 390 L176 390 Q188 272 178 168Z', '#000000', 0.36) + P('M108 170 Q100 280 108 384', 'none', ' stroke="' + H11.royal + '" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"');
    s += sparkles(ctx, 24, 32, 252, 344, 26, [H11.royal, H11.ruby, H11.ivory], 4);
  } else if (charId === 'verdant') {
    /* pose: oracle mid-blessing, left hand raised with the seed, staff planted right */
    s += haloRays(150, 118, 102, H11.pale, 14);
    s += branch(ctx, 60, 396, 222, -25, H11.brown, H11.emerald) + branch(ctx, 242, 396, 236, 23, H11.brown, lite(H11.emerald, 0.25));
    s += shadow(150, 400, 90) + h11Cloak3(ctx, 150, 132, 174, 264, mix(H11.emerald, H11.ink, 0.45), H11.emerald, H11.ivory, H11.gold, 8);
    s += robeBody(ctx, 150, 144, 128, 248, mix(H11.emerald, H11.brown, 0.25), H11.pale, true);
    s += h11Tabard(ctx, 150, 152, 78, 196, H11.ivory, H11.gold, 'leaf', H11.emerald);
    s += h11Pattern(150, 366, 96, H11.pale, 'leaf', 6) + h11Band(ctx, 106, 252, 88, 17, H11.gold, H11.emerald);
    for (var i3 = 0; i3 < 9; i3++) s += leaf(98 + (i3 % 3) * 50, 198 + Math.floor(i3 / 3) * 54, 16, i3 % 2 ? H11.emerald : lite(H11.emerald, 0.35), -42 + i3 * 18);
    s += pauldron(ctx, 88, 150, 44, -1, '#cfc8bc', H11.gold) + pauldron(ctx, 212, 150, 44, 1, '#cfc8bc', H11.gold);
    s += h11Plates(ctx, 88, 138, 52, 40, H11.brown, H11.pale, 2) + h11Plates(ctx, 212, 138, 52, 40, H11.brown, H11.pale, 2);
    s += arm(ctx, 94, 172, 56, 128, mix(H11.emerald, H11.ink, 0.3), H11.gold, false) + arm(ctx, 206, 174, 244, 242, mix(H11.emerald, H11.ink, 0.3), H11.gold, false);
    s += EL(52, 104, 20, 27, ctx.grad(H11.ivory, H11.emerald, 0.5, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"') + h11Cracks(52, 86, 24, 34, H11.gold, 2) + h11Gem(ctx, 52, 104, 10, H11.emerald) + sparkles(ctx, 22, 66, 64, 76, 10, [H11.pale, H11.emerald], 3.4);
    s += staffArt(ctx, 248, 134, 220, 6, H11.brown, H11.emerald, 'seed');
    s += h11Hair(150, 102, 46, H11.brown, H11.emerald, 118);
    s += headArt(ctx, 150, 102, 46, 'hair', H11.brown, H11.gold, H11.pale);
    s += h11Face(150, 102, 44, H11.emerald, 'face');
    s += branch(ctx, 124, 70, 58, -40, H11.brown, lite(H11.emerald, 0.3)) + branch(ctx, 176, 70, 58, 40, H11.brown, lite(H11.emerald, 0.3));
    for (var j2 = 0; j2 < 8; j2++) s += CI(114 + j2 * 10.5, 64 - Math.sin(j2 / 7 * Math.PI) * 13, 5.2, j2 % 3 === 0 ? H11.ruby : (j2 % 2 ? H11.pale : H11.ivory), ' stroke="' + H11.ink + '" stroke-width="1.3"');
    s += h11Gem(ctx, 150, 56, 10, H11.emerald) + h11Rim('M104 72 Q94 160 102 258', H11.pale, 3.4, 0.9);
    s += PO('M188 150 Q206 260 198 390 L174 390 Q186 262 174 158Z', '#000000', 0.32) + P('M106 160 Q98 270 106 384', 'none', ' stroke="' + H11.pale + '" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"');
    s += sparkles(ctx, 26, 36, 248, 344, 26, [H11.pale, H11.emerald, H11.ivory], 4);
  } else { /* dawn: silver-grey three-face armour like the reference —
       grey slit helm, big gold-left/red-right plume, big-volume
       pauldrons, small violet shield pushed left exposing torso+legs,
       diagonally raised sword, gold oval knees over a deep-red cape. */
    var SVL = '#d9dee6', SVM = '#9aa3ae', SVD = '#5f6873', SVX = '#39414b',
        GD = '#C69A50', GDL = '#F4CE83';
    s += '<g opacity=".38">' + haloRays(150, 118, 88, GDL, 16) + '</g>';
    s += shadow(150, 400, 92);
    /* deep-red cape: side falls + centre fall, dark inner facet, gold edge */
    s += P('M96 142 Q48 252 36 396 L104 396 Q96 280 112 168Z', ctx.grad('#8a1f2e', '#47101c', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += P('M204 142 Q252 252 264 396 L196 396 Q204 280 188 168Z', ctx.grad('#7d1a29', '#3d0d17', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += PO('M96 142 Q62 260 56 396 L104 396 Q96 280 112 168Z', '#000000', 0.3);
    s += P('M136 282 L164 282 L168 394 L132 394Z', ctx.grad('#8a1f2e', '#47101c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"');
    s += LN(50, 220, 44, 388, GD, 3.4, 0.7) + LN(250, 220, 256, 388, GD, 3.4, 0.6) + LN(150, 300, 150, 388, '#2c0810', 3, 0.85);
    /* separated armoured legs: lit / mid / shadow faces, gold oval knees */
    [-1, 1].forEach(function (dir) {
      var cx = 150 + dir * 37;
      s += P('M' + (cx - 21) + ' 298 L' + (cx + 21) + ' 298 L' + (cx + 18) + ' 336 L' + (cx - 18) + ' 336Z',
        ctx.grad(dir < 0 ? SVM : '#8b939e', SVD, 0.78, 1), ' stroke="' + INK + '" stroke-width="2.9"');
      s += PG([[cx - 19, 301], [cx - 5, 301], [cx - 7, 333], [cx - 16, 333]], SVL, ' opacity=".55"');
      s += PG([[cx + 8, 301], [cx + 19, 301], [cx + 16, 333], [cx + 7, 333]], SVX, ' opacity=".5"');
      s += LN(cx - 19, 317, cx + 19, 317, SVX, 2.6, 0.85);
      s += P('M' + (cx - 17) + ' 352 L' + (cx + 17) + ' 352 L' + (cx + 15) + ' 377 L' + (cx - 15) + ' 377Z',
        ctx.grad(dir < 0 ? '#a7afb9' : SVM, SVD, 0.78, 1), ' stroke="' + INK + '" stroke-width="2.9"');
      s += PG([[cx - 15, 355], [cx - 4, 355], [cx - 5, 374], [cx - 13, 374]], SVL, ' opacity=".5"');
      s += PG([[cx + 7, 355], [cx + 15, 355], [cx + 13, 374], [cx + 6, 374]], SVX, ' opacity=".5"');
      s += EL(cx, 344, 18, 14, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2.6"')
         + EL(cx - 4, 340, 5, 3.6, '#fff3c4', ' opacity=".9"');
      s += PG([[cx - 16, 377], [cx + 16, 377], [cx + dir * 30, 391], [cx - dir * 14, 391]],
        ctx.grad(SVM, SVX, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.9" stroke-linejoin="round"');
      s += LN(cx - dir * 11, 386, cx + dir * 25, 386, GD, 2.6, 0.9);
    });
    /* breastplate: broad chest pinching to waist, three big grey faces */
    s += P('M76 138 Q150 118 224 138 Q216 194 202 242 Q178 264 150 266 Q122 264 98 242 Q84 194 76 138Z',
      ctx.grad('#bcc4cf', SVD, 0.78, 1), ' stroke="' + INK + '" stroke-width="3.8" stroke-linejoin="round"');
    s += PG([[83, 144], [132, 132], [126, 244], [100, 240]], SVL, ' opacity=".68"');
    s += PG([[132, 132], [168, 130], [164, 258], [126, 244]], '#c9d1db', ' opacity=".5"');
    s += PO('M176 130 Q206 134 224 138 Q216 194 202 242 Q188 256 168 262 Q182 196 176 130Z', '#000000', 0.36);
    s += P('M90 184 Q120 206 150 190 Q180 206 210 184', 'none', ' stroke="' + SVX + '" stroke-width="3" fill="none" opacity=".85"');
    s += P('M114 224 Q150 240 186 224', 'none', ' stroke="' + SVX + '" stroke-width="2.8" fill="none" opacity=".8"');
    s += LN(150, 140, 150, 214, SVL, 2.6, 0.75) + LN(128, 138, 128, 238, SVD, 2.4, 0.8) + LN(172, 136, 164, 256, SVX, 2.4, 0.8);
    s += r42SunFace(ctx, 150, 166, 21);
    [[108, 152], [192, 152], [116, 232], [184, 232]].forEach(function (rv) {
      s += CI(rv[0], rv[1], 4.6, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="1.6"');
    });
    /* belt + three tasset plates */
    s += P('M94 242 Q150 261 206 242 L204 268 Q150 284 96 268Z', ctx.grad('#6d1a26', '#380d16', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += P('M109 247 Q150 263 191 247', 'none', ' stroke="' + GD + '" stroke-width="3" fill="none"');
    s += CI(150, 256, 12, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2.4"') + CI(150, 256, 5.5, '#b02434', ' stroke="' + INK + '" stroke-width="1.6"');
    s += PG([[94, 266], [138, 274], [135, 306], [86, 298]], ctx.grad(SVM, SVD, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[162, 274], [206, 266], [214, 298], [165, 306]], ctx.grad('#8b939e', SVX, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[135, 271], [165, 271], [168, 305], [132, 305]], ctx.grad('#a7afb9', SVD, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[138, 274], [150, 274], [149, 302], [136, 302]], SVL, ' opacity=".45"');
    s += LN(104, 291, 135, 299, GD, 2.6, 0.9) + LN(165, 299, 196, 291, GD, 2.6, 0.9) + LN(136, 300, 164, 300, GD, 2.6, 0.9);
    /* arm sleeves with shading + gold elbows, under the pauldrons */
    s += PG([[84, 164], [112, 172], [105, 224], [76, 215]], ctx.grad(SVM, SVD, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[188, 172], [216, 164], [240, 212], [213, 226]], ctx.grad('#8b939e', SVX, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PG([[87, 167], [98, 170], [94, 220], [80, 214]], SVL, ' opacity=".45"');
    s += CI(94, 220, 11, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2.4"')
       + CI(226, 218, 11, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2.4"');
    /* layered grey pauldrons, big-volume like the reference: wide
       domes reaching past the cape line, deep lame layers, gold trim */
    [-1, 1].forEach(function (dir) {
      var cx = 150 + dir * 63;
      for (var fe = 0; fe < 5; fe++) /* gold feather epaulette (reference) */
        s += P('M' + (cx + dir * 30) + ' ' + (118 + fe * 13) + ' Q' + (cx + dir * (58 + fe * 3)) + ' ' + (106 + fe * 15) + ' ' + (cx + dir * 62) + ' ' + (132 + fe * 13) + ' Q' + (cx + dir * 42) + ' ' + (134 + fe * 13) + ' ' + (cx + dir * 30) + ' ' + (130 + fe * 13) + 'Z',
          ctx.grad('#e8b45a', '#8a5a1e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"');
      s += P('M' + (cx - 46) + ' 156 Q' + (cx - 47) + ' 106 ' + cx + ' 102 Q' + (cx + 47) + ' 106 ' + (cx + 46) + ' 156 Q' + cx + ' 170 ' + (cx - 46) + ' 156Z',
        ctx.grad(dir < 0 ? '#ccd4de' : '#aeb7c2', SVD, 0.75, 1), ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
      s += PG([[cx - 42, 150], [cx - 16, 108], [cx - 5, 164], [cx - 36, 160]], SVL, ' opacity=".58"');
      s += PO('M' + (cx + 17) + ' 106 Q' + (cx + 47) + ' 110 ' + (cx + 46) + ' 156 Q' + (cx + 31) + ' 164 ' + (cx + 15) + ' 163Z', '#000000', 0.34);
      [84, 72].forEach(function (w, li) {
        var y = 156 + li * 19;
        s += P('M' + (cx - w / 2) + ' ' + y + ' Q' + cx + ' ' + (y + 15) + ' ' + (cx + w / 2) + ' ' + y
          + ' L' + (cx + w / 2 - 4) + ' ' + (y + 13) + ' Q' + cx + ' ' + (y + 26) + ' ' + (cx - w / 2 + 4) + ' ' + (y + 13) + 'Z',
          ctx.grad(li ? '#8b939e' : SVM, li ? SVX : SVD, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
        s += P('M' + (cx - w / 2 + 6) + ' ' + (y + 10) + ' Q' + cx + ' ' + (y + 21) + ' ' + (cx + w / 2 - 6) + ' ' + (y + 10),
          'none', ' stroke="' + GD + '" stroke-width="2.4" fill="none" opacity=".85"');
      });
      s += CI(cx - dir * 36, 140, 7, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2"')
         + CI(cx + dir * 36, 140, 7, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="2"');
    });
    /* small shield pushed left (reference): 78x118 at x2..80, y198..316,
       so the breastplate, belt and both legs stay exposed; forearm +
       gauntlet reach the diagonally raised sword (30deg, tip 304,115) */
    s += PG([[206, 214], [232, 208], [240, 248], [216, 258]], ctx.grad('#8b939e', SVX, 0.75, 1),
      ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
    s += r42ShieldFace(ctx, 0, 190, 88, 132, '#7c4fb4', '#2e1752', GD);
    s += CI(226, 252, 13, ctx.rad(GDL, GD), ' stroke="' + INK + '" stroke-width="3"');
    s += sword(ctx, 224, 254, 160, 30, '#d6dce5', GD);
    /* R57 plume vs reference: gold flame left, red sweep right, but
       contained to about shoulder width (was x14..288, far wider and
       taller than the reference crest) -- scaled about the helm base */
    /* R77 plume: upright compact crest like the reference (gold flame
       tongues rising left, red sweep right), no horizontal wing span */
    s += P('M150 80 Q140 26 104 2 Q120 36 102 58 Q76 22 40 20 Q72 48 76 80 Q50 62 28 76 Q72 100 122 108 L144 88Z',
      ctx.grad('#f7d98a', '#b57f2e', 0.25, 1), ' stroke="' + INK + '" stroke-width="4.2" stroke-linejoin="round"');
    s += P('M142 76 Q134 42 116 24 Q124 50 108 68 Q94 44 74 36 Q94 60 96 82 Q78 72 62 78 Q94 94 126 98Z', '#b57f2e', ' opacity=".34"');
    s += P('M152 78 Q166 24 208 4 Q196 38 214 60 Q238 24 272 24 Q240 52 240 84 Q262 66 280 82 Q232 104 184 110 L158 88Z',
      ctx.grad('#d92c3a', '#6d0f1c', 0.8, 1), ' stroke="' + INK + '" stroke-width="4.2" stroke-linejoin="round"');
    s += P('M160 74 Q172 42 194 26 Q188 52 202 68 Q218 46 238 40 Q220 62 220 84 Q236 74 248 82 Q214 94 180 98Z', '#8a1626', ' opacity=".38"');
    s += P('M92 42 Q112 62 128 86 M214 44 Q196 64 178 86 M126 30 Q138 56 144 82 M184 30 Q172 56 164 82', 'none', ' stroke="#3d0d17" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"');
    /* grey slit helm (block 11): rectangular dome, dark visor slit, vents */
    s += PG([[128, 132], [172, 132], [180, 148], [120, 148]], ctx.grad(SVM, SVX, 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += P('M118 136 L116 84 Q116 48 150 46 Q184 48 184 84 L182 136 Q150 146 118 136Z',
      ctx.grad('#ccd4de', SVD, 0.78, 1), ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
    s += PG([[120, 86], [136, 52], [144, 138], [122, 134]], SVL, ' opacity=".6"');
    s += PO('M164 50 Q184 56 184 84 L182 136 Q170 142 160 142 Q168 94 164 50Z', '#000000', 0.34);
    s += RC(116, 64, 68, 11, ctx.grad(GDL, GD, 0.6, 1), ' stroke="' + INK + '" stroke-width="2.2"');
    s += CI(150, 71, 6, ctx.rad('#ff8a94', '#b02434'), ' stroke="' + INK + '" stroke-width="1.8"');
    s += RC(126, 92, 48, 11, '#14181e', ' rx="5" stroke="' + INK + '" stroke-width="2"');
    s += LN(131, 97, 144, 97, GDL, 3.6, 0.95) + LN(156, 97, 169, 97, GDL, 3.6, 0.95);
    [134, 143, 152, 161, 170].forEach(function (vx) { s += LN(vx, 112, vx, 127, SVX, 3.6, 0.95); });
    s += LN(150, 78, 150, 90, SVL, 2.6, 0.8) + LN(126, 82, 128, 128, '#ffffff', 3, 0.55);
    /* R45 hand-painted finish: brushed scratches on the plates, cape
       fold strokes, plume feather barbs — breaks the clean vector fill */
    [[112, 164, 132, 158], [118, 206, 140, 200], [168, 176, 190, 170], [160, 222, 182, 216],
     [104, 132, 122, 128], [186, 140, 202, 136]].forEach(function (sc) {
      s += LN(sc[0], sc[1], sc[2], sc[3], '#eef2f8', 2, 0.5);
    });
    [[92, 200, 84, 330], [104, 210, 98, 360], [208, 200, 218, 330], [196, 214, 202, 356]].forEach(function (cf) {
      s += P('M' + cf[0] + ' ' + cf[1] + ' Q' + ((cf[0] + cf[2]) / 2 - 6) + ' ' + ((cf[1] + cf[3]) / 2)
        + ' ' + cf[2] + ' ' + cf[3], 'none',
        ' stroke="#2c0810" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"');
    });
    [[96, 44, 122, 66], [112, 36, 134, 62], [204, 40, 178, 64], [188, 34, 168, 60]].forEach(function (pb) {
      s += P('M' + pb[0] + ' ' + pb[1] + ' Q' + ((pb[0] + pb[2]) / 2) + ' ' + (pb[1] + 16)
        + ' ' + pb[2] + ' ' + pb[3], 'none',
        ' stroke="#3d0d17" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"');
    });
    /* material finish: deep right shadow on plates, warm candle rim
       on the left edges, dent ticks — silver armour over deep-red
       cape like the reference, no halo washing it out */
    s += PO('M182 140 Q202 142 208 146 Q200 196 190 240 Q180 254 168 260 Q182 198 182 140Z', '#14181e', 0.34);
    s += PO('M104 306 L112 306 L110 388 L100 388Z', '#000000', 0.28)
       + PO('M190 306 L198 306 L200 388 L190 388Z', '#000000', 0.34);
    s += P('M96 148 Q90 196 102 238', 'none', ' stroke="#F4CE83" stroke-width="3.2" fill="none" opacity=".6" stroke-linecap="round"')
       + P('M64 210 Q62 300 68 390', 'none', ' stroke="#e88a5a" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"')
       + P('M58 132 Q70 118 92 116', 'none', ' stroke="#F4CE83" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"');
    [[118, 176, 134, 170], [172, 206, 188, 200], [122, 322, 138, 318], [168, 362, 184, 358]].forEach(function (dt) {
      s += LN(dt[0], dt[1], dt[2], dt[3], '#39414b', 2.6, 0.7)
         + LN(dt[0], dt[1] + 3, dt[2], dt[3] + 3, '#ffffff', 1.8, 0.55);
    });
    /* R71 material: hammered/brushed silver, woven cape, enamel shield.
       Short broken strokes follow each plate instead of one flat wash. */
    [[48,126,76,116],[58,146,92,138],[186,122,218,112],[176,146,210,136],
     [104,164,128,156],[112,198,138,190],[166,176,192,168],[160,216,186,208],
     [100,322,122,316],[176,326,198,320],[104,364,124,358],[176,364,196,358]].forEach(function (br) {
      s += LN(br[0], br[1], br[2], br[3], '#f4f7fb', 2.1, 0.52)
         + LN(br[0] + 3, br[1] + 5, br[2] - 4, br[3] + 5, '#46505c', 1.7, 0.42);
    });
    [[116,150],[188,148],[126,228],[178,228],[98,338],[202,338]].forEach(function (dt2) {
      s += EL(dt2[0], dt2[1], 6.5, 3.4, '#ffffff', ' opacity=".34"')
         + EL(dt2[0] + 3, dt2[1] + 3, 5.5, 2.8, '#2d353f', ' opacity=".3"');
    });
    for (var cw = 0; cw < 9; cw++) {
      var cy2 = 190 + cw * 23;
      s += P('M58 ' + cy2 + ' Q76 ' + (cy2 + 8) + ' 94 ' + cy2, 'none',
          ' stroke="#d98a7a" stroke-width="1.8" fill="none" opacity=".28" stroke-linecap="round"')
         + P('M206 ' + cy2 + ' Q224 ' + (cy2 + 8) + ' 242 ' + cy2, 'none',
          ' stroke="#2c0810" stroke-width="2" fill="none" opacity=".42" stroke-linecap="round"');
    }
    s += PG([[12,210],[38,204],[34,292],[16,270]], '#d8c8ff', ' opacity=".28"')
       + PG([[52,204],[72,212],[58,292],[42,306]], '#16082e', ' opacity=".34"')
       + P('M18 222 Q40 214 64 224 M20 282 Q40 292 58 280', 'none',
          ' stroke="#f0e4ff" stroke-width="2" fill="none" opacity=".42" stroke-linecap="round"');
    s += sparkles(ctx, 30, 36, 240, 330, 12, [GDL, '#ffffff'], 3.2);
  }
  return boldInk(ctx.svg('-7.5 0 315 420', entityLayers('hero' + charId + stage, growthBack(ctx, stage, accent) + s + r55Brush(150, 218, 94, 168, hash(charId + stage), accent) + growthFront(ctx, stage, accent), { cx: 150, cy: 205, feetY: 402, rx: 96, w: 300, h: 420, dir: 1 }, state, accent), null, specAttr('hero') + ' class="ar-entity ar-hero"'), true);
}
/* ---------- NPCs ---------- */
function npcArt(def, state) {
  var id = (def && def.id) || '', ctx = new Ctx('npc' + id), a = (def && def.art) || {};
  var c1 = a.c1 || '#723a43', c2 = a.c2 || H11.gold, s = '', g = '';
  /* keep every NPC inside the wine / molten-gold / ivory palette */
  var robeC = mix(c1, H11.deep, 0.28), trimC = H11.gold;
  s += runeCircle(130, 168, 98, H11.gold, 0.42) + shadow(130, 346, 80);
  var robe = true, head = 'hair', glow = H11.pale;
  var pose = { lean: 0, lax: 52, lay: 230, rax: 208, ray: 222, hx: 130 };
  var emblem = 'sun', emblemC = H11.ruby, pat = 'star', patC = H11.pale;
  if (id === 'curator_of_stars') { pose = { lean: -2, lax: 48, lay: 214, rax: 212, ray: 238, hx: 128 }; emblem = 'key'; emblemC = H11.gold; pat = 'star'; }
  else if (id === 'ember_smith') { robe = false; pose = { lean: 2, lax: 50, lay: 246, rax: 214, ray: 214, hx: 132 }; emblem = 'flame'; emblemC = H11.ruby; pat = 'flame'; }
  else if (id === 'moon_alchemist') { pose = { lean: -3, lax: 54, lay: 238, rax: 206, ray: 206, hx: 127 }; emblem = 'moon'; emblemC = H11.royal; pat = 'moon'; }
  else if (id === 'blind_astronomer') { head = 'hood'; pose = { lean: 3, lax: 66, lay: 252, rax: 210, ray: 218, hx: 133 }; emblem = 'moon'; emblemC = H11.royal; pat = 'star'; }
  else if (id === 'keeper_last_flame') { head = 'hood'; pose = { lean: -2, lax: 58, lay: 252, rax: 212, ray: 224, hx: 128 }; emblem = 'flame'; emblemC = H11.ruby; pat = 'flame'; }
  else if (id === 'archivist') { head = 'mask'; pose = { lean: 2, lax: 48, lay: 206, rax: 214, ray: 196, hx: 132 }; emblem = 'key'; emblemC = H11.royal; pat = 'diamond'; }
  else if (id === 'masked_gambler') { head = 'mask'; pose = { lean: -4, lax: 46, lay: 222, rax: 216, ray: 206, hx: 126 }; emblem = 'dice'; emblemC = H11.ruby; pat = 'diamond'; }
  else if (id === 'broken_pilgrim') { head = 'hood'; pose = { lean: 5, lax: 62, lay: 258, rax: 208, ray: 230, hx: 136 }; emblem = 'sun'; emblemC = H11.taupe; pat = 'diamond'; patC = H11.taupe; }
  else if (id === 'silent_priestess') { head = 'mask'; pose = { lean: 0, lax: 96, lay: 240, rax: 164, ray: 240, hx: 130 }; emblem = 'core'; emblemC = H11.ivory; pat = 'star'; }
  else if (id === 'wandering_duelist') { robe = false; pose = { lean: -5, lax: 44, lay: 252, rax: 218, ray: 220, hx: 125 }; emblem = 'sun'; emblemC = H11.ruby; pat = 'diamond'; }
  else if (id === 'ancient_dryad') { pose = { lean: 2, lax: 50, lay: 216, rax: 212, ray: 210, hx: 132 }; emblem = 'leaf'; emblemC = H11.emerald; pat = 'leaf'; patC = lite(H11.emerald, 0.35); }
  else if (id === 'dying_celestial') { robe = false; head = 'mask'; pose = { lean: 4, lax: 48, lay: 248, rax: 206, ray: 252, hx: 134 }; emblem = 'core'; emblemC = H11.royal; pat = 'star'; }
  g += h11Cloak3(ctx, 130, 116, 146, 226, H11.deep, robeC, H11.ivory, trimC, pose.lean * 2);
  if (robe) { g += robeBody(ctx, 130, 128, 118, 214, robeC, H11.pale, true); g += h11Tabard(ctx, 130, 136, 66, 168, H11.ivory, H11.gold, emblem, emblemC); }
  else { g += armoredLegs(ctx, 130, 232, 108, H11.taupe, H11.gold, true) + breastplate(ctx, 130, 124, 114, 118, H11.ivory, H11.gold, emblem === 'core' ? 'core' : 'sun'); g += h11Plates(ctx, 130, 186, 100, 58, H11.taupe, H11.gold, 3); g += h11Tabard(ctx, 130, 132, 52, 128, H11.ivory, H11.gold, emblem, emblemC); }
  g += h11Pattern(130, 322, 96, patC, pat, 6) + h11Band(ctx, 88, 238, 84, 16, H11.gold, emblemC);
  g += arm(ctx, 84, 156, pose.lax, pose.lay, robeC, H11.gold, !robe) + arm(ctx, 176, 156, pose.rax, pose.ray, robeC, H11.gold, !robe);
  g += h11Rim('M88 128 Q76 220 84 322', H11.pale, 3.2, 0.85);
  /* signature props, enlarged, per NPC */
  if (id === 'curator_of_stars') {
    g += RC(22, 142, 58, 132, ctx.grad(H11.brown, H11.ink, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.8" rx="7"');
    for (var i = 0; i < 4; i++) g += RC(29, 154 + i * 30, 44, 22, mix(H11.royal, H11.deep, 0.3), ' stroke="' + H11.gold + '" stroke-width="2" rx="3"') + h11Gem(ctx, 51, 165 + i * 30, 6.5, [H11.ruby, H11.emerald, H11.royal, H11.pale][i]);
    g += chain(94, 240, 166, 240, 22, H11.gold) + h11KeyRing(196, 258, H11.ruby) + h11Pouch(ctx, 66, 292, H11.deep, H11.pale);
    g += bookArt(ctx, 214, 244, 60, H11.deep, H11.gold, false) + h11Scroll(ctx, 130, 300, 74, H11.royal);
  } else if (id === 'ember_smith') {
    g += pauldron(ctx, 74, 130, 48, -1, H11.taupe, H11.ruby) + pauldron(ctx, 186, 130, 48, 1, H11.taupe, H11.ruby);
    g += h11Plates(ctx, 74, 120, 54, 42, H11.brown, H11.pale, 2) + h11Plates(ctx, 186, 120, 54, 42, H11.brown, H11.pale, 2);
    g += PG([[192, 272], [242, 272], [228, 298], [242, 298], [242, 320], [192, 320], [192, 298], [206, 298]], ctx.grad(H11.ivory, H11.brown, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"') + h11Rivets(198, 312, 236, 312, 4, H11.pale, 2.6);
    g += '<g transform="translate(216 208) rotate(34)">' + RC(-5, 0, 10, 66, H11.brown, ' stroke="' + H11.ink + '" stroke-width="2"') + RC(-28, -24, 56, 28, ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.6" rx="5"') + h11Band(ctx, -28, -8, 56, 10, H11.gold, H11.ruby) + '</g>';
    g += flame(46, 292, 40, H11.ruby, H11.pale) + flame(72, 308, 28, H11.gold, H11.ivory);
    g += P('M102 116 Q130 172 158 116 L150 184 Q130 198 110 184Z', ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.2"') + h11Folds(130, 132, 36, 52, H11.taupe, H11.ivory, 4, 0);
    g += h11Gem(ctx, 186, 108, 11, H11.ruby) + sparkles(ctx, 26, 216, 208, 116, 18, [H11.pale, H11.ruby], 3.6);
  } else if (id === 'moon_alchemist') {
    for (var j = 0; j < 4; j++) g += potionBottle(ctx, 62 + j * 45, 282, 34, 54, [H11.pale, H11.emerald, H11.ruby, H11.royal][j], j);
    g += crystalCluster(ctx, 220, 206, 34, H11.royal) + bookArt(ctx, 42, 208, 56, H11.deep, H11.gold, true);
    g += h11Hair(127, 88, 42, H11.ivory, H11.royal, 104) + h11Gem(ctx, 130, 150, 11, H11.royal);
    g += sparkles(ctx, 26, 54, 208, 266, 20, [H11.pale, H11.ivory, H11.royal], 3.8);
  } else if (id === 'blind_astronomer') {
    g += staffArt(ctx, 216, 124, 206, 5, H11.brown, H11.gold, 'astrolabe');
    g += gear(ctx, 44, 146, 27, H11.gold, 9) + gear(ctx, 56, 218, 19, H11.pale, 8) + gear(ctx, 214, 66, 16, H11.royal, 8);
    g += h11Scroll(ctx, 130, 286, 96, H11.royal) + h11Pattern(130, 196, 72, H11.pale, 'star', 5);
  } else if (id === 'keeper_last_flame') {
    g += '<g transform="translate(214 220)">' + EL(0, 0, 40, 48, H11.pale, ' opacity=".22"') + RC(-23, -34, 46, 66, 'none', ' stroke="' + H11.gold + '" stroke-width="4" rx="7"') + P('M-23 -34 Q0 -60 23 -34', 'none', ' stroke="' + H11.gold + '" stroke-width="3.4" fill="none"') + flame(0, 16, 40, H11.ruby, H11.ivory) + h11Rivets(-18, 28, 18, 28, 4, H11.pale, 2.4) + '</g>';
    g += flame(48, 314, 34, H11.ruby, H11.pale) + RC(24, 312, 52, 11, H11.brown, ' rx="4"') + h11Pouch(ctx, 66, 268, H11.brown, H11.emerald);
    for (var h = 0; h < 5; h++) g += leaf(36 + h * 13, 292 - (h % 2) * 10, 11, H11.emerald, -40 + h * 22);
    g += sparkles(ctx, 36, 74, 196, 248, 18, [H11.pale, H11.ruby], 3.6);
  } else if (id === 'archivist') {
    g += bookArt(ctx, 40, 146, 62, H11.deep, H11.gold, true) + bookArt(ctx, 222, 132, 56, H11.brown, H11.pale, false) + bookArt(ctx, 212, 232, 64, H11.deep, H11.gold, true);
    g += P('M48 268 Q84 228 72 188 Q98 226 84 272 Q64 284 48 268Z', ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.2"') + LN(64, 262, 76, 202, H11.gold, 2.4, 0.9);
    for (var m = 0; m < 6; m++) g += LN(86, 146 + m * 19, 122, 139 + m * 19, H11.pale, 2.4, 0.9) + ST(128, 139 + m * 19, 4.4, H11.royal, 0.95);
    g += h11Scroll(ctx, 130, 306, 82, H11.gold) + sparkles(ctx, 22, 46, 216, 288, 20, [H11.pale, H11.ivory, H11.royal], 3.8);
  } else if (id === 'masked_gambler') {
    g += PO('M126 40 Q168 50 164 98 L126 136Z', H11.gold, 0.6);
    [[48, 236, H11.ruby], [214, 220, H11.ivory], [130, 302, H11.emerald]].forEach(function (d, di) {
      g += '<g transform="translate(' + d[0] + ' ' + d[1] + ') rotate(' + (di * 16 - 14) + ')">' + RC(-24, -24, 48, 48, ctx.grad(lite(d[2], 0.3), dark(d[2], 0.35), 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.8" rx="9"');
      [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]].slice(0, di + 3).forEach(function (p) { g += CI(p[0], p[1], 5, H11.ivory, ' stroke="' + H11.ink + '" stroke-width="1"'); });
      g += '</g>';
    });
    g += chain(92, 244, 168, 244, 24, H11.gold) + h11Pouch(ctx, 196, 282, H11.deep, H11.pale) + h11Gem(ctx, 130, 272, 12, H11.ruby);
  } else if (id === 'broken_pilgrim') {
    g += staffArt(ctx, 216, 116, 230, 4, H11.brown, H11.pale, 'crystal');
    g += PG([[32, 254], [86, 204], [108, 266], [56, 300]], ctx.grad(H11.ivory, H11.taupe, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"') + ST(70, 248, 15, H11.gold, 0.95) + h11Cracks(70, 220, 40, 58, H11.brown, 3);
    for (var n2 = 0; n2 < 5; n2++) g += LN(92, 166 + n2 * 17, 130, 159 + n2 * 17, H11.ivory, 3, 0.9);
    g += h11Pouch(ctx, 58, 312, H11.brown, H11.pale) + flame(222, 322, 24, H11.ruby, H11.pale);
  } else if (id === 'silent_priestess') {
    g += haloRays(130, 90, 80, H11.gold, 16) + CI(130, 90, 58, 'none', ' stroke="' + H11.ivory + '" stroke-width="3" stroke-dasharray="3 7" opacity=".9"');
    g += wing(ctx, 92, 146, 86, -1, H11.ivory, H11.taupe) + wing(ctx, 168, 146, 86, 1, H11.ivory, H11.taupe);
    g += crystal(ctx, 130, 240, 46, H11.ivory, 0) + h11Gem(ctx, 130, 240, 14, H11.pale);
    g += sparkles(ctx, 30, 54, 200, 268, 18, [H11.ivory, H11.pale], 3.8);
  } else if (id === 'wandering_duelist') {
    g += h11Cloak3(ctx, 172, 114, 104, 230, H11.deep, H11.ruby, H11.ivory, H11.gold, 18);
    g += sword(ctx, 220, 226, 164, 40, H11.ivory, H11.gold) + h11Gem(ctx, 206, 258, 9, H11.ruby);
    g += pauldron(ctx, 78, 132, 44, -1, H11.ivory, H11.gold) + h11Rivets(54, 122, 102, 122, 5, H11.pale, 2.8);
    g += EL(125, 60, 64, 14, ctx.grad(H11.brown, H11.ink, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"') + P('M90 60 Q94 20 125 18 Q156 20 160 60Z', ctx.grad(mix(H11.ruby, H11.deep, 0.4), H11.ink, 0.7, 1), ' stroke="' + H11.ink + '" stroke-width="2.6"') + h11Band(ctx, 92, 48, 66, 12, H11.gold, H11.ruby) + flame(166, 30, 24, H11.ruby, H11.pale);
  } else if (id === 'ancient_dryad') {
    g += branch(ctx, 52, 348, 252, -19, H11.brown, H11.emerald) + branch(ctx, 210, 348, 264, 17, H11.brown, lite(H11.emerald, 0.25));
    g += branch(ctx, 104, 68, 68, -44, H11.brown, lite(H11.emerald, 0.35)) + branch(ctx, 160, 68, 68, 44, H11.brown, lite(H11.emerald, 0.35));
    for (var q = 0; q < 12; q++) g += leaf(80 + (q % 4) * 34, 176 + Math.floor(q / 4) * 56, 17, q % 2 ? H11.emerald : lite(H11.emerald, 0.4), -48 + q * 17);
    for (var q2 = 0; q2 < 6; q2++) g += CI(98 + q2 * 13, 60 - Math.sin(q2 / 5 * Math.PI) * 12, 5, q2 % 2 ? H11.ruby : H11.pale, ' stroke="' + H11.ink + '" stroke-width="1.2"');
    g += EL(130, 228, 19, 27, ctx.grad(H11.ivory, H11.emerald, 0.5, 1), ' stroke="' + H11.ink + '" stroke-width="2.4"') + h11Gem(ctx, 130, 228, 11, H11.emerald);
    g += sparkles(ctx, 26, 46, 208, 298, 24, [H11.pale, H11.emerald, H11.ivory], 4);
  } else if (id === 'dying_celestial') {
    g += wing(ctx, 90, 138, 116, -1, H11.ivory, H11.taupe);
    g += PO('M170 138 Q232 92 250 162 Q208 150 184 200Z', H11.taupe, 0.55);
    g += h11Cracks(130, 136, 96, 112, H11.royal, 5) + h11Gem(ctx, 130, 196, 16, H11.royal);
    g += haloRays(130, 86, 74, H11.gold, 14) + CI(130, 86, 52, 'none', ' stroke="' + H11.ivory + '" stroke-width="3" stroke-dasharray="5 6" opacity=".85"');
    for (var r2 = 0; r2 < 9; r2++) g += crystal(ctx, 44 + r2 * 22, 304 + (r2 % 3) * 17, 12, r2 % 3 === 0 ? H11.royal : H11.ivory, r2 * 26);
    g += sparkles(ctx, 20, 36, 220, 308, 28, [H11.ivory, H11.pale, H11.royal], 4.2);
  }
  g += headArt(ctx, pose.hx, 88, 43, head, head === 'mask' ? H11.ivory : robeC, H11.gold, glow);
  g += h11Face(pose.hx, 90, 40, emblemC, head === 'mask' ? 'mask' : 'face');
  if (id === 'curator_of_stars') g += CI(pose.hx - 17, 84, 15, 'none', ' stroke="' + H11.gold + '" stroke-width="3.4"') + CI(pose.hx + 17, 84, 15, 'none', ' stroke="' + H11.gold + '" stroke-width="3.4"') + LN(pose.hx - 2, 84, pose.hx + 2, 84, H11.gold, 3.4) + h11Hair(pose.hx, 88, 42, H11.taupe, H11.ruby, 46);
  if (id === 'moon_alchemist') g += CI(pose.hx - 17, 82, 16, H11.ivory, ' opacity=".4" stroke="' + H11.gold + '" stroke-width="3.4"') + CI(pose.hx + 17, 82, 16, H11.ivory, ' opacity=".4" stroke="' + H11.gold + '" stroke-width="3.4"') + LN(pose.hx - 1, 82, pose.hx + 1, 82, H11.gold, 3.4);
  if (id === 'blind_astronomer') { g += RC(pose.hx - 38, 68, 76, 21, ctx.grad(mix(H11.royal, H11.deep, 0.4), H11.ink, 0.7, 1), ' stroke="' + H11.gold + '" stroke-width="2.4" rx="9"'); for (var t2 = 0; t2 < 6; t2++) g += ST(pose.hx - 27 + t2 * 11, 78.5, 4.4, H11.pale, 0.98); }
  if (id === 'keeper_last_flame') g += h11Gem(ctx, pose.hx, 52, 9, H11.ruby);
  if (id === 'archivist') g += h11Emblem(ctx, pose.hx, 52, 12, 'key', H11.gold, H11.royal);
  if (id === 'masked_gambler') g += h11Gem(ctx, pose.hx + 22, 58, 9, H11.emerald);
  if (id === 'silent_priestess') g += ST(pose.hx, 46, 11, H11.pale, 0.98);
  if (id === 'dying_celestial') g += crownArt(ctx, pose.hx, 42, 74, H11.gold, [H11.royal, H11.ruby, H11.emerald], true);
  if (id === 'ember_smith') g += h11Band(ctx, pose.hx - 34, 48, 68, 13, H11.brown, H11.ruby);
  s += '<g transform="rotate(' + pose.lean + ' 130 346)">' + g + '</g>';
  /* Round 23 B: interaction poses (A-175/A-177) -- greet bows, talk nods
     with speech sparks, trade presents scales and coins, refuse shakes
     with crossed-arm band. Static overlays only, no new SMIL. */
  var npcPose = '', npcFx = '';
  if (state === 'greet') {
    npcPose = ' transform="rotate(4.5 130 348) translate(0 6)"';
    npcFx = rays(130, 60, 52, 78, 12, H11.pale, 0.5) + sparkles(ctx, 30, 20, 200, 90, 12, [H11.pale, H11.ivory], 3.6);
  } else if (state === 'talk') {
    npcPose = ' transform="rotate(-1.6 130 348)"';
    npcFx = '<g class="ar-npc-talk">' + ST(196, 66, 11, H11.pale, 0.96) + ST(222, 44, 8, H11.ivory, 0.92)
      + ST(178, 40, 6.4, H11.gold, 0.92) + CI(206, 92, 4.4, H11.pale) + CI(188, 104, 3.4, H11.ivory) + '</g>';
  } else if (state === 'trade') {
    npcFx = '<g class="ar-npc-trade">' + relicObject(ctx, 'scale', 196, 236, 40, '#e8b64d', H11.gold)
      + CI(52, 292, 15, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2.6"') + ST(52, 292, 6.4, '#8a5a24', 0.95)
      + CI(78, 306, 11, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2.4"') + ST(78, 306, 4.8, '#8a5a24', 0.95)
      + sparkles(ctx, 150, 180, 100, 110, 10, [H11.pale, '#ffffff'], 3.4) + '</g>';
  } else if (state === 'refuse') {
    npcPose = ' transform="rotate(-3 130 348)"';
    npcFx = '<g class="ar-npc-refuse">'
      + P('M62 52 Q46 84 62 116', 'none', ' stroke="' + H11.ruby + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"')
      + P('M198 52 Q214 84 198 116', 'none', ' stroke="' + H11.ruby + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"')
      + LN(84, 216, 176, 252, H11.deep, 17) + LN(176, 216, 84, 252, H11.deep, 17)
      + LN(84, 216, 176, 252, H11.gold, 3) + LN(176, 216, 84, 252, H11.gold, 3) + '</g>';
  }
  var body = npcPose ? '<g' + npcPose + '>' + s + '</g>' : s;
  return ctx.svg('-5 0 270 360', entityLayers('npc' + id, body, { cx: 130, cy: 178, feetY: 348, rx: 84, w: 260, h: 360, dir: 1 },
    ART_STATES.indexOf(state) >= 0 ? state : 'idle', trimC) + npcFx, null, specAttr('npc') + ' class="ar-entity ar-npc"');
}
function potionBottle(ctx, x, y, w, h, color, variant) {
  var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">';
  var body;
  if (variant % 4 === 1) body = 'M' + (-w * 0.16) + ' ' + (-h * 0.5) + ' L' + w * 0.16 + ' ' + (-h * 0.5) + ' L' + w * 0.5 + ' ' + h * 0.42 + ' Q0 ' + h * 0.56 + ' ' + (-w * 0.5) + ' ' + h * 0.42 + 'Z';
  else if (variant % 4 === 2) body = 'M' + (-w * 0.34) + ' ' + (-h * 0.28) + ' L0 ' + (-h * 0.5) + ' L' + w * 0.34 + ' ' + (-h * 0.28) + ' L' + w * 0.42 + ' ' + h * 0.3 + ' L0 ' + h * 0.52 + ' L' + (-w * 0.42) + ' ' + h * 0.3 + 'Z';
  else if (variant % 4 === 3) body = 'M' + (-w * 0.3) + ' ' + (-h * 0.5) + ' L' + w * 0.3 + ' ' + (-h * 0.5) + ' L' + w * 0.36 + ' ' + h * 0.44 + ' Q0 ' + h * 0.56 + ' ' + (-w * 0.36) + ' ' + h * 0.44 + 'Z';
  else body = 'M' + (-w * 0.18) + ' ' + (-h * 0.5) + ' L' + w * 0.18 + ' ' + (-h * 0.5) + ' Q' + w * 0.52 + ' ' + (-h * 0.12) + ' ' + w * 0.48 + ' ' + h * 0.22 + ' Q' + w * 0.42 + ' ' + h * 0.52 + ' 0 ' + h * 0.52 + ' Q' + (-w * 0.42) + ' ' + h * 0.52 + ' ' + (-w * 0.48) + ' ' + h * 0.22 + ' Q' + (-w * 0.52) + ' ' + (-h * 0.12) + ' ' + (-w * 0.18) + ' ' + (-h * 0.5) + 'Z';
  s += P(body, ctx.grad(lite(color, 0.35), dark(color, 0.45), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"');
  s += PO('M' + (-w * 0.4) + ' ' + h * 0.02 + ' Q0 ' + (-h * 0.1) + ' ' + w * 0.4 + ' ' + h * 0.02 + ' L' + w * 0.42 + ' ' + h * 0.4 + ' Q0 ' + h * 0.54 + ' ' + (-w * 0.42) + ' ' + h * 0.4 + 'Z', lite(color, 0.25), 0.75);
  for (var i = 0; i < 6; i++) s += CI(-w * 0.26 + (i % 3) * w * 0.26, h * 0.34 - Math.floor(i / 3) * h * 0.2, 2.6 + (i % 2) * 1.6, '#ffffff', ' opacity=".75"');
  s += LN(-w * 0.3, -h * 0.34, -w * 0.34, h * 0.3, '#ffffff', 4, 0.5);
  s += RC(-w * 0.2, -h * 0.66, w * 0.4, h * 0.18, ctx.grad('#c8a06a', '#6d4c26', 0.7, 1), ' stroke="' + INK + '" stroke-width="2" rx="3"');
  s += RC(-w * 0.3, h * 0.08, w * 0.6, h * 0.26, '#e9dcc0', ' stroke="' + INK + '" stroke-width="1.8" rx="3"') + ST(0, h * 0.21, w * 0.14, dark(color, 0.2));
  s += chain(-w * 0.2, -h * 0.46, w * 0.34, -h * 0.2, 8, '#c8a86a') + CI(w * 0.36, -h * 0.16, 5, ctx.rad('#ffffff', color), ' stroke="' + INK + '" stroke-width="1.6"');
  return s + '</g>';
}
function summonArt(id, state) {
  var ctx = new Ctx('summon' + id), s = '';
  if (id === 'guardian') {
    s += shadow(100, 178, 62) + crystalCluster(ctx, 34, 150, 22, '#62b879') + crystalCluster(ctx, 168, 154, 18, '#9fd08a');
    s += P('M52 176 Q44 92 78 58 Q100 40 124 58 Q156 92 148 176 L124 164 L104 178 L84 164Z', ctx.grad('#6d5a42', '#2c2013', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    for (var i = 0; i < 5; i++) s += LN(58 + i * 4, 84 + i * 18, 142 - i * 4, 78 + i * 18, '#241408', 2.4, 0.65);
    s += branch(ctx, 74, 62, 58, -34, '#3d2a18', '#62b879') + branch(ctx, 128, 62, 58, 34, '#3d2a18', '#62b879');
    s += EL(100, 118, 20, 27, ctx.rad('#e8e4c8', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.4"') + runeCircle(100, 118, 34, '#62b879', 0.8);
    s += eyesGlow(100, 76, 15, '#cfe0b8', 4);
    s += P('M52 104 Q14 118 20 158 L48 150Z', ctx.grad('#5a4630', '#241408', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + P('M148 104 Q186 118 180 158 L152 150Z', ctx.grad('#5a4630', '#241408', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += sparkles(ctx, 20, 26, 160, 140, 16, ['#cfe0b8', '#ffe9a8'], 3.6);
  } else {
    s += shadow(100, 178, 64);
    s += P('M36 138 Q18 84 58 62 Q96 44 132 66 Q164 86 156 128 Q146 162 104 166 Q52 168 36 138Z', ctx.grad('#9fd08a', '#1f6b45', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PO('M104 50 Q150 70 156 128 Q146 162 104 166 Q122 108 104 50Z', '#000000', 0.24);
    s += P('M132 66 L176 44 L166 88 Q150 104 132 92Z', ctx.grad('#cfe0b8', '#2e8a5c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += PG([[146, 52], [132, 12], [162, 38]], ctx.grad('#e8e4c8', '#62b879'), ' stroke="' + INK + '" stroke-width="2"') + PG([[164, 46], [172, 8], [184, 44]], ctx.grad('#e8e4c8', '#62b879'), ' stroke="' + INK + '" stroke-width="2"');
    s += branch(ctx, 148, 44, 44, 30, '#3d2a18', '#67c98d');
    s += eyesGlow(158, 70, 0.1, '#f4e8c8', 4.4) + CI(174, 82, 4, INK);
    s += P('M40 120 Q2 104 10 58 Q44 66 58 100Z', ctx.grad('#67c98d', '#175c38', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    for (var j = 0; j < 6; j++) s += leaf(22 + j * 7, 66 + j * 10, 11, j % 2 ? '#3f9e68' : '#9fd08a', -50 + j * 18);
    [-38, 38].forEach(function (dx) { s += RC(100 + dx - 8, 152, 15, 26, ctx.grad('#62b879', '#175c38', 0.7, 1), ' stroke="' + INK + '" stroke-width="2" rx="6"'); });
    for (var k = 0; k < 7; k++) s += CI(44 + k * 18, 184, 4, k % 2 ? '#ffd7e8' : '#fff3c4');
    s += sparkles(ctx, 16, 20, 168, 150, 18, ['#cfe0b8', '#ffffff'], 3.6);
  }
  return ctx.svg('0 0 200 200', entityLayers('summon' + id, s, { cx: 100, cy: 102, feetY: 180, rx: 66, w: 200, h: 200, dir: 1 }, state, '#62b879'), null, specAttr('summon') + ' class="ar-entity ar-summon"');
}

/* ---------- enemies & bosses ---------- */

/* Round 11 enemy refinement: wine and coffee shadow, molten-gold armor trim,
   ivory bone plates, emerald and violet glow accents. Hand-placed per body. */
function e11Scales(ctx, x, y, cols, rows, dx, dy, r, c, rim) {
  var s = '';
  for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
    var cx = x + i * dx + (j % 2 ? dx * 0.5 : 0), cy = y + j * dy;
    s += P('M' + f(cx - r) + ' ' + f(cy) + ' Q' + f(cx) + ' ' + f(cy - r * 0.9) + ' ' + f(cx + r) + ' ' + f(cy) + ' Q' + f(cx) + ' ' + f(cy + r * 0.75) + ' ' + f(cx - r) + ' ' + f(cy) + 'Z',
      ctx.grad(lite(c, 0.38 - j * 0.05), dark(c, 0.42 + j * 0.06), 0.72, 1), ' stroke="' + INK + '" stroke-width="2.1" opacity=".94"');
  }
  return s;
}
function e11Fur(x, y, n, spread, len, c, dir) {
  var s = '';
  for (var i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1), bx = x + (t - 0.5) * spread, sway = (t - 0.5) * len * 0.7;
    s += P('M' + f(bx - 7.5) + ' ' + f(y) + ' Q' + f(bx + sway) + ' ' + f(y + len * 0.55) + ' ' + f(bx + sway + dir * 4) + ' ' + f(y + len) +
      ' Q' + f(bx + 8) + ' ' + f(y + len * 0.45) + ' ' + f(bx + 7.5) + ' ' + f(y) + 'Z', i % 2 ? dark(c, 0.28) : lite(c, 0.14), ' stroke="' + INK + '" stroke-width="2" opacity=".96"');
  }
  return s;
}
function e11Bands(ctx, cx, y, w, rows, gap) {
  var s = '';
  for (var j = 0; j < rows; j++) {
    var ww = w * (1 - j * 0.09), yy = y + j * gap * 0.82;
    s += P('M' + f(cx - ww / 2) + ' ' + f(yy) + ' Q' + cx + ' ' + f(yy + gap * 0.72) + ' ' + f(cx + ww / 2) + ' ' + f(yy) +
      ' L' + f(cx + ww / 2 - 5) + ' ' + f(yy + gap * 0.82) + ' Q' + cx + ' ' + f(yy + gap * 1.42) + ' ' + f(cx - ww / 2 + 5) + ' ' + f(yy + gap * 0.82) + 'Z',
      ctx.grad(j % 2 ? '#c9933f' : '#e8bc62', j % 2 ? '#6e451c' : '#80552c', 0.76, 1), ' stroke="' + INK + '" stroke-width="1.9"');
    s += LN(cx - ww * 0.38, yy + gap * 0.3, cx + ww * 0.3, yy + gap * 0.42, '#ffe9a8', 2, 0.72);
    for (var i = -1; i <= 1; i++) s += CI(cx + i * ww * 0.3, yy + gap * (0.55 - Math.abs(i) * 0.06), 3.8, i === 0 ? '#f2ead2' : '#fff3c4', ' stroke="' + INK + '" stroke-width="1"');
  }
  return s;
}
function e11Scar(x, y, len, ang, glow) {
  var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">';
  for (var i = -1; i <= 1; i++) {
    s += P('M' + (i * 9 - 3) + ' ' + (-len / 2) + ' Q' + (i * 11 + 5) + ' 0 ' + (i * 8) + ' ' + (len / 2) + ' Q' + (i * 11 - 2) + ' 2 ' + (i * 9 + 3) + ' ' + (-len / 2) + 'Z', '#2a0d12', ' opacity=".9"');
    s += LN(i * 9, -len * 0.42, i * 8 + 2, len * 0.42, glow, 2.1, 0.92);
  }
  return s + LN(-14, -len * 0.12, 15, len * 0.2, '#ffd97a', 1.5, 0.75) + '</g>';
}
function e11Gem(ctx, x, y, r, c) {
  return EL(x, y, r * 1.55, r * 1.55, c, ' opacity=".2"') +
    PG([[x, y - r], [x + r * 0.78, y - r * 0.25], [x + r * 0.45, y + r], [x - r * 0.45, y + r], [x - r * 0.78, y - r * 0.25]],
      ctx.grad(lite(c, 0.62), dark(c, 0.38), 0.7, 1), ' stroke="#d9a84f" stroke-width="2.2" stroke-linejoin="round"') +
    PG([[x, y - r], [x + r * 0.78, y - r * 0.25], [x, y + r * 0.12]], '#ffffff', ' opacity=".48"') +
    LN(x - r * 0.78, y - r * 0.25, x + r * 0.78, y - r * 0.25, lite(c, 0.72), 1.5, 0.9) + ST(x + r * 0.28, y - r * 0.42, r * 0.42, '#ffffff', 0.92);
}
function e11Bone(ctx, x, y, w, h, flip) {
  var d = flip ? -1 : 1;
  return P('M' + x + ' ' + y + ' Q' + f(x + d * w * 0.78) + ' ' + f(y - h * 0.12) + ' ' + f(x + d * w) + ' ' + f(y + h * 0.3) +
    ' Q' + f(x + d * w * 0.46) + ' ' + f(y + h * 0.68) + ' ' + f(x + d * w * 0.16) + ' ' + f(y + h) +
    ' Q' + f(x - d * w * 0.06) + ' ' + f(y + h * 0.52) + ' ' + x + ' ' + y + 'Z',
    ctx.grad('#f7efdb', '#a98f68', 0.74, 1), ' stroke="' + INK + '" stroke-width="2.2"') +
    LN(x + d * w * 0.16, y + h * 0.14, x + d * w * 0.62, y + h * 0.34, '#8a6f42', 1.8, 0.72) +
    LN(x + d * w * 0.14, y + h * 0.58, x + d * w * 0.4, y + h * 0.74, '#6e5636', 1.6, 0.62) +
    CI(x + d * w * 0.32, y + h * 0.4, 3, '#d9a84f', ' stroke="' + INK + '" stroke-width="1.2"');
}
function e11Vein(x, y, pts, glow, w) {
  var d = 'M' + x + ' ' + y;
  pts.forEach(function (pt) { d += ' L' + pt[0] + ' ' + pt[1]; });
  return P(d, 'none', ' stroke="#2a0d12" stroke-width="' + (w + 2.6) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".72"') +
    P(d, 'none', ' stroke="' + glow + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".95"');
}
function e11Fringe(cx, y, w, n, c) {
  var s = LN(cx - w / 2, y, cx + w / 2, y, '#d9a84f', 3.4, 0.95);
  for (var i = 0; i < n; i++) {
    var x = cx - w / 2 + (i + 0.5) * w / n;
    s += PG([[x - 4, y + 2], [x + 4, y + 2], [x, y + 17 + (i % 2) * 5]], i % 3 === 1 ? '#f2ead2' : c, ' stroke="' + INK + '" stroke-width="1.2"');
  }
  return s;
}
function e11Detail(ctx, body, c1, c2, glow) {
  var G = '#d9a84f', GL = '#ffd97a', IV = '#f2ead2', EM = '#3fae72', VI = '#b07fe8', CO = '#4a2c1c', s = '';
  /* shared three-layer finish: coffee shadow right, gold rim left, ivory
     rivets — skipped for beast/god, whose big plain facets (blocks
     20/22) the vertical shadow band and gold line would slice up */
  if (body !== 'beast' && body !== 'god') {
    s += PO('M214 116 Q238 190 226 288 L202 288 Q216 196 202 124Z', CO, 0.44);
    s += PO('M104 262 Q160 282 220 262 L226 288 Q160 304 100 288Z', '#000000', 0.3);
    [[122, 152, 144, 146], [118, 206, 140, 200], [186, 168, 206, 174]].forEach(function (sc2) { s += LN(sc2[0], sc2[1], sc2[2], sc2[3], '#f2ead2', 2, 0.4); });
    s += P('M104 118 Q92 196 102 286', 'none', ' stroke="' + GL + '" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"');
  }
  switch (body) {
    case 'knight': s += e11Bands(ctx, 160, 196, 104, 3, 19) + e11Bone(ctx, 112, 132, 34, 52, false) + e11Scar(196, 166, 58, 24, '#ff7a3a') + e11Gem(ctx, 160, 158, 13, EM); break;
    case 'pilgrim': s += e11Fur(160, 104, 6, 92, 48, CO, 0) + e11Bands(ctx, 160, 238, 88, 2, 18) + e11Gem(ctx, 160, 206, 15, EM) + CI(238, 292, 13, ctx.rad(GL, '#80552c'), ' stroke="' + INK + '" stroke-width="2.2"') + LN(238, 292, 238, 302, INK, 2.4); break;
    case 'sentinel': s += e11Bands(ctx, 160, 208, 132, 3, 20) + e11Bone(ctx, 124, 52, 30, 58, false) + e11Bone(ctx, 196, 52, 30, 58, true) + e11Gem(ctx, 160, 156, 17, EM) + e11Scar(104, 172, 66, -18, glow); break;
    case 'moth': s += e11Fur(160, 112, 11, 76, 58, '#6e5636', 0) + e11Scales(ctx, 52, 122, 4, 2, 24, 26, 11, c1, GL) + e11Scales(ctx, 216, 122, 4, 2, 24, 26, 11, c1, GL) + e11Gem(ctx, 160, 218, 15, VI) + e11Gem(ctx, 76, 86, 10, EM) + e11Gem(ctx, 244, 86, 10, EM); break;
    case 'priest': s += e11Bands(ctx, 160, 210, 92, 3, 19) + PG([[132, 126], [160, 188], [188, 126], [202, 142], [160, 226], [118, 142]], ctx.grad(GL, '#80552c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2" opacity=".92"') + e11Gem(ctx, 160, 176, 14, EM) + e11Scar(122, 72, 34, 18, glow); break;
    case 'beast': break; /* r29: plain black body, no scar/gem clutter */
    case 'executioner': s += e11Bone(ctx, 118, 42, 38, 70, false) + e11Bone(ctx, 202, 42, 38, 70, true) + e11Bands(ctx, 160, 202, 118, 3, 20) + e11Gem(ctx, 160, 164, 15, VI) + e11Scar(206, 150, 62, -26, '#ff4a3a'); break;
    case 'colossus': s += e11Bands(ctx, 160, 214, 142, 3, 20) + e11Bone(ctx, 78, 96, 36, 76, false) + e11Bone(ctx, 242, 96, 36, 76, true) + e11Gem(ctx, 160, 156, 18, VI) + e11Gem(ctx, 86, 58, 10, EM) + e11Gem(ctx, 234, 58, 10, EM); break;
    case 'assassin': s += e11Bone(ctx, 116, 48, 34, 62, false) + e11Scales(ctx, 118, 196, 5, 3, 21, 22, 12, CO, GL) + e11Gem(ctx, 160, 168, 13, VI) + e11Scar(198, 206, 54, 30, VI) + LN(126, 66, 194, 66, G, 3, 0.9); break;
    case 'wisp': s += EL(160, 150, 76, 88, 'none', ' stroke="' + G + '" stroke-width="3" stroke-dasharray="12 8" opacity=".85"') + e11Gem(ctx, 160, 142, 18, EM) + e11Vein(118, 196, [[104, 238], [122, 272]], VI, 2.6) + e11Vein(202, 196, [[216, 238], [198, 272]], VI, 2.6) + e11Fur(160, 206, 9, 112, 46, IV, 0); break;
    case 'guard': s += e11Bands(ctx, 142, 210, 92, 3, 19) + e11Bone(ctx, 202, 148, 46, 72, true) + e11Gem(ctx, 248, 196, 15, EM) + e11Scar(118, 164, 56, -22, glow) + e11Fringe(142, 276, 96, 7, G); break;
    case 'phantom': s += e11Fur(160, 226, 13, 150, 64, CO, 0) + e11Bone(ctx, 122, 50, 32, 58, false) + e11Vein(160, 150, [[132, 196], [146, 246]], VI, 3) + e11Vein(160, 150, [[190, 196], [176, 246]], VI, 3) + e11Gem(ctx, 160, 150, 14, VI); break;
    case 'harpist': s += e11Bands(ctx, 146, 224, 86, 2, 18) + e11Bone(ctx, 202, 104, 42, 86, true) + e11Gem(ctx, 226, 128, 12, EM) + e11Gem(ctx, 226, 176, 10, VI) + e11Gem(ctx, 226, 222, 10, EM) + LN(116, 58, 204, 58, G, 3, 0.9); break;
    case 'oracle': s += e11Bone(ctx, 122, 52, 32, 56, false) + e11Bands(ctx, 160, 222, 94, 3, 18) + e11Gem(ctx, 66, 120, 13, EM) + e11Gem(ctx, 256, 104, 11, VI) + e11Scar(196, 188, 48, 20, GL); break;
    case 'twin': s += e11Bands(ctx, 96, 222, 76, 2, 17) + e11Bands(ctx, 224, 222, 76, 2, 17) + e11Gem(ctx, 96, 176, 12, EM) + e11Gem(ctx, 224, 176, 12, VI) + e11Bone(ctx, 70, 58, 26, 48, false) + e11Bone(ctx, 250, 58, 26, 48, true); break;
    case 'keeper': s += PG([[132, 196], [188, 196], [168, 232], [188, 268], [132, 268], [152, 232]], ctx.grad(GL, '#80552c', 0.72, 1), ' stroke="' + INK + '" stroke-width="2.4"') + PG([[146, 208], [174, 208], [160, 230]], IV, ' opacity=".95"') + PG([[148, 256], [172, 256], [160, 236]], IV, ' opacity=".9"') + e11Gem(ctx, 160, 162, 14, VI) + e11Scar(112, 150, 52, -20, glow); break;
    case 'crawler': s += e11Scales(ctx, 82, 150, 7, 4, 26, 27, 15, c1, GL) + e11Fur(160, 128, 13, 168, 38, CO, 0) + e11Gem(ctx, 160, 206, 17, EM) + e11Bone(ctx, 84, 224, 44, 34, false) + e11Bone(ctx, 236, 224, 44, 34, true); break;
    case 'devourer': s += e11Scar(116, 176, 78, 28, VI) + e11Vein(150, 192, [[108, 150], [78, 176]], VI, 3) + e11Vein(150, 192, [[196, 150], [228, 178]], VI, 3) + e11Gem(ctx, 150, 192, 16, VI); break;
    case 'eye': s += e11Bands(ctx, 160, 84, 118, 2, 15) + e11Bands(ctx, 160, 224, 118, 2, 15) + e11Gem(ctx, 160, 158, 17, VI) + e11Gem(ctx, 84, 238, 10, EM) + e11Gem(ctx, 236, 238, 10, EM) + e11Scar(226, 116, 48, 34, '#ff4a3a'); break;
    case 'worm': s += e11Scales(ctx, 66, 196, 8, 3, 28, 28, 16, c1, GL) + e11Bone(ctx, 246, 140, 42, 62, true) + e11Gem(ctx, 124, 150, 12, VI) + e11Gem(ctx, 190, 128, 11, EM) + e11Scar(96, 226, 58, -28, glow); break;
    case 'saint': s += e11Bands(ctx, 160, 216, 94, 3, 19) + e11Bone(ctx, 84, 126, 40, 78, false) + e11Bone(ctx, 236, 126, 40, 78, true) + e11Gem(ctx, 160, 168, 15, EM) + e11Scar(196, 150, 58, 24, GL); break;
    case 'golem': s += e11Vein(160, 196, [[112, 150], [84, 178]], GL, 3.2) + e11Vein(160, 196, [[208, 146], [240, 180]], GL, 3.2) + e11Vein(160, 196, [[138, 252], [112, 282]], VI, 3) + e11Gem(ctx, 160, 196, 18, EM) + e11Bone(ctx, 126, 66, 30, 48, false) + e11Scales(ctx, 104, 238, 5, 2, 27, 26, 15, CO, GL); break;
    case 'hydra': s += e11Scales(ctx, 84, 214, 7, 3, 27, 27, 16, c1, GL) + e11Gem(ctx, 86, 92, 12, EM) + e11Gem(ctx, 160, 62, 14, VI) + e11Gem(ctx, 234, 92, 12, EM) + e11Fur(160, 190, 11, 150, 40, CO, 0) + e11Scar(202, 238, 56, 26, glow); break;
    case 'inquisitor': s += e11Bands(ctx, 160, 218, 96, 3, 19) + e11Bone(ctx, 120, 48, 34, 62, false) + e11Gem(ctx, 160, 170, 15, VI) + e11Scar(204, 146, 60, -24, VI) + chain(96, 252, 224, 252, 22, G); break;
    case 'judge': s += e11Bands(ctx, 160, 224, 104, 3, 19) + e11Gem(ctx, 58, 188, 13, EM) + e11Gem(ctx, 262, 188, 13, VI) + e11Bone(ctx, 122, 46, 34, 60, false) + e11Fringe(160, 286, 118, 9, G); break;
    case 'seraph': s += e11Bone(ctx, 78, 118, 34, 78, false) + e11Bone(ctx, 242, 118, 34, 78, true) + e11Bands(ctx, 160, 208, 102, 3, 19) + e11Gem(ctx, 160, 162, 15, EM) + e11Scar(104, 150, 62, -30, GL); break;
    case 'god': s += e11Scar(198, 138, 52, 22, GL); break; /* r29 statue plates stay clean */
    case 'titan': s += e11Bands(ctx, 160, 214, 138, 3, 20) + e11Bone(ctx, 112, 226, 40, 52, false) + e11Bone(ctx, 208, 226, 40, 52, true) + e11Gem(ctx, 160, 156, 18, EM) + e11Vein(160, 156, [[112, 118], [86, 150]], '#ff7a3a', 3.2) + e11Vein(160, 156, [[208, 118], [236, 152]], '#ff7a3a', 3.2); break;
    case 'herald': s += e11Bands(ctx, 160, 222, 92, 2, 18) + e11Gem(ctx, 52, 104, 13, EM) + e11Gem(ctx, 268, 104, 13, VI) + e11Gem(ctx, 160, 168, 15, EM) + e11Bone(ctx, 124, 52, 30, 54, false) + e11Fringe(160, 284, 108, 8, G); break;
    case 'shade': s += e11Fur(160, 232, 15, 164, 58, CO, 0) + e11Bone(ctx, 124, 50, 32, 58, false) + e11Vein(160, 156, [[126, 204], [138, 252]], VI, 3) + e11Vein(160, 156, [[194, 204], [182, 252]], VI, 3) + e11Gem(ctx, 160, 156, 14, VI) + chain(102, 246, 218, 246, 20, G); break;
    case 'throne': s += e11Bands(ctx, 160, 212, 136, 3, 20) + e11Bone(ctx, 86, 34, 34, 92, false) + e11Bone(ctx, 234, 34, 34, 92, true) + e11Gem(ctx, 160, 158, 17, EM) + e11Gem(ctx, 98, 58, 10, VI) + e11Gem(ctx, 222, 58, 10, VI); break;
    case 'devastator': s += e11Bands(ctx, 160, 210, 128, 3, 20) + e11Bone(ctx, 84, 58, 40, 74, false) + e11Bone(ctx, 236, 58, 40, 74, true) + e11Gem(ctx, 160, 160, 18, VI) + e11Scar(204, 150, 68, -26, '#ff7a3a'); break;
    case 'king': s += e11Scar(120, 72, 38, 20, GL); break;
    case 'heretic': s += CI(160, 96, 88, 'none', ' stroke="' + G + '" stroke-width="5" opacity=".9"') + CI(160, 96, 104, 'none', ' stroke="' + IV + '" stroke-width="2.6" stroke-dasharray="10 8" opacity=".85"') + e11Bands(ctx, 160, 216, 104, 3, 19) + e11Gem(ctx, 160, 168, 16, EM) + e11Vein(160, 168, [[118, 132], [96, 168]], '#ff7a3a', 3) + e11Vein(160, 168, [[202, 132], [224, 168]], '#ff7a3a', 3); break;
    case 'architect': s += LN(160, 118, 100, 258, G, 4, 0.9) + LN(160, 118, 220, 258, G, 4, 0.9) + CI(160, 118, 13, ctx.rad(GL, '#80552c'), ' stroke="' + INK + '" stroke-width="2.4"') + e11Bone(ctx, 52, 72, 36, 66, false) + e11Bone(ctx, 268, 72, 36, 66, true) + e11Gem(ctx, 160, 190, 15, EM) + e11Bands(ctx, 160, 238, 96, 2, 18); break;
    case 'chronos': s += CI(160, 150, 78, 'none', ' stroke="' + IV + '" stroke-width="3.4" opacity=".82"') + LN(160, 150, 160, 74, G, 7, 0.98) + LN(160, 150, 222, 188, GL, 6, 0.98) + e11Gem(ctx, 160, 150, 16, VI) + e11Bands(ctx, 160, 226, 116, 3, 19) + e11Scar(214, 104, 58, 30, GL); break;
    case 'mother': s += e11Scales(ctx, 96, 206, 6, 3, 27, 27, 16, c1, GL) + EL(104, 238, 25, 32, ctx.grad(IV, '#a98f68', 0.72, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".94"') + EL(216, 238, 25, 32, ctx.grad(IV, '#a98f68', 0.72, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".94"') + e11Gem(ctx, 104, 238, 11, EM) + e11Gem(ctx, 216, 238, 11, EM) + e11Gem(ctx, 160, 168, 18, VI); break;
    case 'nameless': s += e11Bone(ctx, 58, 92, 42, 72, false) + e11Bone(ctx, 262, 92, 42, 72, true) + e11Bands(ctx, 160, 224, 104, 3, 19) + e11Gem(ctx, 160, 172, 15, VI) + e11Vein(160, 172, [[116, 140], [88, 176]], VI, 2.8) + e11Vein(160, 172, [[204, 140], [232, 176]], VI, 2.8); break;
    case 'seraphboss': s += e11Bone(ctx, 70, 108, 38, 88, false) + e11Bone(ctx, 250, 108, 38, 88, true) + e11Bands(ctx, 160, 208, 116, 3, 20) + e11Gem(ctx, 160, 160, 18, EM) + e11Gem(ctx, 92, 74, 11, VI) + e11Gem(ctx, 228, 74, 11, VI) + e11Scar(202, 142, 70, 26, GL); break;
    case 'requiem': s += e11Bands(ctx, 160, 208, 118, 3, 20) + e11Bone(ctx, 76, 114, 36, 84, false) + e11Bone(ctx, 244, 114, 36, 84, true) + e11Gem(ctx, 160, 164, 18, VI) + e11Gem(ctx, 96, 62, 11, EM) + e11Gem(ctx, 224, 62, 11, EM) + CI(160, 78, 26, 'none', ' stroke="' + G + '" stroke-width="4" opacity=".95"'); break;
    default: s += e11Bands(ctx, 160, 204, 104, 3, 19) + e11Gem(ctx, 160, 160, 14, EM) + e11Scar(198, 156, 56, 24, glow); break;
  }
  return s;
}
function e11Phase(ctx, phase, body, c2, glow, boss) {
  var s = '', G = '#d9a84f', GL = '#ffd97a', IV = '#f2ead2', EM = '#3fae72', VI = '#b07fe8';
  if (boss && phase <= 1) {
    s += ringTicks(160, 148, 132, 28, G, 9, 2.6, 0.78) + CI(160, 148, 132, 'none', ' stroke="' + IV + '" stroke-width="2" stroke-dasharray="3 9" opacity=".72"');
    s += e11Gem(ctx, 160, 18, 10, EM);
    return s;
  }
  if (phase < 2) return s;
  /* phase 2: molten cracks split the armor and the core starts to leak light */
  s += e11Vein(160, 168, [[138, 126], [146, 92], [128, 58]], GL, 3.6);
  s += e11Vein(160, 168, [[188, 132], [214, 104], [206, 66]], '#ff7a3a', 3.4);
  s += e11Vein(160, 168, [[122, 196], [92, 226], [104, 268]], GL, 3.2);
  s += e11Vein(160, 168, [[198, 198], [230, 228], [216, 272]], '#ff7a3a', 3.2);
  s += e11Vein(146, 92, [[112, 76], [88, 88]], VI, 2.4) + e11Vein(188, 132, [[224, 148], [252, 136]], VI, 2.4);
  s += CI(160, 168, 30, 'none', ' stroke="' + GL + '" stroke-width="3" stroke-dasharray="9 7" opacity=".95"');
  s += e11Scar(160, 168, 76, 18, '#ff7a3a');
  [[84, 104, -28], [236, 104, 28], [92, 262, 18], [228, 262, -18]].forEach(function (sh) {
    s += '<g transform="translate(' + sh[0] + ' ' + sh[1] + ') rotate(' + sh[2] + ')">' +
      PG([[-13, 16], [0, -22], [14, 12], [4, 20]], ctx.grad(GL, '#6e451c', 0.72, 1), ' stroke="' + INK + '" stroke-width="2"') + '</g>';
  });
  if (phase < 3) return s;
  /* phase 3: crown and halo shatter outward, core bursts, shards hang in orbit */
  s += rays(160, 148, 104, 158, 24, GL, 0.42) + rays(160, 148, 88, 138, 16, '#ff7a3a', 0.34);
  s += CI(160, 148, 142, 'none', ' stroke="' + G + '" stroke-width="4" stroke-dasharray="26 14 8 18" opacity=".95"');
  s += CI(160, 148, 122, 'none', ' stroke="' + IV + '" stroke-width="2.6" stroke-dasharray="12 16" opacity=".9"');
  for (var i = 0; i < 10; i++) {
    var a = i / 10 * Math.PI * 2 + 0.24, x = 160 + Math.cos(a) * 132, y = 148 + Math.sin(a) * 126;
    s += '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a * 57 + 90) + ')">' +
      PG([[-11, 18], [0, -26], [12, 14], [3, 22]], ctx.grad(i % 2 ? IV : GL, i % 2 ? '#a98f68' : '#6e451c', 0.72, 1), ' stroke="' + INK + '" stroke-width="2"') + '</g>';
    if (i % 2 === 0) s += e11Gem(ctx, 160 + Math.cos(a + 0.31) * 112, 148 + Math.sin(a + 0.31) * 106, 8, i % 4 ? VI : EM);
  }
  s += EL(160, 168, 46, 46, GL, ' opacity=".22"') + CI(160, 168, 24, ctx.rad('#ffffff', '#ff7a3a'), ' stroke="' + G + '" stroke-width="3"');
  s += ST(160, 168, 30, '#ffffff', 0.88) + ST(160, 168, 19, GL, 0.95);
  s += e11Vein(160, 168, [[160, 104], [148, 52], [166, 16]], '#ffffff', 3.4);
  s += e11Vein(160, 168, [[104, 140], [58, 128], [26, 146]], GL, 3.2);
  s += e11Vein(160, 168, [[216, 140], [262, 128], [294, 146]], GL, 3.2);
  s += crownArt(ctx, 160, 8, 118, G, [EM, VI, '#e05a6b'], true);
  return s;
}
function humanoid(ctx, o) {
  /* o: c1 armor/robe, c2 accent, glow, head, robe, weapon fn(ctx), back fn, chest emblem, pauldrons, cloakC */
  var s = '';
  if (o.back) s += o.back(ctx);
  s += shadow(160, 302, 84);
  if (o.cloakC) s += cloak(ctx, 160, 108, 158, 192, o.cloakC, o.c2);
  if (o.robe) s += robeBody(ctx, 160, 122, 114, 176, o.c1, o.c2, true);
  else { s += armoredLegs(ctx, 160, 214, 86, o.c1, o.c2, true) + breastplate(ctx, 160, 120, 110, 104, o.c1, o.c2, o.emblem || 'sun'); }
  if (o.pauldrons !== false) s += pauldron(ctx, 102, 126, o.big ? 48 : 39, -1, o.c1, o.c2) + pauldron(ctx, 218, 126, o.big ? 48 : 39, 1, o.c1, o.c2);
  s += arm(ctx, 100, 152, o.handL ? o.handL[0] : 66, o.handL ? o.handL[1] : 224, o.c1, o.c2, !o.robe);
  s += arm(ctx, 220, 152, o.handR ? o.handR[0] : 254, o.handR ? o.handR[1] : 214, o.c1, o.c2, !o.robe);
  /* molten-gold segmented bands, ivory bone side plates, coffee shadow side */
  s += PO('M196 124 Q220 196 208 292 L186 292 Q198 200 186 132Z', '#4a2c1c', 0.46);
  s += P('M112 126 Q100 204 110 288', 'none', ' stroke="#ffd97a" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"');
  s += e11Bone(ctx, 106, 146, 22, 52, false) + e11Bone(ctx, 214, 146, 22, 52, true);
  s += e11Fur(160, 116, 7, 118, 40, o.robe ? '#4a2c1c' : '#6e1c2e', 0);
  if (o.robe) s += PG([[118, 132], [160, 196], [202, 132], [214, 148], [160, 228], [106, 148]], ctx.grad('#e8bc62', '#6e451c', 0.72, 1), ' stroke="' + INK + '" stroke-width="2" opacity=".9"');
  if (o.weapon) s += o.weapon(ctx);
  if (o.front) s += o.front(ctx);
  s += headArt(ctx, 160, 84, o.big ? 48 : 43, o.head || 'helm', o.headC || o.c1, o.c2, o.glow);
  if (o.crown) s += crownArt(ctx, 160, 24, o.big ? 136 : 104, o.c2, [o.glow, '#e05a6b', '#d9c49a'], o.brokenCrown);
  s += sparkles(ctx, 26, 26, 268, 262, 14, [lite(o.glow, 0.4), '#ffffff'], 3.4);
  return s;
}
function beastBody(ctx, c1, c2, glow, o) {
  o = o || {}; var s = shadow(160, 300, 104);
  /* round high-volume body, belly lifted clear of the legs */
  s += P('M62 232 Q46 144 98 98 Q150 58 210 84 Q262 106 268 170 Q272 226 224 246 Q162 262 100 252 Q70 248 62 232Z', o.crystals ? ctx.grad('#554a55', '#1d161d', 0.78, 1) : ctx.grad(lite(c1, 0.32), dark(c1, 0.58), 0.78, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += EL(140, 152, 68, 62, '#cbb6c2', ' opacity=".30"');
  s += PO('M212 92 Q258 114 268 170 Q272 226 224 246 L196 254 Q228 178 212 92Z', '#000000', 0.3);
  for (var i = 0; i < 6; i++) s += PG([[72 + i * 30, 118 - Math.sin(i / 5 * Math.PI) * 30], [88 + i * 30, 40 - Math.sin(i / 5 * Math.PI) * 14 + (i % 2) * 8], [104 + i * 30, 116 - Math.sin(i / 5 * Math.PI) * 28]], o.crystals ? ctx.grad('#f0a4c6', '#71265a', 0.7, 1) : ctx.grad(lite(c2, 0.45), dark(c2, 0.4)), ' stroke="' + INK + '" stroke-width="2.4"');
  [-78, -42, 28, 66].forEach(function (dx, li) { var lx = 160 + dx; s += P('M' + (lx - 19) + ' 230 L' + (lx + 19) + ' 230 L' + (lx + 17) + ' 298 L' + (lx - 17) + ' 298Z', o.crystals ? ctx.grad(li % 2 ? '#403a40' : '#332e33', '#171417', 0.78, 1) : ctx.grad(lite(c1, 0.22), dark(c1, 0.6), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"'); s += EL(lx, 299, 20, 9, o.crystals ? ctx.grad('#554a55', '#241c24', 0.75, 1) : ctx.grad(lite(c1, 0.25), dark(c1, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.2"'); for (var t = -1; t <= 1; t++) s += PG([[lx + t * 12 - 6, 302], [lx + t * 12 + 6, 302], [lx + t * 14, 317]], '#ffffff', ' stroke="#4a3826" stroke-width="1.4" stroke-linejoin="round"'); });
  /* head right, snarling, glowing eyes, fangs — no smile */
  s += P('M224 128 Q282 104 300 148 Q306 196 268 220 Q226 236 206 200 Q196 156 224 128Z', o.crystals ? ctx.grad('#403a40', '#161214', 0.75, 1) : ctx.grad(lite(c1, 0.4), dark(c1, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += PG([[232, 122], [218, 76], [254, 104]], o.crystals ? ctx.grad('#f0a8c0', '#8a3a5c', 0.7, 1) : ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.4"') + PG([[268, 112], [276, 66], [292, 108]], o.crystals ? ctx.grad('#f0a8c0', '#8a3a5c', 0.7, 1) : ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.4"');
  s += eyesGlow(258, 152, 19, o.crystals ? '#ff8a2a' : glow, 5.2);
  s += P('M238 196 Q268 182 296 196 Q282 222 252 220 Q238 212 238 196Z', '#1a0508', ' stroke="' + INK + '" stroke-width="2.4"');
  for (var f2 = 0; f2 < 5; f2++) s += PG([[244 + f2 * 12, 194], [250 + f2 * 12, 194], [247 + f2 * 12, 210]], '#f2ead2');
  for (var f3 = 0; f3 < 4; f3++) s += PG([[250 + f3 * 12, 218], [256 + f3 * 12, 218], [253 + f3 * 12, 206]], '#e2d6b8');
  s += LN(230, 138, 252, 146, INK, 3.4) + LN(288, 138, 268, 146, INK, 3.4);
  if (!o.crystals) { s += e11Scales(ctx, 76, 152, 5, 3, 38, 36, 22, c1, '#ffd97a');
  s += e11Fur(222, 128, 7, 86, 66, '#4a2c1c', 1);
  for (var bp = 0; bp < 4; bp++) s += e11Bone(ctx, 88 + bp * 46, 230, 38, 44, false);
  for (var gt = 0; gt < 5; gt++) s += PG([[88 + gt * 38, 106 - Math.sin(gt / 4 * Math.PI) * 24], [99 + gt * 38, 62 - Math.sin(gt / 4 * Math.PI) * 30], [110 + gt * 38, 104 - Math.sin(gt / 4 * Math.PI) * 22]], ctx.grad('#ffd97a', '#80552c', 0.7, 1), ' stroke="' + INK + '" stroke-width="1.8"');
  s += e11Gem(ctx, 96, 196, 10, '#3fae72') + e11Gem(ctx, 196, 206, 10, '#b07fe8');
  s += e11Scar(150, 176, 64, 30, glow); }
  if (o.core) s += CI(150, 192, 30, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.6"') + runeCircle(150, 192, 44, glow, 0.85);
  if (o.crystals) s += r29Beast(ctx);
  s += sparkles(ctx, 30, 40, 260, 240, 14, [lite(glow, 0.4), '#ffffff'], 3.4);
  return s;
}
function enemyArt(def, opts) {
  def = def || {}; opts = opts || {};
  var a = def.art || {}, body = a.body || 'knight';
  /* enemies read dark + hostile vs the bright heroes: armour pressed down,
     accent shifted toward ember-red, eye glow forced red/violet */
  var c1 = dark(a.c1 || '#8c5d65', 0.16), c2 = mix(a.c2 || '#c69a50', '#e83a1e', 0.34);
  var glow = mix(a.glow || lite(c2, 0.5), hash(def.id || body) % 2 ? '#ff4a3a' : '#b28acf', 0.45);
  var phase = Math.max(1, Math.min(3, Math.round(opts.phase || 1)));
  var ctx = new Ctx('enemy' + (def.id || body) + phase), s = '';
  var H = function (o) { o.c1 = o.c1 || c1; o.c2 = o.c2 || c2; o.glow = glow; return humanoid(ctx, o); };
  /* block 20: hooded humanoids carry a beast shadow behind the robe */
  if (body === 'pilgrim' || body === 'phantom' || body === 'herald' || body === 'shade')
    s += r42BeastShadow(ctx);
  switch (body) {
    case 'pilgrim': s += H({ robe: true, head: 'hood', cloakC: dark(c1, 0.3), weapon: function (c) { return staffArt(c, 258, 108, 190, 5, '#5a4630', glow, 'crystal'); }, front: function (c) { var t = ''; for (var i = 0; i < 3; i++) t += CI(128 + i * 32, 198 + Math.sin(i) * 8, 10.5, ctx.rad('#ffe9a8', c2), ' stroke="' + INK + '" stroke-width="1.8"'); return chain(104, 188, 216, 188, 18, c2) + t; } }); break;
    case 'sentinel': case 'colossus': case 'titan': case 'throne':
      s += shadow(160, 304, 102);
      if (body === 'throne') { s += RC(84, 18, 152, 190, ctx.grad(lite(c2, 0.3), dark(c2, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="10"') + crownArt(ctx, 160, 44, 96, c2, [glow, '#e05a6b', '#d9c49a'], true); for (var i = 0; i < 5; i++) s += RC(98 + i * 27, 76, 15, 104, dark(c1, 0.25), ' stroke="' + INK + '" stroke-width="1.8"'); }
      if (body === 'colossus') { s += PG([[58, 130], [86, 30], [112, 130]], ctx.grad(lite(c1, 0.35), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[208, 130], [234, 30], [262, 130]], ctx.grad(lite(c1, 0.35), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.6"'); for (var j = 0; j < 6; j++) s += CI(84, 66 + j * 11, 4, ['#e05a6b', '#d9c49a', '#ffd97a'][j % 3]) + CI(236, 66 + j * 11, 4, ['#d9c49a', '#62b879', '#d98a94'][j % 3]); }
      s += armoredLegs(ctx, 160, 222, 80, c1, c2, true);
      s += breastplate(ctx, 160, 112, 150, 118, c1, c2, 'core');
      if (body === 'colossus') { s += CI(160, 156, 34, 'none', ' stroke="' + c2 + '" stroke-width="3"'); for (var k = 0; k < 8; k++) { var ang = k / 8 * Math.PI * 2; s += PG([[160 + Math.cos(ang) * 12, 156 + Math.sin(ang) * 12], [160 + Math.cos(ang + 0.39) * 32, 156 + Math.sin(ang + 0.39) * 32], [160 + Math.cos(ang + 0.78) * 12, 156 + Math.sin(ang + 0.78) * 12]], ['#e05a6b', '#d9c49a', '#ffd97a', '#62b879'][k % 4], ' opacity=".9"'); } }
      s += pauldron(ctx, 78, 118, 62, -1, c1, c2) + pauldron(ctx, 242, 118, 62, 1, c1, c2);
      s += arm(ctx, 84, 150, 44, 246, c1, c2, true) + arm(ctx, 236, 150, 276, 246, c1, c2, true);
      s += CI(42, 258, 24, ctx.grad(lite(c1, 0.4), dark(c1, 0.55)), ' stroke="' + INK + '" stroke-width="2.6"') + CI(278, 258, 24, ctx.grad(lite(c1, 0.4), dark(c1, 0.55)), ' stroke="' + INK + '" stroke-width="2.6"');
      for (var m = 0; m < 8; m++) s += LN(96 + m * 18, 128, 92 + m * 18, 216, dark(c1, 0.55), 2, 0.55);
      s += headArt(ctx, 160, 76, 42, 'helm', c1, c2, glow);
      if (body === 'titan') s += gear(ctx, 160, 156, 30, c2, 12) + EL(160, 66, 96, 26, 'none', ' stroke="' + c2 + '" stroke-width="3" opacity=".85" transform="rotate(-14 160 66)"') + crystalCluster(ctx, 160, 40, 20, glow);
      break;
    case 'moth': {
      s += wing(ctx, 146, 128, 128, -1, c1, c2) + wing(ctx, 174, 128, 128, 1, c1, c2);
      s += wing(ctx, 146, 190, 96, -1, dark(c1, 0.15), c2) + wing(ctx, 174, 190, 96, 1, dark(c1, 0.15), c2);
      for (var e = 0; e < 6; e++) s += CI(52 + (e % 3) * 30, 96 + Math.floor(e / 3) * 74, 11, 'none', ' stroke="' + glow + '" stroke-width="2.6" opacity=".9"') + CI(268 - (e % 3) * 30, 96 + Math.floor(e / 3) * 74, 11, 'none', ' stroke="' + glow + '" stroke-width="2.6" opacity=".9"') + ST(52 + (e % 3) * 30, 96 + Math.floor(e / 3) * 74, 6, glow, 0.9) + ST(268 - (e % 3) * 30, 96 + Math.floor(e / 3) * 74, 6, glow, 0.9);
      s += EL(160, 176, 42, 92, ctx.grad(lite(c1, 0.45), dark(c1, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
      for (var b = 0; b < 6; b++) s += LN(126, 122 + b * 22, 194, 122 + b * 22, dark(c1, 0.5), 3, 0.7);
      s += CI(160, 168, 24, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.6"') + runeCircle(160, 168, 36, glow, 0.85);
      s += CI(160, 78, 30, ctx.grad(lite(c1, 0.5), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.8"') + eyesGlow(160, 76, 14, glow, 5);
      s += P('M146 54 Q110 8 76 16 Q112 34 138 62Z', 'none', ' stroke="' + c2 + '" stroke-width="3.4" fill="none"') + P('M174 54 Q210 8 244 16 Q208 34 182 62Z', 'none', ' stroke="' + c2 + '" stroke-width="3.4" fill="none"') + CI(76, 16, 6, glow) + CI(244, 16, 6, glow);
      s += sparkles(ctx, 24, 30, 272, 260, 26, [lite(glow, 0.5), '#ffffff', lite(c2, 0.4)], 4);
      break; }
    case 'priest': case 'saint': case 'inquisitor':
      s += H({ robe: true, head: body === 'inquisitor' ? 'mask' : 'mask', cloakC: dark(c1, 0.3),
        back: function (c) { return haloRays(160, 82, 78, c2, 14) + (body === 'saint' ? wing(c, 104, 140, 92, -1, '#4a2a34', c2) + wing(c, 216, 140, 92, 1, '#4a2a34', c2) : ''); },
        weapon: function (c) { return body === 'inquisitor' ? staffArt(c, 260, 104, 196, 5, '#280f17', glow, 'blackhole') : bookArt(c, 66, 222, 74, c1, c2, true); },
        front: function (c) { var t = chain(104, 196, 216, 196, 24, c2); if (body === 'inquisitor') for (var i = 0; i < 4; i++) t += bookArt(c, 52 + i * 18, 120 + i * 38, 40, dark(c1, 0.1), glow, false); if (body === 'saint') t += crystalCluster(c, 226, 196, 24, glow) + LN(118, 150, 136, 210, glow, 2.6, 0.85) + LN(202, 150, 184, 210, glow, 2.6, 0.85); return t; } });
      break;
    case 'beast': {
      if (def.id !== 'sunshard_beast') { s += beastBody(ctx, c1, c2, glow, { crystals: true }); break; }
      /* Sunshark vs reference: ROUND, HIGH-VOLUME black body (narrower
         and taller than the old flat dome, belly lifted so all four
         legs + white claws stand clear below it), tall pink-violet
         faceted back crystals, two separated orange slit eyes and a
         fang row on the front-right face. */
      s += EL(162, 311, 108, 11, '#000000', ' opacity=".55"');
      [80, 186].forEach(function (x) { /* far legs, darker, offset left */
        s += P('M' + (x - 19) + ' 222 L' + (x + 19) + ' 222 L' + (x + 17) + ' 297 L' + (x - 17) + ' 297Z',
          ctx.grad('#554a55', '#241c24', 0.75, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
        s += PG([[x - 14, 230], [x - 6, 230], [x - 7, 294], [x - 12, 294]], '#c9a88a', ' opacity=".32"');
        s += EL(x, 298, 20, 9, ctx.grad('#5d525d', '#2a222a', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"');
        for (var fc = -1; fc <= 1; fc++)
          s += PG([[x + fc * 12 - 6, 302], [x + fc * 12 + 6, 302], [x + fc * 14, 317]],
            ctx.grad('#ffffff', '#c9b896', 0.7, 1), ' stroke="#4a3826" stroke-width="1.5" stroke-linejoin="round"');
      });
      for (var si2 = 0; si2 < 7; si2++) { /* tall pink-violet back crystals */
        var bx2 = 68 + si2 * 27, bt = 2 + Math.abs(si2 - 3) * 10 + (si2 % 2) * 6,
            bb = 120 - Math.sin(si2 / 6 * Math.PI) * 34;
        s += PG([[bx2 - 23, bb], [bx2 + 4, bt], [bx2 + 25, bb - 3]], ctx.grad('#ffb9d6', '#8a2f6e', 0.7, 1),
          ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
        s += PG([[bx2 - 20, bb], [bx2 + 4, bt], [bx2 + 1, bb - 5]], '#ffd9ea', ' opacity=".55"');
        s += PG([[bx2 + 4, bt], [bx2 + 22, bb - 3], [bx2 + 1, bb - 5]], '#451832', ' opacity=".55"');
        s += LN(bx2 + 4, bt + 4, bx2 + 1, bb - 8, '#ffe9f2', 2.2, 0.85);
      }
      /* one round massive body: high dome, lifted belly */
      s += P('M64 238 Q46 140 98 86 Q148 44 210 70 Q262 94 270 162 Q274 226 226 248 Q160 264 100 252 Q72 248 64 238Z',
        ctx.grad('#5a4650', '#1d1418', 0.78, 1), ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"');
      s += EL(138, 150, 72, 66, '#cbb2c0', ' opacity=".28"');
      s += P('M76 214 Q70 140 112 106 Q152 78 206 88 Q148 106 110 144 Q86 178 76 214Z', '#c4aebc', ' opacity=".34"');
      s += PO('M216 88 Q262 112 270 166 Q274 224 226 244 Q208 252 190 256 Q226 176 216 88Z', '#000000', 0.30);
      s += PO('M62 228 Q130 250 222 240 Q160 260 98 250 Q68 244 62 228Z', '#000000', 0.32);
      s += P('M76 200 Q72 132 112 102 Q152 76 210 86', 'none',
        ' stroke="#f0dbe4" stroke-width="4.2" fill="none" opacity=".85" stroke-linecap="round"');
      s += P('M102 142 L118 182 L104 222', 'none', ' stroke="#141014" stroke-width="3" fill="none" opacity=".85" stroke-linecap="round"');
      s += ST(148, 196, 6, '#F4CE83', 0.75) + ST(186, 150, 5, '#F4CE83', 0.65);
      for (var fu = 0; fu < 24; fu++) { /* pelt brush strokes on the flank */
        var fx3 = 84 + (fu % 8) * 20 + (fu > 15 ? 6 : 0),
            fy3 = 130 + Math.floor(fu / 8) * 36 + (fu % 3) * 7;
        s += P('M' + fx3 + ' ' + fy3 + ' q9 8 20 5', 'none',
          ' stroke="' + (fy3 < 172 ? '#d8c4d0' : '#2a202a') + '" stroke-width="2.6" fill="none" opacity="'
          + (fy3 < 172 ? '.6' : '.55') + '" stroke-linecap="round"');
      }
      /* near legs AFTER the body so they stand fully exposed below the
         lifted belly, big white claws clear of the nameplate zone */
      [116, 224].forEach(function (x) {
        s += EL(x, 238, 25, 21, ctx.grad('#554a55', '#292129', 0.75, 1));
        s += P('M' + (x - 22) + ' 226 L' + (x + 22) + ' 226 L' + (x + 20) + ' 298 L' + (x - 20) + ' 298Z',
          ctx.grad('#4c414c', '#1d161d', 0.75, 1), ' stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"');
        s += PG([[x - 16, 238], [x - 6, 238], [x - 7, 295], [x - 14, 295]], '#d8c4d0', ' opacity=".55"');
        s += PO('M' + (x + 6) + ' 236 L' + (x + 19) + ' 236 L' + (x + 17) + ' 298 L' + (x + 6) + ' 298Z', '#000000', 0.32);
        s += EL(x, 299, 23, 10, ctx.grad('#554a55', '#241c24', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"');
        s += LN(x - 8, 292, x - 8, 305, '#0c090b', 2.4, 0.9) + LN(x + 8, 292, x + 8, 305, '#0c090b', 2.4, 0.9);
        for (var tc = -1; tc <= 1; tc++)
          s += PG([[x + tc * 13 - 6, 302], [x + tc * 13 + 6, 302], [x + tc * 15, 318]],
            ctx.grad('#ffffff', '#c9b896', 0.7, 1), ' stroke="#4a3826" stroke-width="1.5" stroke-linejoin="round"');
      });
      /* front-right face: TWO separated orange slit eyes, heavy brows,
         nostril, wide fang mouth (reference three-quarter read) */
      s += P('M198 102 Q250 82 284 120 Q306 154 294 198 Q280 234 238 236 Q206 222 198 178 Q192 130 198 102Z',
        ctx.grad('#5a4d5a', '#201820', 0.75, 1), ' stroke="' + INK + '" stroke-width="3.8" stroke-linejoin="round"');
      s += P('M220 122 Q254 108 282 132 Q252 120 224 134Z', '#e2ccd8', ' opacity=".55"');
      s += EL(236, 152, 22, 12, '#ff7a1a', ' opacity=".55"') + EL(272, 152, 22, 12, '#ff7a1a', ' opacity=".55"');
      s += LN(218, 138, 250, 146, INK, 5.2) + LN(290, 138, 258, 146, INK, 5.2);
      s += P('M220 148 L250 155 L224 166Z', '#ffa03a') + CI(238, 156, 2.6, '#fff3c4');
      s += P('M288 148 L258 155 L284 166Z', '#ffa03a') + CI(270, 156, 2.6, '#fff3c4');
      s += EL(290, 184, 5, 3.6, '#0c090b', ' opacity=".92"');
      s += P('M228 198 Q258 186 294 196 Q290 228 260 232 Q236 224 228 198Z', '#16040a', ' stroke="' + INK + '" stroke-width="3.2"');
      for (var fi2 = 0; fi2 < 5; fi2++) s += PG([[238 + fi2 * 11, 196], [247 + fi2 * 11, 196], [242 + fi2 * 11, 224 - fi2]], '#ffffff', ' stroke="#4a3826" stroke-width="1.2" stroke-linejoin="round"');
      for (var fj2 = 0; fj2 < 3; fj2++) s += PG([[248 + fj2 * 11, 226], [255 + fj2 * 11, 226], [251 + fj2 * 11, 213]], '#f6efdc', ' stroke="#4a3826" stroke-width="1.2" stroke-linejoin="round"');
      s += P('M214 170 Q228 194 220 220', 'none', ' stroke="#0e0a0e" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"');
      /* R71 hide: overlapping fur scallops, belly fringe, crystal
         internal facets and leg tufts; face/eyes/teeth left clear */
      for (var fr = 0; fr < 4; fr++) {
        for (var fc2 = 0; fc2 < 7; fc2++) {
          var fxx = 82 + fc2 * 20 + (fr % 2) * 9, fyy = 126 + fr * 30 + (fc2 % 3) * 4;
          if (fxx > 196 && fyy < 190) continue;
          s += P('M' + fxx + ' ' + fyy + ' q10 13 22 3 q-11 10 -22 -3Z',
            fr < 2 ? '#e6d2dc' : '#0e0a0e', ' opacity="' + (fr < 2 ? '.3' : '.34') + '"');
        }
      }
      for (var bf = 0; bf < 11; bf++) {
        var bxx = 76 + bf * 14;
        s += PG([[bxx, 238], [bxx + 11, 238], [bxx + 5, 252 + (bf % 3) * 3]],
          bf % 2 ? '#171217' : '#2a212a', ' opacity=".72"');
      }
      for (var cf2 = 0; cf2 < 7; cf2++) {
        var cbx = 68 + cf2 * 27, cbt = 2 + Math.abs(cf2 - 3) * 10 + (cf2 % 2) * 6;
        s += LN(cbx - 8, cbt + 34, cbx + 3, cbt + 8, '#fff0f7', 1.8, 0.72)
           + LN(cbx + 12, cbt + 38, cbx + 4, cbt + 10, '#451832', 1.8, 0.62)
           + ST(cbx + 2, cbt + 24, 3.6, '#ffffff', 0.72);
      }
      [116, 224].forEach(function (lx) {
        for (var lt = 0; lt < 5; lt++)
          s += P('M' + (lx - 15 + lt * 7) + ' ' + (248 + lt * 9) + ' q6 8 13 4', 'none',
            ' stroke="' + (lt % 2 ? '#d8c4d0' : '#0c090b') + '" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"');
      });
      s += sparkles(ctx, 36, 36, 248, 220, 10, ['#F4CE83', '#ffffff'], 3);
      break; }
    case 'devourer': s += beastBody(ctx, c1, c2, glow, { core: true }); s += tentacle(70, 220, 66, -1, dark(c1, 0.2), glow) + tentacle(250, 240, 60, 1, dark(c1, 0.2), glow); break;
    case 'executioner':
      s += H({ big: true, head: 'helm', cloakC: '#201216', handR: [252, 196], weapon: function (c) { return axeArt(c, 258, 210, 196, 26, '#d2c5ae', c2) + chain(96, 238, 224, 238, 30, '#6d6a66'); },
        back: function (c) { return PG([[116, 66], [126, 8], [146, 58]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.2"') + PG([[204, 66], [194, 8], [174, 58]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.2"'); } });
      break;
    case 'assassin':
      s += H({ head: 'mask', headC: '#f1e9db', cloakC: dark(c1, 0.35), pauldrons: false,
        back: function (c) { var t = ''; for (var i = 0; i < 4; i++) t += crystal(c, 52 + i * 14, 110 + i * 44, 17, '#f4e3bb', -30 + i * 16) + crystal(c, 268 - i * 14, 110 + i * 44, 17, '#f4e3bb', 30 - i * 16); return t + PO('M84 120 Q60 220 84 300 L116 300 Q100 210 112 128Z', '#f4e3bb', 0.28); },
        weapon: function (c) { return sword(c, 62, 228, 104, -52, '#f8f4ed', c2) + sword(c, 258, 218, 104, 52, '#f8f4ed', c2); } });
      break;
    case 'wisp': {
      s += P('M84 168 Q78 74 160 58 Q242 74 236 168 Q228 224 196 204 Q188 248 160 216 Q132 248 124 204 Q92 224 84 168Z', ctx.grad(lite(c1, 0.55), dark(c1, 0.35), 0.7, 1), ' stroke="' + INK + '" stroke-width="3" opacity=".94"');
      s += PO('M188 66 Q240 88 236 168 Q228 224 196 204 Q206 130 188 66Z', '#ffffff', 0.22);
      s += CI(160, 142, 38, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.6"') + runeCircle(160, 142, 54, glow, 0.85);
      s += eyesGlow(160, 104, 20, '#ffffff', 5);
      for (var w2 = 0; w2 < 6; w2++) s += P('M' + (96 + w2 * 26) + ' 208 Q' + (84 + w2 * 28) + ' 262 ' + (100 + w2 * 24) + ' 300', 'none', ' stroke="' + lite(glow, 0.35) + '" stroke-width="3.4" fill="none" opacity=".8"');
      s += sparkles(ctx, 30, 30, 260, 270, 28, [lite(glow, 0.55), '#ffffff'], 4.2);
      break; }
    case 'guard':
      s += H({ head: 'helm', weapon: function (c) { return shieldArt(c, 196, 142, 104, 148, '#d1b687', c2, 'moon') + sword(c, 62, 228, 128, -30, '#f8f4ed', c2); },
        front: function (c) { var t = ''; for (var i = 0; i < 7; i++) t += crystal(c, 92 + i * 22, 292, 15, '#f4e3bb', -14 + i * 5); return t; } });
      break;
    case 'phantom':
      s += PO('M96 130 Q70 230 92 302 L140 302 Q118 220 128 138Z', c1, 0.4) + PO('M224 130 Q250 230 228 302 L180 302 Q202 220 192 138Z', c1, 0.4);
      s += H({ robe: true, head: 'hood', pauldrons: false, weapon: function (c) { return sword(c, 258, 216, 138, 34, '#f6f1e8', glow); } });
      s += sparkles(ctx, 30, 40, 260, 260, 20, [lite(glow, 0.5), '#ffffff'], 3.8);
      break;
    case 'harpist':
      s += H({ robe: true, head: 'mask', headC: '#f1e9db', pauldrons: false, handL: [84, 196], handR: [232, 188],
        weapon: function (c) { var t = P('M196 96 Q268 150 240 262 L214 262 Q236 168 182 116Z', ctx.grad(lite(c2, 0.5), dark(c2, 0.4), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"'); for (var i = 0; i < 7; i++) t += LN(196 + i * 5, 116 + i * 8, 222 + i * 2, 254, lite(glow, 0.55), 1.8, 0.9); return t; },
        front: function (c) { var t = ''; for (var i = 0; i < 4; i++) t += EL(160, 168, 62 + i * 26, 40 + i * 18, 'none', ' stroke="' + glow + '" stroke-width="2" opacity="' + (0.55 - i * 0.11) + '"'); return t; } });
      break;
    case 'oracle': case 'keeper': case 'chronos': {
      s += gear(ctx, 66, 120, 34, c2, 11) + gear(ctx, 256, 104, 27, lite(c2, 0.15), 10) + gear(ctx, 248, 226, 21, c2, 9);
      s += H({ robe: body !== 'chronos', head: 'mask', headC: c2, big: body === 'chronos',
        back: function (c) { return CI(160, 150, 104, 'none', ' stroke="' + c2 + '" stroke-width="5" opacity=".9"') + ringTicks(160, 150, 104, 12, c2, 12, 4, 0.95) + LN(160, 150, 160, 76, c2, 6) + LN(160, 150, 214, 182, lite(c2, 0.4), 5) + CI(160, 150, 11, lite(c2, 0.55), ' stroke="' + INK + '" stroke-width="2.4"'); },
        weapon: function (c) { return '<g transform="translate(258 120) rotate(18)">' + LN(0, 0, 0, 150, c2, 5) + CI(0, 168, 24, ctx.rad(lite(c2, 0.55), dark(c2, 0.4)), ' stroke="' + INK + '" stroke-width="2.6"') + '</g>'; } });
      break; }
    case 'twin': {
      var twin = function (cx, cc, flip) { var t = shadow(cx, 302, 56) + cloak(ctx, cx, 122, 104, 178, dark(cc, 0.3), c2) + robeBody(ctx, cx, 132, 94, 166, cc, c2, true); t += arm(ctx, cx - 38, 158, cx - 62, 222, cc, c2, false) + arm(ctx, cx + 38, 158, cx + 62, 214, cc, c2, false); t += headArt(ctx, cx, 94, 38, 'mask', lite(cc, 0.5), c2, glow); return t; };
      s += twin(96, lite(c1, 0.35)) + twin(224, dark(c1, 0.1));
      s += sword(ctx, 30, 228, 96, -46, '#f8f4ed', c2) + shieldArt(ctx, 252, 160, 62, 92, c1, c2, 'moon');
      s += P('M118 168 Q160 138 202 168', 'none', ' stroke="' + glow + '" stroke-width="3" fill="none" stroke-dasharray="6 5"') + crystal(ctx, 160, 146, 16, glow, 0);
      break; }
    case 'crawler': {
      s += shadow(160, 300, 112);
      for (var l = 0; l < 3; l++) { s += P('M' + (92 + l * 34) + ' 238 Q' + (40 + l * 18) + ' 262 30 300 L52 302 Q66 272 ' + (104 + l * 34) + ' 256Z', ctx.grad(lite(c1, 0.3), dark(c1, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); s += P('M' + (228 - l * 34) + ' 238 Q' + (280 - l * 18) + ' 262 290 300 L268 302 Q254 272 ' + (216 - l * 34) + ' 256Z', ctx.grad(lite(c1, 0.3), dark(c1, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); }
      s += EL(160, 196, 104, 72, ctx.grad(lite(c1, 0.38), dark(c1, 0.58), 0.78, 1), ' stroke="' + INK + '" stroke-width="3"');
      for (var seg = 0; seg < 5; seg++) s += P('M' + (82 + seg * 38) + ' 140 Q' + (96 + seg * 38) + ' 196 ' + (82 + seg * 38) + ' 252', 'none', ' stroke="' + dark(c1, 0.55) + '" stroke-width="3.4" fill="none" opacity=".8"');
      s += crystalCluster(ctx, 116, 128, 30, glow) + crystalCluster(ctx, 196, 122, 24, c2);
      s += EL(160, 196, 44, 34, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.6"');
      s += eyesGlow(160, 150, 30, glow, 5) + eyesGlow(160, 132, 14, lite(glow, 0.4), 3.6);
      s += PG([[96, 226], [58, 262], [104, 256]], '#e8e2d4', ' stroke="' + INK + '" stroke-width="2"') + PG([[224, 226], [262, 262], [216, 256]], '#e8e2d4', ' stroke="' + INK + '" stroke-width="2"');
      break; }
    case 'eye': {
      for (var r3 = 0; r3 < 10; r3++) { var aa = r3 / 10 * Math.PI * 2; s += crystal(ctx, 160 + Math.cos(aa) * 122, 158 + Math.sin(aa) * 96, 15, c2, aa * 57); }
      s += EL(160, 158, 118, 82, ctx.grad('#fbf9f6', '#c0ad8d', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"');
      for (var v = 0; v < 7; v++) s += P('M' + (66 + v * 16) + ' ' + (104 + (v % 3) * 12) + ' Q' + (110 + v * 12) + ' 142 146 150', 'none', ' stroke="#c24d63" stroke-width="2.2" fill="none" opacity=".75"');
      s += CI(160, 158, 52, ctx.rad(lite(glow, 0.55), dark(glow, 0.45)), ' stroke="' + INK + '" stroke-width="3"') + ringTicks(160, 158, 52, 24, lite(glow, 0.6), 7, 2.4, 0.9);
      s += EL(160, 158, 17, 34, '#0c0406') + CI(146, 138, 9, '#ffffff', ' opacity=".9"');
      s += P('M52 132 Q160 58 268 132 Q160 92 52 132Z', ctx.grad(lite(c1, 0.4), dark(c1, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"');
      s += P('M52 188 Q160 252 268 188 Q160 224 52 188Z', ctx.grad(lite(c1, 0.3), dark(c1, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"');
      s += tentacle(92, 226, 58, -1, dark(c1, 0.2), glow) + tentacle(228, 226, 58, 1, dark(c1, 0.2), glow);
      break; }
    case 'worm': {
      s += P('M286 268 Q250 150 160 128 Q62 106 44 196 Q34 258 96 282 L286 292Z', dark(c1, 0.45), ' opacity=".55"');
      for (var sg = 0; sg < 6; sg++) { var wx = 62 + sg * 40, wy = 238 - Math.sin(sg / 5 * Math.PI) * 104; s += EL(wx, wy, 34 - sg * 1.5, 40 - sg * 2, ctx.grad(lite(c1, 0.42), dark(c1, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"'); s += crystal(ctx, wx, wy - 44, 15, glow, sg * 12 - 24); }
      s += EL(278, 168, 40, 48, ctx.grad(lite(c1, 0.48), dark(c1, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
      s += EL(288, 186, 24, 18, '#1a0508', ' stroke="' + INK + '" stroke-width="2.4"');
      for (var ft = 0; ft < 6; ft++) { var fa = ft / 6 * Math.PI * 2; s += PG([[288 + Math.cos(fa) * 22, 186 + Math.sin(fa) * 16], [288 + Math.cos(fa + 0.5) * 22, 186 + Math.sin(fa + 0.5) * 16], [288 + Math.cos(fa + 0.25) * 8, 186 + Math.sin(fa + 0.25) * 6]], '#f2ead2'); }
      s += eyesGlow(272, 140, 13, glow, 4.4);
      s += crystalCluster(ctx, 66, 292, 22, glow) + crystalCluster(ctx, 252, 296, 18, c2);
      break; }
    case 'golem': {
      s += shadow(160, 304, 96);
      [[160, 196, 74, 66], [84, 150, 40, 46], [238, 146, 44, 50], [70, 232, 34, 40], [252, 234, 36, 42], [112, 282, 36, 26], [208, 282, 36, 26]].forEach(function (rk, ri) {
        s += PG([[rk[0] - rk[2], rk[1] - rk[3] * 0.4], [rk[0] - rk[2] * 0.4, rk[1] - rk[3]], [rk[0] + rk[2] * 0.5, rk[1] - rk[3] * 0.8], [rk[0] + rk[2], rk[1] + rk[3] * 0.2], [rk[0] + rk[2] * 0.4, rk[1] + rk[3]], [rk[0] - rk[2] * 0.6, rk[1] + rk[3] * 0.8]], ctx.grad(lite(c1, 0.4 - ri * 0.03), dark(c1, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
        s += LN(rk[0] - rk[2] * 0.5, rk[1] - rk[3] * 0.4, rk[0] + rk[2] * 0.3, rk[1] + rk[3] * 0.3, glow, 2.4, 0.8);
      });
      s += CI(160, 196, 34, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.8"') + runeCircle(160, 196, 50, glow, 0.9);
      s += EL(160, 96, 40, 36, ctx.grad(lite(c1, 0.45), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.8"') + eyesGlow(160, 94, 16, glow, 5);
      s += crystalCluster(ctx, 160, 52, 22, glow);
      break; }
    case 'hydra': {
      s += shadow(160, 304, 108);
      s += P('M64 300 Q58 210 118 188 L206 188 Q262 212 256 300Z', ctx.grad(lite(c1, 0.35), dark(c1, 0.58), 0.78, 1), ' stroke="' + INK + '" stroke-width="3"');
      for (var sc = 0; sc < 6; sc++) s += LN(84 + sc * 30, 214, 80 + sc * 30, 292, dark(c1, 0.5), 3, 0.7);
      s += crystalCluster(ctx, 160, 216, 30, glow);
      [[86, 96, -1, '#e05a6b'], [160, 66, 0, glow], [234, 96, 1, '#d9c49a']].forEach(function (hd) {
        s += P('M' + (160 + (hd[0] - 160) * 0.4) + ' 200 Q' + hd[0] + ' 170 ' + hd[0] + ' ' + (hd[1] + 34), 'none', ' stroke="' + dark(c1, 0.25) + '" stroke-width="34" fill="none" stroke-linecap="round"');
        s += P('M' + (160 + (hd[0] - 160) * 0.4) + ' 196 Q' + hd[0] + ' 166 ' + hd[0] + ' ' + (hd[1] + 30), 'none', ' stroke="' + lite(c1, 0.35) + '" stroke-width="13" fill="none" stroke-linecap="round" opacity=".8"');
        s += P('M' + (hd[0] - 30) + ' ' + (hd[1] + 26) + ' Q' + (hd[0] - 34) + ' ' + (hd[1] - 26) + ' ' + hd[0] + ' ' + (hd[1] - 34) + ' Q' + (hd[0] + 38) + ' ' + (hd[1] - 22) + ' ' + (hd[0] + 34) + ' ' + (hd[1] + 14) + ' L' + (hd[0] + 14) + ' ' + (hd[1] + 34) + ' L' + (hd[0] - 14) + ' ' + (hd[1] + 36) + 'Z', ctx.grad(lite(c1, 0.45), dark(c1, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
        s += PG([[hd[0] - 22, hd[1] - 22], [hd[0] - 36, hd[1] - 58], [hd[0] - 4, hd[1] - 34]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2"') + PG([[hd[0] + 22, hd[1] - 22], [hd[0] + 36, hd[1] - 58], [hd[0] + 4, hd[1] - 34]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2"');
        s += eyesGlow(hd[0], hd[1] - 2, 14, hd[3], 4.4);
        s += P('M' + (hd[0] - 20) + ' ' + (hd[1] + 22) + ' Q' + hd[0] + ' ' + (hd[1] + 12) + ' ' + (hd[0] + 24) + ' ' + (hd[1] + 20) + ' Q' + hd[0] + ' ' + (hd[1] + 36) + ' ' + (hd[0] - 20) + ' ' + (hd[1] + 22) + 'Z', '#1a0508');
        for (var hf = 0; hf < 4; hf++) s += PG([[hd[0] - 16 + hf * 11, hd[1] + 20], [hd[0] - 10 + hf * 11, hd[1] + 20], [hd[0] - 13 + hf * 11, hd[1] + 32]], '#f2ead2');
        s += flame(hd[0] + hd[2] * 30, hd[1] + 34, 20, hd[3], '#ffffff');
      });
      break; }
    case 'judge':
      s += H({ robe: true, head: 'mask', headC: lite(c1, 0.4), big: true, handL: [58, 196], handR: [262, 196],
        back: function (c) { return haloRays(160, 84, 80, c2, 14); },
        weapon: function (c) { var t = LN(58, 196, 58, 128, c2, 4) + LN(16, 140, 100, 140, c2, 4); t += chain(22, 140, 40, 176, 4, c2) + chain(94, 140, 76, 176, 4, c2); t += P('M16 176 Q58 202 100 176 L92 196 Q58 214 24 196Z', ctx.grad(lite(c2, 0.5), dark(c2, 0.4)), ' stroke="' + INK + '" stroke-width="2.4"'); return t + sword(c, 262, 200, 150, 30, '#faf8f3', c2); } });
      break;
    case 'seraph': case 'seraphboss':
      s += wing(ctx, 108, 128, 118, -1, lite(c1, 0.3), c2) + wing(ctx, 212, 128, 118, 1, lite(c1, 0.3), c2);
      s += wing(ctx, 104, 178, 96, -1, c1, dark(c2, 0.15)) + wing(ctx, 216, 178, 96, 1, c1, dark(c2, 0.15));
      s += wing(ctx, 108, 226, 72, -1, dark(c1, 0.15), c2) + wing(ctx, 212, 226, 72, 1, dark(c1, 0.15), c2);
      s += H({ big: body === 'seraphboss', head: 'mask', headC: lite(c1, 0.5), emblem: 'core', cloakC: dark(c1, 0.35),
        back: function (c) { return haloRays(160, 80, 76, c2, 16) + EL(160, 42, 52, 15, 'none', ' stroke="' + lite(c2, 0.5) + '" stroke-width="4"'); },
        weapon: function (c) { return sword(c, 260, 220, 168, 28, '#ffffff', c2) + shieldArt(c, 18, 168, 76, 112, c1, c2, 'sun'); } });
      break;
    case 'god': case 'king': {
      if (def.id !== 'crownless_god') {
        /* crown:false: r29GodEyes draws the reference flat gem band */
        s += H({ big: true, head: 'helm', crown: false, cloakC: body === 'king' ? '#4d1620' : dark(c1, 0.3), emblem: 'sun',
          back: function (c) { var t = haloRays(160, 92, 92, c2, 16); if (body === 'god') { t += EL(160, 58, 104, 30, 'none', ' stroke="' + c2 + '" stroke-width="3.4" stroke-dasharray="16 10" transform="rotate(-12 160 58)"'); } return t; },
          weapon: function (c) { return sword(c, 262, 228, 186, 22, '#faf8f3', c2) + shieldArt(c, 16, 176, 84, 122, c1, c2, 'sun'); },
          front: function (c) { return r29God(c); } }); s += r29GodEyes(ctx);
        break;
      }
      /* round34 Crownless God (blocks 22/23): tall looming dark-grey heavy
         armour, three-face barrel torso with one small gold orb, claw
         shards at the shoulders, grey shield with red rim + small gold
         sun, big silver sword, purple slit eyes, gem crown band. */
      var GRL = '#9aa1ab', GRM = '#4b5058', GRD = '#272b31', GRX = '#13161b';
      s += shadow(160, 308, 108);
      for (var ci3 = 0; ci3 < 4; ci3++) { /* claw shards behind shoulders */
        s += PG([[104, 104 + ci3 * 22], [42 - ci3 * 2, 120 + ci3 * 24], [102, 134 + ci3 * 22]],
          ctx.grad('#9a958a', GRD, 0.7, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
        s += PG([[216, 104 + ci3 * 22], [254 - ci3 * 2, 118 + ci3 * 23], [218, 134 + ci3 * 22]],
          ctx.grad('#8a8478', '#3d3a34', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
        s += LN(100, 112 + ci3 * 22, 56 - ci3 * 2, 124 + ci3 * 24, GRL, 2.2, 0.6);
      }
      /* heavy arms pulled in with the narrower torso, gauntlet orbs */
      [-1, 1].forEach(function (dir) {
        var sx3 = 160 + dir * 58, hx3 = 160 + dir * 82;
        s += P('M' + (sx3 - 19) + ' 126 L' + (sx3 + 19) + ' 126 L' + (hx3 + 16) + ' 212 L' + (hx3 - 18) + ' 212Z',
          ctx.grad(dir < 0 ? GRM : '#6d675c', GRX, 0.75, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
        s += PG([[sx3 - 16, 130], [sx3 - 4, 130], [hx3 - 6, 208], [hx3 - 15, 208]], GRL, ' opacity=".4"');
        s += PO('M' + (sx3 + 8) + ' 126 L' + (sx3 + 19) + ' 126 L' + (hx3 + 16) + ' 212 L' + (hx3 + 6) + ' 212Z', '#000000', 0.3);
        s += LN(sx3 - 17, 164, sx3 + 17, 164, GRX, 3, 0.85) + LN(sx3 - 15, 190, hx3 + 13, 190, GRX, 2.6, 0.7);
        s += CI(hx3, 222, 14, ctx.grad('#a84a3e', '#5d241e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"')
           + CI(hx3 - 4, 217, 4.4, '#e8a090', ' opacity=".85"');
      });
      /* narrowed tapered breastplate (x96..224, was 80..240):
         lit left / mid centre / shadow right, bold ink */
      s += P('M96 110 Q160 90 224 110 L216 202 Q160 222 104 202Z',
        ctx.grad('#5a616b', '#1d2127', 0.78, 1), ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
      s += PG([[102, 114], [144, 102], [140, 208], [108, 200]], '#d3dae3', ' opacity=".4"');
      s += PG([[144, 102], [178, 100], [176, 214], [140, 208]], GRL, ' opacity=".24"');
      s += PO('M188 102 Q210 104 224 110 L216 202 Q198 214 180 216 Q194 158 188 102Z', '#000000', 0.38);
      s += P('M104 114 Q160 100 216 114', 'none', ' stroke="#C69A50" stroke-width="3.4" fill="none" opacity=".9"');
      s += P('M106 150 Q134 170 160 157 Q186 170 214 150', 'none', ' stroke="' + GRX + '" stroke-width="3.4" fill="none" opacity=".9"');
      s += LN(160, 106, 160, 208, '#d8d2c2', 3, 0.6) + LN(142, 106, 142, 204, GRD, 2.4, 0.75) + LN(184, 104, 178, 212, GRX, 2.4, 0.75);
      s += CI(160, 160, 14, ctx.rad('#F4CE83', '#C69A50'), ' stroke="#7a4a12" stroke-width="2"')
         + CI(156, 156, 3.6, '#fff3c4', ' opacity=".95"');
      [[120, 126], [200, 126], [122, 192], [198, 192]].forEach(function (rv2) {
        s += CI(rv2[0], rv2[1], 5, '#C69A50', ' stroke="#7a4a12" stroke-width="1.4"');
      });
      /* narrow abdomen bands + maroon belt raised to y248, so the
         legs below read as full separated statue legs, not stubs */
      [204, 226].forEach(function (y3, k3) {
        s += RC(104 + k3 * 6, y3, 112 - k3 * 12, 20, ctx.grad(k3 ? '#6d675c' : GRM, '#35322c', 0.75, 1),
          ' stroke="' + INK + '" stroke-width="3.4" rx="7"');
        s += PG([[118 + k3 * 5, y3 + 3], [144, y3 + 3], [142, y3 + 17], [120 + k3 * 5, y3 + 17]], GRL, ' opacity=".35"');
        s += PO('M184 ' + y3 + ' L' + (208 - k3 * 5) + ' ' + y3 + ' L' + (208 - k3 * 5) + ' ' + (y3 + 20) + ' L182 ' + (y3 + 20) + 'Z', '#000000', 0.28);
        s += LN(160, y3 + 3, 160, y3 + 17, GRX, 2.6, 0.8);
      });
      s += RC(106, 248, 108, 15, ctx.grad('#7a1f2b', '#3d0f18', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.2" rx="5"')
         + CI(160, 255, 9, ctx.rad('#F4CE83', '#C69A50'), ' stroke="#7a4a12" stroke-width="1.8"');
      /* separated statue legs y263..311, gap at centre, red-brown
         knee discs, feet on the ground line */
      [128, 192].forEach(function (x3, k4) {
        s += PG([[x3 - 22, 263], [x3 + 22, 263], [x3 + 19, 288], [x3 - 19, 288]],
          ctx.grad(k4 ? GRM : '#8a8478', GRD, 0.75, 1), ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
        s += PG([[x3 - 18, 290], [x3 + 18, 290], [x3 + 21, 311], [x3 - 21, 311]],
          ctx.grad(k4 ? '#6d675c' : GRM, '#35322c', 0.75, 1), ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
        s += PG([[x3 - 15, 266], [x3 - 5, 266], [x3 - 6, 307], [x3 - 13, 307]], GRL, ' opacity=".35"');
        s += PO('M' + (x3 + 8) + ' 266 L' + (x3 + 19) + ' 266 L' + (x3 + 18) + ' 308 L' + (x3 + 7) + ' 308Z', '#000000', 0.3);
        s += CI(x3, 289, 12.5, ctx.grad('#a84a3e', '#5d241e', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"')
           + CI(x3 - 4, 284, 4.2, '#e8a090', ' opacity=".85"');
      });
      /* layered pauldrons over the shoulder joints */
      [-1, 1].forEach(function (dir) {
        var cx3 = 160 + dir * 63;
        s += P('M' + (cx3 - 37) + ' 130 Q' + (cx3 - 37) + ' 98 ' + cx3 + ' 96 Q' + (cx3 + 37) + ' 98 ' + (cx3 + 37) + ' 130 Q' + cx3 + ' 141 ' + (cx3 - 37) + ' 130Z',
          ctx.grad(dir < 0 ? '#6a717c' : '#565d66', '#23272e', 0.75, 1), ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
        s += PG([[cx3 - 33, 125], [cx3 - 14, 100], [cx3 - 5, 135], [cx3 - 29, 132]], '#d3dae3', ' opacity=".42"');
        s += PO('M' + (cx3 + 15) + ' 99 Q' + (cx3 + 37) + ' 101 ' + (cx3 + 37) + ' 130 Q' + (cx3 + 25) + ' 136 ' + (cx3 + 13) + ' 135Z', '#000000', 0.36);
        s += P('M' + (cx3 - 31) + ' 126 Q' + cx3 + ' 137 ' + (cx3 + 31) + ' 126', 'none', ' stroke="#C69A50" stroke-width="2.6" fill="none" opacity=".9"');
        s += CI(cx3, 113, 6, '#C69A50', ' stroke="#7a4a12" stroke-width="1.4"');
      });
      /* small grey shield left (76x108 at x6..82, y176..284) so torso
         and left leg show; sword diagonal from the right gauntlet */
      s += r42ShieldFace(ctx, 6, 176, 76, 108, '#7d848d', '#343a42', '#C69A50');
      s += sword(ctx, 240, 242, 158, 22, '#d6dce5', '#7a2e26');
      /* dark helm head under the gem crown band, purple slit eyes */
      s += P('M124 112 L122 76 Q122 50 160 48 Q198 50 198 76 L196 112 Q160 122 124 112Z',
        ctx.grad('#5f666f', '#22262d', 0.78, 1), ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
      s += PG([[132, 78], [146, 54], [150, 114], [134, 110]], GRL, ' opacity=".4"');
      s += PO('M176 54 Q192 60 192 76 L190 110 Q180 116 172 116 Q178 82 176 54Z', '#000000', 0.32);
      s += RC(133, 86, 54, 12, '#14101a', ' rx="6" stroke="' + INK + '" stroke-width="2"');
      s += EL(160, 92, 36, 11, '#b07fe8', ' opacity=".28"');
      s += P('M138 89 L156 94 L140 98Z', '#c99af2') + P('M182 89 L164 94 L180 98Z', '#c99af2');
      [146, 154, 162, 170].forEach(function (vx2) { s += LN(vx2, 103, vx2, 114, GRX, 3.2, 0.9); });
      /* tall narrow gold cone (reference) over a wide gem crown band:
         72 wide x 64 tall, so the in-frame cone reads taller than before */
      s += PG([[160, 2], [202, 70], [118, 70]], ctx.grad('#F4CE83', '#a8742a', 0.25, 1),
        ' stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"');
      s += PG([[160, 2], [160, 70], [118, 70]], '#fff3c4', ' opacity=".5"');
      s += PG([[160, 2], [202, 70], [160, 70]], '#5d3d0e', ' opacity=".38"');
      s += LN(160, 8, 160, 66, '#7a4a12', 2.6, 0.8) + r42SunFace(ctx, 160, 46, 13);
      s += RC(106, 64, 108, 18, ctx.grad('#6a717c', '#23272e', 0.7, 1),
        ' stroke="' + INK + '" stroke-width="3.6" rx="5"');
      s += LN(110, 68, 210, 68, '#F4CE83', 2.6, 0.9);
      ['#e88ab0', '#7fd4e8', '#F4CE83', '#b07fe8', '#e88ab0'].forEach(function (gc, gi2) {
        var gx2 = 124 + gi2 * 18;
        s += CI(gx2, 73, 9.5, ctx.rad(lite(gc, 0.55), dark(gc, 0.3)), ' stroke="' + INK + '" stroke-width="2.4"')
           + CI(gx2 - 2.6, 69.4, 2.2, '#ffffff', ' opacity=".95"');
      });
      /* R45 stone texture: pitted speckles + hairline cracks on the
         statue plates so the god reads as weathered stone, not plastic */
      for (var sp2 = 0; sp2 < 22; sp2++) {
        var sx2 = 114 + (sp2 % 6) * 18 + (sp2 > 11 ? 6 : 0),
            sy2 = 122 + Math.floor(sp2 / 6) * 30 + (sp2 % 3) * 6;
        s += EL(sx2, sy2, 3.4, 2.2, sp2 % 3 ? '#2e2a24' : '#d8d2c2', ' opacity=".45"');
      }
      s += P('M122 130 L136 160 L128 192 M200 126 L190 156 L202 188 M150 228 L160 246', 'none',
        ' stroke="#211d18" stroke-width="2.6" fill="none" opacity=".65" stroke-linecap="round"');
      /* chisel facets + warm left rim: carved stone, not flat fill */
      [[114, 142, 136, 136], [118, 186, 140, 180], [188, 138, 206, 144], [186, 190, 204, 184]].forEach(function (ch2) {
        s += LN(ch2[0], ch2[1], ch2[2], ch2[3], '#171310', 2.6, 0.6)
           + LN(ch2[0], ch2[1] + 3, ch2[2], ch2[3] + 3, '#e8e0cc', 1.8, 0.45);
      });
      s += P('M108 126 Q102 166 110 198', 'none',
          ' stroke="#F4CE83" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"');
      /* R71 weathered statue: chisel seams, patina pits, worn gold,
         scratched shield enamel and cone facet wear */
      [[112,132,138,126],[116,176,142,170],[184,132,208,138],[182,182,206,176],
       [70,116,94,110],[228,116,250,122],[116,272,138,268],[184,272,206,268]].forEach(function (cs) {
        s += LN(cs[0], cs[1], cs[2], cs[3], '#e8e0cc', 2, 0.42)
           + LN(cs[0] + 2, cs[1] + 5, cs[2] - 3, cs[3] + 5, '#100d0a', 2.2, 0.5);
      });
      for (var pp = 0; pp < 34; pp++) {
        var pxx = 104 + (pp % 8) * 16 + (pp > 23 ? 5 : 0),
            pyy = 118 + Math.floor(pp / 8) * 42 + (pp % 3) * 7;
        s += EL(pxx, pyy, 2.8 + (pp % 3), 1.7 + (pp % 2),
          pp % 4 === 0 ? '#8a6a4a' : (pp % 3 ? '#171310' : '#d8d2c2'),
          ' opacity="' + (pp % 4 === 0 ? '.5' : '.42') + '"');
      }
      s += P('M18 194 Q42 186 68 196 M22 258 Q44 268 64 254', 'none',
          ' stroke="#e8eef4" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"')
         + PG([[16,190],[38,184],[34,268],[20,244]], '#dfe7ee', ' opacity=".2"')
         + PG([[52,184],[72,192],[58,266],[42,276]], '#0d1117', ' opacity=".3"');
      s += LN(146, 58, 158, 16, '#fff3c4', 2.2, 0.72)
         + LN(176, 58, 164, 18, '#5d3d0e', 2.2, 0.62)
         + LN(136, 62, 150, 34, '#a8742a', 1.8, 0.55)
         + LN(186, 62, 172, 36, '#fff3c4', 1.8, 0.5);
      break; }
    case 'herald':
      s += H({ robe: true, head: 'hood', pauldrons: false,
        back: function (c) { var t = EL(160, 158, 128, 52, 'none', ' stroke="' + c2 + '" stroke-width="2.6" opacity=".85" transform="rotate(-16 160 158)"') + EL(160, 158, 112, 96, 'none', ' stroke="' + lite(c2, 0.35) + '" stroke-width="2" stroke-dasharray="7 8" opacity=".8"'); [[40, 110, 17, '#d98a94'], [282, 96, 14, '#d9c49a'], [52, 228, 12, '#62b879'], [272, 238, 19, '#ffd97a'], [160, 36, 11, '#b98fd4']].forEach(function (pl) { t += CI(pl[0], pl[1], pl[2], ctx.rad(lite(pl[3], 0.55), dark(pl[3], 0.4)), ' stroke="' + INK + '" stroke-width="2.2"') + EL(pl[0], pl[1], pl[2] * 1.7, pl[2] * 0.42, 'none', ' stroke="' + lite(pl[3], 0.5) + '" stroke-width="2.4" transform="rotate(-18 ' + pl[0] + ' ' + pl[1] + ')'); }); return t; },
        weapon: function (c) { return staffArt(c, 258, 110, 192, 5, '#742f3b', glow, 'astrolabe'); } });
      break;
    case 'shade':
      s += PO('M84 118 Q52 220 76 302 L124 302 Q104 214 116 128Z', c1, 0.45) + PO('M236 118 Q268 220 244 302 L196 302 Q216 214 204 128Z', c1, 0.45);
      s += H({ robe: true, head: 'hood', pauldrons: false, weapon: function (c) { return sword(c, 260, 214, 142, 36, '#f6f1e8', glow); },
        front: function (c) { return crystalCluster(c, 66, 150, 20, glow) + crystalCluster(c, 254, 138, 17, c2); } });
      break;
    case 'devastator': {
      s += shadow(160, 304, 100);
      for (var pl2 = 0; pl2 < 6; pl2++) { var pa = pl2 / 6 * Math.PI * 2 + 0.3; s += '<g transform="translate(' + f(160 + Math.cos(pa) * 96) + ' ' + f(164 + Math.sin(pa) * 92) + ') rotate(' + f(pa * 57 + 90) + ')">' + PG([[-30, 26], [0, -38], [30, 26], [12, 40], [-12, 40]], ctx.grad(lite(c1, 0.45), dark(c1, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"') + LN(0, -30, 0, 32, glow, 3, 0.9) + '</g>'; }
      s += armoredLegs(ctx, 160, 224, 78, c1, c2, true) + breastplate(ctx, 160, 116, 138, 112, c1, c2, 'core');
      s += pauldron(ctx, 82, 122, 58, -1, c1, c2) + pauldron(ctx, 238, 122, 58, 1, c1, c2);
      s += arm(ctx, 88, 152, 48, 244, c1, c2, true) + arm(ctx, 232, 152, 272, 244, c1, c2, true);
      s += CI(46, 256, 22, ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.6"') + CI(274, 256, 22, ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.6"');
      s += headArt(ctx, 160, 78, 42, 'helm', c1, c2, glow) + crystalCluster(ctx, 160, 30, 18, glow);
      break; }
    case 'heretic': {
      s += haloRays(160, 96, 104, c2, 18) + CI(160, 96, 72, 'none', ' stroke="' + c2 + '" stroke-width="4" opacity=".9"') + CI(160, 96, 56, 'none', ' stroke="' + lite(c2, 0.4) + '" stroke-width="2.6" stroke-dasharray="8 7"');
      s += H({ robe: true, head: 'mask', headC: c2, big: true, cloakC: '#4d2410',
        weapon: function (c) { return staffArt(c, 260, 106, 198, 5, '#5a3d24', glow, 'crystal') + flame(262, 62, 34, '#f08c2e', '#fff3c4'); },
        front: function (c) { var t = ''; for (var i = 0; i < 5; i++) t += flame(104 + i * 28, 292, 24, '#f08c2e', '#ffe9a8'); return t; } });
      break; }
    case 'architect': {
      for (var mi = 0; mi < 7; mi++) s += '<g transform="translate(' + (44 + mi * 38) + ' ' + (66 + (mi % 3) * 30) + ') rotate(' + (-24 + mi * 9) + ')">' + PG([[-16, 30], [0, -34], [16, 30]], ctx.grad('#f7edd2', '#ad5d6a', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".92"') + LN(0, -28, 0, 24, '#ffffff', 2, 0.8) + '</g>';
      s += H({ robe: true, head: 'mask', headC: '#f1e9db', big: true, pauldrons: false,
        back: function (c) { return runeCircle(160, 158, 112, c2, 0.55) + PG([[160, 34], [268, 238], [52, 238]], 'none', ' stroke="' + c2 + '" stroke-width="2.2" opacity=".6"'); },
        weapon: function (c) { return staffArt(c, 258, 108, 196, 5, '#c8b38f', glow, 'astrolabe'); } });
      break; }
    case 'mother': {
      s += tentacle(104, 210, 92, -1, dark(c1, 0.15), glow) + tentacle(216, 210, 92, 1, dark(c1, 0.15), glow) + tentacle(110, 140, 78, -1, c1, glow) + tentacle(210, 140, 78, 1, c1, glow) + tentacle(128, 262, 70, -1, dark(c1, 0.3), glow) + tentacle(192, 262, 70, 1, dark(c1, 0.3), glow);
      s += EL(160, 168, 96, 104, ctx.grad(lite(c1, 0.42), dark(c1, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="3.2"');
      s += PO('M196 76 Q254 116 250 190 Q244 252 188 268 Q214 172 196 76Z', '#ffffff', 0.16);
      for (var vn = 0; vn < 8; vn++) { var va = vn / 8 * Math.PI * 2; s += P('M160 168 Q' + (160 + Math.cos(va) * 58) + ' ' + (168 + Math.sin(va) * 62) + ' ' + (160 + Math.cos(va + 0.4) * 92) + ' ' + (168 + Math.sin(va + 0.4) * 98), 'none', ' stroke="' + glow + '" stroke-width="2.6" fill="none" opacity=".8"'); }
      s += CI(160, 168, 46, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="3"') + runeCircle(160, 168, 64, glow, 0.9);
      s += eyesGlow(160, 104, 26, '#ffffff', 5.4) + eyesGlow(160, 84, 13, lite(glow, 0.5), 3.8);
      for (var cr = 0; cr < 8; cr++) s += crystal(ctx, 64 + cr * 27, 52 + (cr % 3) * 14, 14, glow, cr * 22 - 60);
      s += sparkles(ctx, 24, 30, 272, 270, 24, [lite(glow, 0.55), '#ffffff'], 4);
      break; }
    case 'nameless': {
      s += cloak(ctx, 160, 104, 176, 198, '#170a0e', c2);
      s += robeBody(ctx, 160, 118, 132, 182, c1, c2, true);
      s += arm(ctx, 98, 150, 56, 238, c1, c2, false) + arm(ctx, 222, 150, 264, 230, c1, c2, false);
      [[66, 120, 34, -14], [254, 108, 38, 12], [52, 216, 30, 10], [268, 212, 32, -10], [160, 262, 36, 0]].forEach(function (mk) {
        s += '<g transform="translate(' + mk[0] + ' ' + mk[1] + ') rotate(' + mk[3] + ')">' + P('M' + (-mk[2] * 0.5) + ' ' + (-mk[2] * 0.55) + ' Q0 ' + (-mk[2] * 0.95) + ' ' + mk[2] * 0.5 + ' ' + (-mk[2] * 0.55) + ' L' + mk[2] * 0.42 + ' ' + mk[2] * 0.3 + ' L0 ' + mk[2] * 0.88 + ' L' + (-mk[2] * 0.42) + ' ' + mk[2] * 0.3 + 'Z', ctx.grad('#f2ead2', '#8d7c58', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"') + EL(-mk[2] * 0.2, -mk[2] * 0.08, mk[2] * 0.13, mk[2] * 0.07, '#0c0406') + EL(mk[2] * 0.2, -mk[2] * 0.08, mk[2] * 0.13, mk[2] * 0.07, '#0c0406') + LN(0, -mk[2] * 0.66, 0, mk[2] * 0.6, '#6d5836', 2) + '</g>';
      });
      for (var pg = 0; pg < 6; pg++) s += '<g transform="translate(' + (44 + pg * 46) + ' ' + (58 + (pg % 3) * 26) + ') rotate(' + (-26 + pg * 11) + ')">' + RC(-16, -22, 32, 44, ctx.grad('#f4e8c8', '#a98f5c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2" rx="2"') + LN(-10, -12, 10, -12, '#6d5836', 2) + LN(-10, -2, 8, -2, '#6d5836', 2) + LN(-10, 8, 4, 8, '#6d5836', 2) + '</g>';
      s += headArt(ctx, 160, 84, 46, 'mask', '#f2ead2', c2, glow);
      s += EL(160, 300, 104, 18, 'none', ' stroke="' + glow + '" stroke-width="3" stroke-dasharray="9 7" opacity=".9"');
      break; }
    case 'requiem': {
      s += wing(ctx, 104, 132, 122, -1, '#f3ede1', c2) + wing(ctx, 216, 132, 122, 1, '#f3ede1', c2);
      s += EL(160, 150, 134, 56, 'none', ' stroke="' + c2 + '" stroke-width="3" opacity=".9" transform="rotate(-16 160 150)"') + EL(160, 150, 122, 104, 'none', ' stroke="' + lite(c2, 0.35) + '" stroke-width="2.4" stroke-dasharray="12 9" opacity=".85"') + EL(160, 150, 60, 132, 'none', ' stroke="' + glow + '" stroke-width="2.2" opacity=".8" transform="rotate(20 160 150)"');
      for (var ob = 0; ob < 7; ob++) { var oa = ob / 7 * Math.PI * 2; s += crystal(ctx, 160 + Math.cos(oa) * 126, 150 + Math.sin(oa) * 98, 14, ob % 2 ? glow : c2, ob * 30); }
      s += H({ big: true, head: 'mask', headC: '#faf8f3', emblem: 'core', cloakC: '#2e131b',
        back: function (c) { return haloRays(160, 84, 84, c2, 18); },
        weapon: function (c) { return sword(c, 264, 232, 192, 24, '#ffffff', c2) + shieldArt(c, 14, 172, 82, 120, c1, c2, 'sun'); } });
      s += CI(160, 78, 17, '#0e0508', ' stroke="' + lite(c2, 0.6) + '" stroke-width="3.4"') + rays(160, 78, 19, 30, 12, lite(c2, 0.6), 0.9);
      s += crownArt(ctx, 160, 30, 92, c2, [glow, '#e05a6b', '#d9c49a'], true);
      break; }
    default: /* knight */
      s += H({ head: 'helm', cloakC: dark(c1, 0.35), weapon: function (c) { return sword(c, 260, 222, 156, 30, '#f3ede1', c2) + shieldArt(c, 22, 168, 84, 124, c1, c2, 'sun'); },
        front: function (c) { return LN(196, 140, 214, 178, INK, 2.6, 0.7) + LN(214, 178, 202, 214, INK, 2.6, 0.7); } });
  }
  s += e11Detail(ctx, body, c1, c2, glow);
  s += e11Phase(ctx, phase, body, c2, glow, !!opts.boss);
  /* hostile finish on every enemy: battle damage cracks, ember motes,
     dark hem — cracks/hem skipped for beast/god so the plain shield
     faces, statue torso and white claw tips stay clean (blocks
     18/22/29); their own aligned ground ellipses replace the hem */
  if (body !== 'beast' && body !== 'god') {
    s += P('M96 118 L122 168 L104 214 M226 104 L206 156 L228 198 M150 246 L172 282', 'none', ' stroke="#13060a" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"');
    s += EL(160, 306, 118, 15, '#0b0306', ' opacity=".5"');
  }
  for (var em = 0; em < 10; em++) s += CI(52 + ctx.r() * 216, 236 + ctx.r() * 66, 1.8 + ctx.r() * 2.6, em % 2 ? '#ff7a3a' : '#ff4a3a', ' opacity=".85"');
  if (opts.boss) {
    /* bosses loom a full size larger, crowned by a spiked ember halo */
    var halo = rays(160, 148, 118, phase >= 3 ? 160 : 152, phase >= 3 ? 26 : 18, phase >= 2 ? '#ff7a3a' : '#d84a2e', phase >= 3 ? 0.5 : 0.34) +
      CI(160, 148, 126, 'none', ' stroke="#d9a84f" stroke-width="' + (phase >= 3 ? 4.4 : 3) + '" stroke-dasharray="' + (phase >= 3 ? '18 10 6 14' : '10 12') + '" opacity=".9"') +
      CI(160, 148, 116, 'none', ' stroke="#f2ead2" stroke-width="2" stroke-dasharray="3 8" opacity=".75"');
    halo = '<g>' + (artGate().motion
      ? '<animateTransform attributeName="transform" type="rotate" '
        + smilSteps(72, function (t) { return Math.round(t * 360) + ' 160 148'; })
        + ' dur="' + (phase >= 3 ? 40 : 54) + 's" begin="-' + (hash(def.id || body) % 47) / 10 + 's" repeatCount="indefinite"/>'
      : '') + halo + '</g>';
    s = halo + '<g transform="translate(160 318) scale(' + (phase >= 3 ? 1.14 : phase >= 2 ? 1.115 : 1.09) + ') translate(-160 -318)">' + s + '</g>';
    s += sparkles(ctx, 18, 18, 284, 284, 16, [lite(glow, 0.55), '#f09030'], 4.2);
  }
  return boldInk(ctx.svg('0 0 320 320', entityLayers('enemy' + (def.id || body) + phase, s + r55Brush(160, 178, 110, 132, hash((def.id || body) + phase), glow), { cx: 160, cy: 158, feetY: 308, rx: 112, w: 320, h: 320, dir: -1 }, opts.state, glow), null, specAttr(opts.boss ? 'boss' : (def.tier === 'elite' ? 'elite' : 'enemy')) + ' class="ar-entity ar-enemy"'));
}

/* ---------- round11 s11: three-layer depth, ivory/gold share, faceted gems ----------
   Palette discipline: wine red + molten gold + ivory + coffee/red-brown,
   emerald and violet only as jewel accents. No blue, no cyan. */
var s11IVORY = '#f3e5c3', s11GOLD = '#d09050', s11GOLDL = '#f0d070',
  s11EMERALD = '#507030', s11VIOLET = '#9864bd', s11RUBY = '#b03030',
  s11COFFEE = '#2a1810', s11REDBROWN = '#5d3428';
var GEM = ['#ff7a1a', '#ffd23e', '#e02030', '#ff9a2e', '#28a745', '#8a3ffc', '#ffe066', '#2e9e6b'];
function s11Gem(ctx, x, y, s, c, ang) {
  /* faceted cut gem: dark thickness offset, table facet, side facets, glint */
  var g = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (ang || 0) + ')">';
  g += PG([[3, -s + 4], [s * 0.72 + 3, -s * 0.2 + 4], [3, s + 4], [-s * 0.72 + 3, -s * 0.2 + 4]], '#12060a', ' opacity=".55"');
  g += PG([[0, -s], [s * 0.72, -s * 0.2], [0, s], [-s * 0.72, -s * 0.2]], mix(c, '#3d1420', 0.18), ' stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"');
  g += PG([[0, -s], [s * 0.72, -s * 0.2], [0, -s * 0.08]], lite(c, 0.68), ' opacity=".85"');
  g += PG([[0, -s], [-s * 0.72, -s * 0.2], [0, -s * 0.08]], lite(c, 0.3), ' opacity=".8"');
  g += PG([[0, s], [s * 0.72, -s * 0.2], [0, -s * 0.08]], dark(c, 0.28), ' opacity=".75"');
  g += LN(-s * 0.72, -s * 0.2, s * 0.72, -s * 0.2, lite(c, 0.75), 1.6, 0.9);
  g += ST(-s * 0.22, -s * 0.42, s * 0.3, '#ffffff', 0.95);
  return g + '</g>';
}
function s11GemRing(ctx, cx, cy, r, n, s) {
  var cols = [s11EMERALD, s11VIOLET, s11RUBY, s11GOLDL], out = '';
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 - Math.PI / 2, gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r;
    out += PG([[gx, gy - s], [gx + s * 0.7, gy], [gx, gy + s], [gx - s * 0.7, gy]], cols[i % 4], ' stroke="' + INK + '" stroke-width="1.6"') +
      PG([[gx, gy - s], [gx + s * 0.7, gy], [gx, gy]], '#ffffff', ' opacity=".55"'); }
  return out;
}
function s11Phase(ctx, x, y, r, c, ph) {
  /* moon phase disc: ivory body, coffee shadow bite whose offset encodes phase */
  var s = CI(x, y, r, ctx.rad('#ffffff', mix(c, s11IVORY, 0.4)), ' stroke="' + INK + '" stroke-width="2.2"');
  if (ph !== 2) s += CI(x + (ph - 2) * r * 0.34, y - r * 0.08, r * 0.88, s11COFFEE, ' opacity=".88"');
  s += CI(x - r * 0.3, y + r * 0.28, r * 0.16, mix(c, '#ffffff', 0.35), ' opacity=".7"');
  return s;
}
function s11Ghost(ctx, x, y, s, c, flip) {
  var d = flip ? -1 : 1;
  var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + d + ' 1)" opacity=".82">';
  out += P('M0 ' + (-s) + ' Q' + s * 0.62 + ' ' + (-s * 0.72) + ' ' + s * 0.52 + ' ' + s * 0.86 + ' L' + s * 0.2 + ' ' + s * 0.66 + ' L0 ' + s * 0.92 + ' L' + (-s * 0.24) + ' ' + s * 0.66 + ' L' + (-s * 0.54) + ' ' + s * 0.86 + ' Q' + (-s * 0.64) + ' ' + (-s * 0.7) + ' 0 ' + (-s) + 'Z',
    ctx.grad(lite(c, 0.55), dark(c, 0.3), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  out += EL(0, -s * 0.48, s * 0.3, s * 0.38, '#170b10') + eyesGlow(0, -s * 0.5, s * 0.14, lite(c, 0.7), s * 0.05);
  out += P('M' + s * 0.34 + ' ' + (-s * 0.1) + ' Q' + s * 0.86 + ' ' + s * 0.12 + ' ' + s * 0.92 + ' ' + s * 0.5, 'none', ' stroke="' + lite(c, 0.4) + '" stroke-width="' + s * 0.16 + '" fill="none" stroke-linecap="round" opacity=".85"');
  return out + '</g>';
}
function s11ShardBurst(ctx, cx, cy, r, c, n) {
  var out = '';
  for (var i = 0; i < n; i++) {
    var a = ctx.r() * Math.PI * 2, d = r * (0.45 + ctx.r() * 0.75), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.72, s = 5 + ctx.r() * 11;
    out += PG([[x, y - s], [x + s * 0.55, y + s * 0.6], [x - s * 0.5, y + s * 0.45]], i % 3 ? lite(c, 0.28) : s11IVORY, ' stroke="' + INK + '" stroke-width="1.6" opacity=".95"');
  }
  return out;
}
function s11Beams(ctx, cx, cy, c, n) {
  var out = '';
  for (var i = 0; i < n; i++) {
    var tx = 26 + i * (248 / Math.max(1, n - 1 || 1)), bx = cx + (i - (n - 1) / 2) * 34;
    out += PG([[tx - 13, -4], [tx + 13, -4], [bx + 9, cy], [bx - 9, cy]], c, ' opacity=".2"');
    out += PG([[tx - 5, -4], [tx + 5, -4], [bx + 3.4, cy], [bx - 3.4, cy]], '#fff3c4', ' opacity=".5"');
    out += ST(bx, cy, 11, '#ffffff', 0.95);
  }
  return out;
}
function s11Ripples(cx, cy, c, n) {
  var out = '';
  for (var i = 0; i < n; i++) out += EL(cx, cy, 26 + i * 30, 12 + i * 15, 'none', ' stroke="' + (i % 2 ? lite(c, 0.45) : c) + '" stroke-width="' + (4.4 - i * 0.6) + '" opacity="' + (0.9 - i * 0.16) + '"');
  return out;
}
function s11Animal(ctx, x, y, s, c, kind) {
  /* spirit deer / fox silhouette with glowing antlers or tail */
  var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">';
  if (kind === 'fox') {
    out += P('M' + (-s * 0.9) + ' ' + s * 0.3 + ' Q' + (-s * 0.2) + ' ' + (-s * 0.34) + ' ' + s * 0.42 + ' ' + (-s * 0.3) + ' L' + s * 0.86 + ' ' + (-s * 0.52) + ' L' + s * 0.98 + ' ' + (-s * 0.08) + ' L' + s * 0.6 + ' ' + s * 0.08 + ' L' + s * 0.66 + ' ' + s * 0.78 + ' L' + s * 0.42 + ' ' + s * 0.78 + ' L' + s * 0.3 + ' ' + s * 0.34 + ' L' + (-s * 0.3) + ' ' + s * 0.36 + ' L' + (-s * 0.42) + ' ' + s * 0.8 + ' L' + (-s * 0.66) + ' ' + s * 0.8 + 'Z',
      ctx.grad(lite(c, 0.4), dark(c, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    out += PG([[s * 0.44, -s * 0.3], [s * 0.52, -s * 0.78], [s * 0.7, -s * 0.34]], dark(c, 0.2), ' stroke="' + INK + '" stroke-width="2"');
    out += P('M' + (-s * 0.86) + ' ' + s * 0.26 + ' Q' + (-s * 1.5) + ' ' + (-s * 0.5) + ' ' + (-s * 0.62) + ' ' + (-s * 0.66) + ' Q' + (-s * 0.94) + ' ' + (-s * 0.05) + ' ' + (-s * 0.6) + ' ' + s * 0.3 + 'Z',
      ctx.grad(lite(c, 0.55), dark(c, 0.35), 0.6, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    out += CI(s * 0.72, -s * 0.26, s * 0.07, '#ffffff');
  } else {
    out += P('M' + (-s * 0.78) + ' ' + s * 0.1 + ' Q' + (-s * 0.1) + ' ' + (-s * 0.42) + ' ' + s * 0.5 + ' ' + (-s * 0.36) + ' L' + s * 0.72 + ' ' + (-s * 0.92) + ' L' + s * 1.02 + ' ' + (-s * 0.78) + ' L' + s * 0.82 + ' ' + (-s * 0.5) + ' L' + s * 0.62 + ' ' + (-s * 0.1) + ' L' + s * 0.7 + ' ' + s * 0.86 + ' L' + s * 0.46 + ' ' + s * 0.86 + ' L' + s * 0.34 + ' ' + s * 0.28 + ' L' + (-s * 0.42) + ' ' + s * 0.3 + ' L' + (-s * 0.56) + ' ' + s * 0.86 + ' L' + (-s * 0.8) + ' ' + s * 0.86 + 'Z',
      ctx.grad(lite(c, 0.42), dark(c, 0.52), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    for (var i = 0; i < 3; i++) out += P('M' + s * (0.66 + i * 0.1) + ' ' + (-s * 0.9) + ' Q' + s * (0.5 + i * 0.22) + ' ' + (-s * 1.34) + ' ' + s * (0.34 + i * 0.3) + ' ' + (-s * 1.5), 'none', ' stroke="' + s11GOLDL + '" stroke-width="3" fill="none" stroke-linecap="round"');
    out += CI(s * 0.8, -s * 0.72, s * 0.07, '#ffffff') + s11Gem(ctx, -s * 0.1, -s * 0.05, s * 0.2, s11EMERALD, 0);
  }
  return out + '</g>';
}
function s11Hand(ctx, x, y, s, c, dir) {
  var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + dir + ' 1)">';
  out += P('M' + (-s * 0.3) + ' ' + s + ' L' + (-s * 0.34) + ' ' + s * 0.1 + ' Q' + (-s * 0.4) + ' ' + (-s * 0.4) + ' ' + (-s * 0.12) + ' ' + (-s * 0.44) + ' L' + (-s * 0.08) + ' ' + (-s * 0.92) + ' L' + s * 0.1 + ' ' + (-s * 0.92) + ' L' + s * 0.14 + ' ' + (-s * 0.46) + ' L' + s * 0.3 + ' ' + (-s * 0.84) + ' L' + s * 0.46 + ' ' + (-s * 0.78) + ' L' + s * 0.4 + ' ' + (-s * 0.3) + ' Q' + s * 0.72 + ' ' + (-s * 0.34) + ' ' + s * 0.66 + ' ' + s * 0.06 + ' L' + s * 0.4 + ' ' + s + 'Z',
    ctx.grad(lite(c, 0.45), dark(c, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"');
  out += s11Gem(ctx, s * 0.08, s * 0.28, s * 0.24, s11VIOLET, 0);
  return out + '</g>';
}
function s11StatueMini(ctx, x, y, s, c) {
  var out = RC(x - s * 0.42, y + s * 0.72, s * 0.84, s * 0.2, mix(c, s11IVORY, 0.3), ' stroke="' + INK + '" stroke-width="2.2"');
  out += cloak(ctx, x, y - s * 0.42, s * 0.86, s * 1.16, mix(c, s11IVORY, 0.22), s11GOLD);
  out += headArt(ctx, x, y - s * 0.62, s * 0.3, 'hood', mix(c, s11IVORY, 0.3), s11GOLD, lite(c, 0.6));
  return out;
}
function s11Pages(ctx, cx, cy, pal, n) {
  var out = '';
  for (var i = 0; i < n; i++) {
    var x = cx + (i - (n - 1) / 2) * 52, y = cy - Math.abs(i - (n - 1) / 2) * -14 + (i % 2) * 18;
    out += '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (i * 17 - 26) + ')">';
    out += RC(-19, -27, 38, 54, '#f7edd2', ' stroke="' + INK + '" stroke-width="2.2" rx="3"');
    for (var l = 0; l < 4; l++) out += LN(-12, -14 + l * 11, 12 - (l % 2) * 6, -14 + l * 11, '#7d5a34', 2.2, 0.85);
    out += ST(0, 17, 6, pal[0], 0.95) + '</g>';
    if (i < n - 1) out += P('M' + (x + 20) + ' ' + y + ' Q' + (x + 27) + ' ' + (y - 22) + ' ' + (x + 34) + ' ' + (y + (i % 2 ? -8 : 10)), 'none', ' stroke="' + pal[1] + '" stroke-width="2.2" fill="none" opacity=".9"');
  }
  return out;
}
/* --- scene depth layers --- */
function s11FarSkyline(ctx, cfg, chapterIdx, bossBool) {
  /* FAR layer: coffee ridge, ivory landmark towers with gold roofs and jewel
     windows, and a winding gold pilgrim route (reads as map route / shop road) */
  var s = P('M0 470 L70 388 L168 436 L286 372 L420 434 L556 382 L700 436 L838 376 L972 434 L1096 390 L1200 432 L1200 470Z',
    mix(cfg.far, '#2a1830', 0.3), ' opacity=".92"');
  var towers = [[118, 332], [322, 272], [884, 282], [1086, 342], [600, 196]];
  towers.forEach(function (t, i) {
    var x = t[0], top = 470 - t[1], w = i === 4 ? 52 : 62;
    s += RC(x - w / 2, top + 44, w, t[1] - 44, mix(s11IVORY, cfg.stone, 0.45), ' stroke="' + INK + '" stroke-width="2.6" opacity=".96"');
    s += PG([[x - w / 2 - 9, top + 48], [x, top], [x + w / 2 + 9, top + 48]], mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.6"');
    s += LN(x - w / 2 + 7, top + 54, x - w / 2 + 7, 462, '#ffffff', 3.4, 0.5);
    for (var wy = 0; wy < 4; wy++) for (var wx = 0; wx < 2; wx++)
      s += RC(x - w / 2 + 11 + wx * (w - 30), top + 66 + wy * 42, 13, 20,
        [s11GOLDL, s11EMERALD, s11VIOLET, cfg.glow][(wy + wx + i) % 4], ' stroke="' + INK + '" stroke-width="1.6" opacity=".95"');
    s += s11Gem(ctx, x, top - 6, 10, [s11EMERALD, s11VIOLET, s11RUBY][i % 3], 0);
  });
  for (var i2 = 0; i2 < 14; i2++) { var sx = 24 + i2 * 86; s += PG([[sx, 470], [sx + 17, 470 - 74 - (i2 % 4) * 26], [sx + 34, 470]], mix(cfg.far, '#2a1830', 0.35), ' opacity=".9"'); }
  /* gold route with ivory waystones across the horizon */
  s += P('M-10 460 Q190 428 398 452 Q600 474 806 448 Q1010 424 1210 454', 'none', ' stroke="' + s11GOLD + '" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"');
  s += P('M-10 460 Q190 428 398 452 Q600 474 806 448 Q1010 424 1210 454', 'none', ' stroke="' + s11GOLDL + '" stroke-width="3" fill="none" opacity=".95" stroke-dasharray="14 10" stroke-linecap="round"');
  for (var ws = 0; ws < 9; ws++) { var wx2 = 70 + ws * 132, wy2 = 452 + Math.sin(ws * 1.35) * 12; s += CI(wx2, wy2, 6.5, s11IVORY, ' stroke="' + s11GOLD + '" stroke-width="2.6"') + ST(wx2, wy2, 3.4, s11GOLD, 0.95); }
  if (bossBool) s += haloRays(600, 210, 120, s11GOLD, 18);
  return s;
}
function s11Volumetric(ctx, cfg, chapterIdx, bossBool) {
  /* window light: layered ivory-gold shafts from side windows and the rose,
     dust motes inside the shafts. Centre stays low-opacity so battle
     subjects and the cover title are never washed out. */
  var s = '';
  var beams = [
    [[66, 250], [124, 250], [470, 470], [300, 470], 0.13],
    [[1076, 250], [1134, 250], [900, 470], [730, 470], 0.13],
    [[356, 250], [430, 250], [610, 470], [470, 470], 0.09],
    [[770, 250], [844, 250], [730, 470], [600, 470], 0.09],
    [[566, 150], [634, 150], [676, 470], [524, 470], 0.07]
  ];
  beams.forEach(function (b) {
    s += PG([b[0], b[1], b[2], b[3]], '#f0b568', ' opacity="' + b[4] + '"');
    var mx1 = (b[0][0] + b[1][0]) / 2, mx2 = (b[3][0] + b[2][0]) / 2;
    s += PG([[mx1 - 14, b[0][1]], [mx1 + 14, b[0][1]], [mx2 + 34, 470], [mx2 - 34, 470]], '#ffffff', ' opacity="' + (b[4] * 0.75) + '"');
    s += LN(b[0][0], b[0][1], b[3][0], 470, s11GOLDL, 2.4, 0.4) + LN(b[1][0], b[1][1], b[2][0], 470, s11GOLDL, 2.4, 0.4);
    for (var d = 0; d < 7; d++) { var t = ctx.r(), px = mx1 + (mx2 - mx1) * t + (ctx.r() - 0.5) * 70, py = b[0][1] + (470 - b[0][1]) * t; s += CI(px, py, 1.6 + ctx.r() * 2.6, '#fff6da', ' opacity="' + (0.35 + ctx.r() * 0.55) + '"'); }
  });
  return s;
}
function s11LightPools(ctx, cfg) {
  var s = '';
  [[385, 512, 150], [815, 512, 150], [600, 540, 190], [150, 560, 110], [1050, 560, 110]].forEach(function (p, i) {
    s += EL(p[0], p[1], p[2], p[2] * 0.17, '#f09030', ' opacity=".14"');
    s += EL(p[0], p[1], p[2] * 0.58, p[2] * 0.1, '#f0d070', ' opacity=".16"');
    s += s11Gem(ctx, p[0] - p[2] * 0.4, p[1] + 8, 8, i % 2 ? s11VIOLET : s11EMERALD, 12);
    s += s11Gem(ctx, p[0] + p[2] * 0.42, p[1] + 4, 7, i % 2 ? s11EMERALD : s11RUBY, -10);
  });
  return s;
}
function s11Foreground(ctx, cfg, chapterIdx, bossBool) {
  /* FOREGROUND occlusion silhouettes: side pillars, top-corner banners and
     chains, bottom-corner rubble. Strictly x<150 / x>1050 or y>585, so the
     battle subjects and cover centre are never covered. */
  var s = '', sil = '#170c08';
  [-1, 1].forEach(function (dir) {
    var x0 = dir < 0 ? 0 : 1200, xi = dir < 0 ? 96 : 1104;
    s += PG([[x0, 620], [x0, 236], [xi - dir * 22, 196], [xi, 268], [xi - dir * 10, 620]], '#241309', ' stroke="' + INK + '" stroke-width="3"');
    s += LN(xi, 268, xi - dir * 10, 616, s11GOLD, 5, 0.9);
    s += LN(xi - dir * 13, 276, xi - dir * 22, 610, s11IVORY, 2.4, 0.65);
    s += RC(dir < 0 ? 0 : 1100, 196, 100, 34, mix(s11GOLD, '#80552c', 0.25), ' stroke="' + INK + '" stroke-width="2.8"');
    s += RC(dir < 0 ? 0 : 1108, 540, 92, 30, mix(cfg.stone, '#492413', 0.3), ' stroke="' + INK + '" stroke-width="2.6"');
    for (var gi = 0; gi < 4; gi++) s += s11Gem(ctx, (dir < 0 ? 48 : 1152), 300 + gi * 62, 11, [s11EMERALD, s11VIOLET, s11RUBY, s11GOLDL][gi], gi * 18);
    /* hanging banner + chain from the top corner */
    s += chain(x0 + dir * -6, 0, xi + dir * 66, 96, 26, dark(s11GOLD, 0.15));
    s += bannerArt(ctx, dir < 0 ? 18 : 1126, 0, 56, 132, cfg.banner, s11GOLD);
    /* bottom rubble, branches, crystals */
    s += crystalCluster(ctx, dir < 0 ? 66 : 1136, 600, 46, chapterIdx === 2 ? s11VIOLET : s11GOLD);
    s += branch(ctx, dir < 0 ? 8 : 1194, 620, 168, dir * -24, sil, dark(cfg.accent, 0.1));
    for (var rb = 0; rb < 4; rb++) s += PG([[x0 + dir * rb * 30, 620], [x0 + dir * (16 + rb * 30), 588 - rb * 7], [x0 + dir * (34 + rb * 30), 620]], '#241309', ' stroke="' + INK + '" stroke-width="2"');
    if (chapterIdx === 1) s += PG([[xi - dir * 4, 330], [xi + dir * 44, 392], [xi - dir * 8, 452]], mix(s11IVORY, cfg.accent, 0.35), ' stroke="' + s11GOLD + '" stroke-width="3" opacity=".92"');
    if (chapterIdx === 2) s += tentacle(xi - dir * 6, 470, 118, dir, '#1d0d14', s11VIOLET);
    if (chapterIdx === 3) s += s11StatueMini(ctx, dir < 0 ? 52 : 1148, 428, 74, cfg.stone);
    if (bossBool) {
      s += crownArt(ctx, dir < 0 ? 50 : 1150, 168, 84, s11GOLD, [s11RUBY, s11EMERALD, s11VIOLET], chapterIdx % 2 === 0);
      s += chain(x0, 60, xi + dir * 130, 150, 34, dark(s11GOLD, 0.1));
    }
  });
  for (var cb = 0; cb < 7; cb++) s += PG([[430 + cb * 56, 620], [456 + cb * 56, 600 - (cb % 3) * 5], [484 + cb * 56, 620]], '#20120b', ' opacity=".92"');
  return s;
}
/* --- card layers --- */
function s11SubjectFinish(ctx, kind, cx, cy, s, pal, card) {
  var out = EL(cx, cy + s * 0.86, s * 0.62, s * 0.13, '#000000', ' opacity=".42"');
  out += s11Gem(ctx, cx - s * 0.78, cy - s * 0.62, s * 0.13, s11EMERALD, -14);
  out += s11Gem(ctx, cx + s * 0.8, cy - s * 0.5, s * 0.11, s11VIOLET, 16);
  out += ST(cx + s * 0.62, cy + s * 0.58, s * 0.14, '#ffffff', 0.92);
  if (kind === 'sword' || kind === 'gauntlet') out += LN(cx - s * 0.7, cy + s * 0.7, cx + s * 0.72, cy - s * 0.66, pal[1], 3, 0.55);
  if (kind === 'shield' || kind === 'fortress') out += ringTicks(cx, cy, s * 0.92, 18, s11GOLDL, 7, 2.6, 0.8);
  return out;
}
function s11CardPanel(ctx, card, pal, h) {
  /* ivory panel whose silhouette follows card type; thick gold border */
  var type = card.type || 'skill', x = 74, y = 12, w = 152, hh = 184;
  var ivory = ctx.grad('#ffe9b8', mix(s11GOLD, pal[0], 0.3), 0.72, 1);
  var inner = ctx.grad(mix(pal[2], '#5c2b1b', 0.5), '#1d140a', 0.6, 1);
  var s = '';
  function arch(px, py, pw, ph, point) {
    return 'M' + px + ' ' + (py + ph) + ' L' + px + ' ' + (py + ph * 0.34) + ' Q' + px + ' ' + (py + (point ? ph * 0.1 : 0)) + ' ' + (px + pw / 2) + ' ' + py +
      ' Q' + (px + pw) + ' ' + (py + (point ? ph * 0.1 : 0)) + ' ' + (px + pw) + ' ' + (py + ph * 0.34) + ' L' + (px + pw) + ' ' + (py + ph) + 'Z';
  }
  if (type === 'ritual' || type === 'power') {
    s += CI(150, 104, 94, ivory, ' stroke="' + s11GOLD + '" stroke-width="7"');
    s += CI(150, 104, 80, inner, ' stroke="' + s11GOLDL + '" stroke-width="3"');
    s += runeCircle(150, 104, 87, s11GOLD, 0.85);
  } else if (type === 'status' || type === 'curse') {
    s += P(arch(x, y, w, hh, false), ivory, ' stroke="' + s11GOLD + '" stroke-width="6"');
    s += P(arch(x + 13, y + 13, w - 26, hh - 24, false), inner, ' stroke="' + pal[0] + '" stroke-width="2.6"');
    s += P('M104 22 L128 66 L112 108 L140 156', 'none', ' stroke="#170c08" stroke-width="4" fill="none" opacity=".85"');
    s += P('M206 30 L188 78 L208 124', 'none', ' stroke="#170c08" stroke-width="3.4" fill="none" opacity=".8"');
  } else {
    s += P(arch(x, y, w, hh, type === 'attack'), ivory, ' stroke="' + s11GOLD + '" stroke-width="7"');
    s += P(arch(x + 13, y + 13, w - 26, hh - 24, type === 'attack'), inner, ' stroke="' + s11GOLDL + '" stroke-width="2.8"');
    s += P(arch(x + 6, y + 6, w - 12, hh - 12, type === 'attack'), 'none', ' stroke="' + pal[0] + '" stroke-width="2" fill="none" opacity=".8"');
  }
  s += s11Gem(ctx, 150, 16, 11, type === 'attack' ? s11RUBY : type === 'summon' ? s11EMERALD : s11VIOLET, 0);
  s += s11Gem(ctx, 80, 104, 8, s11EMERALD, -12) + s11Gem(ctx, 220, 104, 8, s11VIOLET, 12);
  return s;
}
function s11CardMid(ctx, card, pal, h) {
  /* MIDGROUND by type + attribute, visible around the ivory panel */
  var s = '', type = card.type || 'skill';
  if (type === 'attack') {
    s += PG([[0, 220], [0, 168], [86, 196], [150, 220]], mix(s11REDBROWN, '#170c08', 0.4), ' stroke="' + INK + '" stroke-width="2.4"');
    s += PG([[300, 220], [300, 162], [214, 196], [156, 220]], mix(s11REDBROWN, '#170c08', 0.32), ' stroke="' + INK + '" stroke-width="2.4"');
    [16, 252].forEach(function (tx, ti) {
      s += RC(tx, 108 - ti * 14, 32, 92 + ti * 14, mix(s11REDBROWN, '#a06a3a', 0.35), ' stroke="' + INK + '" stroke-width="2.4"');
      s += PG([[tx - 5, 110 - ti * 14], [tx + 16, 58 - ti * 16], [tx + 37, 110 - ti * 14]], mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.4"');
      for (var tw2 = 0; tw2 < 3; tw2++) s += RC(tx + 10, 124 - ti * 12 + tw2 * 26, 11, 16, [s11GOLDL, s11EMERALD, s11VIOLET][tw2], ' stroke="' + INK + '" stroke-width="1.5"');
    });
  } else if (type === 'power' || type === 'ritual') {
    s += RC(18, 178, 264, 14, ctx.grad(mix(s11IVORY, pal[0], 0.4), s11COFFEE, 0.6, 1), ' stroke="' + s11GOLD + '" stroke-width="2.6"');
    s += RC(42, 192, 216, 14, ctx.grad(s11REDBROWN, s11COFFEE, 0.6, 1), ' stroke="' + s11GOLD + '" stroke-width="2.4"');
    s += candles(ctx, 22, 178, 3, s11GOLD) + candles(ctx, 226, 178, 3, s11GOLD);
    s += columnArt(ctx, 34, 58, 120, mix(s11IVORY, pal[2], 0.45), s11GOLD) + columnArt(ctx, 266, 58, 120, mix(s11IVORY, pal[2], 0.45), s11GOLD);
  } else if (type === 'summon') {
    s += branch(ctx, 16, 216, 168, -22, '#241309', s11EMERALD) + branch(ctx, 286, 216, 176, 20, '#241309', s11EMERALD);
    [14, 244].forEach(function (ax, ai) {
      s += P('M' + ax + ' 196 L' + ax + ' 96 Q' + (ax + 21) + ' 56 ' + (ax + 42) + ' 96 L' + (ax + 42) + ' 196Z', mix(s11IVORY, pal[0], 0.3), ' stroke="' + s11GOLD + '" stroke-width="3.6"');
      s += P('M' + (ax + 8) + ' 196 L' + (ax + 8) + ' 100 Q' + (ax + 21) + ' 70 ' + (ax + 34) + ' 100 L' + (ax + 34) + ' 196Z', mix(pal[2], s11REDBROWN, 0.4), ' stroke="' + INK + '" stroke-width="2"');
      s += s11Gem(ctx, ax + 21, 116, 10, ai ? s11VIOLET : s11EMERALD, 0);
    });
  } else if (type === 'status' || type === 'curse') {
    s += chain(0, 44, 96, 120, 30, dark(s11GOLD, 0.2)) + chain(300, 40, 206, 118, 30, dark(s11GOLD, 0.2));
    s += crystalCluster(ctx, 40, 198, 30, pal[0]) + crystalCluster(ctx, 262, 200, 26, pal[1]);
    s += P('M0 220 L60 188 L118 206 L182 184 L244 208 L300 190 L300 220Z', '#1d0f0a', ' stroke="' + pal[0] + '" stroke-width="2.4"');
  } else {
    s += columnArt(ctx, 36, 56, 138, mix(s11IVORY, pal[2], 0.42), s11GOLD) + columnArt(ctx, 264, 56, 138, mix(s11IVORY, pal[2], 0.42), s11GOLD);
    s += RC(8, 38, 284, 17, ctx.grad(mix(s11IVORY, s11GOLD, 0.35), s11COFFEE, 0.6, 1), ' stroke="' + s11GOLD + '" stroke-width="2.6"');
    for (var i = 0; i < 6; i++) s += ST(34 + i * 47, 46.5, 6.5, i % 2 ? s11EMERALD : s11VIOLET, 0.95);
    [8, 258].forEach(function (bx) {
      s += PG([[bx, 58], [bx + 34, 58], [bx + 34, 138], [bx + 17, 156], [bx, 138]], bx < 100 ? '#385b32' : '#8c1420', ' stroke="' + s11GOLD + '" stroke-width="2.6"');
      s += CI(bx + 17, 94, 11, s11IVORY, ' stroke="' + s11GOLD + '" stroke-width="2.4"') + ST(bx + 17, 94, 7, s11GOLD, 0.95);
    });
  }
  /* attribute dressing */
  if (card.attr === 'solar') s += rays(150, 104, 104, 138, 18, s11GOLDL, 0.34);
  else if (card.attr === 'lunar') { for (var ph = 0; ph < 5; ph++) s += s11Phase(ctx, 34 + ph * 58, 26, 13, pal[0], ph); }
  else if (card.attr === 'void') s += tentacle(30, 150, 66, -1, '#241019', s11VIOLET) + tentacle(270, 150, 66, 1, '#241019', s11VIOLET);
  else if (card.attr === 'nature') { for (var lf = 0; lf < 8; lf++) s += leaf(18 + lf * 38, 24 + (lf % 3) * 12, 13, lf % 2 ? s11EMERALD : '#62b879', -50 + lf * 15); }
  else if (card.attr === 'wild') s += s11GemRing(ctx, 150, 104, 122, 5, 13);
  else s += constellation(ctx, 16, 66, 0.72, s11GOLDL) + constellation(ctx, 196, 52, 0.6, pal[1]);
  return s;
}
function s11CardFore(ctx, card, pal, h) {
  /* FOREGROUND corners only: silhouettes, petals/embers, top chains */
  var s = '';
  s += PG([[0, 220], [0, 182], [44, 200], [70, 220]], '#140905', ' opacity=".96"');
  s += PG([[300, 220], [300, 178], [254, 202], [228, 220]], '#140905', ' opacity=".96"');
  s += crystalCluster(ctx, 30, 212, 24, card.attr === 'nature' ? s11EMERALD : card.attr === 'void' ? s11VIOLET : s11GOLD);
  s += crystalCluster(ctx, 272, 214, 21, card.attr === 'lunar' ? s11IVORY : s11RUBY);
  s += chain(0, 0, 74, 52, 18, dark(s11GOLD, 0.15)) + chain(300, 0, 228, 50, 18, dark(s11GOLD, 0.15));
  for (var i = 0; i < 14; i++) {
    var px = 8 + ctx.r() * 284, py = 120 + ctx.r() * 92;
    s += i % 3 ? EL(px, py, 6, 3.2, [s11RUBY, s11GOLDL, s11EMERALD][i % 3], ' opacity=".85" transform="rotate(' + (i * 37 % 70 - 35) + ' ' + px + ' ' + py + ')"')
      : ST(px, py, 5.5, '#ffffff', 0.9);
  }
  return s;
}
function s11TypeMedallion(ctx, card, pal) {
  var type = card.type || 'skill', x = 262, y = 184;
  var s = CI(x, y, 25, ctx.rad('#fff6da', mix(s11IVORY, s11GOLD, 0.45)), ' stroke="' + s11GOLD + '" stroke-width="4.4"');
  s += CI(x, y, 18.5, ctx.rad(mix(pal[2], s11REDBROWN, 0.4), '#1d0f0a'), ' stroke="' + s11GOLDL + '" stroke-width="2"');
  if (type === 'attack') s += sword(ctx, x - 7, y + 13, 34, -30, '#ffffff', s11GOLD) + sword(ctx, x + 7, y + 13, 34, 30, '#fff3c4', s11RUBY);
  else if (type === 'power') s += crownArt(ctx, x, y - 2, 34, s11GOLD, [s11RUBY, s11EMERALD, s11VIOLET], false);
  else if (type === 'ritual') s += flame(x, y + 11, 30, '#f08c2e', '#fff3c4') + runeCircle(x, y, 15, s11GOLDL, 0.9);
  else if (type === 'summon') s += leaf(x - 6, y, 15, s11EMERALD, -28) + leaf(x + 8, y + 3, 12, '#62b879', 34) + CI(x, y + 10, 5, s11GOLDL);
  else if (type === 'status' || type === 'curse') s += chain(x - 13, y - 8, x + 13, y + 10, 5, s11GOLDL) + s11Gem(ctx, x, y - 2, 9, s11VIOLET, 0);
  else s += shieldArt(ctx, x - 13, y - 16, 26, 36, '#7d2430', s11GOLD, 'sun');
  var rar = { starter: 1, common: 2, uncommon: 3, rare: 4, legendary: 5, corrupted: 3 }[card.rarity] || 2;
  for (var i = 0; i < rar; i++) s += s11Gem(ctx, 150 + (i - (rar - 1) / 2) * 19, 202, 7.5, [s11EMERALD, s11VIOLET, s11RUBY, s11GOLDL, s11EMERALD][i], i * 14);
  return s;
}
var s11CARD_MOTIF = {
  sunstrike: 'slashArc', iron_guard: 'sparksShield', shieldbreaker: 'shatterShield', dawn_cleave: 'waveRuins',
  counter_oath: 'counterRing', war_cry: 'cryRipples', radiant_bash: 'shockRing', battle_rhythm: 'triplePose',
  golden_aegis: 'floatCircle', solar_wrath: 'tripleBeams', fortification: 'risingWall', daybreak_judgment: 'sunBeams',
  moon_shard: 'shardRain', silver_veil: 'veilFolds', mirage: 'tripleGhost', crescent_cut: 'crescentSlash',
  moonlit_thought: 'pagesThreads', frozen_reflection: 'frostMirror', echo_strike: 'echoTrail', moonlit_rhythm: 'phaseRing',
  reflection_chamber: 'mirrorCorridor', dream_prison: 'phaseCage', midnight_oath: 'ritualMoon', infinite_moon: 'sixPhases',
  void_lash: 'riftWhip', dark_shell: 'shellShards', corrupt_touch: 'touchStatue', blood_pact: 'pactSeal',
  entropy_seed: 'sheddingSeed', shadow_burst: 'coreBurst', soul_rend: 'armorSplit', dark_covenant: 'altarHands',
  pestilent_star: 'veinStar', black_hole: 'pullFragments', unholy_engine: 'gearEngine', end_of_light: 'swallowedSun',
  thorn_strike: 'thornBurst', bark_shield: 'barkLayers', seedling: 'sproutStar', root_grasp: 'rootBind',
  wild_growth: 'vineStatue', thorn_wall: 'thornWall', forest_spirit: 'deerFox', living_armor: 'armorVines',
  guardian_spirit: 'rootGuardian', seed_explosion: 'seedBurst', eternal_grove: 'groveStars', world_tree: 'canopyStars',
  star_compass: 'compassRose', meteor_fragment: 'meteorFall', astral_shield: 'constellationShield', comet_trail: 'cometArc',
  wild_rune: 'fiveShards', astral_battery: 'ringBattery', arcane_vault: 'vaultShelves', ancient_flame: 'lampFlame',
  astral_requiem: 'fiveLights', starfall_scar: 'scarCrack', hollow_memory: 'emptyBook', corrupted_spark: 'microSpark'
};
function s11CardMotif(ctx, card, pal) {
  /* per-card signature composition, drawn around/over the panel edges */
  var m = s11CARD_MOTIF[card.id] || 'slashArc', c = pal[0], lc = pal[1], s = '';
  if (m === 'slashArc') s += P('M52 168 Q150 44 252 150', 'none', ' stroke="' + s11GOLDL + '" stroke-width="9" fill="none" opacity=".8"') + P('M64 182 Q156 70 240 164', 'none', ' stroke="#ffffff" stroke-width="3.4" fill="none" opacity=".9"') + s11ShardBurst(ctx, 226, 66, 42, s11GOLDL, 8);
  else if (m === 'sparksShield') s += s11ShardBurst(ctx, 150, 104, 96, s11GOLDL, 18) + s11Ripples(150, 104, s11GOLD, 3);
  else if (m === 'shatterShield') s += shieldArt(ctx, 196, 62, 62, 88, '#33242a', '#8c5d65', 'sun') + P('M214 66 L232 104 L218 142', 'none', ' stroke="#fff3c4" stroke-width="4" fill="none"') + s11ShardBurst(ctx, 222, 108, 58, '#d9c49a', 14);
  else if (m === 'waveRuins') s += P('M26 150 Q150 52 276 142', 'none', ' stroke="' + s11GOLDL + '" stroke-width="11" fill="none" opacity=".75"') + archWindow(ctx, 238, 96, 42, 96, [s11GOLDL, s11RUBY, s11IVORY], true) + s11ShardBurst(ctx, 60, 180, 40, s11IVORY, 8);
  else if (m === 'counterRing') s += runeCircle(150, 104, 96, s11GOLDL, 0.95) + PG([[150, 2], [166, 30], [134, 30]], s11RUBY, ' stroke="' + INK + '" stroke-width="2"') + PG([[150, 206], [166, 178], [134, 178]], s11EMERALD, ' stroke="' + INK + '" stroke-width="2"');
  else if (m === 'cryRipples') s += s11Ghost(ctx, 66, 118, 52, '#7d2430', false) + s11Ripples(196, 82, s11GOLDL, 4) + rays(196, 82, 18, 44, 10, s11GOLDL, 0.85);
  else if (m === 'shockRing') s += s11Ripples(150, 104, s11GOLDL, 5) + rays(150, 104, 62, 104, 16, s11GOLD, 0.7);
  else if (m === 'triplePose') s += s11Ghost(ctx, 62, 112, 54, '#b64c5e', false) + s11Ghost(ctx, 238, 112, 54, '#80552c', true) + sword(ctx, 62, 128, 84, -34, '#ffffff', s11GOLD) + sword(ctx, 238, 128, 84, 34, '#ffffff', s11GOLD);
  else if (m === 'floatCircle') s += runeCircle(150, 104, 100, s11GOLDL, 0.95) + s11GemRing(ctx, 150, 104, 100, 8, 9) + EL(150, 196, 72, 12, s11GOLDL, ' opacity=".35"');
  else if (m === 'tripleBeams') s += s11Beams(ctx, 150, 150, s11GOLDL, 3) + s11ShardBurst(ctx, 150, 158, 62, s11GOLDL, 12);
  else if (m === 'risingWall') { for (var bw = 0; bw < 7; bw++) s += RC(28 + bw * 36, 168 - (bw % 3) * 16, 32, 52 + (bw % 3) * 16, ctx.grad(mix(s11IVORY, s11GOLD, 0.35), s11COFFEE, 0.7, 1), ' stroke="' + s11GOLD + '" stroke-width="2.4"'); s += s11ShardBurst(ctx, 150, 196, 90, s11IVORY, 10); }
  else if (m === 'sunBeams') s += rays(150, 44, 34, 66, 16, s11GOLDL, 0.95) + CI(150, 44, 34, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"') + s11Beams(ctx, 150, 196, s11GOLDL, 5);
  else if (m === 'shardRain') { for (var sr = 0; sr < 7; sr++) s += crystal(ctx, 36 + sr * 38, 44 + (sr % 3) * 30, 17, sr % 2 ? s11IVORY : c, 148 + sr * 6); s += s11Phase(ctx, 252, 40, 24, c, 1); }
  else if (m === 'veilFolds') { for (var vf = 0; vf < 6; vf++) s += P('M' + (38 + vf * 44) + ' 8 Q' + (62 + vf * 44) + ' 104 ' + (36 + vf * 44) + ' 204 L' + (58 + vf * 44) + ' 204 Q' + (84 + vf * 44) + ' 104 ' + (62 + vf * 44) + ' 8Z', vf % 2 ? '#fff6da' : mix(c, s11IVORY, 0.5), ' opacity=".4" stroke="' + s11GOLD + '" stroke-width="1.8"'); }
  else if (m === 'tripleGhost') s += s11Ghost(ctx, 56, 116, 56, c, false) + s11Ghost(ctx, 244, 116, 56, lc, true) + s11Ghost(ctx, 150, 58, 40, s11IVORY, false);
  else if (m === 'crescentSlash') s += P('M64 178 Q196 30 258 44 Q150 84 96 196Z', ctx.grad('#ffffff', c, 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" opacity=".95"') + s11Phase(ctx, 52, 44, 26, c, 0) + sparkles(ctx, 60, 40, 200, 150, 18, ['#ffffff', lc], 3.6);
  else if (m === 'pagesThreads') s += s11Pages(ctx, 150, 52, pal, 4) + s11Pages(ctx, 150, 168, pal, 3);
  else if (m === 'frostMirror') s += s11Ghost(ctx, 238, 112, 50, '#d9c49a', true) + P('M196 40 L226 88 L204 132 L234 178', 'none', ' stroke="#ffffff" stroke-width="3.4" fill="none" opacity=".9"') + s11ShardBurst(ctx, 70, 60, 44, s11IVORY, 10);
  else if (m === 'echoTrail') { for (var et = 0; et < 4; et++) s += s11Ghost(ctx, 52 + et * 34, 124 - et * 14, 46 - et * 5, et % 2 ? lc : c, false); s += P('M40 168 Q150 84 262 128', 'none', ' stroke="' + lc + '" stroke-width="5" fill="none" opacity=".8"'); }
  else if (m === 'phaseRing') { for (var pr = 0; pr < 8; pr++) { var pa = pr / 8 * Math.PI * 2; s += s11Phase(ctx, 150 + Math.cos(pa) * 112, 104 + Math.sin(pa) * 82, 16, c, pr % 5); } }
  else if (m === 'mirrorCorridor') { for (var mc = 0; mc < 4; mc++) { var mw = 268 - mc * 52, mh = 196 - mc * 36; s += P('M' + (150 - mw / 2) + ' ' + (104 + mh / 2) + ' L' + (150 - mw / 2) + ' ' + (104 - mh * 0.18) + ' Q150 ' + (104 - mh / 2) + ' ' + (150 + mw / 2) + ' ' + (104 - mh * 0.18) + ' L' + (150 + mw / 2) + ' ' + (104 + mh / 2), 'none', ' stroke="' + (mc % 2 ? s11GOLDL : s11IVORY) + '" stroke-width="' + (5 - mc) + '" fill="none" opacity="' + (0.95 - mc * 0.16) + '"'); } }
  else if (m === 'phaseCage') { for (var pc = 0; pc < 7; pc++) s += LN(66 + pc * 28, 18, 66 + pc * 28, 196, s11GOLDL, 4.4, 0.9); for (var pp = 0; pp < 6; pp++) { var qa = pp / 6 * Math.PI * 2; s += s11Phase(ctx, 150 + Math.cos(qa) * 104, 104 + Math.sin(qa) * 84, 17, c, pp % 5); } s += EL(150, 104, 112, 92, 'none', ' stroke="' + s11GOLD + '" stroke-width="4" opacity=".9"'); }
  else if (m === 'ritualMoon') s += s11Phase(ctx, 150, 46, 36, c, 2) + runeCircle(150, 150, 74, s11GOLDL, 0.95) + candles(ctx, 36, 196, 3, s11GOLD) + candles(ctx, 212, 196, 3, s11GOLD);
  else if (m === 'sixPhases') { for (var sp6 = 0; sp6 < 6; sp6++) { var sa6 = sp6 / 6 * Math.PI * 2 - 1.57; s += s11Phase(ctx, 150 + Math.cos(sa6) * 108, 104 + Math.sin(sa6) * 80, 21, c, sp6 % 5); } s += EL(150, 104, 116, 88, 'none', ' stroke="' + s11GOLDL + '" stroke-width="3.4" stroke-dasharray="9 7" opacity=".9"'); }
  else if (m === 'riftWhip') s += P('M28 176 Q120 60 196 96 Q262 128 278 36', 'none', ' stroke="' + s11VIOLET + '" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"') + P('M28 176 Q120 60 196 96 Q262 128 278 36', 'none', ' stroke="#170c08" stroke-width="5" fill="none" stroke-linecap="round"') + s11ShardBurst(ctx, 268, 44, 40, s11VIOLET, 10);
  else if (m === 'shellShards') { for (var shs = 0; shs < 9; shs++) { var sha = shs / 9 * Math.PI * 2; s += crystal(ctx, 150 + Math.cos(sha) * 104, 104 + Math.sin(sha) * 80, 24, shs % 2 ? '#33242a' : s11VIOLET, sha * 57); } }
  else if (m === 'touchStatue') s += s11StatueMini(ctx, 232, 104, 72, '#8c7a68') + s11Hand(ctx, 84, 104, 58, s11VIOLET, 1) + P('M132 96 Q176 84 202 96', 'none', ' stroke="' + s11VIOLET + '" stroke-width="5" fill="none" opacity=".9"') + s11ShardBurst(ctx, 206, 96, 34, s11VIOLET, 8);
  else if (m === 'pactSeal') s += runeCircle(150, 104, 98, s11RUBY, 0.95) + s11GemRing(ctx, 150, 104, 98, 6, 10) + P('M96 160 Q150 196 204 160', 'none', ' stroke="' + s11RUBY + '" stroke-width="6" fill="none"');
  else if (m === 'sheddingSeed') s += s11ShardBurst(ctx, 150, 104, 92, s11VIOLET, 16) + EL(150, 104, 88, 66, 'none', ' stroke="' + lc + '" stroke-width="3.4" stroke-dasharray="10 8" opacity=".9"');
  else if (m === 'coreBurst') s += s11ShardBurst(ctx, 150, 104, 108, s11VIOLET, 22) + s11Ripples(150, 104, s11VIOLET, 4);
  else if (m === 'armorSplit') s += breastplate(ctx, 66, 58, 76, 92, '#4a343c', s11VIOLET, 'core') + breastplate(ctx, 234, 58, 76, 92, '#4a343c', s11VIOLET, 'core') + P('M150 24 L136 82 L162 128 L146 190', 'none', ' stroke="' + lc + '" stroke-width="6" fill="none"');
  else if (m === 'altarHands') s += RC(86, 168, 128, 26, ctx.grad(s11REDBROWN, s11COFFEE, 0.6, 1), ' stroke="' + s11GOLD + '" stroke-width="3"') + s11Hand(ctx, 74, 104, 62, '#d9c49a', 1) + s11Hand(ctx, 226, 104, 62, s11VIOLET, -1) + flame(150, 168, 44, '#9864bd', '#fff3c4');
  else if (m === 'veinStar') { for (var vs = 0; vs < 8; vs++) { var va = vs / 8 * Math.PI * 2; s += P('M150 104 Q' + (150 + Math.cos(va) * 62) + ' ' + (104 + Math.sin(va) * 48) + ' ' + (150 + Math.cos(va + 0.4) * 118) + ' ' + (104 + Math.sin(va + 0.4) * 88), 'none', ' stroke="' + s11VIOLET + '" stroke-width="4" fill="none" opacity=".9"'); } s += ST(150, 104, 34, lc, 0.95); }
  else if (m === 'pullFragments') { for (var pf = 0; pf < 10; pf++) { var fa = pf / 10 * Math.PI * 2; s += crystal(ctx, 150 + Math.cos(fa) * 118, 104 + Math.sin(fa) * 84, 15, pf % 2 ? s11VIOLET : s11GOLDL, fa * 57); s += LN(150 + Math.cos(fa) * 104, 104 + Math.sin(fa) * 74, 150 + Math.cos(fa) * 62, 104 + Math.sin(fa) * 44, lc, 2.6, 0.8); } }
  else if (m === 'gearEngine') s += gear(ctx, 56, 70, 34, '#8a6a4e', 11) + gear(ctx, 246, 158, 36, s11VIOLET, 12) + crystalCluster(ctx, 248, 62, 26, s11GOLDL) + crystalCluster(ctx, 52, 176, 24, s11EMERALD);
  else if (m === 'swallowedSun') s += rays(66, 62, 24, 46, 12, s11GOLDL, 0.9) + CI(66, 62, 25, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"') + CI(238, 104, 62, ctx.rad('#3d1c2c', '#0b0306'), ' stroke="' + s11VIOLET + '" stroke-width="4"') + EL(238, 104, 86, 26, 'none', ' stroke="' + s11VIOLET + '" stroke-width="5" transform="rotate(-18 238 104)"') + P('M92 66 Q160 84 190 98', 'none', ' stroke="' + s11GOLDL + '" stroke-width="5" fill="none" opacity=".85"');
  else if (m === 'thornBurst') { for (var tb = 0; tb < 9; tb++) s += PG([[24 + tb * 32, 220], [38 + tb * 32, 128 - (tb % 3) * 34], [54 + tb * 32, 220]], ctx.grad('#62b879', '#173d28', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); }
  else if (m === 'barkLayers') { for (var bl = 0; bl < 5; bl++) s += P('M' + (44 + bl * 12) + ' 196 Q' + (38 + bl * 12) + ' 104 ' + (58 + bl * 12) + ' 22 L' + (76 + bl * 12) + ' 22 Q' + (60 + bl * 12) + ' 110 ' + (66 + bl * 12) + ' 196Z', ctx.grad(mix('#6d4c2c', s11IVORY, bl * 0.1), '#2c1c0e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".92"'); for (var br2 = 0; br2 < 5; br2++) s += P('M' + (256 - br2 * 12) + ' 196 Q' + (262 - br2 * 12) + ' 104 ' + (242 - br2 * 12) + ' 22 L' + (224 - br2 * 12) + ' 22 Q' + (240 - br2 * 12) + ' 110 ' + (234 - br2 * 12) + ' 196Z', ctx.grad(mix('#6d4c2c', s11IVORY, br2 * 0.1), '#2c1c0e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".92"'); }
  else if (m === 'sproutStar') s += branch(ctx, 150, 120, 84, -26, '#3d2a18', s11EMERALD) + branch(ctx, 150, 120, 84, 26, '#3d2a18', '#62b879') + ST(150, 34, 20, s11GOLDL, 0.98) + s11GemRing(ctx, 150, 130, 92, 6, 9);
  else if (m === 'rootBind') { for (var rb2 = 0; rb2 < 6; rb2++) s += P('M' + (20 + rb2 * 52) + ' 220 Q' + (70 + rb2 * 40) + ' ' + (150 - rb2 * 8) + ' ' + (120 + rb2 * 22) + ' 196', 'none', ' stroke="#3d2a18" stroke-width="11" fill="none" stroke-linecap="round"') + leaf(60 + rb2 * 36, 178 - rb2 * 6, 13, s11EMERALD, -40 + rb2 * 18); }
  else if (m === 'vineStatue') { s += s11StatueMini(ctx, 150, 104, 86, '#9a8a74') + P('M84 190 Q60 96 118 44 Q196 92 214 190', 'none', ' stroke="' + s11EMERALD + '" stroke-width="7" fill="none"') + P('M96 196 Q150 120 204 60', 'none', ' stroke="#57b97e" stroke-width="5" fill="none"'); for (var vl2 = 0; vl2 < 8; vl2++) s += leaf(84 + vl2 * 19, 176 - vl2 * 17, 14, vl2 % 2 ? s11EMERALD : '#7ed6a0', -50 + vl2 * 16);
 }  else if (m === 'thornWall') { for (var tw = 0; tw < 11; tw++) s += PG([[8 + tw * 28, 220], [22 + tw * 28, 92 - (tw % 4) * 22], [38 + tw * 28, 220]], ctx.grad('#3f9e68', '#122e1e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); s += LN(0, 168, 300, 150, '#2c1c0e', 8, 0.9); }
  else if (m === 'deerFox') s += s11Animal(ctx, 78, 138, 52, '#62b879', 'deer') + s11Animal(ctx, 226, 146, 46, '#d98a4d', 'fox') + s11Phase(ctx, 150, 40, 24, s11IVORY, 2);
  else if (m === 'armorVines') { s += breastplate(ctx, 150, 52, 104, 112, '#6d4c2c', s11EMERALD, 'leaf') + P('M92 190 Q76 96 128 40 Q204 88 212 190', 'none', ' stroke="' + s11EMERALD + '" stroke-width="7" fill="none"'); for (var av = 0; av < 7; av++) s += leaf(92 + av * 20, 182 - av * 20, 14, av % 2 ? '#62b879' : s11EMERALD, -44 + av * 17);
 }  else if (m === 'rootGuardian') s += s11Animal(ctx, 150, 132, 66, '#7a6248', 'deer') + crystalCluster(ctx, 52, 196, 30, s11EMERALD) + crystalCluster(ctx, 250, 196, 30, s11EMERALD) + s11Gem(ctx, 150, 104, 17, s11EMERALD, 0);
  else if (m === 'seedBurst') { s += s11ShardBurst(ctx, 150, 104, 104, s11EMERALD, 18); for (var sb = 0; sb < 8; sb++) { var sba = sb / 8 * Math.PI * 2; s += leaf(150 + Math.cos(sba) * 96, 104 + Math.sin(sba) * 72, 16, sb % 2 ? '#7ed6a0' : s11EMERALD, sba * 57); }
 }  else if (m === 'groveStars') { for (var gs = 0; gs < 5; gs++) s += branch(ctx, 34 + gs * 58, 216, 118 + (gs % 3) * 26, -14 + gs * 7, '#241309', gs % 2 ? '#62b879' : s11EMERALD); s += sparkles(ctx, 10, 8, 280, 120, 30, [s11GOLDL, '#ffffff', '#cfe0b8'], 3.8); }
  else if (m === 'canopyStars') { for (var cs = 0; cs < 9; cs++) s += leaf(30 + cs * 30, 36 + (cs % 3) * 22, 24, cs % 2 ? s11EMERALD : '#62b879', -56 + cs * 15); s += sparkles(ctx, 8, 4, 284, 110, 34, ['#ffffff', s11GOLDL, '#cfe0b8'], 4) + s11GemRing(ctx, 150, 66, 104, 7, 9); }
  else if (m === 'compassRose') s += ringTicks(150, 104, 102, 24, s11GOLDL, 12, 3, 0.95) + PG([[150, 4], [168, 104], [150, 204], [132, 104]], s11RUBY, ' opacity=".8"') + PG([[50, 104], [150, 86], [250, 104], [150, 122]], s11GOLD, ' opacity=".8"');
  else if (m === 'meteorFall') { s += CI(238, 48, 30, ctx.rad('#fff3c4', '#c94d1e'), ' stroke="' + INK + '" stroke-width="3"'); for (var mf = 0; mf < 6; mf++) s += P('M' + (222 - mf * 8) + ' ' + (62 + mf * 7) + ' Q' + (140 - mf * 10) + ' ' + (110 + mf * 8) + ' ' + (52 - mf * 4) + ' ' + (188 + mf * 3), 'none', ' stroke="' + (mf % 2 ? s11GOLDL : '#f08c2e') + '" stroke-width="' + (8 - mf) + '" fill="none" opacity="' + (0.92 - mf * 0.12) + '"');
 }  else if (m === 'constellationShield') s += constellation(ctx, 22, 58, 1.05, s11GOLDL) + constellation(ctx, 168, 170, 0.9, s11IVORY) + s11GemRing(ctx, 150, 104, 104, 6, 10);
  else if (m === 'cometArc') s += P('M30 190 Q150 30 276 66', 'none', ' stroke="' + s11GOLDL + '" stroke-width="10" fill="none" opacity=".75"') + CI(262, 62, 24, ctx.rad('#ffffff', s11GOLD), ' stroke="' + INK + '" stroke-width="2.8"') + sparkles(ctx, 30, 50, 240, 150, 22, ['#ffffff', s11GOLDL], 3.8);
  else if (m === 'fiveShards') { var fc = [s11GOLDL, s11IVORY, s11VIOLET, s11EMERALD, s11RUBY]; for (var fs = 0; fs < 5; fs++) { var fsa = fs / 5 * Math.PI * 2 - 1.57; s += s11Gem(ctx, 150 + Math.cos(fsa) * 106, 104 + Math.sin(fsa) * 82, 19, fc[fs], fs * 30); } }
  else if (m === 'ringBattery') { for (var rbt = 0; rbt < 3; rbt++) s += EL(150, 104, 112 - rbt * 20, 40 - rbt * 6, 'none', ' stroke="' + [s11GOLD, s11GOLDL, s11VIOLET][rbt] + '" stroke-width="6" transform="rotate(' + (-18 + rbt * 16) + ' 150 104)"'); s += s11GemRing(ctx, 150, 104, 104, 6, 9); }
  else if (m === 'vaultShelves') { for (var vsh = 0; vsh < 3; vsh++) { s += RC(16, 52 + vsh * 54, 76, 10, s11GOLD, ' stroke="' + INK + '" stroke-width="2"') + RC(208, 52 + vsh * 54, 76, 10, s11GOLD, ' stroke="' + INK + '" stroke-width="2"'); for (var vb = 0; vb < 4; vb++) s += RC(22 + vb * 18, 24 + vsh * 54, 13, 28, [s11RUBY, s11EMERALD, s11VIOLET, s11GOLDL][(vb + vsh) % 4], ' stroke="' + INK + '" stroke-width="1.8"') + RC(214 + vb * 18, 24 + vsh * 54, 13, 28, [s11VIOLET, s11GOLDL, s11RUBY, s11EMERALD][(vb + vsh) % 4], ' stroke="' + INK + '" stroke-width="1.8"'); } }
  else if (m === 'lampFlame') s += PG([[104, 196], [196, 196], [176, 158], [124, 158]], ctx.grad(s11GOLDL, '#80552c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + runeCircle(150, 104, 92, s11GOLDL, 0.8) + candles(ctx, 30, 200, 2, s11GOLD) + candles(ctx, 232, 200, 2, s11GOLD);
  else if (m === 'fiveLights') { var flc = [s11GOLDL, s11IVORY, s11VIOLET, s11EMERALD, s11RUBY]; for (var fl5 = 0; fl5 < 5; fl5++) { var fla = fl5 / 5 * Math.PI * 2 - 1.57, fx = 150 + Math.cos(fla) * 108, fy = 104 + Math.sin(fla) * 82; s += rays(fx, fy, 12, 26, 8, flc[fl5], 0.9) + CI(fx, fy, 14, ctx.rad('#ffffff', flc[fl5]), ' stroke="' + INK + '" stroke-width="2.4"') + LN(fx, fy, 150, 104, flc[fl5], 2.6, 0.75); } }
  else if (m === 'scarCrack') s += P('M36 196 L104 138 L132 168 L196 92 L228 122 L272 44', 'none', ' stroke="#f08c2e" stroke-width="9" fill="none" stroke-linejoin="round"') + P('M36 196 L104 138 L132 168 L196 92 L228 122 L272 44', 'none', ' stroke="#fff3c4" stroke-width="3.4" fill="none"') + s11ShardBurst(ctx, 150, 140, 86, '#f08c2e', 12);
  else if (m === 'emptyBook') s += s11Pages(ctx, 150, 44, pal, 3) + s11ShardBurst(ctx, 150, 150, 88, s11IVORY, 12) + chain(24, 170, 276, 170, 26, dark(s11GOLD, 0.2));
  else if (m === 'microSpark') s += ST(150, 104, 52, '#ffffff', 0.98) + ST(150, 104, 30, s11VIOLET, 0.95) + s11ShardBurst(ctx, 150, 104, 102, s11VIOLET, 18) + P('M62 44 L104 88 M238 36 L202 84 M70 176 L112 132 M236 178 L198 130', 'none', ' stroke="' + lc + '" stroke-width="4" fill="none" opacity=".9"');
  return s;
}

/* ---------- scenes ---------- */
function archWindow(ctx, x, y, w, h, colors, lit) {
  /* dense jewel panes (red/orange/yellow/green/violet, rare teal) in lead
     cames, molten-gold frame, warm halo spilling onto the wall */
  var pal = colors.concat(GEM), big = w >= 50;
  var s = EL(x + w / 2, y + h * 0.52, w * 1.05, h * 0.62, '#f09030', ' opacity="' + (lit ? 0.5 : 0.22) + '"');
  s += P('M' + (x - 10) + ' ' + (y + h + 5) + ' L' + (x - 10) + ' ' + (y + h * 0.3) + ' Q' + (x - 10) + ' ' + (y - 14) + ' ' + (x + w / 2) + ' ' + (y - 18) + ' Q' + (x + w + 10) + ' ' + (y - 14) + ' ' + (x + w + 10) + ' ' + (y + h * 0.3) + ' L' + (x + w + 10) + ' ' + (y + h + 5) + 'Z', mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="4.6"');
  s += P('M' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + h * 0.32) + ' Q' + x + ' ' + y + ' ' + (x + w / 2) + ' ' + y + ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + h * 0.32) + ' L' + (x + w) + ' ' + (y + h) + 'Z', '#3d1410', ' stroke="' + s11GOLDL + '" stroke-width="4.2"');
  var cols = big ? 4 : 2, rows = big ? 8 : 4, seed = Math.abs(Math.round(x * 3 + y)) % 7;
  for (var j = 0; j < rows; j++) {
    var ry = y + h * (0.1 + j * 0.88 / rows), rh = h * 0.88 / rows;
    var inset = j === 0 ? w * 0.24 : j === 1 ? w * 0.09 : 0.02 * w;
    for (var i = 0; i < cols; i++) {
      var pw = (w - inset * 2) / cols, px = x + inset + i * pw;
      var c = pal[(seed + i * 3 + j * 5 + ((i + j) % 3)) % pal.length];
      s += RC(px + 1, ry + 1, pw - 2, rh - 2, (i + j) % 4 === 0 ? lite(c, 0.18) : c, ' opacity="' + (lit ? 1 : 0.8) + '" stroke="#140a06" stroke-width="2.7"');
      if (big && (i * 7 + j * 3 + seed) % 5 === 0) s += PG([[px + 2, ry + rh - 3], [px + pw * 0.55, ry + 2], [px + pw - 3, ry + 2], [px + pw * 0.4, ry + rh - 3]], '#ffffff', ' opacity=".3"');
    }
  }
  if (big) { /* fanlight wedges in the arch head */
    for (var fw = 0; fw < 5; fw++) { var fa = Math.PI * (0.12 + fw * 0.19);
      s += PG([[x + w / 2, y + h * 0.13], [x + w / 2 + Math.cos(fa) * w * 0.46, y + h * 0.13 - Math.sin(fa) * h * 0.1], [x + w / 2 + Math.cos(fa + 0.5) * w * 0.46, y + h * 0.13 - Math.sin(fa + 0.5) * h * 0.1]], pal[(seed + fw * 2) % pal.length], ' opacity="1" stroke="#140a06" stroke-width="2.7"'); }
  }
  s += LN(x + w / 2, y + 2, x + w / 2, y + h, '#140a06', 4.8, 0.95);
  s += RC(x - 13, y + h, w + 26, 11, mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.2"');
  s += s11Gem(ctx, x + w / 2, y - 9, Math.min(11, w * 0.16), lit ? s11RUBY : s11VIOLET, 0);
  return s;
}
function roseWindow(ctx, cx, cy, r, colors) {
  var pal = colors.concat(GEM);
  var s = EL(cx, cy, r * 1.95, r * 1.95, '#f09030', ' opacity=".32"');
  s += CI(cx, cy, r + 20, mix(s11GOLD, '#80552c', 0.28), ' stroke="' + INK + '" stroke-width="4.6"') + CI(cx, cy, r + 11, '#3d1410', ' stroke="' + s11GOLDL + '" stroke-width="4.2"');
  for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2;
    s += PG([[cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62], [cx + Math.cos(a + 0.2) * r * 0.98, cy + Math.sin(a + 0.2) * r * 0.98], [cx + Math.cos(a + 0.39) * r * 0.62, cy + Math.sin(a + 0.39) * r * 0.62]], pal[i % pal.length], ' opacity="1" stroke="#140a06" stroke-width="2.8"'); }
  for (var j = 0; j < 10; j++) { var b = j / 10 * Math.PI * 2 + 0.31;
    s += PG([[cx, cy], [cx + Math.cos(b) * r * 0.6, cy + Math.sin(b) * r * 0.6], [cx + Math.cos(b + 0.63) * r * 0.6, cy + Math.sin(b + 0.63) * r * 0.6]], lite(pal[(j * 3 + 2) % pal.length], 0.06), ' opacity="1" stroke="#140a06" stroke-width="2.8"'); }
  s += CI(cx, cy, r * 0.62, 'none', ' stroke="' + s11GOLD + '" stroke-width="4.8"');
  s += s11GemRing(ctx, cx, cy, r + 15.5, 8, Math.max(6, r * 0.15));
  s += CI(cx, cy, r * 0.27, ctx.rad('#f0d070', '#d03030'), ' stroke="' + INK + '" stroke-width="2.4"') + ringTicks(cx, cy, r + 4, 24, s11GOLDL, 7, 2.4, 0.9);
  return s;
}
function spire(ctx, x, baseY, w, h, c, accent, broken) {
  var s = RC(x, baseY - h * 0.62, w, h * 0.62, ctx.grad(lite(c, 0.12), dark(c, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"');
  s += PG(broken ? [[x - 5, baseY - h * 0.62], [x + w * 0.55, baseY - h], [x + w * 0.72, baseY - h * 0.8], [x + w + 5, baseY - h * 0.62]] : [[x - 6, baseY - h * 0.62], [x + w / 2, baseY - h], [x + w + 6, baseY - h * 0.62]], ctx.grad(lite(accent, 0.3), dark(accent, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"');
  for (var i = 0; i < 4; i++) s += archWindow(ctx, x + w * 0.28, baseY - h * 0.54 + i * h * 0.13, w * 0.44, h * 0.1, [accent, '#ffd97a', '#d9c49a'], i % 2 === 0);
  s += LN(x + w * 0.16, baseY - h * 0.6, x + w * 0.16, baseY, '#ffffff', 3, 0.28);
  /* roof tile arcs + stone courses so no cone or wall is a flat slab */
  for (var ti = 1; ti <= 3; ti++) { var ty = baseY - h * 0.62 - ti * h * 0.1, tw = w * (0.52 - ti * 0.13); s += P('M' + (x + w / 2 - tw) + ' ' + ty + ' Q' + (x + w / 2) + ' ' + (ty - 9) + ' ' + (x + w / 2 + tw) + ' ' + ty, 'none', ' stroke="' + dark(accent, 0.55) + '" stroke-width="2.2" fill="none" opacity=".75"'); }
  for (var sc2 = 1; sc2 <= 4; sc2++) s += LN(x + 3, baseY - sc2 * h * 0.13, x + w - 3, baseY - sc2 * h * 0.13, dark(c, 0.5), 1.8, 0.55);
  if (!broken) {
    s += ST(x + w / 2, baseY - h - 12, 10, lite(accent, 0.55), 0.95) + LN(x + w / 2, baseY - h, x + w / 2, baseY - h - 8, accent, 2.6);
    /* pennant flag streaming from the finial */
    s += PG([[x + w / 2, baseY - h - 26], [x + w / 2 + 34, baseY - h - 17], [x + w / 2, baseY - h - 7]], ctx.grad(lite(accent, 0.3), dark(accent, 0.35), 0.8, 1), ' stroke="' + INK + '" stroke-width="1.8"');
  }
  return s;
}
function columnArt(ctx, x, y, h, c, accent) {
  var s = RC(x - 21, y, 42, 18, mix(s11GOLD, '#80552c', 0.25), ' stroke="' + INK + '" stroke-width="2.4"');
  s += RC(x - 14, y + 16, 28, h - 32, ctx.grad(mix(c, '#b44e2c', 0.22), mix(c, '#2f1711', 0.45), 1, 0.1), ' stroke="' + INK + '" stroke-width="2.2"');
  for (var i = -1; i <= 1; i++) s += LN(x + i * 8, y + 20, x + i * 8, y + h - 20, dark(c, 0.5), 2, 0.65);
  s += RC(x - 22, y + h - 17, 44, 17, mix(s11GOLD, '#80552c', 0.25), ' stroke="' + INK + '" stroke-width="2.4"');
  s += s11Gem(ctx, x, y + h * 0.5, 9, Math.round(x) % 2 ? s11EMERALD : s11VIOLET, 0);
  s += LN(x - 9, y + 18, x - 9, y + h - 18, '#ffffff', 3, 0.4);
  return s;
}
function bannerArt(ctx, x, y, w, h, c, accent) {
  var s = LN(x - 6, y, x + w + 6, y, accent, 4);
  s += P('M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.82) + ' L' + (x + w / 2) + ' ' + (y + h) + ' L' + x + ' ' + (y + h * 0.82) + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
  s += PO('M' + (x + w * 0.55) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.82) + ' L' + (x + w / 2) + ' ' + (y + h) + ' Q' + (x + w * 0.58) + ' ' + (y + h * 0.5) + ' ' + (x + w * 0.55) + ' ' + y + 'Z', '#000000', 0.28);
  s += CI(x + w / 2, y + h * 0.36, w * 0.34, mix(s11IVORY, c, 0.22), ' stroke="' + s11GOLD + '" stroke-width="3.4"');
  s += ST(x + w / 2, y + h * 0.36, w * 0.24, lite(accent, 0.5), 0.95) + LN(x + 8, y + h * 0.68, x + w - 8, y + h * 0.68, s11GOLDL, 3.4, 0.95);
  for (var bf = 0; bf < 5; bf++) s += PG([[x + 4 + bf * (w - 8) / 5, y + h * 0.86], [x + 4 + (bf + 0.5) * (w - 8) / 5, y + h * 0.99], [x + 4 + (bf + 1) * (w - 8) / 5, y + h * 0.86]], s11GOLD, ' stroke="' + INK + '" stroke-width="1.4"');
  return s;
}
function statueArt(ctx, x, baseY, h, c, accent, kneel) {
  var s = RC(x - 30, baseY - 14, 60, 14, ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  s += cloak(ctx, x, baseY - h * 0.72, h * 0.52, h * 0.72, mix(c, s11IVORY, 0.12), s11GOLD);
  s += robeBody(ctx, x, baseY - h * 0.78, h * 0.44, h * 0.64, mix(c, s11IVORY, 0.2), s11GOLD, true);
  s += headArt(ctx, x, baseY - h * 0.9, h * 0.15, 'hood', dark(c, 0.1), accent, lite(accent, 0.45));
  s += sword(ctx, x + h * 0.2, baseY - h * 0.34, h * 0.42, 180, lite(c, 0.4), accent);
  if (kneel) s += EL(x - 22, baseY - 20, 24, 12, dark(c, 0.3)) + EL(x + 24, baseY - 20, 24, 12, dark(c, 0.35));
  return s;
}
function candles(ctx, x, y, n, accent) {
  var s = '';
  for (var i = 0; i < n; i++) { var cx = x + i * 26, hh = 26 + ctx.r() * 34; s += EL(cx, y - hh - 10, 30, 38, '#f09030', ' opacity=".2"') + RC(cx - 6, y - hh, 12, hh, ctx.grad('#fff3d6', '#c9a45e', 0.8, 1), ' stroke="' + INK + '" stroke-width="1.6" rx="3"') + flame(cx, y - hh - 4, 17 + ctx.r() * 7, '#f09030', '#f0d070') + EL(cx, y - hh - 10, 15, 20, '#f0d070', ' opacity=".3"'); }
  return s + RC(x - 16, y, n * 26 + 8, 8, dark(accent, 0.3), ' rx="3"');
}
function floorArt(ctx, cfg) {
  var s = P('M0 470 L1200 470 L1200 620 L0 620Z', ctx.grad(mix(cfg.floor1, '#140c08', 0.45), '#0d0705', 0.4, 1));
  /* big dark flagstones, thick ink joints (reference stone floor) */
  for (var fr = 0; fr < 4; fr++) { var fy = 470 + fr * 38, fh = 40 + fr * 6;
    for (var fc = 0; fc < 6; fc++) { var fx2 = -60 + fc * 220 - fr * 34;
      s += PG([[fx2, fy], [fx2 + 216, fy], [fx2 + 196, fy + fh], [fx2 - 20, fy + fh]],
        ctx.grad(mix((fr + fc) % 2 ? '#2a4232' : '#1e3328', cfg.floor1, 0.16), '#0d1710', 0.6, 1),
        ' stroke="#0a120c" stroke-width="4.4"'); } }
  /* round28: cracked dark-green stone on both carpet flanks — one compact
     path (plus a moss-green offset highlight), moss pools in the joints */
  var crackD = 'M40 500L86 514 74 534 118 548M86 514L104 500M150 486L188 502 176 522 214 534M188 502L206 490'
    + 'M60 566L104 578 92 598 138 610M104 578L124 564M196 556L230 570 214 590M262 492L296 504 286 520M110 530L146 542 136 560'
    + 'M1160 500L1114 514 1126 534 1082 548M1114 514L1096 500M1050 486L1012 502 1024 522 986 534M1012 502L994 490'
    + 'M1140 566L1096 578 1108 598 1062 610M1096 578L1076 564M1004 556L970 570 986 590M938 492L904 504 914 520M1090 530L1054 542 1064 560'
    + 'M238 494L282 508 268 528 306 540M282 508L302 496M196 532L238 544 226 562M962 494L918 508 932 528 894 540M918 508L898 496M1004 532L962 544 974 562';
  s += '<g transform="translate(2.5 2.5)">' + P(crackD, 'none', ' stroke="#62b879" stroke-width="1.9" fill="none" opacity=".7" stroke-linejoin="round"') + '</g>'
     + P(crackD, 'none', ' stroke="#0a120c" stroke-width="4.4" fill="none" opacity=".95" stroke-linejoin="round"');
  [[90, 522], [210, 512], [130, 592], [300, 506], [1110, 522], [990, 512], [1070, 592], [900, 506]].forEach(function (mp) {
    s += EL(mp[0], mp[1], 36, 8, '#2a4232', ' opacity=".5"') + EL(mp[0] + 8, mp[1] - 2, 20, 5, '#385b32', ' opacity=".45"');
  });
  for (var i = 0; i <= 12; i++) { var x = i * 100; s += LN(600 + (x - 600) * 0.42, 470, x - 140 + i * 24, 620, dark(cfg.floor1, 0.45), 2.4, 0.75); }
  [492, 522, 560, 606].forEach(function (y, ri) { s += LN(0, y, 1200, y, dark(cfg.floor1, 0.4), 2.4, 0.7); for (var j = 0; j < 14; j++) if ((j + ri) % 3 === 0) s += RC(30 + j * 86, y + 5, 44, 9, lite(cfg.accent, 0.25), ' opacity=".18"'); });
  /* woven carpet runner with a filled medallion — pattern, not orbit lines */
  s += PG([[376, 468], [824, 468], [1014, 620], [186, 620]], mix(s11GOLD, '#80552c', 0.35), ' stroke="' + INK + '" stroke-width="4.4"');
  s += PG([[402, 470], [798, 470], [976, 620], [224, 620]], ctx.grad('#d40f2e', '#66071a', 0.5, 1), ' stroke="' + s11GOLDL + '" stroke-width="7"');
  for (var rw = 0; rw < 6; rw++) { var ry2 = 486 + rw * 23, hw = 118 + rw * 24, dh = 8 + rw * 2.2;
    for (var dm = -2; dm <= 2; dm++) { var dx2 = 600 + dm * hw * 0.42, dw2 = hw * 0.2;
      s += PG([[dx2, ry2 - dh], [dx2 + dw2, ry2], [dx2, ry2 + dh], [dx2 - dw2, ry2]], 'none', ' stroke="' + s11GOLDL + '" stroke-width="2.6" fill="none" opacity=".9"') + CI(dx2, ry2, 2.6 + rw * 0.5, GEM[(rw + dm + 5) % GEM.length]); } }
  s += PG([[512, 482], [688, 482], [792, 606], [408, 606]], 'none', ' stroke="' + lite(cfg.accent, 0.4) + '" stroke-width="2.4" fill="none" opacity=".85"');
  for (var dp = 0; dp < 7; dp++) { var dy = 492 + dp * 18, dw = 58 + dp * 17; s += PG([[600, dy - 9], [600 + dw * 0.34, dy], [600, dy + 9], [600 - dw * 0.34, dy]], [s11EMERALD, s11GOLDL, s11VIOLET, s11RUBY][dp % 4], ' opacity=".92" stroke="' + INK + '" stroke-width="1.4"'); }
  s += EL(600, 548, 150, 30, ctx.grad('#c01830', '#5c0a16', 0.6, 1), ' opacity=".8" stroke="' + s11GOLDL + '" stroke-width="2.6"');
  s += ST(600, 548, 26, lite(cfg.accent, 0.55), 0.95);
  /* round6 carpet weave: edge diamonds, lattice, medallion rings, fringe */
  for (var cd = 0; cd < 9; cd++) {
    var ct = cd / 8, cex = 470 + (340 - 470) * ct, cex2 = 730 + (860 - 730) * ct, cey = 476 + ct * 138;
    s += PG([[cex, cey - 7], [cex + 11, cey], [cex, cey + 7], [cex - 11, cey]], cd % 2 ? lite(cfg.accent, 0.45) : cfg.glass[cd % cfg.glass.length], ' opacity=".92"');
    s += PG([[cex2, cey - 7], [cex2 + 11, cey], [cex2, cey + 7], [cex2 - 11, cey]], cd % 2 ? cfg.glass[(cd + 1) % cfg.glass.length] : lite(cfg.accent, 0.45), ' opacity=".92"');
  }
  for (var cl = 0; cl < 6; cl++) {
    var ly2 = 486 + cl * 22, lw2 = 96 + cl * 26;
    s += LN(600 - lw2, ly2, 600 + lw2, ly2, lite(cfg.accent, 0.3), 1.8, 0.55);
    for (var cm = -2; cm <= 2; cm++) if (cm) s += ST(600 + cm * lw2 * 0.42, ly2 + 10, 7, cfg.glass[(cl + cm + 4) % cfg.glass.length], 0.85);
  }
  s += EL(600, 548, 196, 40, 'none', ' stroke="' + lite(cfg.accent, 0.45) + '" stroke-width="2.4" stroke-dasharray="9 7" opacity=".85"');
  s += EL(600, 548, 104, 21, 'none', ' stroke="' + lite(cfg.accent, 0.55) + '" stroke-width="2.2" opacity=".9"');
  for (var cfr = 0; cfr < 17; cfr++) s += LN(352 + cfr * 31, 618, 346 + cfr * 31, 620, lite(cfg.accent, 0.4), 2.6, 0.9);
  /* slab reflections, scattered petals and crystal shards across the floor */
  for (var rf2 = 0; rf2 < 12; rf2++) s += EL(70 + rf2 * 98 + (rf2 % 3) * 18, 500 + (rf2 % 4) * 30, 38, 7, '#f09030', ' opacity=".26"');
  for (var pt = 0; pt < 34; pt++) { var px = 30 + ctx.r() * 1140, py = 484 + ctx.r() * 128; s += pt % 3 ? EL(px, py, 7, 3.6, ['#d98a94', '#ffd7e8', lite(cfg.accent, 0.4)][pt % 3], ' opacity=".8" transform="rotate(' + (pt * 37 % 70 - 35) + ' ' + px + ' ' + py + ')"') : PG([[px, py - 8], [px + 6, py + 5], [px - 6, py + 5]], lite(cfg.accent, 0.45), ' opacity=".85"'); }
  s += EL(600, 548, 430, 66, cfg.glow, ' opacity=".1"');
  return s;
}
function constellation(ctx, x, y, scale, accent) {
  /* a named star-pattern: bright nodes joined by hairlines, never a bare streak */
  var pts = [[0, 0], [34, -22], [72, -14], [104, -44], [138, -30], [168, -58]], s = '';
  for (var i = 0; i < pts.length - 1; i++) s += LN(x + pts[i][0] * scale, y + pts[i][1] * scale, x + pts[i + 1][0] * scale, y + pts[i + 1][1] * scale, lite(accent, 0.5), 1.6, 0.65);
  pts.forEach(function (p, j) { s += ST(x + p[0] * scale, y + p[1] * scale, (j % 2 ? 6 : 9) * scale, j % 2 ? '#ffffff' : lite(accent, 0.55), 0.95); });
  return s;
}
function cloudBank(ctx, x, y, w, c, accent) {
  var s = '';
  for (var i = 0; i < 6; i++) { var cx = x + w * (0.12 + i * 0.16), cy = y + (i % 2) * 13; s += EL(cx, cy, w * 0.15, 20 + (i % 3) * 6, ctx.grad(lite(c, 0.16), dark(c, 0.38), 0.7, 1), ' opacity=".88"'); }
  s += P('M' + x + ' ' + (y + 16) + ' Q' + (x + w / 2) + ' ' + (y - 16) + ' ' + (x + w) + ' ' + (y + 14), 'none', ' stroke="' + lite(accent, 0.5) + '" stroke-width="3" fill="none" opacity=".75"');
  return s;
}
function birdFlock(x, y, n, c) {
  var s = '';
  for (var i = 0; i < n; i++) { var bx = x + i * 44, by = y + (i % 3) * 17, w = 13 - (i % 3) * 2; s += P('M' + (bx - w) + ' ' + by + ' Q' + (bx - w / 3) + ' ' + (by - w * 0.62) + ' ' + bx + ' ' + by + ' Q' + (bx + w / 3) + ' ' + (by - w * 0.62) + ' ' + (bx + w) + ' ' + by, 'none', ' stroke="' + c + '" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".85"'); }
  return s;
}
function skyDensity(ctx, cfg, chapterIdx) {
  var s = '';
  /* layered cloud banks with lit rims fill the upper sky */
  s += cloudBank(ctx, -40, 66, 430, cfg.far, '#b98fd4') + cloudBank(ctx, 820, 52, 420, cfg.far, '#b98fd4');
  s += cloudBank(ctx, 330, 30, 520, mix(cfg.far, cfg.sky1, 0.4), '#9864bd');
  s += cloudBank(ctx, 60, 150, 340, mix(cfg.far, cfg.sky1, 0.55), '#b98fd4') + cloudBank(ctx, 800, 138, 360, mix(cfg.far, cfg.sky1, 0.55), '#9864bd');
  s += birdFlock(150, 128, 7, '#d6c0e5') + birdFlock(880, 158, 6, '#c9aede') + birdFlock(520, 92, 5, '#d6c0e5');
  s += constellation(ctx, 96, 196, 0.92, cfg.accent) + constellation(ctx, 880, 232, 0.78, cfg.glow) + constellation(ctx, 470, 150, 0.62, cfg.accent);
  /* distant mountain ridge + a second, smaller spire row behind the main skyline */
  s += P('M0 470 L90 356 L190 420 L310 330 L430 414 L560 344 L700 420 L830 336 L960 414 L1080 352 L1200 418 L1200 470Z', dark(cfg.far, 0.42), ' opacity=".8"');
  for (var i = 0; i < 12; i++) { var sx = 14 + i * 102 + (i % 2) * 18; s += spire(ctx, sx, 470, 38, 168 + (i % 3) * 44, dark(cfg.far, 0.18), cfg.accent, i % 4 === 3); }
  /* hanging pennant strings from the top corners */
  [[0, 1], [1200, -1]].forEach(function (side) {
    for (var j = 0; j < 9; j++) { var px = side[0] + side[1] * (22 + j * 32), py = 10 + j * 12; s += PG([[px, py], [px + side[1] * 23, py + 6], [px + side[1] * 5, py + 26]], ['#b03030', '#f09030', '#385b32'][j % 3], ' stroke="' + INK + '" stroke-width="1.8" opacity=".95"'); }
  });
  if (chapterIdx >= 2) { /* floating isles with crystal roots */
    [[210, 250], [972, 286]].forEach(function (isle) {
      s += PG([[isle[0] - 74, isle[1]], [isle[0] + 74, isle[1]], [isle[0] + 26, isle[1] + 52], [isle[0], isle[1] + 86], [isle[0] - 30, isle[1] + 48]], ctx.grad(lite(cfg.stone, 0.25), dark(cfg.stone, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
      s += crystalCluster(ctx, isle[0], isle[1] - 4, 30, cfg.accent) + spire(ctx, isle[0] - 52, isle[1] + 2, 30, 92, cfg.mid, cfg.accent, false);
    });
  }
  return s;
}
function roofDetail(ctx, cfg) {
  /* tiles, ridge ornaments, chimneys with smoke, dormers on the ch.1 roof */
  var s = '';
  for (var row = 0; row < 6; row++) { var y = 146 - row * 17, inset = row * 52; for (var t = 0; t < 13 - row * 2; t++) { var x = 310 + inset + t * 44; s += P('M' + x + ' ' + y + ' Q' + (x + 22) + ' ' + (y - 13) + ' ' + (x + 44) + ' ' + y, 'none', ' stroke="' + dark(cfg.mid, 0.55) + '" stroke-width="2.6" fill="none" opacity=".8"'); } }
  [408, 600, 792].forEach(function (x, i) { s += ST(x, 74 - Math.abs(i - 1) * -34, 13, lite(cfg.accent, 0.5), 0.95) + LN(x, 92 - Math.abs(i - 1) * -30, x, 116 - Math.abs(i - 1) * -24, cfg.accent, 3.4); });
  [[386, 118], [814, 118]].forEach(function (ch) {
    s += RC(ch[0] - 15, ch[1] - 44, 30, 48, ctx.grad(lite(cfg.stone, 0.3), dark(cfg.stone, 0.5), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    for (var sm = 0; sm < 4; sm++) s += EL(ch[0] + sm * 9, ch[1] - 58 - sm * 17, 12 + sm * 6, 8 + sm * 4, '#f6f1e8', ' opacity="' + (0.34 - sm * 0.07) + '"');
  });
  [470, 668].forEach(function (x) { s += PG([[x - 30, 168], [x, 128], [x + 30, 168]], ctx.grad(lite(cfg.mid, 0.3), dark(cfg.mid, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + archWindow(ctx, x - 17, 140, 34, 52, cfg.glass, true); });
  return s;
}
function segmentedBeam(ctx, cfg, y) {
  /* broken entablature: three stone segments with open gaps, scalloped
     valance and hanging lanterns — never one bar across the subjects */
  var s = '';
  [[64, 372], [452, 748], [828, 1136]].forEach(function (seg) {
    s += RC(seg[0], y, seg[1] - seg[0], 32, mix(cfg.stone, '#492413', 0.35), ' stroke="' + s11GOLD + '" stroke-width="4.4"');
    s += LN(seg[0], y + 5, seg[1], y + 5, s11GOLDL, 3.4, 0.95) + LN(seg[0], y + 27, seg[1], y + 27, s11GOLD, 3.4, 0.95);
    for (var x = seg[0] + 26; x < seg[1] - 12; x += 52) s += ST(x, y + 15, 8.5, lite(cfg.accent, 0.5), 0.92);
    for (var sc = seg[0] + 8; sc < seg[1] - 16; sc += 34) s += P('M' + sc + ' ' + (y + 30) + ' Q' + (sc + 17) + ' ' + (y + 52) + ' ' + (sc + 34) + ' ' + (y + 30) + 'Z', ctx.grad(cfg.banner, dark(cfg.banner, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="1.8"');
  });
  [412, 788].forEach(function (x) {
    s += LN(x, y + 6, x, y + 44, cfg.accent, 3) + RC(x - 14, y + 44, 28, 38, 'none', ' stroke="' + cfg.accent + '" stroke-width="3" rx="6"') + flame(x, y + 76, 24, '#f08c2e', '#ffe9a8');
  });
  return s;
}
function starRing(cx, cy, rx, ry, accent, n) {
  /* orbiting crystals as solid nodes, no bare ellipse line */
  var s = '';
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; s += i % 2 ? ST(x, y, 9, lite(accent, 0.5), 0.95) : CI(x, y, 6.5, ctxlessRad(accent), ' stroke="' + INK + '" stroke-width="1.8"'); }
  return s;
}
function ctxlessRad(c) { return lite(c, 0.35); }
/* ---------- round6: wall dressing so no wall is a flat slab ---------- */
function wallDressing(ctx, cfg) {
  var s = '';
  /* stone-brick courses + staggered joints across the whole mid wall */
  for (var row = 0; row < 9; row++) {
    var y = 196 + row * 32;
    s += LN(96, y, 1104, y, dark(cfg.stone, 0.55), 2, 0.4);
    for (var j = 0; j < 14; j++) { var x = 130 + j * 74 + (row % 2) * 36; s += LN(x, y, x, y + 32, dark(cfg.stone, 0.5), 1.7, 0.34); }
  }
  /* woven tapestries with emblems between the windows */
  [196, 470, 730, 1004].forEach(function (x, i) {
    var c = ['#385b32', '#385b32', '#701018', '#385b32'][i];
    s += RC(x - 44, 164, 88, 200, mix(s11GOLD, '#492413', 0.42), ' stroke="' + INK + '" stroke-width="3"');
    s += RC(x - 37, 171, 74, 186, 'none', ' stroke="' + s11GOLDL + '" stroke-width="2.4" opacity=".95"');
    s += LN(x - 34, 178, x + 34, 178, cfg.accent, 4);
    s += P('M' + (x - 30) + ' 178 L' + (x + 30) + ' 178 L' + (x + 30) + ' 322 L' + x + ' 352 L' + (x - 30) + ' 322Z',
      ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += RC(x - 30, 196, 60, 9, s11GOLDL, ' opacity=".95"') + RC(x - 30, 300, 60, 9, s11GOLDL, ' opacity=".95"');
    for (var tp = 0; tp < 3; tp++) s += PG([[x, 216 + tp * 26], [x + 11, 229 + tp * 26], [x, 242 + tp * 26], [x - 11, 229 + tp * 26]], 'none', ' stroke="' + s11GOLDL + '" stroke-width="2.2" fill="none" opacity=".85"');
    s += i % 2 ? CI(x, 250, 21, 'none', ' stroke="' + lite(cfg.accent, 0.5) + '" stroke-width="3"') + ST(x, 250, 12, lite(cfg.accent, 0.55))
      : ST(x, 250, 22, lite(cfg.accent, 0.5)) + CI(x, 250, 6, '#fff6da');
    for (var fr = 0; fr < 5; fr++) s += LN(x - 22 + fr * 11, 330, x - 22 + fr * 11, 344, lite(cfg.accent, 0.35), 2.4, 0.9);
  });
  /* arched niches with guardian statues + candle glow */
  [322, 600, 878].forEach(function (x, i) {
    s += P('M' + (x - 56) + ' 470 L' + (x - 56) + ' 324 Q' + x + ' 268 ' + (x + 56) + ' 324 L' + (x + 56) + ' 470Z', mix(s11GOLD, cfg.stone, 0.45), ' stroke="' + INK + '" stroke-width="3"');
    s += P('M' + (x - 44) + ' 470 L' + (x - 44) + ' 330 Q' + x + ' 282 ' + (x + 44) + ' 330 L' + (x + 44) + ' 470Z',
      ctx.grad(dark(cfg.stone, 0.35), dark(cfg.stone, 0.72), 0.6, 1), ' stroke="' + lite(cfg.accent, 0.3) + '" stroke-width="2.6" opacity=".92"');
    s += EL(x, 392, 34, 52, cfg.glow, ' opacity=".16"');
    s += statueArt(ctx, x, 470, 148, dark(cfg.stone, 0.08), cfg.accent, i === 1);
    s += candles(ctx, x - 40, 470, 2, cfg.accent) + candles(ctx, x + 16, 470, 2, cfg.accent);
  });
  /* wall torches: bracket, flame, halo — four pools of warm light */
  [128, 408, 792, 1072].forEach(function (x) {
    s += EL(x, 298, 76, 96, '#f09030', ' opacity=".22"') + EL(x, 300, 40, 54, '#ffd97a', ' opacity=".22"');
    s += PG([[x - 13, 318], [x + 13, 318], [x + 6, 348], [x - 6, 348]], ctx.grad(lite(cfg.accent, 0.4), dark(cfg.accent, 0.5)), ' stroke="' + INK + '" stroke-width="2"');
    s += LN(x, 348, x, 382, dark(cfg.stone, 0.4), 6) + CI(x, 384, 6, lite(cfg.accent, 0.45), ' stroke="' + INK + '" stroke-width="1.8"');
    s += flame(x, 318, 46, '#f0642e', '#ffe9a8') + flame(x - 9, 322, 26, '#f2a541', '#fff6da') + flame(x + 10, 322, 22, '#f2a541', '#fff6da');
    s += sparkles(ctx, x - 26, 252, 52, 52, 7, ['#ffd97a', '#ffffff'], 3.2);
  });
  /* hanging chains + lanterns from the top edge */
  [250, 600, 950].forEach(function (x, i) {
    s += chain(x, 0, x, 74 + i * 14, 0, dark(cfg.accent, 0.2));
    var ly = 84 + i * 14;
    s += EL(x, ly + 20, 40, 48, cfg.glow, ' opacity=".17"');
    s += RC(x - 17, ly, 34, 44, 'none', ' stroke="' + cfg.accent + '" stroke-width="3" rx="7"');
    s += flame(x, ly + 38, 27, '#f08c2e', '#ffe9a8') + PG([[x - 20, ly], [x, ly - 15], [x + 20, ly]], dark(cfg.accent, 0.3), ' stroke="' + INK + '" stroke-width="2"');
  });
  return s;
}
/* ---------- round6: 16 resonance silhouettes (§98, no recolour template) ---------- */
function moonShape(cx, cy, r, c, liteC) {
  return P('M' + (cx + r * 0.55) + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 1 0 ' + (cx + r * 0.55) + ' ' + (cy + r) +
    ' A' + r * 0.8 + ' ' + r * 0.8 + ' 0 1 1 ' + (cx + r * 0.55) + ' ' + (cy - r) + 'Z', c, ' stroke="' + INK + '" stroke-width="3"') +
    ST(cx + r * 0.72, cy - r * 0.5, r * 0.24, liteC, 0.95);
}
function resonanceFxArt(id, color) {
  var ctx = new Ctx('reso' + id), c = color || '#f0e4cc', lc = lite(c, 0.55), dc = dark(c, 0.35), s = '';
  var cx = 120, cy = 118;
  switch (id) {
    case 'solar_trinity': /* three suns in a triangle, merged rays */
      s += rays(cx, 78, 30, 58, 12, c, 0.85) + CI(cx, 78, 32, ctx.rad('#fff6da', dc), ' stroke="' + INK + '" stroke-width="3"');
      [[62, 164], [178, 164]].forEach(function (p) { s += rays(p[0], p[1], 22, 44, 10, c, 0.8) + CI(p[0], p[1], 24, ctx.rad('#fff3c4', dc), ' stroke="' + INK + '" stroke-width="3"'); });
      s += LN(cx, 112, 70, 142, lc, 3, 0.8) + LN(cx, 112, 170, 142, lc, 3, 0.8) + LN(88, 164, 152, 164, lc, 3, 0.8) + ST(cx, 140, 15, '#ffffff', 0.95); break;
    case 'lunar_trinity': /* three moon phases over a tide line */
      s += moonShape(58, 92, 34, ctx.grad('#ffffff', c, 0.7, 1), lc) + moonShape(122, 74, 42, ctx.grad('#ffffff', dc, 0.7, 1), '#ffffff') + moonShape(184, 96, 30, ctx.grad(lc, dc, 0.7, 1), lc);
      for (var wv = 0; wv < 3; wv++) s += P('M14 ' + (168 + wv * 22) + ' Q52 ' + (148 + wv * 22) + ' 90 ' + (168 + wv * 22) + ' T166 ' + (168 + wv * 22) + ' T226 ' + (168 + wv * 22), 'none', ' stroke="' + (wv % 2 ? lc : c) + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"'); break;
    case 'void_trinity': /* three claw rifts tearing the dark */
      [-46, 0, 46].forEach(function (dx, i) {
        s += P('M' + (cx + dx - 16) + ' 26 Q' + (cx + dx + 26) + ' 96 ' + (cx + dx - 6) + ' 214 Q' + (cx + dx - 30) + ' 110 ' + (cx + dx - 16) + ' 26Z',
          ctx.grad(lc, '#16060b', 0.6, 1), ' stroke="' + c + '" stroke-width="3"');
        s += crystal(ctx, cx + dx + 20, 66 + i * 52, 13, c, 24 - i * 20);
      });
      s += sparkles(ctx, 18, 20, 204, 200, 18, [lc, '#ffffff'], 3.6); break;
    case 'verdant_trinity': /* ancient tree, three-leaf canopy */
      s += branch(ctx, cx - 8, 214, 132, -26, '#3d2a18', c) + branch(ctx, cx + 10, 214, 140, 22, '#33240f', lc);
      s += P('M' + (cx - 17) + ' 218 Q' + (cx - 8) + ' 128 ' + (cx - 24) + ' 84 L' + (cx + 20) + ' 80 Q' + (cx + 10) + ' 140 ' + (cx + 18) + ' 218Z',
        ctx.grad('#6d4c2c', '#2c1c0e', 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
      [[cx, 58, 44], [cx - 56, 96, 34], [cx + 58, 96, 34]].forEach(function (p) { s += leaf(p[0], p[1], p[2], c, p[0] < cx ? -34 : p[0] > cx ? 34 : 0); });
      for (var lf = 0; lf < 9; lf++) s += leaf(38 + lf * 21, 128 + (lf % 3) * 26, 15, lf % 2 ? lc : c, -55 + lf * 14);
      s += EL(cx, 128, 15, 24, ctx.rad('#ffffff', c), ' stroke="' + INK + '" stroke-width="2.4"'); break;
    case 'astral_trinity': /* constellation triangle, linked stars */
      var pts = [[cx, 34], [40, 188], [200, 188], [cx, 128]];
      s += LN(pts[0][0], pts[0][1], pts[1][0], pts[1][1], lc, 3, 0.9) + LN(pts[0][0], pts[0][1], pts[2][0], pts[2][1], lc, 3, 0.9) +
        LN(pts[1][0], pts[1][1], pts[2][0], pts[2][1], lc, 3, 0.9) + LN(pts[0][0], pts[0][1], pts[3][0], pts[3][1], c, 2.4, 0.8) +
        LN(pts[1][0], pts[1][1], pts[3][0], pts[3][1], c, 2.4, 0.8) + LN(pts[2][0], pts[2][1], pts[3][0], pts[3][1], c, 2.4, 0.8);
      pts.forEach(function (p, i) { s += ST(p[0], p[1], i === 3 ? 24 : 30, i % 2 ? lc : '#ffffff', 0.98) + CI(p[0], p[1], 6, c); });
      s += sparkles(ctx, 14, 14, 212, 212, 26, [lc, '#ffffff', c], 3.8); break;
    case 'eclipse': /* black disc, corona, crescent bite */
      s += rays(cx, cy, 62, 104, 18, c, 0.9) + CI(cx, cy, 64, 'none', ' stroke="' + lc + '" stroke-width="5" opacity=".95"');
      s += CI(cx, cy, 54, ctx.rad('#341720', '#0c0406'), ' stroke="' + INK + '" stroke-width="3"');
      s += moonShape(cx + 30, cy - 8, 40, ctx.grad('#ffffff', c, 0.7, 1), '#ffffff');
      s += ST(cx - 44, cy + 44, 13, '#ffffff', 0.95) + sparkles(ctx, 16, 16, 208, 208, 16, [lc, '#ffffff'], 3.4); break;
    case 'dawn_resonance': /* sunrise fan over a horizon */
      s += rays(cx, 168, 52, 112, 11, c, 0.9, Math.PI, Math.PI * 2);
      s += P('M' + (cx - 62) + ' 168 A62 62 0 0 1 ' + (cx + 62) + ' 168Z', ctx.rad('#fff6da', dc), ' stroke="' + INK + '" stroke-width="3"');
      s += LN(12, 168, 228, 168, lc, 5) + LN(30, 192, 210, 192, c, 4, 0.85) + LN(56, 214, 184, 214, dc, 4, 0.8);
      s += birdFlock(52, 52, 4, lc) + ST(cx, 66, 14, '#ffffff', 0.95); break;
    case 'dusk': /* flame burst: setting sun dissolving into fire */
      s += flame(cx, 176, 118, dc, '#fff3c4') + flame(cx - 58, 192, 74, c, '#ffe9a8') + flame(cx + 60, 192, 82, c, '#ffe9a8');
      s += CI(cx, 128, 34, ctx.rad('#fff3c4', dc), ' stroke="' + INK + '" stroke-width="3"');
      s += sparkles(ctx, 22, 22, 196, 150, 24, [lc, '#ffd97a', '#ffffff'], 4.2); break;
    case 'singularity': /* gravity well: spiral rings into a black core */
      for (var gr = 0; gr < 5; gr++) s += EL(cx, cy, 96 - gr * 17, 40 - gr * 6, 'none', ' stroke="' + (gr % 2 ? lc : c) + '" stroke-width="5" opacity="' + (0.95 - gr * 0.12) + '" transform="rotate(' + (-16 + gr * 9) + ' ' + cx + ' ' + cy + ')"');
      s += CI(cx, cy, 30, ctx.rad('#542231', '#090304'), ' stroke="' + lc + '" stroke-width="3.4"');
      for (var ob = 0; ob < 8; ob++) { var oa = ob / 8 * Math.PI * 2; s += crystal(ctx, cx + Math.cos(oa) * 98, cy + Math.sin(oa) * 58, 12, c, ob * 36); }
      s += P('M' + cx + ' 12 Q' + (cx + 8) + ' 62 ' + cx + ' 88 Q' + (cx - 8) + ' 62 ' + cx + ' 12Z', lc, ' opacity=".85"') +
        P('M' + cx + ' 228 Q' + (cx + 8) + ' 178 ' + cx + ' 150 Q' + (cx - 8) + ' 178 ' + cx + ' 228Z', lc, ' opacity=".85"'); break;
    case 'genesis': /* sprouting seed under a young sun */
      s += rays(186, 52, 24, 44, 10, '#ffd97a', 0.9) + CI(186, 52, 26, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"');
      s += EL(cx, 168, 40, 54, ctx.rad('#ffffff', dc), ' stroke="' + INK + '" stroke-width="3.4"');
      s += P('M' + cx + ' 118 Q' + (cx + 22) + ' 168 ' + cx + ' 218 Q' + (cx - 22) + ' 168 ' + cx + ' 118', 'none', ' stroke="' + lc + '" stroke-width="4" fill="none"');
      s += branch(ctx, cx, 122, 74, -30, '#3d2a18', c) + branch(ctx, cx, 122, 74, 30, '#3d2a18', lc);
      s += leaf(cx - 38, 66, 26, c, -42) + leaf(cx + 40, 60, 28, lc, 42) + leaf(cx, 40, 24, c, 0);
      s += P('M28 222 Q78 202 120 220 T212 220', 'none', ' stroke="' + dc + '" stroke-width="6" fill="none" stroke-linecap="round"'); break;
    case 'celestial_storm': /* lightning chain between storm stars */
      [[52, 40], [128, 26], [196, 58]].forEach(function (p) { s += ST(p[0], p[1], 22, '#ffffff', 0.98) + CI(p[0], p[1], 5, c); });
      [[66, 58], [128, 46], [186, 76]].forEach(function (p, i) {
        s += PG([[p[0], p[1]], [p[0] - 20, p[1] + 66], [p[0] - 2, p[1] + 66], [p[0] - 26, p[1] + 142], [p[0] + 24, p[1] + 52], [p[0] + 4, p[1] + 52], [p[0] + 22, p[1] - 6]],
          ctx.grad('#ffffff', dc, 0.4, 1), ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"');
      });
      s += sparkles(ctx, 14, 90, 212, 130, 20, [lc, '#ffffff'], 3.8); break;
    case 'blood_moon': /* red moon, dripping */
      s += CI(cx, 100, 62, ctx.rad('#ffb3ab', '#7d1020'), ' stroke="' + INK + '" stroke-width="3.4"');
      s += CI(cx - 22, 78, 13, '#a52b3a', ' opacity=".8"') + CI(cx + 26, 122, 17, '#8c1d2c', ' opacity=".8"') + CI(cx + 8, 66, 9, '#c24d63', ' opacity=".75"');
      s += CI(cx - 52, 88, 48, '#15070b', ' opacity=".55"');
      [-38, -8, 24, 48].forEach(function (dx, i) {
        s += P('M' + (cx + dx) + ' 152 Q' + (cx + dx + 9) + ' ' + (182 + i * 12) + ' ' + (cx + dx) + ' ' + (206 + i * 10) + ' Q' + (cx + dx - 9) + ' ' + (182 + i * 12) + ' ' + (cx + dx) + ' 152Z', '#c21830', ' stroke="' + INK + '" stroke-width="2"');
      });
      s += eyesGlow(cx, 100, 24, '#ffd9dd', 5); break;
    case 'wild_growth_resonance': /* vines curling around a moon */
      s += moonShape(cx + 16, cy, 56, ctx.grad('#ffffff', c, 0.7, 1), '#ffffff');
      for (var vn = 0; vn < 3; vn++) {
        var r0 = 84 - vn * 16;
        s += P('M' + (cx - r0) + ' ' + (cy + 70) + ' Q' + (cx - r0 - 26) + ' ' + (cy - 40) + ' ' + (cx - 20) + ' ' + (cy - r0) + ' Q' + (cx + r0) + ' ' + (cy - r0 + 26) + ' ' + (cx + r0 - 8) + ' ' + (cy + 34),
          'none', ' stroke="' + (vn % 2 ? lc : dc) + '" stroke-width="6" fill="none" stroke-linecap="round"');
      }
      for (var vl = 0; vl < 10; vl++) { var va = vl / 10 * Math.PI * 2; s += leaf(cx + Math.cos(va) * 88, cy + Math.sin(va) * 82, 17, vl % 2 ? lc : c, va * 57); }
      s += ST(cx - 66, cy - 66, 12, '#ffffff', 0.95); break;
    case 'supernova': /* star explosion + shockwave */
      s += rays(cx, cy, 26, 112, 16, c, 0.95) + rays(cx, cy, 20, 82, 12, lc, 0.9);
      s += CI(cx, cy, 40, 'none', ' stroke="' + lc + '" stroke-width="4" opacity=".9"') + CI(cx, cy, 76, 'none', ' stroke="' + c + '" stroke-width="3" stroke-dasharray="10 8" opacity=".85"');
      s += ST(cx, cy, 46, '#ffffff', 0.98) + CI(cx, cy, 17, ctx.rad('#ffffff', dc), ' stroke="' + INK + '" stroke-width="2.6"');
      for (var sh = 0; sh < 10; sh++) { var sa = sh / 10 * Math.PI * 2 + 0.3; s += crystal(ctx, cx + Math.cos(sa) * 102, cy + Math.sin(sa) * 102, 11, sh % 2 ? lc : c, sh * 36); } break;
    case 'twilight': /* hourglass of dusk, stars in the sand */
      s += RC(cx - 52, 22, 104, 15, ctx.grad(lc, dc), ' stroke="' + INK + '" stroke-width="2.6" rx="5"') + RC(cx - 52, 204, 104, 15, ctx.grad(lc, dc), ' stroke="' + INK + '" stroke-width="2.6" rx="5"');
      s += P('M' + (cx - 42) + ' 37 Q' + (cx - 44) + ' 92 ' + cx + ' 118 Q' + (cx + 44) + ' 92 ' + (cx + 42) + ' 37Z', '#f4e8c8', ' opacity=".42" stroke="' + INK + '" stroke-width="2.6"');
      s += P('M' + (cx - 42) + ' 204 Q' + (cx - 44) + ' 148 ' + cx + ' 122 Q' + (cx + 44) + ' 148 ' + (cx + 42) + ' 204Z', '#f4e8c8', ' opacity=".42" stroke="' + INK + '" stroke-width="2.6"');
      s += PG([[cx - 34, 44], [cx + 34, 44], [cx, 112]], ctx.grad('#f2a541', '#7d2430', 0.5, 1));
      s += PG([[cx, 132], [cx - 34, 198], [cx + 34, 198]], ctx.grad(c, dc, 0.5, 1));
      s += LN(cx, 112, cx, 150, lc, 3.4) + ST(cx - 16, 66, 9, '#ffffff', 0.95) + ST(cx + 14, 176, 10, '#ffffff', 0.95) + moonShape(cx + 74, 52, 26, ctx.grad('#ffffff', c, 0.7, 1), lc); break;
    case 'harmony': /* aurora bands over mirror shards */
      ['#4d9b73', '#f4ce83', '#9864bd', '#d94d58'].forEach(function (ac, i) {
        s += P('M6 ' + (52 + i * 30) + ' Q66 ' + (14 + i * 30) + ' 120 ' + (54 + i * 30) + ' T234 ' + (44 + i * 30) + ' L234 ' + (72 + i * 30) + ' Q170 ' + (104 + i * 30) + ' 116 ' + (80 + i * 30) + ' T6 ' + (82 + i * 30) + 'Z',
          ac, ' opacity="' + (0.62 - i * 0.09) + '"');
      });
      [[52, 196], [104, 212], [156, 196], [196, 214]].forEach(function (p, i) {
        s += PG([[p[0], p[1] - 34], [p[0] + 17, p[1]], [p[0] + 4, p[1] + 18], [p[0] - 15, p[1] - 4]],
          ctx.grad('#f7edd2', dc, 0.6, 1), ' stroke="' + INK + '" stroke-width="2.2"');
        s += ST(p[0], p[1] - 12, 8, '#ffffff', 0.95);
      });
      s += sparkles(ctx, 14, 12, 212, 150, 22, ['#ffffff', lc], 3.6); break;
    default:
      s += runeCircle(cx, cy, 82, c, 0.9) + ST(cx, cy, 52, lc, 0.98) + CI(cx, cy, 15, '#ffffff');
  }
  return ctx.svg('0 0 240 240', s, null, specAttr('resonance'));
}

/* round18: foreground architecture density — columns, arches, niches, tapestries, pennants, candelabra */
function r18Density(ctx,cfg,chapterIdx,bossBool){
 var s='',WINE='#701030',WINE2='#901030',IVORY='#f0e4cc',GOLD='#c69a50',GOLDL='#f0d070',STONE='#624838',DARK='#26142c',GREEN='#385b32';
 /* top arch band with ivory trim + keystones */
 s+=P('M0 0 L1200 0 L1200 54 Q900 118 600 96 Q300 118 0 54Z',ctx.grad(DARK,'#1a0f22',.4,1),' opacity=".96"');
 s+=P('M0 54 Q300 118 600 96 Q900 118 1200 54','none',' stroke="'+IVORY+'" stroke-width="5" fill="none" opacity=".85"');
 s+=P('M0 66 Q300 130 600 108 Q900 130 1200 66','none',' stroke="'+GOLD+'" stroke-width="3" fill="none" opacity=".9"');
 for(var k=0;k<9;k++){var kx=90+k*128,ky=62+Math.sin(k/8*Math.PI)*26;s+=PG([[kx,ky-16],[kx+13,ky],[kx,ky+20],[kx-13,ky]],k%2?WINE2:GOLD,' stroke="#1d140a" stroke-width="2"')+CI(kx,ky,4.5,IVORY);}
 /* pennant strings */
 for(var row=0;row<2;row++){var y0=84+row*44;s+=P('M-10 '+y0+' Q600 '+(y0+86)+' 1210 '+y0,'none',' stroke="'+GOLD+'" stroke-width="2.4" fill="none" opacity=".8"');
  for(var i=0;i<22;i++){var px=18+i*54,py=y0+Math.sin(i/21*Math.PI)*40+4;s+=PG([[px,py],[px+24,py+3],[px+12,py+30]],[WINE2,GREEN,'#b44e2c','#704080'][i%4],' opacity=".94" stroke="#1d140a" stroke-width="1.4"');}}
 /* side colonnades: stacked columns + capitals + niches */
 [0,1].forEach(function(side){
  for(var c=0;c<3;c++){var x=side?1200-58-c*74:14+c*74,w=44-c*6,top=96+c*26;
   s+=RC(x,top,w,524-top,ctx.grad(STONE,DARK,.3,1),' opacity=".97" stroke="#1d140a" stroke-width="2.4"');
   for(var fl=1;fl<4;fl++)s+=LN(x+fl*w/4,top+34,x+fl*w/4,592,'#2f1711',3,.55);
   s+=RC(x-7,top-16,w+14,20,ctx.grad(GOLDL,GOLD,.4,1),' stroke="#1d140a" stroke-width="2"');
   s+=RC(x-7,top+8,w+14,12,WINE,' stroke="#1d140a" stroke-width="1.6"');
   s+=RC(x-8,584,w+16,36,ctx.grad(STONE,DARK,.4,1),' stroke="#1d140a" stroke-width="2.2"');
   s+=RC(x+4,top+70,w-8,120,'#1e1517',' opacity=".9" stroke="'+IVORY+'" stroke-width="2.6"');
   s+=P('M'+(x+4)+' '+(top+96)+' Q'+(x+w/2)+' '+(top+58)+' '+(x+w-4)+' '+(top+96),'none',' stroke="'+IVORY+'" stroke-width="3" fill="none"');
   var cx=x+w/2;s+=CI(cx,top+112,9,IVORY)+P('M'+(cx-13)+' '+(top+186)+' Q'+cx+' '+(top+122)+' '+(cx+13)+' '+(top+186)+'Z',c%2?GREEN:WINE2,' opacity=".95"')+CI(cx,top+146,5,GOLDL);
  }
  /* hanging tapestry between columns */
  var tx=side?1046:84;s+=LN(tx-6,120,tx+76,120,GOLD,5,.95);
  s+=P('M'+tx+' 124 L'+(tx+46)+' 124 L'+(tx+46)+' 330 L'+(tx+23)+' 358 L'+(tx)+' 330Z',ctx.grad(WINE2,WINE,.3,1),' opacity=".96" stroke="'+GOLD+'" stroke-width="3"');
  s+=RC(tx+8,140,54,150,'none',' stroke="'+IVORY+'" stroke-width="2.4" opacity=".8"');
  s+=CI(tx+35,196,24,'none',' stroke="'+GOLDL+'" stroke-width="3.4"')+ST(tx+35,196,17,GOLDL,.95)+CI(tx+35,258,7,IVORY)+PG([[tx+35,282],[tx+47,300],[tx+35,318],[tx+23,300]],GREEN);
  for(var fr=0;fr<7;fr++)s+=LN(tx+6+fr*10,338-Math.abs(fr-3)*7,tx+6+fr*10,362-Math.abs(fr-3)*7,GOLDL,2.6,.9);
 });
 /* mid arches behind fighters (ivory trim, wine spandrels) */
 [300,600,900].forEach(function(ax,i){
  s+=P('M'+(ax-118)+' 470 L'+(ax-118)+' 250 Q'+ax+' 128 '+(ax+118)+' 250 L'+(ax+118)+' 470','none',' stroke="'+IVORY+'" stroke-width="6" fill="none" opacity=".5"');
  s+=P('M'+(ax-104)+' 470 L'+(ax-104)+' 256 Q'+ax+' 146 '+(ax+104)+' 256 L'+(ax+104)+' 470','none',' stroke="'+WINE2+'" stroke-width="9" fill="none" opacity=".55"');
  s+=CI(ax,168,11,GOLDL,' opacity=".9"')+ST(ax,168,7,WINE2,.95);
 });
 /* candelabra rows bottom corners + centre aisle candles */
 [86,196,1004,1114].forEach(function(cx){
  s+=LN(cx,606,cx,478,GOLD,6,.95)+PG([[cx-30,620],[cx+30,620],[cx+12,592],[cx-12,592]],STONE,' stroke="#1d140a" stroke-width="2"');
  [-34,0,34].forEach(function(off,j){var cy=478-Math.abs(off)*.55;s+=P('M'+cx+' 512 Q'+(cx+off)+' 500 '+(cx+off)+' '+cy,'none',' stroke="'+GOLD+'" stroke-width="4.4" fill="none"');
   s+=RC(cx+off-6,cy-34,12,36,IVORY,' stroke="#b9823f" stroke-width="1.6"')+EL(cx+off,cy-46,7,13,'#f09030')+EL(cx+off,cy-44,3.4,7,GOLDL)+EL(cx+off,cy-40,26,20,'#f4a63c',' opacity=".2"');});
 });
 for(var cd=0;cd<8;cd++){var dx=330+cd*78;s+=RC(dx,566,11,40,IVORY,' stroke="#b9823f" stroke-width="1.4"')+EL(dx+5,556,6,11,'#f09030')+EL(dx+5,554,3,6,GOLDL);}
 /* wine carpet narrowed to a perspective runner + ivory diamond inlay,
    so the dark stone flanks stay exposed on both sides */
 s+=PG([[452,620],[748,620],[672,492],[528,492]],WINE,' opacity=".38"');
 for(var d=0;d<9;d++){var ix=512+d*22,iy=592-(d%2)*26;s+=PG([[ix,iy-10],[ix+13,iy],[ix,iy+10],[ix-13,iy]],'none',' stroke="'+IVORY+'" stroke-width="2.2" opacity=".55"');}
 if(bossBool){s+=P('M0 0 L1200 0 L1200 30 Q600 84 0 30Z',WINE,' opacity=".9"');for(var b=0;b<7;b++)s+=ST(120+b*160,34,13,GOLDL,.9);}
 return s;
}


/* Round37 P0: true roof gables + sun disc like reference top band.
   Round28: denser tile brushwork as compact multi-subpath strokes (9 shingle
   courses clipped to the gable, 22 verticals, diagonal hatch ticks) so the
   scene SVG does not grow; sun disc shrunk and dimmed. */
function r37Roof(ctx,cfg,chapterIdx,bossBool){
 var s='',INK2='#140a06',TILE='#6d2410',TILE2='#a84a1e',GOLD='#c69a50',GOLDL='#f0d070',IVORY='#f0e4cc';
 /* three gable roofs: left, centre, right with dense tile rows */
 [[16,330,190],[330,870,230],[870,1184,190]].forEach(function(g,gi){
  var x0=g[0],x1=g[1],peak=g[2],cx=(x0+x1)/2,half=(x1-x0)/2,topY=220-peak,slope=(170-topY)/half;
  s+=PG([[x0,170],[cx,topY],[x1,170]],ctx.grad(TILE2,TILE,.3,1),' stroke="'+INK2+'" stroke-width="6.5" opacity=".98"');
  var rows='',verts='',hatch='',r,i,yy,ins,tx2,ty2;
  for(r=1;r<=9;r++){yy=170-r*17;ins=r*17/slope;if(yy<topY+8||ins>half-16)break;
   rows+='M'+f(x0+ins)+' '+yy+'L'+f(x1-ins)+' '+yy;}
  for(i=0;i<=22;i++){tx2=x0+14+i*(x1-x0-28)/22;ty2=topY+slope*Math.abs(tx2-cx)+7;
   verts+='M'+f(tx2)+' 166L'+f(tx2+(cx-tx2)*.14)+' '+f(ty2);}
  for(i=0;i<34;i++){tx2=x0+22+i*(x1-x0-44)/33;ty2=topY+slope*Math.abs(tx2-cx)+26+(i%3)*34;
   if(ty2<158)hatch+='M'+f(tx2)+' '+f(ty2)+'l13-11';}
  s+=P(rows,'none',' stroke="#2f1006" stroke-width="4.6" fill="none" opacity=".82"')
    +P(verts,'none',' stroke="'+INK2+'" stroke-width="2.6" fill="none" opacity=".52"')
    +P(hatch,'none',' stroke="#e08a4a" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"');
  s+=P('M'+x0+' 170 L'+cx+' '+topY+' L'+x1+' 170','none',' stroke="'+GOLD+'" stroke-width="7.5" fill="none"');
  s+=CI(cx,topY,13,GOLDL,' stroke="'+INK2+'" stroke-width="3"')+ST(cx,topY,8,'#901030',.95);
 });
 /* radiant sun disc centre-top, shrunk + dimmed (round28) */
 s+=EL(600,102,132,92,'#f09030',' opacity=".22"');
 s+=CI(600,102,64,ctx.rad('#f4ce83','#d97b26'),' stroke="#5c2408" stroke-width="5.5" opacity=".96"');
 s+=rays(600,102,68,102,18,'#e89a3a',.55);
 s+=CI(600,102,36,'none',' stroke="#a82e10" stroke-width="5" opacity=".85"')+ST(600,102,24,'#f0c860',.92);
 /* green rune banners flanking centre gable */
 [252,900].forEach(function(bx){
  s+=P('M'+bx+' 70 L'+(bx+64)+' 70 L'+(bx+64)+' 216 L'+(bx+32)+' 244 L'+bx+' 216Z',ctx.grad('#385b32','#0d1810',.3,1),' stroke="'+GOLD+'" stroke-width="3.4" opacity=".96"');
  s+=CI(bx+32,132,22,'none',' stroke="#62b879" stroke-width="3.4"')+ST(bx+32,132,14,'#62b879',.95)+CI(bx+32,184,7,IVORY);
 });
 return s;
}

/* Round24 B: boss-phase scene layers (A-077/086/094/102/103/104/106).
   Static shapes only -- zero new SMIL. phase: 1..3 boss phases,
   4 = aftermath dawn (A-106, wiring passes phase 4 after boss death). */
function scenePhaseLayer(ctx, cfg, chapterIdx, bossBool, phase) {
  if (!bossBool || !phase || phase < 2) return '';
  var s = '', i, a;
  if (phase >= 4) { /* A-106 aftermath: dawn glow, rising shards, still rings */
    s += EL(600, 470, 560, 150, '#f4ce83', ' opacity=".16"') + EL(600, 470, 340, 92, '#fff6da', ' opacity=".14"');
    s += rays(600, 470, 120, 300, 14, '#f4ce83', 0.22, Math.PI, Math.PI * 2);
    for (i = 0; i < 14; i++) s += crystal(ctx, 120 + i * 74, 300 - (i % 4) * 52, 12, '#f0e4cc', i * 24);
    s += EL(600, 300, 360, 104, 'none', ' stroke="#c69a50" stroke-width="3" opacity=".35"') + sparkles(ctx, 80, 120, 1040, 320, 30, ['#fff6da', '#f4ce83'], 3.4);
    return s;
  }
  if (chapterIdx === 0) { /* A-077 sun wheel cracks, gold energy leaks */
    s += CI(600, 192, 118, 'none', ' stroke="#f4ce83" stroke-width="5" opacity=".8"') + CI(600, 192, 132, 'none', ' stroke="#c69a50" stroke-width="3" stroke-dasharray="14 10" opacity=".8"');
    for (i = 0; i < 12; i++) { a = i / 12 * Math.PI * 2; s += LN(600 + Math.cos(a) * 96, 192 + Math.sin(a) * 96, 600 + Math.cos(a) * 128, 192 + Math.sin(a) * 128, '#f4ce83', 5, 0.85); }
    s += P('M548 108 L584 160 L562 214 L606 276', 'none', ' stroke="#fff6da" stroke-width="4" fill="none" opacity=".95"') + P('M668 118 L632 172 L658 228', 'none', ' stroke="#f4ce83" stroke-width="3.6" fill="none" opacity=".9"');
    for (i = 0; i < 10; i++) s += ST(500 + i * 22, 300 + (i % 3) * 34, 7, '#f4ce83', 0.9);
  } else if (chapterIdx === 1) { /* A-086 orbits counter-rotate, moonlight angle shifts */
    s += EL(600, 330, 330, 84, 'none', ' stroke="#f4e3bb" stroke-width="4" stroke-dasharray="18 12" opacity=".85" transform="rotate(7 600 330)"');
    s += EL(600, 330, 262, 128, 'none', ' stroke="#c69a50" stroke-width="3.4" stroke-dasharray="10 14" opacity=".8" transform="rotate(-11 600 330)"');
    for (i = 0; i < 8; i++) { a = i / 8 * Math.PI * 2 + 0.4; s += crystal(ctx, 600 + Math.cos(a) * 330, 330 + Math.sin(a) * 84, 13, '#f4e3bb', i * 30); }
    s += PG([[1024, 60], [1120, 60], [760, 470], [560, 470]], '#f4e8c8', ' opacity=".13"');
    if (phase >= 3) s += PG([[180, 40], [260, 40], [520, 470], [360, 470]], '#f4e8c8', ' opacity=".1"') + sparkles(ctx, 200, 80, 800, 300, 26, ['#ffffff', '#f4e3bb'], 3.2);
  } else if (chapterIdx === 2) { /* A-094 core pulse rings, fragments collapse inward */
    for (i = 0; i < 3; i++) s += CI(600, 252, 150 + i * 44, 'none', ' stroke="' + cfg.accent + '" stroke-width="' + (5 - i) + '" opacity="' + (0.75 - i * 0.2) + '" stroke-dasharray="' + (26 - i * 6) + ' 14"');
    for (i = 0; i < 12; i++) { a = i / 12 * Math.PI * 2; var rr = 300 - (i % 3) * 46; s += crystal(ctx, 600 + Math.cos(a) * rr, 252 + Math.sin(a) * rr * 0.62, 14, cfg.accent, i * 28); s += LN(600 + Math.cos(a) * (rr - 34), 252 + Math.sin(a) * (rr - 34) * 0.62, 600 + Math.cos(a) * (rr - 8), 252 + Math.sin(a) * (rr - 8) * 0.62, lite(cfg.accent, 0.5), 3.4, 0.85); }
    if (phase >= 3) s += CI(600, 252, 196, 'none', ' stroke="#d94d58" stroke-width="4" opacity=".65" stroke-dasharray="8 12"');
  } else { /* A-102/103/104 final altar: broken orbits, sun+moon, lit floor array */
    s += P('M300 356 A330 110 0 0 1 560 252', 'none', ' stroke="#f4ce83" stroke-width="5" fill="none" opacity=".9"') + P('M700 238 A330 110 0 0 1 900 356', 'none', ' stroke="#c69a50" stroke-width="5" fill="none" opacity=".9"');
    for (i = 0; i < 10; i++) s += crystal(ctx, 180 + i * 94, 150 + (i % 3) * 66, 14, i % 2 ? '#f4ce83' : '#b98fd4', i * 32);
    s += EL(600, 560, 330, 44, 'none', ' stroke="#f4ce83" stroke-width="4" opacity=".85"') + EL(600, 560, 240, 32, 'none', ' stroke="#c69a50" stroke-width="3.4" stroke-dasharray="12 8" opacity=".85"');
    for (i = 0; i < 16; i++) { a = i / 16 * Math.PI * 2; s += ST(600 + Math.cos(a) * 330, 560 + Math.sin(a) * 44, 8, '#f4ce83', 0.95); }
    if (phase >= 3) {
      s += RC(0, 0, 1200, 300, '#391923', ' opacity=".28"');
      s += CI(150, 100, 62, 'none', ' stroke="#f4ce83" stroke-width="5" opacity=".95"') + CI(1052, 92, 50, 'none', ' stroke="#f0e4cc" stroke-width="4" opacity=".95"');
      for (i = 0; i < 12; i++) { a = i / 12 * Math.PI * 2; s += LN(600 + Math.cos(a) * 430, 300 + Math.sin(a) * 190, 600 + Math.cos(a) * 350, 300 + Math.sin(a) * 150, '#f0e4cc', 3.4, 0.8); }
      s += P('M470 60 L540 170 L500 280', 'none', ' stroke="#d94d58" stroke-width="4" fill="none" opacity=".8"') + P('M760 50 L700 160 L748 270', 'none', ' stroke="#d94d58" stroke-width="4" fill="none" opacity=".8"');
    }
  }
  return s;
}
function r38WallGlass(ctx, cfg) {
  /* full-height saturated stained glass flanking the centre door, so the
     mid wall behind both fighters is jewel panes, not empty gradient */
  return archWindow(ctx, 348, 146, 100, 324, GEM, true)
       + archWindow(ctx, 752, 146, 100, 324, GEM, true)
       + candles(ctx, 372, 470, 2, cfg.accent) + candles(ctx, 776, 470, 2, cfg.accent);
}
/* Round28: pink/violet flower beds with crystals along the scene bottom,
   left and right foreground (block34). Deterministic layout, compact. */
function r28FlowerBeds(ctx) {
  var s = '';
  [205, 995].forEach(function (cx, side) {
    s += EL(cx, 614, 152, 34, '#16281c', ' opacity=".97" stroke="' + INK + '" stroke-width="3"')
       + EL(cx - 72, 602, 88, 27, '#1e3328', ' opacity=".97"')
       + EL(cx + 72, 602, 88, 27, '#24382a', ' opacity=".97"')
       + EL(cx, 594, 94, 25, '#2a4232', ' opacity=".97"');
    for (var lf = 0; lf < 5; lf++)
      s += leaf(cx - 104 + lf * 52, 590 - (lf % 3) * 7, 17, lf % 2 ? '#385b32' : '#2e5b3a', -52 + lf * 26);
    var stems = '', blooms = '';
    for (var i = 0; i < 12; i++) {
      var fx = cx - 122 + i * 22 + ((i * 37) % 11) - 5, fy = 602 - ((i * 53) % 36), fr = 10 + ((i * 29) % 7);
      stems += 'M' + fx + ' ' + f(fy + fr * 0.6) + 'L' + fx + ' 618';
      blooms += ST(fx, fy, fr, ['#e84a8a', '#d98ac8', '#9864bd', '#f2a8c8', '#b070d0'][i % 5], 0.97)
              + CI(fx, fy, fr * 0.32, '#f4ce83', ' stroke="' + INK + '" stroke-width="1.2"');
    }
    s += P(stems, 'none', ' stroke="#2e5b3a" stroke-width="2.6" fill="none" opacity=".85"') + blooms;
    s += crystal(ctx, cx + (side ? -130 : 130), 598, 30, side ? '#9864bd' : '#e84a8a', side ? 14 : -14)
       + crystal(ctx, cx + (side ? -106 : 106), 606, 19, side ? '#d98ac8' : '#b070d0', side ? -12 : 12);
  });
  return s;
}
/* Round29 A scene overlay (blocks 4,5,6,10,12,13,15,26,28,31,34,39):
   appended last so it repaints only the scene backdrop -- purple night
   corners, hand-inked staggered roof tiles, a shrunken sun disc, green
   spire banners, gold wings on the arch windows, hanging lanterns over
   denser brick, dark-green cracked stone flanks with a narrow perspective
   carpet, foreground flower beds inside the visible slice band
   (y~56..564 at 1912), and a crystal cluster top-right. */
function r29Scene(ctx, cfg, chapterIdx, bossBool) {
  var s = '', GOLD = '#c69a50', GOLDL = '#f0d070', IVORY = '#f0e4cc', i, j;
  /* --- purple night corners (violet, never a blue wash) + far spires:
         wider and deeper than before so the night sky owns the whole top
         band beyond the roof eaves, like the reference --- */
  [[0, 1], [1200, -1]].forEach(function (sd) {
    var x0 = sd[0], d = sd[1];
    s += PG([[x0, 40], [x0 + d * 438, 40], [x0 + d * 272, 140], [x0 + d * 112, 208], [x0, 234]],
      ctx.grad('#4b2a6e', '#22122f', 0.35, 1), ' opacity=".97"');
    s += PG([[x0 + d * 36, 196], [x0 + d * 62, 96], [x0 + d * 88, 196]], '#241432', ' opacity=".95"')
       + PG([[x0 + d * 118, 178], [x0 + d * 140, 108], [x0 + d * 162, 178]], '#2c1a3c', ' opacity=".92"')
       + CI(x0 + d * 62, 92, 4, GOLDL) + CI(x0 + d * 140, 104, 3.4, IVORY);
    for (i = 0; i < 20; i++) s += ST(x0 + d * (18 + (i * 47) % 336), 56 + (i * 31) % 122, 3.6 + (i % 3) * 1.6, i % 3 ? '#e8d8f4' : GOLDL, 0.9);
  });
  /* violet sky wedges in the valleys between gables + a stronger top wash */
  [[292, 1], [908, -1]].forEach(function (vw) {
    s += PG([[vw[0], 40], [vw[0] + vw[1] * 96, 40], [vw[0] + vw[1] * 52, 152], [vw[0] + vw[1] * 18, 152]],
      ctx.grad('#4b2a6e', '#2a183c', 0.35, 1), ' opacity=".62"');
    for (i = 0; i < 6; i++) s += ST(vw[0] + vw[1] * (14 + (i * 29) % 62), 56 + (i * 23) % 72, 3.2 + (i % 3) * 1.3, i % 3 ? '#e8d8f4' : GOLDL, 0.9);
  });
  s += RC(0, 40, 1200, 152, '#472a66', ' opacity=".24"')
     + EL(150, 84, 210, 62, '#6a3d96', ' opacity=".3"') + EL(1050, 84, 210, 62, '#6a3d96', ' opacity=".3"')
     + EL(600, 58, 300, 44, '#5c3484', ' opacity=".22"');
  /* --- hand-inked roof tiles: staggered scallop courses, lit top edge,
         dark under-shadow, on all three gables --- */
  [[16, 330, 190], [330, 870, 230], [870, 1184, 190]].forEach(function (g, gi) {
    var x0 = g[0], x1 = g[1], peak = g[2], cx = (x0 + x1) / 2, half = (x1 - x0) / 2,
        topY = 220 - peak, slope = (170 - topY) / half, hi = '', sh = '', seam = '',
        tileFill = ['', '', '', ''], tn = gi * 37;
    for (var r = 0; r < 8; r++) {
      var yy = 162 - r * 16, ins = (170 - yy) / slope;
      if (yy < topY + 14 || ins > half - 24) break;
      var tw = 34, off = (r % 2) * tw / 2; /* staggered courses: half-tile offset */
      for (var tx = x0 + ins + 6 - off; tx < x1 - ins - 8; tx += tw) {
        if (tx < x0 + ins - 4) continue;
        tn++;
        /* hand-drawn jitter: every tile sits a touch off-grid, arc depth
           and seam slant vary, and the fill shade cycles through four
           fired-clay tones so no two neighbours match exactly */
        var jx = ((tn * 29) % 5) - 2, jy = ((tn * 17) % 5) - 2,
            dep = 8 + ((tn * 13) % 5), sl = ((tn * 7) % 5) - 2;
        tileFill[tn % 4] += 'M' + f(tx + jx) + ' ' + (yy + jy) + 'q17 ' + dep + ' 34 0l-2 -13q-15 6 -30 0Z';
        hi += 'M' + f(tx + jx) + ' ' + (yy + jy) + 'q' + (17 + sl) + ' ' + dep + ' 34 ' + ((tn % 3) - 1);
        sh += 'M' + f(tx + jx) + ' ' + (yy + jy + 4) + 'q17 ' + dep + ' 34 0';
        seam += 'M' + f(tx + tw + jx) + ' ' + (yy + jy - 12) + 'l' + (2 + sl) + ' 14';
      }
    }
    s += P(tileFill[0], '#8a3a16', ' opacity=".42"') + P(tileFill[1], '#b85c26', ' opacity=".36"')
       + P(tileFill[2], '#5e2008', ' opacity=".44"') + P(tileFill[3], '#a84a1e', ' opacity=".38"')
       + P(sh, 'none', ' stroke="#2a0e04" stroke-width="4.6" fill="none" opacity=".72" stroke-linecap="round"')
       + P(hi, 'none', ' stroke="#eda25e" stroke-width="2.5" fill="none" opacity=".62" stroke-linecap="round"')
       + P(seam, 'none', ' stroke="#38160a" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"');
    s += P('M' + x0 + ' 170 L' + cx + ' ' + topY + ' L' + x1 + ' 170', 'none',
      ' stroke="' + GOLD + '" stroke-width="5" fill="none" opacity=".9"');
  });
  [[0, 1], [1200, -1]].forEach(function (sd) {
    var x0 = sd[0], d = sd[1];
    s += PG([[x0, 40], [x0 + d * 356, 40], [x0 + d * 186, 138], [x0, 196]],
      ctx.grad('#4b2a6e', '#22122f', 0.35, 1), ' opacity=".95"');
    for (i = 0; i < 14; i++) s += ST(x0 + d * (16 + (i * 41) % 268), 56 + (i * 27) % 104, 3.4 + (i % 3) * 1.5, i % 3 ? '#e8d8f4' : GOLDL, 0.92);
  });
  /* --- sun disc shrunk + converged: repaint the centre peak in tile
         tones, then a small disc that occludes nothing --- */
  s += PG([[452, 172], [600, 6], [748, 172]], ctx.grad('#9c421c', '#5e2008', 0.3, 1), ' opacity=".97"');
  var phi = '', psh = '', pfill = ['', '', '', ''], pn = 11;
  for (var pr = 0; pr < 7; pr++) {
    var py = 158 - pr * 17, pins = (170 - py) / ((170 + 10) / 270), ptw = 32, poff = (pr % 2) * 16;
    for (var ptx = 452 + pins - poff; ptx < 748 - pins - 6; ptx += ptw) {
      if (ptx < 452 + pins - 4) continue;
      pn++;
      var pjx = ((pn * 23) % 5) - 2, pjy = ((pn * 19) % 5) - 2, pdep = 7 + ((pn * 11) % 5);
      pfill[pn % 4] += 'M' + f(ptx + pjx) + ' ' + (py + pjy) + 'q16 ' + pdep + ' 32 0l-2 -12q-14 5 -28 0Z';
      phi += 'M' + f(ptx + pjx) + ' ' + (py + pjy) + 'q16 ' + pdep + ' 32 ' + ((pn % 3) - 1);
      psh += 'M' + f(ptx + pjx) + ' ' + (py + pjy + 4) + 'q16 ' + pdep + ' 32 0';
    }
  }
  s += P(pfill[0], '#8a3a16', ' opacity=".42"') + P(pfill[1], '#b85c26', ' opacity=".36"')
     + P(pfill[2], '#5e2008', ' opacity=".44"') + P(pfill[3], '#a84a1e', ' opacity=".38"')
     + P(psh, 'none', ' stroke="#2a0e04" stroke-width="4.2" fill="none" opacity=".7" stroke-linecap="round"')
     + P(phi, 'none', ' stroke="#eda25e" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"')
     + P('M452 172 L600 6 L748 172', 'none', ' stroke="' + GOLD + '" stroke-width="5.5" fill="none"');
  s += EL(600, 96, 62, 52, '#f09030', ' opacity=".18"')
     + rays(600, 96, 35, 52, 16, '#e89a3a', 0.6)
     + CI(600, 96, 32, ctx.rad('#f4ce83', '#d97b26'), ' stroke="#5c2408" stroke-width="4" opacity=".97"')
     + CI(600, 96, 19, 'none', ' stroke="#a82e10" stroke-width="3.4" opacity=".85"')
     + ST(600, 96, 13, '#f0c860', 0.95) + CI(600, 96, 4.6, '#7d2c08');
  /* small sun top-right like the reference, crystal cluster beside it */
  s += EL(1042, 92, 52, 52, '#f2a541', ' opacity=".16"')
     + rays(1042, 92, 30, 44, 14, '#f09030', 0.65)
     + CI(1042, 92, 27, ctx.rad('#f0d070', '#cc722f'), ' stroke="' + INK + '" stroke-width="3"')
     + ST(1042, 92, 12, '#b44e2c', 0.9);
  s += crystalCluster(ctx, 1146, 168, 34, '#9864bd') + crystal(ctx, 1112, 196, 20, '#d98ac8', -14);
  /* --- green spire banners: pointed tower cap + finial over the flat
         rectangles, rune ring and gold fringe kept --- */
  [252, 900].forEach(function (bx) {
    var cx = bx + 32;
    s += PG([[bx - 4, 96], [cx, 34], [bx + 68, 96]], ctx.grad('#2e5b3a', '#0d1810', 0.3, 1),
      ' stroke="' + GOLD + '" stroke-width="3.4" opacity=".98"')
       + P('M' + (bx + 8) + ' 92 L' + cx + ' 46 L' + (bx + 56) + ' 92', 'none',
      ' stroke="#62b879" stroke-width="2.6" fill="none" opacity=".8"')
       + LN(cx, 34, cx, 20, GOLD, 3.4) + CI(cx, 16, 6.5, GOLDL, ' stroke="' + INK + '" stroke-width="2"')
       + PG([[cx, 20], [cx + 26, 27], [cx, 34]], '#901030', ' stroke="' + INK + '" stroke-width="1.6"');
    s += P('M' + bx + ' 96 L' + (bx + 64) + ' 96 L' + (bx + 64) + ' 216 L' + cx + ' 246 L' + bx + ' 216Z',
      ctx.grad('#385b32', '#0d1810', 0.3, 1), ' stroke="' + GOLD + '" stroke-width="3.4" opacity=".97"')
       + CI(cx, 140, 21, 'none', ' stroke="#62b879" stroke-width="3.4"') + ST(cx, 140, 13, '#62b879', 0.95)
       + CI(cx, 188, 6.5, IVORY) + PG([[cx, 204], [cx + 10, 218], [cx, 232], [cx - 10, 218]], GOLDL);
  });
  /* --- gold wings crowning the arch windows + brighter gold arch trim --- */
  [[348, 146, 100], [752, 146, 100]].forEach(function (w) {
    var cx = w[0] + w[2] / 2;
    [-1, 1].forEach(function (wd) {
      var wx = cx + wd * 34, wy = w[1] + 22;
      for (var wf = 0; wf < 4; wf++) {
        var wl = 58 - wf * 9, wa = wd * (24 + wf * 17);
        s += '<g transform="translate(' + wx + ' ' + (wy + wf * 9) + ') rotate(' + wa + ')">' +
          P('M0 0 Q' + wd * wl * 0.55 + ' -11 ' + wd * wl + ' 0 Q' + wd * wl * 0.55 + ' 9 0 5Z',
            ctx.grad(GOLDL, GOLD, 0.4, 1), ' stroke="' + INK + '" stroke-width="2" opacity=".97"') + '</g>';
      }
      s += CI(wx, wy + 12, 7, GOLDL, ' stroke="' + INK + '" stroke-width="2"');
    });
    s += ''
       + P('M' + (w[0] - 6) + ' ' + (w[1] + 330) + ' L' + (w[0] - 6) + ' ' + (w[1] + 96) +
           ' Q' + cx + ' ' + (w[1] - 26) + ' ' + (w[0] + w[2] + 6) + ' ' + (w[1] + 96) +
           ' L' + (w[0] + w[2] + 6) + ' ' + (w[1] + 330), 'none',
           ' stroke="' + GOLDL + '" stroke-width="3" fill="none" opacity=".75"')
       + s11Gem(ctx, cx, w[1] - 14, 10, '#d94d58', 0);
  });
  /* --- hand-laid brick on the wall piers + hanging lanterns: staggered
         courses, per-brick fired-clay shade patches with jittered corners,
         wavy mortar lines and slanted vertical seams (never a ruled grid) --- */
  var brick = '', brickHi = '', brickFill = ['', '', '', ''], bn = 7;
  [[150, 340], [456, 744], [860, 1050]].forEach(function (pier) {
    for (var r2 = 0; r2 < 11; r2++) {
      var by = 196 + r2 * 24, seg = (pier[1] - pier[0]) / 5;
      brick += 'M' + pier[0] + ' ' + by;
      brickHi += 'M' + pier[0] + ' ' + (by + 2.6);
      for (var sg = 1; sg <= 5; sg++) {
        var wob = (((r2 * 31 + sg * 17) % 5) - 2) * 0.9;
        brick += 'L' + f(pier[0] + seg * sg) + ' ' + f(by + wob);
        brickHi += 'L' + f(pier[0] + seg * sg) + ' ' + f(by + 2.6 + wob);
      }
      for (var bx2 = pier[0] + 18 + (r2 % 2) * 22; bx2 < pier[1] - 8; bx2 += 44) {
        bn++;
        var bjx = ((bn * 29) % 5) - 2, bjy = ((bn * 13) % 3) - 1, bsl = ((bn * 7) % 5) - 2;
        brick += 'M' + (bx2 + bjx) + ' ' + (by + bjy) + 'l' + bsl + ' 24';
        /* shade patch for the brick right of this seam, corners off-square */
        if (bx2 + 42 < pier[1])
          brickFill[bn % 4] += 'M' + (bx2 + 3 + bjx) + ' ' + (by + 3 + bjy) +
            'L' + (bx2 + 41 - bjx) + ' ' + (by + 2 - bjy) +
            'L' + (bx2 + 40 + bsl) + ' ' + (by + 21 + bjy) +
            'L' + (bx2 + 4 - bsl) + ' ' + (by + 22 - bjy) + 'Z';
      }
    }
  });
  s += P(brickFill[0], '#6e4026', ' opacity=".34"') + P(brickFill[1], '#4a2a1c', ' opacity=".38"')
     + P(brickFill[2], '#7a4a2a', ' opacity=".3"') + P(brickFill[3], '#5c3420', ' opacity=".36"')
     + P(brick, 'none', ' stroke="#1d0f08" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"')
     + P(brickHi, 'none', ' stroke="#c98a5a" stroke-width="1.5" fill="none" opacity=".28" stroke-linecap="round"');
  [306, 894].forEach(function (lx) {
    s += LN(lx, 118, lx, 196, '#80552c', 3) + EL(lx, 238, 58, 66, '#f09030', ' opacity=".22"')
       + PG([[lx - 26, 204], [lx, 184], [lx + 26, 204]], dark(GOLD, 0.25), ' stroke="' + INK + '" stroke-width="2.2"')
       + P('M' + (lx - 20) + ' 204 L' + (lx + 20) + ' 204 L' + (lx + 15) + ' 264 L' + (lx - 15) + ' 264Z',
           ctx.grad('#ffd97a', '#c96a1e', 0.4, 1), ' stroke="' + INK + '" stroke-width="2.4" opacity=".96"')
       + LN(lx, 204, lx, 264, INK, 2.4, 0.8) + LN(lx - 12, 208, lx - 9, 260, INK, 1.8, 0.65) + LN(lx + 12, 208, lx + 9, 260, INK, 1.8, 0.65) + flame(lx, 256, 32, '#f08c2e', '#ffe9a8')
       + CI(lx, 272, 6, GOLDL, ' stroke="' + INK + '" stroke-width="1.6"');
  });
  /* --- floor: dark-green cracked stone flanks, narrow perspective carpet --- */
  [[0, 1], [1200, -1]].forEach(function (sd) {
    var x0 = sd[0], d = sd[1];
    s += PG([[x0, 468], [x0 + d * 528, 468], [x0 + d * 452, 620], [x0, 620]],
      ctx.grad('#2a4232', '#0e1a12', 0.45, 1), ' opacity=".98"');
    var joints = '', cracks = '';
    [492, 522, 558, 598].forEach(function (jy, ri) {
      joints += 'M' + x0 + ' ' + jy + 'L' + (x0 + d * (528 - (jy - 468) * 0.5)) + ' ' + jy;
      for (var jx = 40 + (ri % 2) * 60; jx < 470 - ri * 26; jx += 118)
        joints += 'M' + (x0 + d * jx) + ' ' + jy + 'l' + d * -16 + ' 30';
    });
    for (i = 0; i < 7; i++) {
      var cx2 = x0 + d * (56 + (i * 67) % 360), cy2 = 486 + (i * 29) % 96;
      cracks += 'M' + cx2 + ' ' + cy2 + 'l' + d * 30 + ' 10l' + d * -12 + ' 16l' + d * 34 + ' 8' +
                'M' + (cx2 + d * 30) + ' ' + (cy2 + 10) + 'l' + d * 14 + ' -12';
    }
    s += P(joints, 'none', ' stroke="#0a120c" stroke-width="3.6" fill="none" opacity=".9"')
       + '<g transform="translate(2 2)">' + P(cracks, 'none', ' stroke="#62b879" stroke-width="1.5" fill="none" opacity=".38" stroke-linejoin="round"') + '</g>'
       + P(cracks, 'none', ' stroke="#081008" stroke-width="3.6" fill="none" opacity=".92" stroke-linejoin="round"');
    for (j = 0; j < 8; j++) {
      var px3 = x0 + d * (26 + (j % 4) * 112), py3 = 478 + Math.floor(j / 4) * 62 + (j % 2) * 14;
      s += PG([[px3, py3], [px3 + d * 96, py3], [px3 + d * 82, py3 + 40], [px3 - d * 12, py3 + 40]],
        j % 2 ? '#24382a' : '#1c2f22', ' opacity=".55"');
    }
    for (j = 0; j < 5; j++) s += EL(x0 + d * (70 + j * 88), 500 + (j % 3) * 34, 34, 7, '#385b32', ' opacity=".42"');
  });
  /* narrow perspective runner: top 144 wide, bottom 296 (was 200 / 412),
     so both dark stone flanks read as floor, not as carpet margins */
  s += PG([[528, 466], [672, 466], [748, 620], [452, 620]], mix(GOLD, '#80552c', 0.3),
      ' stroke="' + INK + '" stroke-width="4"')
     + PG([[542, 468], [658, 468], [722, 620], [478, 620]], ctx.grad('#a80d28', '#4c0512', 0.45, 1),
      ' stroke="' + GOLDL + '" stroke-width="5"');
  for (var rw = 0; rw < 6; rw++) {
    var ry = 484 + rw * 22, hw = 34 + rw * 11, dh = 6 + rw * 1.7;
    s += PG([[600, ry - dh], [600 + hw * 0.52, ry], [600, ry + dh], [600 - hw * 0.52, ry]], 'none',
        ' stroke="' + GOLDL + '" stroke-width="2.4" fill="none" opacity=".9"')
       + CI(600, ry, 3 + rw * 0.5, ['#62b879', GOLDL, '#9864bd', '#e84a8a'][rw % 4])
       + LN(600 - hw, ry, 600 - hw + 14, ry, GOLDL, 2.2, 0.75) + LN(600 + hw - 14, ry, 600 + hw, ry, GOLDL, 2.2, 0.75);
  }
  s += EL(600, 540, 72, 16, 'none', ' stroke="' + GOLDL + '" stroke-width="2.4" stroke-dasharray="9 7" opacity=".85"')
     + ST(600, 540, 14, GOLDL, 0.95);
  for (var bd = 0; bd < 7; bd++) {
    var bt = bd / 6, bxx = 536 + (492 - 536) * bt, byy = 478 + bt * 128, bs = 6 + bt * 5;
    s += PG([[bxx, byy - bs], [bxx + bs, byy], [bxx, byy + bs], [bxx - bs, byy]], bd % 2 ? GOLDL : '#62b879', ' opacity=".95" stroke="' + INK + '" stroke-width="1.4"')
       + PG([[1200 - bxx, byy - bs], [1200 - bxx + bs, byy], [1200 - bxx, byy + bs], [1200 - bxx - bs, byy]], bd % 2 ? '#62b879' : GOLDL, ' opacity=".95" stroke="' + INK + '" stroke-width="1.4"');
  }
  /* floor candles redrawn over the new stone */
  s += candles(ctx, 128, 540, 3, cfg.accent) + candles(ctx, 1004, 540, 3, cfg.accent);
  /* --- foreground flower beds, bottom corners inside the visible band --- */
  [[72, 1], [1128, -1]].forEach(function (bed, side) {
    var cx = bed[0];
    s += EL(cx, 556, 118, 28, '#16281c', ' opacity=".97" stroke="' + INK + '" stroke-width="3"')
       + EL(cx - 52, 544, 70, 22, '#1e3328', ' opacity=".97"')
       + EL(cx + 52, 544, 70, 22, '#24382a', ' opacity=".97"')
       + EL(cx, 536, 76, 20, '#2a4232', ' opacity=".97"');
    for (i = 0; i < 6; i++)
      s += leaf(cx - 92 + i * 36, 524 - (i % 3) * 9, 21, i % 2 ? '#385b32' : '#2e5b3a', -54 + i * 21);
    var stems = '', blooms = '';
    for (i = 0; i < 13; i++) {
      var fx = cx - 104 + i * 17 + ((i * 37) % 9) - 4, fy = 532 - ((i * 53) % 42), fr = 12 + ((i * 29) % 7);
      stems += 'M' + fx + ' ' + f(fy + fr * 0.6) + 'L' + fx + ' 558';
      blooms += ST(fx, fy, fr, ['#e84a8a', '#d98ac8', '#9864bd', '#f2a8c8', '#b070d0'][i % 5], 0.97)
              + CI(fx, fy, fr * 0.32, '#f4ce83', ' stroke="' + INK + '" stroke-width="1.2"');
    }
    s += P(stems, 'none', ' stroke="#2e5b3a" stroke-width="2.6" fill="none" opacity=".85"') + blooms;
    s += crystal(ctx, cx + bed[1] * 108, 532, 27, side ? '#9864bd' : '#e84a8a', bed[1] * -14)
       + crystal(ctx, cx + bed[1] * 84, 544, 17, side ? '#d98ac8' : '#b070d0', bed[1] * 12);
  });
  return s;
}
/* Round43 scene overlay (blocks 4/7/10/12/31/39): appended after r29Scene.
   Hand-painted roof tiles (per-tile arc highlight with jitter, eave tile-end
   discs, moss flecks), sun discs shrunk to ~1/3 block width and dimmed,
   gold-wing arch windows with feather barbs + wall brushwork, denser brick
   with wavy mortar + chained hanging lanterns + wall sconces, ground candle
   pairs aligned to the reference floor line, bigger crystal cluster
   top-right. Scene backdrop only -- no character/card art touched. */
function r43Scene(ctx, cfg) {
  var s = '', GOLD = '#c69a50', GOLDL = '#f0d070', IVORY = '#f0e4cc', i, j;
  /* --- shrink suns: repaint centre peak + top-right sky/roof over the
         old larger discs before drawing the smaller ones --- */
  s += PG([[452, 172], [600, 6], [748, 172]], ctx.grad('#9c421c', '#5e2008', 0.3, 1), ' opacity=".97"')
     + P('M452 172 L600 6 L748 172', 'none', ' stroke="' + GOLD + '" stroke-width="5" fill="none" opacity=".9"');
  s += PG([[958, 40], [1200, 40], [1200, 214], [1128, 158], [1058, 118], [982, 152]],
      ctx.grad('#4b2a6e', '#22122f', 0.35, 1), ' opacity=".97"');
  for (i = 0; i < 12; i++) s += ST(972 + (i * 53) % 210, 52 + (i * 29) % 96, 3.2 + (i % 3) * 1.4, i % 3 ? '#e8d8f4' : GOLDL, 0.9);
  s += PG([[902, 172], [1027, 28], [1152, 172]], ctx.grad('#9c421c', '#5e2008', 0.3, 1), ' opacity=".97"')
     + P('M902 172 L1027 28 L1152 172', 'none', ' stroke="' + GOLD + '" stroke-width="5" fill="none" opacity=".9"');
  /* --- roof tiles: per-tile arc highlight (jittered depth/offset so no
         two tiles match), dark under-arc, moss flecks, eave tile-ends --- */
  [[16, 330, 190], [330, 870, 230], [870, 1184, 190]].forEach(function (g, gi) {
    var x0 = g[0], x1 = g[1], peak = g[2], cx = (x0 + x1) / 2, half = (x1 - x0) / 2,
        topY = 220 - peak, slope = (170 - topY) / half,
        hi = '', sh = '', seam = '', moss = '', tn = gi * 53;
    for (var r = 0; r < 9; r++) {
      var yy = 158 - r * 15, ins = (170 - yy) / slope;
      if (yy < topY + 16 || ins > half - 26) break;
      var tw = 30, off = (r % 2) * tw / 2;
      for (var tx = x0 + ins + 4 - off; tx < x1 - ins - 6; tx += tw) {
        if (tx < x0 + ins - 4) continue;
        tn++;
        var jx = ((tn * 29) % 5) - 2, jy = ((tn * 17) % 5) - 2,
            dep = 7 + ((tn * 13) % 6), sl = ((tn * 7) % 5) - 2;
        hi += 'M' + f(tx + jx) + ' ' + (yy + jy) + 'q' + (15 + sl) + ' ' + dep + ' 30 ' + ((tn % 3) - 1);
        sh += 'M' + f(tx + jx) + ' ' + (yy + jy + 3.6) + 'q15 ' + dep + ' 30 0';
        seam += 'M' + f(tx + tw + jx) + ' ' + (yy + jy - 11) + 'l' + (2 + sl) + ' 13';
        if (tn % 9 === 0) moss += 'M' + f(tx + 8 + (tn % 13)) + ' ' + (yy + jy + 2) + 'q5 -4 10 0q-5 4 -10 0Z';
        if (tn % 14 === 5) moss += 'M' + f(tx + 18) + ' ' + (yy + jy - 4) + 'q4 -3 8 0q-4 3 -8 0Z';
      }
    }
    s += P(sh, 'none', ' stroke="#240c03" stroke-width="4.2" fill="none" opacity=".66" stroke-linecap="round"')
       + P(hi, 'none', ' stroke="#f2b06a" stroke-width="2.3" fill="none" opacity=".58" stroke-linecap="round"')
       + P(seam, 'none', ' stroke="#38160a" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"')
       + P(moss, '#4d7a3a', ' opacity=".55"');
    /* eave tile-end discs (wadang): semicircle caps along the eave line */
    var caps = '', capsIn = '';
    for (var ex = x0 + 14; ex < x1 - 10; ex += 30) {
      caps += 'M' + ex + ' 172a13 10 0 0 1 26 0Z';
      capsIn += 'M' + (ex + 5) + ' 172a8 6 0 0 1 16 0';
    }
    s += P(caps, '#7a3410', ' opacity=".92" stroke="#2a0e04" stroke-width="2"')
       + P(capsIn, 'none', ' stroke="#e8a85a" stroke-width="1.8" fill="none" opacity=".7"');
  });
  /* --- small dimmed sun discs (~76 / ~64 across incl. rays) --- */
  s += EL(600, 94, 46, 40, '#f09030', ' opacity=".12"')
     + rays(600, 94, 27, 39, 16, '#e89a3a', 0.42)
     + CI(600, 94, 24, ctx.rad('#eec27a', '#c96a1e'), ' stroke="#5c2408" stroke-width="3.6" opacity=".95"')
     + CI(600, 94, 14, 'none', ' stroke="#a82e10" stroke-width="3" opacity=".8"')
     + ST(600, 94, 10, '#e8b85a', 0.9) + CI(600, 94, 3.6, '#7d2c08');
  s += EL(1042, 90, 40, 40, '#f2a541', ' opacity=".1"')
     + rays(1042, 90, 23, 33, 14, '#e89a3a', 0.4)
     + CI(1042, 90, 20, ctx.rad('#e8c078', '#b85c26'), ' stroke="' + INK + '" stroke-width="3" opacity=".95"')
     + ST(1042, 90, 9, '#a84a1e', 0.85);
  /* --- crystal cluster top-right (block39): taller faceted trio + glow --- */
  s += EL(1150, 178, 58, 66, '#9864bd', ' opacity=".18"')
     + crystalCluster(ctx, 1152, 182, 44, '#9864bd')
     + crystal(ctx, 1116, 208, 27, '#d98ac8', -16)
     + crystal(ctx, 1180, 216, 23, '#b070d0', 15)
     + crystal(ctx, 1134, 148, 19, '#e8b8e0', -8);
  /* --- gold-wing arch windows: feather barbs, second feather row,
         double gold arch trim, plaster brushwork on the piers --- */
  [[348, 146, 100], [752, 146, 100]].forEach(function (w) {
    var cx = w[0] + w[2] / 2, barbs = '', brush = '';
    [-1, 1].forEach(function (wd) {
      var wx = cx + wd * 34, wy = w[1] + 22;
      for (var wf = 0; wf < 5; wf++) {
        var wl = 56 - wf * 8, wa = (24 + wf * 15) * Math.PI / 180;
        barbs += 'M' + wx + ' ' + (wy + wf * 9) + 'q' + f(wd * Math.cos(wa) * wl * 0.55) + ' ' +
          f(-Math.sin(wa) * wl * 0.4 - 4) + ' ' + f(wd * Math.cos(wa) * wl) + ' ' + f(-Math.sin(wa) * wl * 0.55);
      }
      for (var wf2 = 0; wf2 < 3; wf2++) {
        var wl2 = 34 - wf2 * 7;
        s += '<g transform="translate(' + wx + ' ' + (wy + 40 + wf2 * 10) + ') rotate(' + wd * (38 + wf2 * 16) + ')">' +
          P('M0 0 Q' + wd * wl2 * 0.55 + ' -8 ' + wd * wl2 + ' 0 Q' + wd * wl2 * 0.55 + ' 7 0 4Z',
            ctx.grad(GOLD, '#80552c', 0.4, 1), ' stroke="' + INK + '" stroke-width="1.8" opacity=".95"') + '</g>';
      }
    });
    s += P(barbs, 'none', ' stroke="#7d5210" stroke-width="1.7" fill="none" opacity=".75" stroke-linecap="round"');
    s += P('M' + (w[0] - 13) + ' ' + (w[1] + 330) + ' L' + (w[0] - 13) + ' ' + (w[1] + 96) +
        ' Q' + cx + ' ' + (w[1] - 38) + ' ' + (w[0] + w[2] + 13) + ' ' + (w[1] + 96) +
        ' L' + (w[0] + w[2] + 13) + ' ' + (w[1] + 330), 'none',
        ' stroke="' + GOLD + '" stroke-width="2.6" fill="none" opacity=".65"')
      + s11Gem(ctx, cx, w[1] - 22, 9, '#62b879', 0);
    /* wall brushwork: short curved plaster strokes flanking the window */
    for (j = 0; j < 16; j++) {
      var side = j % 2 ? 1 : -1, bx = cx + side * (62 + (j * 37) % 30), by = 190 + (j * 53) % 250;
      brush += 'M' + bx + ' ' + by + 'q' + (side * (10 + (j % 3) * 5)) + ' ' + (6 - (j % 4) * 3) + ' ' + (side * (22 + (j % 3) * 7)) + ' ' + (2 + (j % 3) * 4);
    }
    s += EL(cx - 82, 300, 34, 120, '#c98a5a', ' opacity=".1"') + EL(cx + 82, 300, 34, 120, '#c98a5a', ' opacity=".1"')
       + P(brush, 'none', ' stroke="#d8a068" stroke-width="2.2" fill="none" opacity=".34" stroke-linecap="round"');
  });
  /* --- brick density: extra wavy mortar courses + highlight underlines --- */
  var mortar = '', mortarHi = '';
  [[140, 348], [448, 752], [852, 1060]].forEach(function (pier) {
    for (var r2 = 0; r2 < 11; r2++) {
      var by = 208 + r2 * 24, seg = (pier[1] - pier[0]) / 6;
      mortar += 'M' + pier[0] + ' ' + by;
      mortarHi += 'M' + pier[0] + ' ' + (by + 2.4);
      for (var sg = 1; sg <= 6; sg++) {
        var wob = (((r2 * 37 + sg * 19) % 5) - 2) * 1.1;
        mortar += 'L' + f(pier[0] + seg * sg) + ' ' + f(by + wob);
        mortarHi += 'L' + f(pier[0] + seg * sg) + ' ' + f(by + 2.4 + wob);
      }
    }
  });
  s += P(mortar, 'none', ' stroke="#1d0f08" stroke-width="2.2" fill="none" opacity=".42" stroke-linecap="round"')
     + P(mortarHi, 'none', ' stroke="#c98a5a" stroke-width="1.3" fill="none" opacity=".24" stroke-linecap="round"');
  /* chained hanging lanterns between the existing pair */
  [196, 500, 700, 1004].forEach(function (lx, li) {
    var top = 92 + (li % 2) * 14, bodyY = top + 58;
    for (var lk = 0; lk < 5; lk++)
      s += EL(lx, top + 6 + lk * 12, 4.6, 6.4, 'none', ' stroke="#80552c" stroke-width="2.4" transform="rotate(' + (lk % 2 ? 24 : -24) + ' ' + lx + ' ' + (top + 6 + lk * 12) + ')"');
    s += EL(lx, bodyY + 30, 44, 50, '#f09030', ' opacity=".18"')
       + PG([[lx - 21, bodyY + 8], [lx, bodyY - 9], [lx + 21, bodyY + 8]], dark(GOLD, 0.25), ' stroke="' + INK + '" stroke-width="2"')
       + P('M' + (lx - 16) + ' ' + (bodyY + 8) + ' L' + (lx + 16) + ' ' + (bodyY + 8) + ' L' + (lx + 12) + ' ' + (bodyY + 56) + ' L' + (lx - 12) + ' ' + (bodyY + 56) + 'Z',
           ctx.grad('#ffd97a', '#c96a1e', 0.4, 1), ' stroke="' + INK + '" stroke-width="2.2" opacity=".95"')
       + LN(lx, bodyY + 8, lx, bodyY + 56, INK, 2, 0.75)
       + LN(lx - 9, bodyY + 11, lx - 7, bodyY + 53, INK, 1.6, 0.6) + LN(lx + 9, bodyY + 11, lx + 7, bodyY + 53, INK, 1.6, 0.6)
       + flame(lx, bodyY + 50, 26, '#f08c2e', '#ffe9a8')
       + CI(lx, bodyY + 63, 5, GOLDL, ' stroke="' + INK + '" stroke-width="1.5"');
  });
  /* wall sconces: bracket + twin candles on the piers */
  [240, 600, 960].forEach(function (sx) {
    s += EL(sx, 318, 52, 58, '#f09030', ' opacity=".16"')
       + P('M' + sx + ' 366 Q' + sx + ' 344 ' + (sx - 20) + ' 342 M' + sx + ' 366 Q' + sx + ' 344 ' + (sx + 20) + ' 342',
           'none', ' stroke="' + GOLD + '" stroke-width="4" fill="none"')
       + LN(sx, 366, sx, 388, dark(GOLD, 0.3), 5) + CI(sx, 392, 5.5, GOLDL, ' stroke="' + INK + '" stroke-width="1.6"');
    [[-20, 34], [20, 26]].forEach(function (cd) {
      var cx2 = sx + cd[0], hh = cd[1];
      s += EL(cx2, 342, 13, 4.6, GOLD, ' stroke="' + INK + '" stroke-width="1.6"')
         + RC(cx2 - 5, 342 - hh, 10, hh, ctx.grad('#fff3d6', '#c9a45e', 0.8, 1), ' stroke="' + INK + '" stroke-width="1.5" rx="2.5"')
         + flame(cx2, 340 - hh, 16, '#f09030', '#f0d070');
    });
  });
  /* --- ground candle pairs on the reference floor line (y=472):
         outer edges + the two gaps between fighters, tall thin candles --- */
  [118, 452, 748, 1082].forEach(function (gx) {
    s += EL(gx, 438, 52, 44, '#f09030', ' opacity=".16"');
    [[-15, 58], [15, 42]].forEach(function (cd) {
      var cx3 = gx + cd[0], hh = cd[1];
      s += EL(cx3, 474, 15, 5, GOLD, ' stroke="' + INK + '" stroke-width="1.7"')
         + RC(cx3 - 5.5, 472 - hh, 11, hh, ctx.grad('#fff3d6', '#c9a45e', 0.8, 1), ' stroke="' + INK + '" stroke-width="1.6" rx="3"')
         + P('M' + (cx3 - 3) + ' ' + (474 - hh) + 'q1 9 3 12q2 -4 3 -12', '#f6e3b8', ' opacity=".85"')
         + flame(cx3, 470 - hh, 19, '#f09030', '#f0d070')
         + EL(cx3, 462 - hh, 13, 17, '#f0d070', ' opacity=".26"');
    });
  });
  return s;
}
/* Round44 scene overlay (blocks 4/10/39): hand-painted roof tiles with
   irregular courses, per-tile arc highlights, varied ink weight, moss and
   warm reflection flecks, round eave tile-ends; gold-wing arch windows with
   individually shafted/barbed feathers over brick-and-plaster wall
   brushwork; faceted purple/orange/pink crystal clusters (top-right and
   the bottom-right foreground) replacing soft light dots. Backdrop only. */
function r44Scene(ctx, cfg) {
  var s = '', GOLD = '#c69a50', GOLDL = '#f0d070', i, j, k;
  /* --- wall brushwork: jittered brick patches, wavy mortar of varied
         weight, warm plaster smears on every pier (block10 wall) --- */
  var bFill = ['', '', '', ''], bMort = ['', ''], bSmear = '', bn = 13;
  [[6, 52, 176, 470], [136, 340, 186, 470], [456, 744, 186, 470],
   [860, 1064, 186, 470], [1148, 1194, 176, 470]].forEach(function (pier) {
    for (var by = pier[2]; by < pier[3] - 12; by += 25 + ((bn * 7) % 5)) {
      var seg = (pier[1] - pier[0]) / 5;
      bMort[bn % 2] += 'M' + pier[0] + ' ' + by;
      for (var sg = 1; sg <= 5; sg++)
        bMort[bn % 2] += 'L' + f(pier[0] + seg * sg) + ' ' + f(by + (((bn + sg * 17) % 5) - 2) * 1.2);
      for (var bx = pier[0] + 2 + ((bn % 2) * 21); bx < pier[1] - 30; bx += 43 + ((bn * 11) % 9)) {
        bn++;
        var jx = ((bn * 29) % 5) - 2, jy = ((bn * 13) % 3) - 1, bw = 36 + ((bn * 17) % 10);
        bFill[bn % 4] += 'M' + (bx + jx) + ' ' + (by + 3 + jy) + 'L' + (bx + bw - jx) + ' ' + (by + 2 - jy) +
          'L' + (bx + bw - 2 + jx) + ' ' + (by + 21 + jy) + 'L' + (bx + 3 - jx) + ' ' + (by + 22 - jy) + 'Z';
        if (bn % 5 === 2)
          bSmear += 'M' + (bx + 4) + ' ' + (by + 14) + 'q14 ' + (-6 - (bn % 4)) + ' 30 ' + (-2 + (bn % 3)) +
                    'M' + (bx + 8) + ' ' + (by + 19) + 'q11 -4 24 -1';
      }
    }
  });
  s += P(bFill[0], '#7a4a2a', ' opacity=".34"') + P(bFill[1], '#4a2a1c', ' opacity=".38"')
     + P(bFill[2], '#8a5a34', ' opacity=".3"') + P(bFill[3], '#5c3420', ' opacity=".36"')
     + P(bMort[0], 'none', ' stroke="#1d0f08" stroke-width="2.8" fill="none" opacity=".48" stroke-linecap="round"')
     + P(bMort[1], 'none', ' stroke="#1d0f08" stroke-width="1.7" fill="none" opacity=".4" stroke-linecap="round"')
     + P(bSmear, 'none', ' stroke="#e0a468" stroke-width="3.4" fill="none" opacity=".3" stroke-linecap="round"');
  [[210, 250, 74, 30, '#c96a3a'], [300, 392, 60, 42, '#d98a4a'], [600, 300, 96, 44, '#c96a3a'],
   [960, 262, 70, 34, '#d98a4a'], [1010, 420, 62, 40, '#b85c46'], [80, 300, 40, 58, '#c96a3a']
  ].forEach(function (sm) { s += EL(sm[0], sm[1], sm[2], sm[3], sm[4], ' opacity=".13"'); });
  /* --- roof tiles (block4): irregular row heights and tile widths,
         staggered with jitter, each tile a filled scallop with its own
         arc highlight, ink weight bucketed 1.7/2.5/3.4, moss flecks and
         warm reflection blotches; round eave tile-ends; ridge caps --- */
  [[16, 330, 190], [330, 870, 230], [870, 1184, 190]].forEach(function (g, gi) {
    var x0 = g[0], x1 = g[1], peak = g[2], cx = (x0 + x1) / 2, half = (x1 - x0) / 2,
        topY = 220 - peak, slope = (170 - topY) / half,
        fills = ['', '', '', '', ''], inkW = ['', '', ''], hi = '', hi2 = '',
        moss = '', warm = '', tn = gi * 71, yy = 166, r = 0;
    var rowH = [12, 11, 13, 11, 12, 11, 13, 11, 12, 11, 12, 11];
    while (yy > topY + 10 && r < 14) {
      var rh = rowH[r % rowH.length], ins = (170 - yy) / slope + 3;
      if (ins > half - 22) break;
      var tx = x0 + ins - ((r % 2) * 15) + ((tn * 7) % 5) - 2;
      while (tx < x1 - ins - 18) {
        tn++;
        var tw = 17 + ((tn * 37) % 9), jy = ((tn * 17) % 5) - 2,
            dep = 4 + ((tn * 13) % 4), sl = ((tn * 7) % 5) - 2;
        if (tx + tw > x1 - ins + 4) tw = x1 - ins + 4 - tx;
        if (tw < 16) break;
        var shape = 'M' + f(tx) + ' ' + (yy + jy) + 'q' + f(tw / 2 + sl) + ' ' + (dep + 4) + ' ' + f(tw) + ' ' + ((tn % 3) - 1) +
          'l-3 ' + (-rh + 3) + 'q' + f(-tw / 2 + 3) + ' 5 ' + f(-tw + 6) + ' 0Z';
        fills[tn % 5] += shape;
        inkW[tn % 3] += shape;
        hi += 'M' + f(tx + 4) + ' ' + (yy + jy + 2) + 'q' + f(tw / 2 - 4 + sl) + ' ' + dep + ' ' + f(tw - 8) + ' -1';
        if (tn % 3 !== 0)
          hi2 += 'M' + f(tx + 7) + ' ' + (yy + jy - 3) + 'q' + f(tw / 3) + ' ' + (dep - 3) + ' ' + f(tw * 0.55) + ' -1';
        if (tn % 8 === 3)
          moss += 'M' + f(tx + 8 + (tn % 11)) + ' ' + (yy + jy + 3) + 'q5 -4 10 0q-5 4 -10 0Z' +
                  'M' + f(tx + 15 + (tn % 7)) + ' ' + (yy + jy + 6) + 'q4 -3 8 0q-4 3 -8 0Z';
        if (tn % 6 === 2)
          warm += 'M' + f(tx + 6) + ' ' + (yy + jy + 5) + 'q' + f(tw / 2) + ' -5 ' + f(tw - 10) + ' 0q' + f(-tw / 2) + ' 5 ' + f(-tw + 10) + ' 0Z';
        tx += tw - 2 + ((tn * 11) % 4);
      }
      yy -= rh; r++;
    }
    s += P(fills[0], '#4a2a1a', ' opacity=".55"') + P(fills[1], '#6e4026', ' opacity=".5"')
       + P(fills[2], '#33200f', ' opacity=".58"') + P(fills[3], '#5c3420', ' opacity=".52"')
       + P(fills[4], '#7a4a2a', ' opacity=".46"')
       + P(warm, '#c98a4a', ' opacity=".18"')
       + P(inkW[0], 'none', ' stroke="#240c03" stroke-width="1.7" fill="none" opacity=".55" stroke-linecap="round"')
       + P(inkW[1], 'none', ' stroke="#240c03" stroke-width="2.5" fill="none" opacity=".62" stroke-linecap="round"')
       + P(inkW[2], 'none', ' stroke="#1a0802" stroke-width="3.4" fill="none" opacity=".66" stroke-linecap="round"')
       + P(hi, 'none', ' stroke="#c98a4a" stroke-width="1.6" fill="none" opacity=".38" stroke-linecap="round"')
       + P(hi2, 'none', ' stroke="#e8c078" stroke-width="1.2" fill="none" opacity=".32" stroke-linecap="round"')
       + P(moss, '#4d7a3a', ' opacity=".6"');
    /* round eave tile-ends (wadang): varied radius, inner ring, centre dot */
    var caps = '', capsIn = '', dots = '', ex = x0 + 12, en = gi * 19;
    while (ex < x1 - 16) {
      en++;
      var cr = 7 + ((en * 13) % 4), cyE = 172 + ((en * 7) % 3) - 1;
      caps += 'M' + ex + ' ' + cyE + 'a' + cr + ' ' + (cr - 2) + ' 0 0 1 ' + (cr * 2) + ' 0Z';
      capsIn += 'M' + (ex + 5) + ' ' + cyE + 'a' + (cr - 5) + ' ' + (cr - 7) + ' 0 0 1 ' + (cr * 2 - 10) + ' 0';
      dots += 'M' + (ex + cr - 2) + ' ' + (cyE - 4) + 'h4v4h-4Z';
      ex += cr * 2 + 3 + ((en * 11) % 4);
    }
    s += P(caps, '#4a2a1a', ' opacity=".95" stroke="#2a0e04" stroke-width="2.2"')
       + P(capsIn, 'none', ' stroke="#e8a85a" stroke-width="1.8" fill="none" opacity=".75"')
       + P(dots, '#f0c860', ' opacity=".45"');
    /* ridge caps marching up both slopes */
    for (k = 1; k <= 7; k++) {
      var rt = k / 8, rxL = x0 + (cx - x0) * rt, rxR = x1 - (x1 - cx) * rt,
          ryR = 170 + (topY - 170) * rt, rr = 8.5 - rt * 2;
      s += EL(rxL, ryR, rr, rr * 0.72, k % 2 ? '#9c421c' : '#b85c26', ' opacity=".95" stroke="#2a0e04" stroke-width="2"')
         + EL(rxR, ryR, rr, rr * 0.72, k % 2 ? '#b85c26' : '#9c421c', ' opacity=".95" stroke="#2a0e04" stroke-width="2"')
         + CI(rxL - 2, ryR - 2, rr * 0.36, '#f2b06a', ' opacity=".7"')
         + CI(rxR - 2, ryR - 2, rr * 0.36, '#f2b06a', ' opacity=".7"');
    }
    s += CI(cx, topY, 11, GOLDL, ' stroke="' + INK + '" stroke-width="2.6"') + ST(cx, topY, 6.5, '#901030', 0.95);
  });
  /* pennant string under the centre eave, like the reference top band */
  s += P('M330 184 Q600 220 870 184', 'none', ' stroke="#2a1608" stroke-width="2.6" fill="none" opacity=".85"');
  for (i = 0; i < 13; i++) {
    var px = 352 + i * 42, py = 184 + Math.sin(i / 12 * Math.PI) * 20;
    s += PG([[px, py], [px + 20, py + 1], [px + 10, py + 23]],
      ['#c22e3a', '#e88a2e', '#3e7a4a', '#d9a84f'][i % 4],
      ' opacity=".96" stroke="' + INK + '" stroke-width="1.8"')
      + LN(px + 3, py + 2, px + 10, py + 18, '#ffffff', 1.4, 0.35);
  }
  /* redraw the small sun discs over the new tilework */
  s += EL(600, 94, 46, 40, '#f09030', ' opacity=".12"')
     + rays(600, 94, 27, 39, 16, '#e89a3a', 0.42)
     + CI(600, 94, 24, ctx.rad('#eec27a', '#c96a1e'), ' stroke="#5c2408" stroke-width="3.6" opacity=".95"')
     + CI(600, 94, 14, 'none', ' stroke="#a82e10" stroke-width="3" opacity=".8"')
     + ST(600, 94, 10, '#e8b85a', 0.9) + CI(600, 94, 3.6, '#7d2c08');
  s += EL(1042, 90, 40, 40, '#f2a541', ' opacity=".1"')
     + rays(1042, 90, 23, 33, 14, '#e89a3a', 0.4)
     + CI(1042, 90, 20, ctx.rad('#e8c078', '#b85c26'), ' stroke="' + INK + '" stroke-width="3" opacity=".95"')
     + ST(1042, 90, 9, '#a84a1e', 0.85);
  /* --- gold wings (block10): every feather drawn on its own -- shaft,
         barbs both sides, gold light/dark facet blocks, varied ink --- */
  function feather(bx, by, dir, len, wid, ang, tone) {
    var barbs = '', b;
    for (b = 1; b <= 4; b++) {
      var fx = len * b / 5, spread = wid * (1 - b / 9);
      barbs += 'M' + f(fx) + ' ' + f(wid * 0.1) + 'l' + f(len * 0.1) + ' ' + f(-spread) +
               'M' + f(fx) + ' ' + f(wid * 0.14) + 'l' + f(len * 0.09) + ' ' + f(spread * 0.72);
    }
    return '<g transform="translate(' + bx + ' ' + by + ') rotate(' + f(dir * ang) + ') scale(' + dir + ' 1)">' +
      P('M0 0 Q' + f(len * 0.45) + ' ' + f(-wid) + ' ' + len + ' 0 Q' + f(len * 0.52) + ' ' + f(wid * 0.78) + ' 0 ' + f(wid * 0.38) + 'Z',
        tone[0], ' stroke="' + INK + '" stroke-width="' + tone[2] + '" opacity=".98"') +
      PG([[len * 0.55, -wid * 0.34], [len, 0], [len * 0.6, wid * 0.3], [len * 0.42, wid * 0.05]], tone[3], ' opacity=".55"') +
      PG([[0, wid * 0.38], [len * 0.52, wid * 0.78], [len, 0], [len * 0.45, wid * 0.18]], tone[1], ' opacity=".5"') +
      P(barbs, 'none', ' stroke="#7d5210" stroke-width="1.3" fill="none" opacity=".55" stroke-linecap="round"') +
      P('M2 ' + f(wid * 0.12) + ' Q' + f(len * 0.5) + ' ' + f(-wid * 0.06) + ' ' + f(len * 0.97) + ' 0',
        'none', ' stroke="#5c3a08" stroke-width="2.4" fill="none" opacity=".9" stroke-linecap="round"') +
      P('M4 ' + f(wid * 0.05) + ' Q' + f(len * 0.5) + ' ' + f(-wid * 0.14) + ' ' + f(len * 0.9) + ' ' + f(-wid * 0.05),
        'none', ' stroke="#ffe9a8" stroke-width="1.4" fill="none" opacity=".8" stroke-linecap="round"') + '</g>';
  }
  function goldWing(cx, wy, scale, spread) {
    var out = '', tones = [
      ['#f0d070', '#a87c2e', 2.4, '#fff3c4'], ['#e8c078', '#8a6224', 2.0, '#ffe9a8'],
      ['#f4ce83', '#b8863a', 2.7, '#fff3c4'], ['#d9a84f', '#7d5210', 2.1, '#f0d070'],
      ['#eec27a', '#96682a', 2.5, '#ffe9a8'], ['#c69a50', '#6e4a14', 2.2, '#f4ce83']];
    [-1, 1].forEach(function (wd) {
      var bx = cx + wd * 30 * scale;
      for (var wf = 5; wf >= 0; wf--)
        out += feather(bx, wy + wf * 10 * scale, wd, (74 - wf * 8) * scale,
          (17 - wf * 1.2) * scale, -(30 - wf * 11) * spread, tones[wf % 6]);
      for (var wf2 = 3; wf2 >= 0; wf2--)
        out += feather(bx, wy + (50 + wf2 * 11) * scale, wd, (40 - wf2 * 6) * scale,
          11 * scale, (16 + wf2 * 15) * spread, tones[(wf2 + 3) % 6]);
      /* covert scallops + shoulder jewel */
      for (var cv = 0; cv < 4; cv++)
        out += P('M' + f(bx + wd * cv * 13 * scale) + ' ' + f(wy + 34 * scale) +
          'q' + f(wd * 8 * scale) + ' ' + f(11 * scale) + ' ' + f(wd * 16 * scale) + ' 0',
          'none', ' stroke="#7d5210" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"');
      out += CI(bx, wy + 26 * scale, 8.5 * scale, ctx.rad('#ffe9a8', GOLD), ' stroke="' + INK + '" stroke-width="2.2"')
           + ST(bx, wy + 26 * scale, 4.6 * scale, '#901030', 0.95);
    });
    return out;
  }
  s += goldWing(398, 158, 1.12, 1.15) + goldWing(802, 158, 1.12, 1.15);
  s += goldWing(93, 232, 0.85, 1.1) + goldWing(1107, 232, 0.85, 1.1);
  /* --- faceted crystal clusters (block39): big purple left, orange
         upper right, pink crystal and pink flowers, sharp facet lines,
         no soft dots. Top-right cluster + bottom-right foreground. --- */
  function facetCrystal(x, y, sz, c, ang) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')">' +
      PG([[0, -sz], [sz * 0.36, -sz * 0.28], [sz * 0.24, sz * 0.72], [0, sz], [-sz * 0.24, sz * 0.72], [-sz * 0.36, -sz * 0.28]],
        ctx.grad(lite(c, 0.5), dark(c, 0.42), 0.25, 1), ' stroke="' + INK + '" stroke-width="2.6"') +
      PG([[0, -sz], [sz * 0.36, -sz * 0.28], [0, sz * 0.08]], lite(c, 0.68), ' opacity=".8"') +
      PG([[0, sz * 0.08], [sz * 0.24, sz * 0.72], [0, sz]], dark(c, 0.3), ' opacity=".65"') +
      PG([[-sz * 0.36, -sz * 0.28], [0, sz * 0.08], [-sz * 0.24, sz * 0.72]], lite(c, 0.22), ' opacity=".7"') +
      LN(0, -sz, 0, sz, lite(c, 0.85), 1.8, 0.9) +
      LN(-sz * 0.36, -sz * 0.28, sz * 0.36, -sz * 0.28, lite(c, 0.75), 1.5, 0.8) +
      LN(0, sz * 0.08, -sz * 0.24, sz * 0.72, dark(c, 0.45), 1.5, 0.8) +
      LN(0, sz * 0.08, sz * 0.24, sz * 0.72, lite(c, 0.6), 1.5, 0.8) +
      ST(-sz * 0.14, -sz * 0.52, sz * 0.17, '#ffffff', 0.95) + '</g>';
  }
  function pinkFlower(x, y, r, c) {
    var out = '';
    for (var p = 0; p < 5; p++) {
      var a = p / 5 * Math.PI * 2 - Math.PI / 2;
      out += CI(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.58,
        ctx.rad(lite(c, 0.45), dark(c, 0.18)), ' stroke="' + INK + '" stroke-width="1.6"');
    }
    return out + CI(x, y, r * 0.34, '#f4ce83', ' stroke="' + INK + '" stroke-width="1.4"');
  }
  /* top-right: rock mound, big purple left, orange upper right */
  s += PG([[1032, 238], [1058, 202], [1100, 190], [1142, 206], [1152, 238]], '#2a1a2e',
      ' opacity=".97" stroke="' + INK + '" stroke-width="2.4"')
    + facetCrystal(1070, 186, 52, '#8a4fc0', -13)
    + facetCrystal(1128, 148, 40, '#f08c2e', 17)
    + facetCrystal(1106, 204, 31, '#e84a8a', 6)
    + facetCrystal(1048, 214, 22, '#b070d0', -24)
    + facetCrystal(1140, 208, 20, '#9864bd', 26)
    + pinkFlower(1054, 232, 13, '#e84a8a') + pinkFlower(1122, 234, 11, '#f2a8c8')
    + leaf(1082, 236, 15, '#2e5b3a', -38) + leaf(1102, 238, 13, '#385b32', 34)
    + ST(1092, 122, 7, '#ffffff', 0.95) + ST(1146, 108, 5.5, '#ffe9a8', 0.9);
  /* bottom-right foreground: repaint the soft-dot corner as a crystal
     bed -- dark mound, big purple left, orange upper right, pink blooms */
  s += EL(1120, 528, 118, 42, '#16281c', ' opacity=".98" stroke="' + INK + '" stroke-width="3"')
     + EL(1056, 514, 74, 28, '#1e3328', ' opacity=".98"')
     + EL(1180, 514, 62, 26, '#24382a', ' opacity=".98"')
     + PG([[1016, 546], [1044, 506], [1084, 546]], '#2a1a2e', ' opacity=".95" stroke="' + INK + '" stroke-width="2.2"')
     + PG([[1134, 548], [1164, 508], [1198, 548]], '#241432', ' opacity=".95" stroke="' + INK + '" stroke-width="2.2"')
     + facetCrystal(1075, 500, 45, '#8a4fc0', -14)
     + facetCrystal(1170, 472, 37, '#f08c2e', 16)
     + facetCrystal(1122, 512, 29, '#e84a8a', 5)
     + facetCrystal(1188, 518, 22, '#9864bd', 24)
     + facetCrystal(1026, 524, 19, '#b070d0', -26)
     + leaf(1086, 534, 16, '#2e5b3a', -42) + leaf(1146, 536, 14, '#385b32', 38)
     + leaf(1102, 544, 12, '#2e5b3a', 12)
     + pinkFlower(1096, 528, 13, '#e84a8a') + pinkFlower(1154, 532, 11, '#f2a8c8')
     + pinkFlower(1044, 540, 10, '#d98ac8') + pinkFlower(1184, 542, 10, '#e84a8a')
     + pinkFlower(1126, 546, 9, '#f2a8c8')
     + ST(1090, 452, 6.5, '#ffffff', 0.95) + ST(1194, 446, 5, '#ffe9a8', 0.9);
  return s;
}
/* Round45: opaque small dark-brown hand tiles over bright scallops (block4);
   large visible gold wing + wall brush (block10). */
function r45Scene(ctx, cfg) {
  var s = '', i, r, tn = 7;
  [[16,330,190],[330,870,230],[870,1184,190]].forEach(function(g, gi){
    var x0=g[0],x1=g[1],peak=g[2],cx=(x0+x1)/2,half=(x1-x0)/2,topY=220-peak,slope=(176-topY)/half;
    s += PG([[x0,178],[cx,topY-6],[x1,178]], '#3a2416', ' opacity=".97"');
    var fills=['','','',''], ink='', hi='', yy=172;
    for(r=0;r<16 && yy>topY+8;r++){
      var ins=(176-yy)/slope+2; if(ins>half-14) break;
      var tx=x0+ins-((r%2)*9);
      while(tx<x1-ins-10){ tn++;
        var tw=15+((tn*37)%8), jy=((tn*17)%3)-1, dep=3+((tn*13)%3);
        if(tx+tw>x1-ins+2) tw=x1-ins+2-tx; if(tw<9) break;
        var sh='M'+f(tx)+' '+(yy+jy)+'q'+f(tw/2)+' '+(dep+3)+' '+f(tw)+' 0l-2 -10q'+f(-tw/2+2)+' 4 '+f(-tw+4)+' 0Z';
        fills[tn%4]+=sh; ink+=sh;
        hi+='M'+f(tx+3)+' '+(yy+jy+1)+'q'+f(tw/2-3)+' '+dep+' '+f(tw-6)+' -1';
        tx+=tw-1;
      }
      yy-=11+((r*7)%3);
    }
    s += P(fills[0],'#4a2e1c',' opacity=".95"')+P(fills[1],'#5c3a22',' opacity=".92"')
       + P(fills[2],'#38220f',' opacity=".96"')+P(fills[3],'#6e4628',' opacity=".88"')
       + P(ink,'none',' stroke="#1c0e05" stroke-width="1.5" fill="none" opacity=".8" stroke-linecap="round"')
       + P(hi,'none',' stroke="#a87c4a" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"');
    s += P('M'+x0+' 178 L'+cx+' '+(topY-6)+' L'+x1+' 178','none',' stroke="#8a6224" stroke-width="4" fill="none" opacity=".9" stroke-linecap="round"');
  });
  /* pennants + sun redraw */
  s += P('M330 186 Q600 222 870 186','none',' stroke="#2a1608" stroke-width="2.6" fill="none" opacity=".9"');
  for(i=0;i<13;i++){ var px=352+i*42, py=186+Math.sin(i/12*Math.PI)*20;
    s += PG([[px,py],[px+20,py+1],[px+10,py+23]],['#c22e3a','#e88a2e','#3e7a4a','#d9a84f'][i%4],' opacity=".97" stroke="'+INK+'" stroke-width="1.8"'); }
  s += rays(600,94,27,40,16,'#e89a3a',0.5)+CI(600,94,24,ctx.rad('#eec27a','#c96a1e'),' stroke="#5c2408" stroke-width="3.6"')
     + CI(600,94,14,'none',' stroke="#a82e10" stroke-width="3" opacity=".85"')+ST(600,94,10,'#e8b85a',0.95);
  /* block10: big gold wing feathers fanning left of hero + wall brush */
  var tones=['#f0d070','#e8c078','#f4ce83','#d9a84f','#eec27a','#c69a50'];
  for(i=0;i<7;i++){
    var bx=430-i*6, by=210+i*13, len=150-i*13, wid=26-i*2, ang=-52+i*13;
    s += '<g transform="translate('+bx+' '+by+') rotate('+ang+') scale(-1 1)">'
      + P('M0 0 Q'+f(len*0.45)+' '+(-wid)+' '+len+' 0 Q'+f(len*0.52)+' '+f(wid*0.78)+' 0 '+f(wid*0.38)+'Z',tones[i%6],' stroke="'+INK+'" stroke-width="3" opacity=".98"')
      + P('M4 '+f(wid*0.1)+' Q'+f(len*0.5)+' '+f(-wid*0.1)+' '+f(len*0.96)+' 0','none',' stroke="#5c3a08" stroke-width="3" fill="none" opacity=".9"')
      + P('M'+f(len*0.3)+' '+f(-wid*0.4)+'l'+f(len*0.14)+' '+f(wid*0.7)+'M'+f(len*0.55)+' '+f(-wid*0.32)+'l'+f(len*0.13)+' '+f(wid*0.62)+'M'+f(len*0.78)+' '+f(-wid*0.2)+'l'+f(len*0.11)+' '+f(wid*0.5),'none',' stroke="#7d5210" stroke-width="2" fill="none" opacity=".7"')
      + '</g>';
  }
  s += CI(438,232,17,ctx.rad('#ffe9a8','#c69a50'),' stroke="'+INK+'" stroke-width="3"')+ST(438,232,9,'#901030',0.95);
  /* wall brush strokes around arch window */
  var brush='';
  for(i=0;i<26;i++){ var wx=180+((i*67)%300), wy=190+((i*43)%230);
    brush+='M'+wx+' '+wy+'q18 '+(((i*7)%9)-4)+' 38 '+(((i*11)%7)-3); }
  s += P(brush,'none',' stroke="#8a5a34" stroke-width="3.4" fill="none" opacity=".4" stroke-linecap="round"');
  return s;
}

/* Round46 (kk ref48 blocks 4/5/6/7/10/12/13/14/15/28/34): repaint the
   chapter-1 backdrop to the reference values -- shallow roof of LARGE dark
   red-brown wavy shingles (not a dense bright scallop grid), deep purple
   night with green rune panels, deep red-brown brick wall, tall saturated
   red/orange/green stained glass with only local candle halos (no wash),
   big orange rose/star disc with mint core, dark stone floor, central
   crimson carpet in perspective, saturated magenta flower beds. */
function r46Scene(ctx, cfg, chapterIdx, bossBool) {
  var s = '', i, j, k;
  if ((chapterIdx || 0) !== 0) {
    /* other chapters: only a deepening grade, keep their own architecture */
    return RC(0, 0, 1200, 620, '#1c0d26', ' opacity=".18"')
      + PG([[0, 0], [190, 0], [80, 620], [0, 620]], '#12071c', ' opacity=".16"')
      + PG([[1200, 0], [1010, 0], [1120, 620], [1200, 620]], '#12071c', ' opacity=".16"');
  }
  var GLASS = ['#7a2c1c', '#9c5a28', '#a8843e', '#3f5630', '#8e4a22', '#66221a', '#a07a36', '#465c34']; /* muted amber gem panes, desaturated vs ref */
  /* --- purple night sky, cloud banks, bats, sparse stars (block15) --- */
  s += RC(0, 0, 1200, 176, ctx.grad('#2e1a20', '#140a10', 0.3, 1));
  [[150, 52, 190, 34], [470, 34, 230, 30], [820, 48, 210, 32], [1090, 36, 170, 28], [300, 104, 150, 24], [940, 110, 160, 24]]
    .forEach(function (c) {
      s += EL(c[0], c[1], c[2], c[3], '#1d1014', ' opacity=".85"')
         + EL(c[0] - c[2] * 0.3, c[1] - 8, c[2] * 0.55, c[3] * 0.8, '#33201c', ' opacity=".55"')
         + P('M' + (c[0] - c[2] * 0.8) + ' ' + (c[1] + c[3] * 0.55) + 'q' + (c[2] * 0.8) + ' ' + (c[3] * 0.7) + ' ' + (c[2] * 1.6) + ' 0',
             'none', ' stroke="#4a2c22" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"');
    });
  for (i = 0; i < 42; i++)
    s += (i % 4 === 0)
      ? ST(24 + ((i * 173) % 1150), 16 + ((i * 61) % 128), 4.6, i % 8 ? '#e8d8f4' : '#f0d070', 0.9)
      : CI(24 + ((i * 173) % 1150), 16 + ((i * 61) % 128), 1.7, '#e8d8f4', ' opacity=".75"');
  [[210, 78], [690, 62], [1010, 96], [420, 118]].forEach(function (b) {
    s += P('M' + (b[0] - 17) + ' ' + b[1] + 'q8 -9 17 -2q9 -7 17 2q-9 1 -12 6q-5 -4 -10 0q-3 -5 -12 -6Z', '#14081e', ' opacity=".9"');
  });
  /* --- green rune panels glowing behind the roof valleys (block6) --- */
  [[322, 0], [800, 0]].forEach(function (pn) {
    s += RC(pn[0], pn[1], 104, 112, ctx.grad('#12402a', '#071f12', 0.3, 1), ' stroke="#0a0f08" stroke-width="4" opacity=".97"')
       + RC(pn[0] + 8, pn[1] + 8, 88, 96, 'none', ' stroke="#2e8a5c" stroke-width="2.4" opacity=".75"')
       + EL(pn[0] + 52, pn[1] + 54, 40, 44, '#2e8a5c', ' opacity=".18"')
       + P('M' + (pn[0] + 52) + ' ' + (pn[1] + 15) + 'l18 28l-18 40l-18 -40Z M' + (pn[0] + 34) + ' ' + (pn[1] + 43) + 'h36 M' +
           (pn[0] + 52) + ' ' + (pn[1] + 43) + 'v40', 'none',
           ' stroke="#4fc47e" stroke-width="3" fill="none" opacity=".85" stroke-linejoin="round"')
       + CI(pn[0] + 52, pn[1] + 58, 7.5, '#8fe8b0', ' opacity=".9"')
       + ST(pn[0] + 22, pn[1] + 26, 5.5, '#4fc47e', 0.85) + ST(pn[0] + 82, pn[1] + 84, 5.5, '#4fc47e', 0.85);
  });
  /* --- shallow roof: small red-brown wavy shingles (ref roof #49251d) --- */
  [[6, 340, 86], [330, 870, 54], [860, 1194, 86]].forEach(function (g, gi) {
    var x0 = g[0], x1 = g[1], peakY = g[2], cx = (x0 + x1) / 2, eaveY = 156,
        half = (x1 - x0) / 2, slope = (eaveY - peakY) / half,
        fills = ['', '', '', ''], seams = '', hi = '', tn = gi * 31;
    s += PG([[x0, eaveY], [cx, peakY], [x1, eaveY]], ctx.grad('#54301e', '#2e1a10', 0.3, 1),
      ' stroke="' + INK + '" stroke-width="3.4"');
    for (var yy = eaveY - 6; yy > peakY + 12; yy -= 19) {
      var ins = (eaveY - yy) / slope;
      if (ins > half - 30) break;
      var tx = x0 + ins - ((tn % 2) * 22);
      while (tx < x1 - ins - 24) {
        tn++;
        var tw = 40 + ((tn * 37) % 15), jy = ((tn * 17) % 5) - 2;
        if (tx + tw > x1 - ins + 6) tw = x1 - ins + 6 - tx;
        if (tw < 24) break;
        var sh = 'M' + f(tx) + ' ' + (yy + jy) + 'q' + f(tw * 0.5) + ' 10 ' + f(tw) + ' 0l-3 -18q' +
                 f(-tw * 0.5 + 3) + ' 7 ' + f(-tw + 6) + ' 0Z';
        fills[tn % 4] += sh; seams += sh;
        hi += 'M' + f(tx + 6) + ' ' + (yy + jy - 3) + 'q' + f(tw * 0.4) + ' 6 ' + f(tw - 12) + ' -1';
        tx += tw - 3;
      }
    }
    s += P(fills[0], '#5c3220', ' opacity=".96"') + P(fills[1], '#4a2818', ' opacity=".96"')
       + P(fills[2], '#663a24', ' opacity=".94"') + P(fills[3], '#3e2014', ' opacity=".97"')
       + P(seams, 'none', ' stroke="#1c0c05" stroke-width="2.6" fill="none" opacity=".85" stroke-linecap="round"')
       + P(hi, 'none', ' stroke="#8a5a34" stroke-width="1.6" fill="none" opacity=".28" stroke-linecap="round"')
       + P('M' + x0 + ' ' + eaveY + ' L' + cx + ' ' + peakY + ' L' + x1 + ' ' + eaveY, 'none',
           ' stroke="#a06a2c" stroke-width="3.6" fill="none" opacity=".9" stroke-linecap="round"')
       + PG([[cx, peakY], [x1, eaveY], [cx, eaveY]], '#000000', ' opacity=".10"')
       + PG([[x0, eaveY], [cx, peakY], [cx, eaveY]], '#ff9a4a', ' opacity=".07"')
       + ST(cx, peakY - 7, 9, '#d99a34', 0.9) + LN(cx, peakY - 2, cx, peakY + 8, '#a06a2c', 3);
  });
  /* sun disc top-right, saturated orange, over the night (blocks 5/7) */
  s += EL(1048, 86, 58, 58, '#e88a2e', ' opacity=".16"')
     + rays(1048, 86, 38, 54, 14, '#d9761e', 0.7)
     + CI(1048, 86, 36, ctx.rad('#f2c14e', '#d9761e'), ' stroke="#5c2408" stroke-width="3.6"')
     + P('M1028 68q9 16 2 30M1062 64q-7 18 0 32', 'none',
         ' stroke="#a84a08" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"')
     + CI(1034, 74, 6, '#fff0b0', ' opacity=".8"');
  /* eave shadow + dentils */
  s += RC(0, 156, 1200, 16, '#180a05', ' opacity=".98"') + LN(0, 157, 1200, 157, '#96682a', 3, 0.85);
  for (i = 0; i < 40; i++) s += RC(14 + i * 30, 161, 15, 8, '#5a3418', ' opacity=".8"');
  /* big pennant strings sweeping from the top corners (block6) */
  [[16, 1], [1184, -1]].forEach(function (sd) {
    var x0 = sd[0], d = sd[1];
    s += P('M' + x0 + ' 118 Q' + (x0 + d * 240) + ' 104 ' + (x0 + d * 452) + ' 142', 'none',
      ' stroke="#140a06" stroke-width="3" fill="none" opacity=".9"');
    for (var p = 0; p < 7; p++) {
      var px = x0 + d * (26 + p * 62), py = 116 - Math.sin(p / 6 * Math.PI) * 10 + p * 3.8;
      s += PG([[px, py], [px + d * 38, py + 3], [px + d * 17, py + 36]],
        ['#8e1c2a', '#b85a24', '#1e5634', '#a87c34'][p % 4],
        ' opacity=".97" stroke="' + INK + '" stroke-width="2"');
    }
  });
  /* --- deep red-brown brick wall, large courses (block12) --- */
  s += RC(0, 172, 1200, 300, ctx.grad('#722a16', '#4a1e0e', 0.35, 1));
  var brickF = ['', '', ''], mortar = '', bn = 7;
  for (var by = 176; by < 462; by += 26) {
    mortar += 'M0 ' + by + 'L1200 ' + (by + ((bn % 3) - 1) * 2);
    for (var bx = -30 + ((bn % 2) * 44); bx < 1180; bx += 88) {
      bn++;
      mortar += 'M' + bx + ' ' + by + 'L' + (bx + 2) + ' ' + (by + 26);
      if (bn % 3 !== 0)
        brickF[bn % 3] += 'M' + (bx + 3) + ' ' + (by + 3) + 'L' + (bx + 84) + ' ' + (by + 2) +
          'L' + (bx + 82) + ' ' + (by + 23) + 'L' + (bx + 5) + ' ' + (by + 24) + 'Z';
    }
  }
  s += P(brickF[0], '#7a3418', ' opacity=".30"') + P(brickF[1], '#56220f', ' opacity=".38"')
     + P(brickF[2], '#68301a', ' opacity=".32"')
     + P(mortar, 'none', ' stroke="#200a04" stroke-width="2.6" fill="none" opacity=".55" stroke-linecap="round"');
  /* piers between windows */
  [300, 600, 900].forEach(function (px) {
    s += RC(px - 21, 172, 42, 300, ctx.grad('#5e2a16', '#381a0e', 0.8, 1),
           ' stroke="' + INK + '" stroke-width="2.6" opacity=".97"')
       + RC(px - 27, 172, 54, 17, '#7a5224', ' stroke="' + INK + '" stroke-width="2.2"')
       + LN(px - 12, 196, px - 12, 462, '#200a04', 2.6, 0.55) + LN(px + 12, 196, px + 12, 462, '#8a4c28', 2, 0.45);
  });
  /* --- small muted amber stained-glass windows, fine leading --- */
  function tallWindow(cx, seed) {
    var x = cx - 40, y = 198, w = 80, h = 232, out = '';
    out += EL(cx, y + h * 0.52, 62, 132, '#d9761e', ' opacity=".06"');
    out += P('M' + (x - 9) + ' ' + (y + h + 4) + ' L' + (x - 9) + ' ' + (y + 64) +
        ' Q' + (x - 9) + ' ' + (y - 14) + ' ' + cx + ' ' + (y - 18) +
        ' Q' + (x + w + 9) + ' ' + (y - 14) + ' ' + (x + w + 9) + ' ' + (y + 64) +
        ' L' + (x + w + 9) + ' ' + (y + h + 4) + 'Z', '#7a5224',
        ' stroke="' + INK + '" stroke-width="4"');
    out += P('M' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + 62) +
        ' Q' + x + ' ' + y + ' ' + cx + ' ' + (y - 7) +
        ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 62) +
        ' L' + (x + w) + ' ' + (y + h) + 'Z', '#1c0705',
        ' stroke="#b98a3c" stroke-width="3.2"');
    /* fanlight wedges in the arch head */
    for (var fw = 0; fw < 5; fw++) {
      var fa = Math.PI * (0.08 + fw * 0.21);
      out += PG([[cx, y + 50],
        [cx + Math.cos(fa) * 38, y + 50 - Math.sin(fa) * 54],
        [cx + Math.cos(fa + 0.42) * 38, y + 50 - Math.sin(fa + 0.42) * 54]],
        GLASS[(seed + fw * 3) % GLASS.length], ' stroke="#140a06" stroke-width="2.6"');
    }
    /* gem grid: 4 cols x 7 rows of small muted panes, thick dark leading */
    for (var r = 0; r < 7; r++) {
      var ry = y + 56 + r * 25;
      for (var c = 0; c < 4; c++) {
        var px = x + 2 + c * 19.5, col = GLASS[(seed + c * 3 + r * 5 + ((c + r) % 3)) % GLASS.length];
        out += RC(px, ry, 18, 23.5, col, ' stroke="#140a06" stroke-width="2.6"');
        if ((c * 7 + r * 3 + seed) % 5 === 0)
          out += PG([[px + 2, ry + 20], [px + 9, ry + 3], [px + 16, ry + 3], [px + 8, ry + 20]],
            '#ffe9c0', ' opacity=".07"');
      }
    }
    out += PG([[x + 6, y + h], [x + 34, y + 26], [x + 54, y + 26], [x + 28, y + h]], '#ffffff', ' opacity=".06"')
         + LN(cx, y - 4, cx, y + h, '#140a06', 4.4, 0.95)
         + RC(x - 13, y + h + 2, w + 26, 11, '#7a5224', ' stroke="' + INK + '" stroke-width="2.4"')
         + ST(cx, y - 24, 8, '#d99a34', 0.9);
    return out;
  }
  s += tallWindow(138, 1) + tallWindow(462, 4) + tallWindow(782, 2) + tallWindow(1062, 6);
  /* red banners on the outer piers */
  [300, 900].forEach(function (px) {
    s += LN(px - 34, 196, px + 34, 196, '#a06a2c', 5)
       + P('M' + (px - 27) + ' 198 L' + (px + 27) + ' 198 L' + (px + 27) + ' 338 L' + px + ' 368 L' + (px - 27) + ' 338Z',
           ctx.grad('#94182a', '#520a16', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"')
       + P('M' + (px + 8) + ' 198 L' + (px + 27) + ' 198 L' + (px + 27) + ' 338 L' + px + ' 368 Q' + (px + 12) + ' 282 ' + (px + 8) + ' 198Z',
           '#000000', ' opacity=".26"')
       + CI(px, 250, 18, '#7d1220', ' stroke="#c69a50" stroke-width="3.2"')
       + ST(px, 250, 12, '#e8bc58', 0.94) + LN(px - 18, 300, px + 18, 300, '#c69a50', 3.2, 0.88);
  });
  /* hanging stained lanterns on piers (block12) */
  [300, 900].forEach(function (lx, li) {
    var ly = 218 + (li % 2) * 14;
    s += LN(lx, 172, lx, ly - 14, '#140a06', 3.4)
       + EL(lx, ly + 26, 38, 44, '#e88a2e', ' opacity=".14"')
       + PG([[lx - 22, ly], [lx, ly - 16], [lx + 22, ly]], '#54341a', ' stroke="' + INK + '" stroke-width="2.4"')
       + RC(lx - 17, ly, 34, 48, '#1c0705', ' stroke="' + INK + '" stroke-width="2.6"');
    for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++)
      s += RC(lx - 15 + c2 * 11, ly + 3 + r2 * 15, 9, 13,
        GLASS[(li * 2 + c2 * 3 + r2 * 5) % GLASS.length], ' stroke="#140a06" stroke-width="1.8"');
    s += flame(lx, ly + 42, 15, '#e88a2e', '#ffe9a8')
       + PG([[lx - 13, ly + 48], [lx + 13, ly + 48], [lx, ly + 62]], '#54341a', ' stroke="' + INK + '" stroke-width="2"');
  });
  /* --- big rose / star disc, orange with mint core (blocks 12/13) --- */
  var rcx = 618, rcy = 232, rr = 0; /* R46: disc drawn once in r43Final */
  s += EL(rcx, rcy, 96, 96, '#e88a2e', ' opacity=".12"')
     + rays(rcx, rcy, rr + 8, rr + 22, 18, '#b98a3c', 0.65)
     + CI(rcx, rcy, rr + 12, '#7a5224', ' stroke="' + INK + '" stroke-width="4.2"')
     + CI(rcx, rcy, rr + 5, ctx.rad('#e8a83a', '#b85a14'), ' stroke="#c69a50" stroke-width="3.2"');
  for (i = 0; i < 12; i++) {
    var a = i / 12 * Math.PI * 2;
    s += PG([[rcx + Math.cos(a) * rr * 0.16, rcy + Math.sin(a) * rr * 0.16],
             [rcx + Math.cos(a + 0.04) * (rr + 3), rcy + Math.sin(a + 0.04) * (rr + 3)],
             [rcx + Math.cos(a + 0.48) * (rr + 3), rcy + Math.sin(a + 0.48) * (rr + 3)],
             [rcx + Math.cos(a + 0.52) * rr * 0.16, rcy + Math.sin(a + 0.52) * rr * 0.16]],
      ['#c46a24', '#c99a3e', '#5c7038', '#b85a20', '#8e2c22', '#cfa64a',
       '#c46a24', '#a85a28', '#c99a3e', '#7e2c1c', '#b86a2a', '#cfa64a'][i % 12],
      ' stroke="#140a06" stroke-width="2.6"');
  }
  s += CI(rcx, rcy, rr * 0.52, 'none', ' stroke="#7d2c08" stroke-width="2.8" opacity=".5"')
     + CI(rcx, rcy, 20, ctx.rad('#d8f2e2', '#5cb894'), ' stroke="' + INK + '" stroke-width="3"')
     + CI(rcx - 5, rcy - 6, 5, '#ffffff', ' opacity=".85"');
  /* --- dark stone floor (block28 flank) --- */
  s += RC(0, 472, 1200, 148, ctx.grad('#232012', '#0e0d07', 0.4, 1));
  var rowsY = [472, 500, 534, 574, 620];
  for (j = 0; j < 4; j++) {
    for (k = 0; k < 7; k++) {
      var fx0 = -90 + k * 205 - j * 36, fx1 = fx0 + 200;
      s += PG([[600 + (fx0 - 600) * (0.62 + j * 0.1), rowsY[j]],
               [600 + (fx1 - 600) * (0.62 + j * 0.1), rowsY[j]],
               [600 + (fx1 - 600) * (0.72 + j * 0.1), rowsY[j + 1]],
               [600 + (fx0 - 600) * (0.72 + j * 0.1), rowsY[j + 1]]],
        (j + k) % 2 ? '#1e1c11' : '#292416', ' opacity=".8" stroke="#070604" stroke-width="3.4"');
    }
  }
  s += P('M60 506l52 14l-14 22l48 12M150 548l40 10l-10 20M1040 506l-52 14l14 22l-48 12M1050 548l-40 10l10 20',
      'none', ' stroke="#0a0f08" stroke-width="3.4" fill="none" opacity=".8" stroke-linejoin="round"')
     + EL(140, 542, 110, 16, '#2a4426', ' opacity=".2"') + EL(1060, 542, 110, 16, '#2a4426', ' opacity=".2"')
     + EL(330, 588, 90, 13, '#33402a', ' opacity=".14"') + EL(870, 588, 90, 13, '#33402a', ' opacity=".14"');
  /* --- central crimson carpet, strong perspective, gold edge (block28) --- */
  s += PG([[424, 468], [776, 468], [972, 620], [228, 620]], '#96702a',
        ' stroke="' + INK + '" stroke-width="4"')
     + PG([[438, 470], [762, 470], [944, 620], [256, 620]],
        ctx.grad('#7c1624', '#4e0c16', 0.5, 1), ' stroke="#e8b85a" stroke-width="5"')
     + PG([[560, 472], [640, 472], [700, 620], [500, 620]], '#ff9a6a', ' opacity=".05"')
     + LN(520, 472, 424, 620, '#3d0812', 2.6, 0.4) + LN(680, 472, 776, 620, '#3d0812', 2.6, 0.4)
     + PG([[466, 478], [734, 478], [894, 612], [306, 612]], 'none',
        ' stroke="#e8b85a" stroke-width="2.6" fill="none" opacity=".8"')
     + LN(600, 472, 600, 620, '#6e1220', 3, 0.65);
  for (j = 0; j < 5; j++) {
    var cy2 = 492 + j * 29, hw = 44 + j * 30, dh = 9 + j * 3;
    for (k = -1; k <= 1; k++) {
      var dx = 600 + k * hw * 1.15;
      s += PG([[dx, cy2 - dh], [dx + dh * 0.8, cy2], [dx, cy2 + dh], [dx - dh * 0.8, cy2]],
        'none', ' stroke="#e8b85a" stroke-width="2.4" fill="none" opacity=".85"')
        + CI(dx, cy2, 2.6 + j * 0.7, ['#2e9e6b', '#e8b85a', '#c44a7a'][(j + k + 3) % 3]);
    }
    var exL = 438 - (cy2 - 470) * 1.21, exR = 762 + (cy2 - 470) * 1.21;
    s += PG([[exL + 16, cy2 - 7], [exL + 24, cy2], [exL + 16, cy2 + 7], [exL + 8, cy2]], '#e8b85a', ' opacity=".9"')
       + PG([[exR - 16, cy2 - 7], [exR - 8, cy2], [exR - 16, cy2 + 7], [exR - 24, cy2]], '#e8b85a', ' opacity=".9"');
  }
  /* floor candles with local warm halos */
  [92, 372, 828, 1108].forEach(function (gx, gi) {
    [[-19, 66], [19, 48], [0, 34]].forEach(function (cd) {
      var cx2 = gx + cd[0], hh = cd[1];
      s += EL(cx2, 472 - hh - 8, 38, 44, '#f09030', ' opacity=".22"')
         + EL(cx2, 474, 17, 5.6, '#a06a2c', ' stroke="' + INK + '" stroke-width="1.8"')
         + RC(cx2 - 6.5, 472 - hh, 13, hh, ctx.grad('#fff3d6', '#b98d4e', 0.8, 1),
             ' stroke="' + INK + '" stroke-width="1.8" rx="3"')
         + LN(cx2 - 2.5, 474 - hh, cx2 - 2.5, 468, '#8a6a34', 1.6, 0.5)
         + flame(cx2, 468 - hh, 23, '#f08c2e', '#ffe9a8');
    });
  });
  /* --- saturated magenta flower beds, foreground corners (block34) --- */
  function flowerBed(cx, flip) {
    var out = EL(cx, 606, 156, 46, '#12240f', ' opacity=".98" stroke="' + INK + '" stroke-width="3"')
            + EL(cx - flip * 64, 588, 98, 34, '#1a3316', ' opacity=".98"')
            + crystal(ctx, cx - flip * 128, 598, 30, '#9864bd', flip * -14)
            + crystal(ctx, cx - flip * 104, 608, 21, '#c44a8a', flip * 10);
    var blooms = [[-118, 578, 24], [-72, 556, 30], [-24, 574, 26], [26, 552, 32], [76, 572, 27], [118, 584, 22],
                  [-92, 596, 20], [-8, 596, 22], [58, 594, 20], [104, 600, 17]];
    blooms.forEach(function (b, bi) {
      var bx = cx + flip * b[0], byy = b[1], r = b[2];
      out += leaf(bx - flip * r * 1.25, byy + 4, r * 1.05, bi % 3 ? '#1e5b2a' : '#c46a24', flip * -52)
           + leaf(bx + flip * r * 1.25, byy + 6, r * 0.95, bi % 3 ? '#2a6e34' : '#b98a3c', flip * 52);
      for (var p = 0; p < 5; p++) {
        var pa = p / 5 * Math.PI * 2 - Math.PI / 2 + bi * 0.4;
        out += CI(bx + Math.cos(pa) * r * 0.58, byy + Math.sin(pa) * r * 0.58, r * 0.56,
          ctx.rad(['#e07aa8', '#c94f88', '#a83a6e', '#d98ab2'][bi % 4], '#5e1a3c'),
          ' stroke="' + INK + '" stroke-width="2.2"');
      }
      out += CI(bx, byy, r * 0.3, '#e8b85a', ' stroke="' + INK + '" stroke-width="1.8"')
           + CI(bx - r * 0.1, byy - r * 0.12, r * 0.11, '#fff0b0')
           + CI(bx + flip * r * 0.95, byy - r * 0.6, r * 0.2, '#d98ab2', ' stroke="' + INK + '" stroke-width="1.6"');
    });
    return out;
  }
  s += flowerBed(172, 1) + flowerBed(1028, -1);
  /* sparse embers/sparkles + vignette, light kept local not washing */
  for (i = 0; i < 22; i++)
    s += ST(40 + ((i * 211) % 1120), 200 + ((i * 97) % 380), 3.4 + (i % 3), i % 3 ? '#e8c87a' : '#e8a0c0', 0.65);
  s += PG([[0, 0], [120, 0], [46, 620], [0, 620]], '#0d0514', ' opacity=".2"')
     + PG([[1200, 0], [1080, 0], [1154, 620], [1200, 620]], '#0d0514', ' opacity=".2"')
     + RC(3, 3, 1194, 614, 'none', ' stroke="#96682a" stroke-width="6" opacity=".75"');
  return s;
}


/* R43 final backdrop pass: smaller stained windows + star disk.
   Earlier layers stack full-height arches; repaint the wall band so
   windows read narrow/tall like the reference, disk centre-top. */
function r43FinalScene(ctx, chapterIdx) {
  if ((chapterIdx || 0) !== 0) return '';
  var s = '', i, r, c;
  var GL = ['#b83a1e', '#e08a24', '#e8b83a', '#4a7d33', '#d96f1e', '#9c2418', '#c99a3e', '#5c7038'];
  s += RC(0, 170, 1200, 304, ctx.grad('#5e2814', '#38180c', 0.35, 1));
  /* R48 brick texture: varied hand-laid brick faces (4 red-brown tones,
     jittered joints), pale top-edge catch-light, dark mortar, sparse
     moss + hairline cracks -- not a uniform orange grid */
  var mortar = '', brickF = ['', '', '', ''], brickHi = '', bn2 = 11;
  for (r = 0; r < 12; r++) {
    var byy = 182 + r * 25;
    mortar += 'M0 ' + byy + 'L1200 ' + (byy - 2);
    for (c = 0; c < 14; c++) {
      bn2++;
      var bxx = ((c * 92 + (r % 2) * 46) % 1200) - 46, bw2 = 84 + ((bn2 * 29) % 13) - 6,
          jy2 = ((bn2 * 17) % 5) - 2;
      mortar += 'M' + (bxx + bw2 + 4) + ' ' + byy + 'L' + (bxx + bw2 + 6) + ' ' + (byy + 25);
      brickF[bn2 % 4] += 'M' + (bxx + 3) + ' ' + (byy + 3 + jy2) + 'L' + (bxx + bw2) + ' ' + (byy + 2) +
        'L' + (bxx + bw2 - 2) + ' ' + (byy + 22) + 'L' + (bxx + 5) + ' ' + (byy + 23 + jy2) + 'Z';
      if (bn2 % 3 === 0) brickHi += 'M' + (bxx + 7) + ' ' + (byy + 5 + jy2) + 'L' + (bxx + bw2 - 8) + ' ' + (byy + 4);
    }
  }
  s += P(brickF[0], '#74361a', ' opacity=".34"') + P(brickF[1], '#4c2010', ' opacity=".42"')
     + P(brickF[2], '#65301a', ' opacity=".36"') + P(brickF[3], '#7d4020', ' opacity=".26"')
     + P(mortar, 'none', ' stroke="#1c0903" stroke-width="2.8" fill="none" opacity=".62" stroke-linecap="round"')
     + P(brickHi, 'none', ' stroke="#c98a52" stroke-width="1.7" fill="none" opacity=".34" stroke-linecap="round"')
     + P('M210 250l26 18l-12 22l30 14M980 300l-24 20l14 20M520 400l28 12l-10 24M760 230l22 16l-12 20',
         'none', ' stroke="#160702" stroke-width="2.4" fill="none" opacity=".55" stroke-linejoin="round"')
     + EL(246, 452, 74, 13, '#2a4426', ' opacity=".18"') + EL(954, 452, 74, 13, '#2a4426', ' opacity=".18"')
     + EL(600, 466, 150, 14, '#1c0c05', ' opacity=".35"');
  [300, 600, 900].forEach(function (px) {
    s += RC(px - 18, 170, 36, 304, ctx.grad('#5e2a16', '#381a0e', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6" opacity=".97"')
       + RC(px - 24, 170, 48, 15, '#7a5224', ' stroke="' + INK + '" stroke-width="2.2"');
  });
  function smallWindow(cx, seed) {
    var x = cx - 31, y = 206, w = 62, h = 208, out = '';
    out += EL(cx, y + h * 0.52, 46, 112, '#d9761e', ' opacity=".07"');
    out += P('M' + (x - 8) + ' ' + (y + h + 4) + ' L' + (x - 8) + ' ' + (y + 52) +
      ' Q' + (x - 8) + ' ' + (y - 12) + ' ' + cx + ' ' + (y - 16) +
      ' Q' + (x + w + 8) + ' ' + (y - 12) + ' ' + (x + w + 8) + ' ' + (y + 52) +
      ' L' + (x + w + 8) + ' ' + (y + h + 4) + 'Z', '#7a5224', ' stroke="' + INK + '" stroke-width="3.6"');
    out += P('M' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + 50) +
      ' Q' + x + ' ' + y + ' ' + cx + ' ' + (y - 6) +
      ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 50) +
      ' L' + (x + w) + ' ' + (y + h) + 'Z', '#1c0705', ' stroke="#b98a3c" stroke-width="3"');
    for (var fw = 0; fw < 5; fw++) {
      var fa = Math.PI * (0.08 + fw * 0.21);
      out += PG([[cx, y + 42], [cx + Math.cos(fa) * 29, y + 42 - Math.sin(fa) * 44],
        [cx + Math.cos(fa + 0.42) * 29, y + 42 - Math.sin(fa + 0.42) * 44]],
        GL[(seed + fw * 3) % GL.length], ' stroke="#140a06" stroke-width="2.4"');
    }
    for (r = 0; r < 6; r++) for (c = 0; c < 3; c++)
      out += RC(x + 2 + c * 20, y + 48 + r * 26, 18.5, 24.5,
        GL[(seed + c * 3 + r * 5 + ((c + r) % 3)) % GL.length], ' stroke="#140a06" stroke-width="2.4"');
    out += LN(cx, y - 4, cx, y + h, '#140a06', 4, 0.95)
         + PG([[x + 5, y + h], [x + 26, y + 24], [x + 42, y + 24], [x + 22, y + h]], '#ffffff', ' opacity=".06"')
         + RC(x - 11, y + h + 2, w + 22, 10, '#7a5224', ' stroke="' + INK + '" stroke-width="2.2"')
         + ST(cx, y - 22, 7.5, '#d99a34', 0.9);
    return out;
  }
  s += smallWindow(150, 1) + smallWindow(450, 4) + smallWindow(750, 2) + smallWindow(1050, 6);
  /* red banners on outer piers, narrower than before */
  [300, 900].forEach(function (px) {
    s += LN(px - 28, 198, px + 28, 198, '#a06a2c', 5)
       + P('M' + (px - 22) + ' 200 L' + (px + 22) + ' 200 L' + (px + 22) + ' 326 L' + px + ' 352 L' + (px - 22) + ' 326Z',
           ctx.grad('#94182a', '#520a16', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"')
       + CI(px, 246, 15, '#7d1220', ' stroke="#c69a50" stroke-width="3"')
       + ST(px, 246, 10, '#e8bc58', 0.94);
  });
  [92, 372, 828, 1108].forEach(function (gx) {
    [[-16, 58], [16, 42], [0, 30]].forEach(function (cd) {
      var cx2 = gx + cd[0], hh = cd[1];
      s += EL(cx2, 472 - hh - 8, 34, 40, '#f09030', ' opacity=".2"')
         + EL(cx2, 474, 15, 5, '#a06a2c', ' stroke="' + INK + '" stroke-width="1.8"')
         + RC(cx2 - 6, 472 - hh, 12, hh, ctx.grad('#fff3d6', '#b98d4e', 0.8, 1),
             ' stroke="' + INK + '" stroke-width="1.8" rx="3"')
         + flame(cx2, 468 - hh, 21, '#f08c2e', '#ffe9a8');
    });
  });
  /* R45 star disk floating in FRONT of the wall: the stage slice-crops
     the scene vertically, so centre y124 was clipped into a half-disc
     behind the roofline; centre x600 then hid behind the beast (the
     DOM fighter layer is above the scene). The reference disc floats
     on the wall up-left of the beast, so centre (485,190) keeps the
     whole compass rose visible in the hero/beast gap, cast shadow
     on the wall proving it floats in front of it. */
  var rcx = 606, rcy = 112, rr = 44; /* R48 whole disc above the beast: bottom edge clears its back spikes, mint core fully visible */
  s += EL(rcx + 18, rcy + 24, 108, 108, '#000000', ' opacity=".42"')
     + EL(rcx, rcy, 112, 112, '#e88a2e', ' opacity=".16"')
     + rays(rcx, rcy, rr + 6, rr + 18, 18, '#b98a3c', 0.7)
     + CI(rcx, rcy, rr + 10, '#7a5224', ' stroke="' + INK + '" stroke-width="4"')
     + CI(rcx, rcy, rr + 4, ctx.rad('#e8a83a', '#b85a14'), ' stroke="#c69a50" stroke-width="3"');
  for (i = 0; i < 12; i++) {
    var a = i / 12 * Math.PI * 2;
    s += PG([[rcx + Math.cos(a) * rr * 0.16, rcy + Math.sin(a) * rr * 0.16],
             [rcx + Math.cos(a + 0.04) * (rr + 2), rcy + Math.sin(a + 0.04) * (rr + 2)],
             [rcx + Math.cos(a + 0.48) * (rr + 2), rcy + Math.sin(a + 0.48) * (rr + 2)],
             [rcx + Math.cos(a + 0.52) * rr * 0.16, rcy + Math.sin(a + 0.52) * rr * 0.16]],
      ['#d9761e', '#e8b83a', '#7a8a3a', '#c44a1e', '#a82c22', '#e8c84a'][i % 6],
      ' stroke="#140a06" stroke-width="2.4"');
  }
  s += PG([[rcx, rcy - rr - 2], [rcx + 11, rcy], [rcx, rcy + rr + 2], [rcx - 11, rcy]], '#e8b85a', ' opacity=".85"')
     + PG([[rcx - rr - 2, rcy], [rcx, rcy - 11], [rcx + rr + 2, rcy], [rcx, rcy + 11]], '#c46a24', ' opacity=".8"')
     + CI(rcx, rcy, 16, ctx.rad('#d8f2e2', '#5cb894'), ' stroke="' + INK + '" stroke-width="3.2"')
     + CI(rcx - 4, rcy - 5, 4.5, '#ffffff', ' opacity=".85"');
  return s;
}

/* R46 wall gaps + layered palette: fill plain brick between windows with
   green tapestries, sconces, pennants, arch trim; darken wall grade. */
function r47Scene(ctx, chapterIdx) {
  if ((chapterIdx || 0) !== 0) return '';
  var s = '', i;
  s += RC(0, 170, 1200, 304, '#2a1208', ' opacity=".16"');
  [300, 600, 900].forEach(function (px, pi) {
    var c = pi === 1 ? '#5e1220' : '#1e4a2c';
    s += P('M' + (px - 34) + ' 474 L' + (px - 34) + ' 252 Q' + px + ' 206 ' + (px + 34) + ' 252 L' + (px + 34) + ' 474Z',
        ctx.grad(c, '#0d1a10', 0.7, 1), ' stroke="#96682a" stroke-width="3" opacity=".96"')
      + P('M' + (px - 25) + ' 474 L' + (px - 25) + ' 258 Q' + px + ' 220 ' + (px + 25) + ' 258 L' + (px + 25) + ' 474',
        'none', ' stroke="#c69a50" stroke-width="2" fill="none" opacity=".7"')
      + ST(px, 300, 17, '#e8bc58', 0.92) + CI(px, 300, 6, '#7d1220')
      + LN(px - 18, 348, px + 18, 348, '#c69a50', 3, 0.8)
      + PG([[px, 372], [px + 12, 390], [px, 408], [px - 12, 390]], 'none',
          ' stroke="#e8bc58" stroke-width="2.2" fill="none" opacity=".85"');
    for (i = 0; i < 5; i++) s += LN(px - 20 + i * 10, 452, px - 20 + i * 10, 470, '#c69a50', 2.4, 0.85);
  });
  [196, 404, 796, 1004].forEach(function (x) {
    s += EL(x, 292, 52, 66, '#f09030', ' opacity=".16"')
      + PG([[x - 12, 306], [x + 12, 306], [x + 6, 334], [x - 6, 334]],
          ctx.grad('#c69a50', '#5c3a14', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"')
      + LN(x, 334, x, 366, '#3a2410', 6)
      + flame(x, 308, 40, '#f0642e', '#ffe9a8');
  });
  s += P('M0 128 Q300 162 600 144 Q900 162 1200 128', 'none',
      ' stroke="#140a06" stroke-width="3" fill="none" opacity=".85"');
  for (i = 0; i < 21; i++) {
    var px2 = 24 + i * 56, py2 = 130 + Math.sin(i / 20 * Math.PI) * 20;
    s += PG([[px2, py2], [px2 + 26, py2 + 2], [px2 + 13, py2 + 30]],
      ['#8e1c2a', '#b85a24', '#1e5634', '#a87c34'][i % 4],
      ' opacity=".95" stroke="' + INK + '" stroke-width="1.8"');
  }
  return s;
}
function sceneArt(chapterIdx, bossBool, phase) {
  var CFGS = [
    { sky1: '#3d2044', sky2: '#1d1026', far: '#4a2748', mid: '#7e492c', stone: '#624838', accent: '#d09050', glow: '#f0d070', floor1: '#33291a', floor2: '#1d140a', glass: ['#ff7a1a', '#ffd23e', '#e02030', '#28a745'], banner: '#701018' },
    { sky1: '#3a1f42', sky2: '#1c0f28', far: '#47264a', mid: '#7e4a2c', stone: '#66503c', accent: '#f0b568', glow: '#f0d070', floor1: '#30261a', floor2: '#1d140a', glass: ['#ffd23e', '#e02030', '#8a3ffc', '#28a745'], banner: '#701030' },
    { sky1: '#3d1e3e', sky2: '#1e0f26', far: '#4c2545', mid: '#6e3a2a', stone: '#5f4638', accent: '#b070d0', glow: '#e8c8e0', floor1: '#2c2018', floor2: '#1a100c', glass: ['#8a3ffc', '#e02030', '#ff7a1a', '#2e9e6b'], banner: '#5c1028' },
    { sky1: '#40203e', sky2: '#200f24', far: '#4e2644', mid: '#b44e2c', stone: '#624838', accent: '#f09030', glow: '#f0d070', floor1: '#33241a', floor2: '#1d140a', glass: ['#ff7a1a', '#ffe066', '#e02030', '#28a745'], banner: '#701010' }
  ];
  var cfg = CFGS[Math.max(0, Math.min(3, chapterIdx || 0))];
  var ctx = new Ctx('scene' + chapterIdx + (bossBool ? 'boss' : '') + (phase || 0)), s = '';
  s += RC(0, 0, 1200, 620, ctx.grad(cfg.sky1, cfg.sky2, 0.3, 1));
  /* nebula + stars */
  for (var nb = 0; nb < 9; nb++) s += EL(120 + ctx.r() * 960, 40 + ctx.r() * 220, 130 + ctx.r() * 190, 34 + ctx.r() * 52, ['#9864bd', '#7c4d9e', '#b070d0', '#5c3a6e'][nb % 4], ' opacity=".15"');
  s += sparkles(ctx, 0, 0, 1200, 380, 105, ['#ffffff', lite(cfg.glow, 0.4), cfg.accent], 3.6);
  s += skyDensity(ctx, cfg, chapterIdx);
  /* celestial body — off-centre, detailed, never a giant flat disc */
  if (chapterIdx === 0) {
    s += EL(1032, 96, 92, 92, '#f2a541', ' opacity=".18"') + CI(1032, 96, 45, ctx.rad('#f0d070', '#cc722f'), ' stroke="' + INK + '" stroke-width="3"');
    s += rays(1032, 96, 48, 74, 16, '#f09030', 0.8);
    s += P('M1002 62 L1024 90 L1010 116 L1036 134', 'none', ' stroke="#7d3c14" stroke-width="2.6" fill="none" opacity=".8"') + P('M1056 58 L1042 88 L1062 112', 'none', ' stroke="#7d3c14" stroke-width="2.4" fill="none" opacity=".75"');
    s += CI(1014, 80, 9, '#d97b26', ' opacity=".5"') + CI(1050, 116, 12, '#c96a1e', ' opacity=".45"');
  } else if (chapterIdx === 1) {
    s += EL(1024, 104, 112, 112, '#d9c49a', ' opacity=".18"') + CI(1024, 104, 58, ctx.rad('#ffffff', '#cbb586'), ' stroke="' + INK + '" stroke-width="3"');
    s += CI(1002, 86, 12, '#decba9', ' opacity=".8"') + CI(1046, 126, 16, '#d2bb93', ' opacity=".75"') + CI(1018, 140, 8, '#decba9', ' opacity=".8"');
    s += CI(996, 92, 50, cfg.sky2, ' opacity=".88"');
  } else if (chapterIdx === 2) {
    s += EL(1012, 106, 118, 118, '#9864bd', ' opacity=".2"') + CI(1012, 106, 56, ctx.rad('#542231', '#0b0306'), ' stroke="' + cfg.accent + '" stroke-width="3.4"');
    s += EL(1012, 106, 104, 30, 'none', ' stroke="' + cfg.accent + '" stroke-width="5" opacity=".85" transform="rotate(-18 1012 106)"') + EL(1012, 106, 88, 22, 'none', ' stroke="' + lite(cfg.accent, 0.5) + '" stroke-width="3" stroke-dasharray="10 8" transform="rotate(12 1012 106)"');
    for (var bh = 0; bh < 8; bh++) s += crystal(ctx, 1012 + Math.cos(bh * 0.9) * 96, 106 + Math.sin(bh * 0.9) * 62, 13, cfg.accent, bh * 36);
  } else {
    s += EL(150, 100, 104, 104, '#c69a50', ' opacity=".18"') + CI(150, 100, 54, ctx.rad('#fff6da', '#c9a24d'), ' stroke="' + INK + '" stroke-width="3"') + CI(150, 100, 40, '#220a11') + rays(150, 100, 56, 84, 16, '#f2d98a', 0.75);
    s += CI(1052, 92, 42, ctx.rad('#ffffff', '#cbb586'), ' stroke="' + INK + '" stroke-width="3"') + CI(1032, 82, 36, cfg.sky2, ' opacity=".9"');
  }
  s += s11FarSkyline(ctx, cfg, chapterIdx, bossBool);
  /* far skyline */
  var farY = 470;
  if (chapterIdx === 2) { /* inverted city hanging from sky */
    for (var iv = 0; iv < 9; iv++) { var ix = 30 + iv * 132, ih = 90 + ctx.r() * 130; s += RC(ix, 0, 74, ih, ctx.grad(dark(cfg.far, 0.1), cfg.far, 0.7, 1), ' opacity=".92"'); s += PG([[ix - 5, ih], [ix + 37, ih + 52], [ix + 79, ih]], dark(cfg.mid, 0.15), ' opacity=".95"'); for (var iw = 0; iw < 4; iw++) s += RC(ix + 12 + (iw % 2) * 30, 22 + Math.floor(iw / 2) * 40, 14, 22, cfg.glass[iw % 4], ' opacity=".75"'); }
  }
  for (var sp = 0; sp < 7; sp++) { var sx = -30 + sp * 185 + ctx.r() * 40; s += spire(ctx, sx, farY, 74 + ctx.r() * 30, 250 + ctx.r() * 170, cfg.far, cfg.accent, sp % 3 === 1); }
  s += P('M0 470 L0 392 Q180 348 360 388 Q560 330 760 382 Q960 340 1200 390 L1200 470Z', dark(cfg.far, 0.25), ' opacity=".85"');
  /* mid architecture per chapter */
  if (chapterIdx === 0 && !bossBool) {
    s += RC(300, 150, 600, 320, ctx.grad(dark(cfg.stone, 0.08), dark(cfg.stone, 0.58), 0.65, 1), ' stroke="' + INK + '" stroke-width="3"');
    for (var bk = 0; bk < 11; bk++) { s += LN(304, 176 + bk * 28, 896, 176 + bk * 28, dark(cfg.stone, 0.5), 2, 0.55); for (var bj = 0; bj < 10; bj++) s += LN(340 + bj * 60 + (bk % 2) * 28, 152 + bk * 28, 340 + bj * 60 + (bk % 2) * 28, 178 + bk * 28, dark(cfg.stone, 0.45), 1.8, 0.45); }
    [316, 452, 716, 852].forEach(function (bx) { s += PG([[bx, 470], [bx + 16, 210], [bx + 34, 210], [bx + 44, 470]], ctx.grad(lite(cfg.stone, 0.18), dark(cfg.stone, 0.5), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.4"'); });
    s += PG([[282, 152], [600, 44], [918, 152]], ctx.grad(dark(cfg.mid, 0.05), dark(cfg.mid, 0.58), 0.7, 1), ' stroke="' + INK + '" stroke-width="3"');
    for (var rf = 0; rf < 12; rf++) s += LN(316 + rf * 50, 148 - Math.abs(rf - 5.5) * 9, 316 + rf * 50, 168 - Math.abs(rf - 5.5) * 9, dark(cfg.mid, 0.5), 3, 0.7);
    for (var rt = 0; rt < 5; rt++) s += LN(330 + rt * 22, 140 - rt * 17, 870 - rt * 22, 140 - rt * 17, dark(cfg.mid, 0.45), 2.4, 0.65);
    s += roofDetail(ctx, cfg);
    s += roseWindow(ctx, 600, 214, 45, cfg.glass);
    s += archWindow(ctx, 356, 250, 74, 190, cfg.glass, true) + archWindow(ctx, 770, 250, 74, 190, cfg.glass, true);
    s += archWindow(ctx, 478, 286, 62, 154, cfg.glass, false) + archWindow(ctx, 660, 286, 62, 154, cfg.glass, false);
    s += P('M548 470 L548 368 Q600 322 652 368 L652 470Z', ctx.grad('#2a1a10', '#0d0705', 0.6, 1), ' stroke="' + cfg.accent + '" stroke-width="3"') + LN(600, 344, 600, 470, cfg.accent, 2.6, 0.8);
    s += bannerArt(ctx, 318, 168, 52, 150, cfg.banner, cfg.accent) + bannerArt(ctx, 830, 168, 52, 150, cfg.banner, cfg.accent);
    s += statueArt(ctx, 262, 470, 190, cfg.stone, cfg.accent, false) + statueArt(ctx, 938, 470, 190, cfg.stone, cfg.accent, false);
    s += PG([[600, 44], [560, 150], [740, 470], [900, 470]], '#ffd97a', ' opacity=".13"');
  } else if (chapterIdx === 0 && bossBool) {
    s += RC(240, 120, 720, 350, ctx.grad(lite(cfg.stone, 0.18), dark(cfg.stone, 0.55), 0.65, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += roseWindow(ctx, 600, 192, 56, cfg.glass) + haloRays(600, 192, 92, cfg.accent, 18);
    s += archWindow(ctx, 300, 230, 80, 210, cfg.glass, true) + archWindow(ctx, 820, 230, 80, 210, cfg.glass, true);
    /* throne on steps, centre-back */
    s += RC(452, 428, 296, 20, dark(cfg.stone, 0.3), ' stroke="' + INK + '" stroke-width="2.4"') + RC(482, 404, 236, 24, dark(cfg.stone, 0.18), ' stroke="' + INK + '" stroke-width="2.4"') + RC(512, 378, 176, 26, cfg.stone, ' stroke="' + INK + '" stroke-width="2.4"');
    s += RC(528, 252, 144, 132, ctx.grad(lite(cfg.accent, 0.32), dark(cfg.accent, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="10"');
    s += PG([[528, 256], [600, 168], [672, 256]], ctx.grad(lite(cfg.accent, 0.42), dark(cfg.accent, 0.42), 0.7, 1), ' stroke="' + INK + '" stroke-width="3"');
    s += crownArt(ctx, 600, 226, 92, cfg.accent, ['#e05a6b', '#d9c49a', '#62b879'], true);
    s += RC(552, 322, 96, 62, ctx.grad('#7d2430', '#3d0f16', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="8"') + ST(600, 352, 20, lite(cfg.accent, 0.55), 0.95);
    s += statueArt(ctx, 392, 470, 176, cfg.stone, cfg.accent, true) + statueArt(ctx, 808, 470, 176, cfg.stone, cfg.accent, true);
    s += bannerArt(ctx, 262, 140, 56, 176, cfg.banner, cfg.accent) + bannerArt(ctx, 882, 140, 56, 176, cfg.banner, cfg.accent);
  } else if (chapterIdx === 1 && !bossBool) {
    for (var col = 0; col < 7; col++) s += columnArt(ctx, 150 + col * 150, 150, 320, cfg.stone, cfg.accent);
    s += segmentedBeam(ctx, cfg, 104);

    for (var mir = 0; mir < 5; mir++) { var mx2 = 196 + mir * 202; s += P('M' + (mx2 - 52) + ' 440 L' + (mx2 - 52) + ' 250 Q' + mx2 + ' 196 ' + (mx2 + 52) + ' 250 L' + (mx2 + 52) + ' 440Z', ctx.grad('#f4e8c8', '#863d49', 0.75, 1), ' stroke="' + cfg.accent + '" stroke-width="3.4"'); s += PG([[mx2 - 40, 430], [mx2 + 6, 232], [mx2 + 34, 232], [mx2 - 8, 430]], '#ffffff', ' opacity=".34"'); s += P('M' + (mx2 - 22) + ' 440 Q' + mx2 + ' 330 ' + (mx2 + 24) + ' 440Z', dark(cfg.mid, 0.2), ' opacity=".55"'); s += ST(mx2, 286, 13, '#ffffff', 0.9); }
    for (var sh = 0; sh < 10; sh++) s += crystal(ctx, 90 + sh * 112, 128 + (sh % 3) * 42, 17, '#f4e3bb', -26 + sh * 11);
    s += bannerArt(ctx, 96, 160, 50, 150, cfg.banner, cfg.accent) + bannerArt(ctx, 1054, 160, 50, 150, cfg.banner, cfg.accent);
  } else if (chapterIdx === 1 && bossBool) {
    s += P('M210 470 Q210 130 600 84 Q990 130 990 470 L920 470 Q920 190 600 152 Q280 190 280 470Z', ctx.grad(lite(cfg.stone, 0.3), dark(cfg.stone, 0.5), 0.65, 1), ' stroke="' + INK + '" stroke-width="3"');
    for (var arc = 0; arc < 7; arc++) s += P('M' + (280 + arc * 24) + ' 470 Q' + (300 + arc * 20) + ' ' + (210 - arc * 6) + ' 600 ' + (152 + arc * 4), 'none', ' stroke="' + dark(cfg.stone, 0.45) + '" stroke-width="3" fill="none" opacity=".8"') + P('M' + (920 - arc * 24) + ' 470 Q' + (900 - arc * 20) + ' ' + (210 - arc * 6) + ' 600 ' + (152 + arc * 4), 'none', ' stroke="' + dark(cfg.stone, 0.45) + '" stroke-width="3" fill="none" opacity=".8"');
    for (var ph = 0; ph < 7; ph++) { var px = 336 + ph * 88; s += CI(px, 206, 21, ctx.rad('#ffffff', '#cbb586'), ' stroke="' + INK + '" stroke-width="2.2"'); if (ph !== 3) s += CI(px + (ph < 3 ? -11 + ph * 4 : 11 - (ph - 4) * 4), 202, 18, cfg.sky2, ' opacity=".92"'); }
    s += starRing(600, 330, 300, 74, cfg.accent, 14) + starRing(600, 330, 240, 118, lite(cfg.accent, 0.3), 10);
    s += gear(ctx, 330, 380, 42, cfg.accent, 12) + gear(ctx, 872, 372, 34, lite(cfg.accent, 0.15), 11);
    s += '<g transform="translate(838 300) rotate(-32)">' + RC(-14, -120, 28, 150, ctx.grad(lite(cfg.accent, 0.45), dark(cfg.accent, 0.4), 0.8, 0.2), ' stroke="' + INK + '" stroke-width="2.6" rx="8"') + CI(0, -128, 19, '#f4e8c8', ' stroke="' + INK + '" stroke-width="2.6"') + '</g>' + PG([[812, 470], [838, 330], [868, 470]], dark(cfg.stone, 0.3), ' stroke="' + INK + '" stroke-width="2.4"');
    s += columnArt(ctx, 250, 240, 230, cfg.stone, cfg.accent) + columnArt(ctx, 950, 240, 230, cfg.stone, cfg.accent);
    s += statueArt(ctx, 368, 470, 168, cfg.stone, cfg.accent, false) + statueArt(ctx, 700, 470, 150, cfg.stone, cfg.accent, true);
  } else if (chapterIdx === 2 && !bossBool) {
    for (var rk = 0; rk < 9; rk++) { var rx = 60 + rk * 132, ry = 300 + (rk % 3) * 44; s += PG([[rx - 52, ry + 90], [rx - 26, ry], [rx + 30, ry - 26], [rx + 56, ry + 60], [rx + 20, ry + 96]], ctx.grad(lite(cfg.stone, 0.3), dark(cfg.stone, 0.58), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"'); s += LN(rx - 20, ry + 30, rx + 18, ry + 66, cfg.accent, 2.6, 0.85); }
    s += crystalCluster(ctx, 180, 392, 54, cfg.accent) + crystalCluster(ctx, 1020, 384, 62, cfg.accent) + crystalCluster(ctx, 600, 420, 40, lite(cfg.accent, 0.2));
    s += P('M520 470 L548 250 Q600 196 652 250 L680 470Z', ctx.grad('#310e19', '#0b0306', 0.6, 1), ' stroke="' + cfg.accent + '" stroke-width="3.4"');
    s += runeCircle(600, 330, 74, cfg.accent, 0.85) + CI(600, 330, 30, ctx.rad('#542231', '#0b0306'), ' stroke="' + cfg.accent + '" stroke-width="3"');
    s += statueArt(ctx, 330, 470, 196, cfg.stone, cfg.accent, false) + statueArt(ctx, 872, 470, 196, cfg.stone, cfg.accent, false);
    s += tentacle(330, 330, 110, -1, dark(cfg.mid, 0.2), cfg.accent) + tentacle(872, 330, 110, 1, dark(cfg.mid, 0.2), cfg.accent);
    for (var fl2 = 0; fl2 < 12; fl2++) s += PG([[70 + fl2 * 96, 210 + (fl2 % 4) * 36], [96 + fl2 * 96, 196 + (fl2 % 4) * 36], [88 + fl2 * 96, 232 + (fl2 % 4) * 36]], ctx.grad(lite(cfg.stone, 0.35), dark(cfg.stone, 0.5)), ' stroke="' + INK + '" stroke-width="2" opacity=".95"');
  } else if (chapterIdx === 2 && bossBool) {
    s += EL(600, 252, 230, 196, cfg.accent, ' opacity=".16"');
    s += CI(600, 252, 128, ctx.rad('#622538', '#16060b'), ' stroke="' + cfg.accent + '" stroke-width="4"');
    for (var vn2 = 0; vn2 < 10; vn2++) { var va2 = vn2 / 10 * Math.PI * 2; s += P('M600 252 Q' + (600 + Math.cos(va2) * 76) + ' ' + (252 + Math.sin(va2) * 76) + ' ' + (600 + Math.cos(va2 + 0.45) * 124) + ' ' + (252 + Math.sin(va2 + 0.45) * 124), 'none', ' stroke="' + lite(cfg.accent, 0.45) + '" stroke-width="3.4" fill="none" opacity=".9"'); }
    s += CI(600, 252, 54, ctx.rad('#ffffff', cfg.accent), ' stroke="' + INK + '" stroke-width="3"') + runeCircle(600, 252, 158, cfg.accent, 0.85) + EL(600, 252, 212, 62, 'none', ' stroke="' + cfg.accent + '" stroke-width="4" opacity=".85" transform="rotate(-14 600 252)"');
    s += tentacle(486, 330, 150, -1, dark(cfg.mid, 0.15), cfg.accent) + tentacle(714, 330, 150, 1, dark(cfg.mid, 0.15), cfg.accent) + tentacle(500, 190, 120, -1, cfg.mid, cfg.accent) + tentacle(700, 190, 120, 1, cfg.mid, cfg.accent);
    s += crystalCluster(ctx, 170, 410, 66, cfg.accent) + crystalCluster(ctx, 1030, 410, 66, cfg.accent);
    s += RC(452, 430, 296, 40, ctx.grad(lite(cfg.stone, 0.25), dark(cfg.stone, 0.5), 0.65, 1), ' stroke="' + INK + '" stroke-width="2.8"') + runeCircle(600, 450, 30, cfg.accent, 0.9);
    s += statueArt(ctx, 316, 470, 182, cfg.stone, cfg.accent, true) + statueArt(ctx, 884, 470, 182, cfg.stone, cfg.accent, true);
  } else if (chapterIdx === 3 && !bossBool) {
    for (var th = 0; th < 5; th++) { var tx = 130 + th * 235, ty = 300 - Math.abs(th - 2) * -34 - (th % 2) * 44, ts = 0.72 + (th === 2 ? 0.4 : 0); s += '<g transform="translate(' + tx + ' ' + ty + ') scale(' + ts + ')">' + RC(-52, -120, 104, 150, ctx.grad(lite(cfg.stone, 0.35), dark(cfg.stone, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="8"') + PG([[-52, -118], [0, -186], [52, -118]], ctx.grad(lite(cfg.accent, 0.4), dark(cfg.accent, 0.42), 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + crownArt(ctx, 0, -96, 66, cfg.accent, cfg.glass, th % 2 === 0) + RC(-34, -40, 68, 70, ctx.grad(cfg.banner, dark(cfg.banner, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4" rx="6"') + ST(0, -4, 17, lite(cfg.accent, 0.55), 0.95) + '</g>'; s += EL(tx, ty + 52, 74, 13, '#000000', ' opacity=".35"'); }
    for (var stp = 0; stp < 6; stp++) s += RC(430 - stp * 34, 398 + stp * 13, 340 + stp * 68, 13, ctx.grad(lite(cfg.stone, 0.3 - stp * 0.03), dark(cfg.stone, 0.5), 0.6, 1), ' stroke="' + INK + '" stroke-width="2"');
    s += columnArt(ctx, 96, 220, 250, cfg.stone, cfg.accent) + columnArt(ctx, 1104, 220, 250, cfg.stone, cfg.accent);
    s += bannerArt(ctx, 150, 240, 54, 164, cfg.banner, cfg.accent) + bannerArt(ctx, 996, 240, 54, 164, cfg.banner, cfg.accent);
    s += constellation(ctx, 120, 150, 1.15, cfg.accent) + constellation(ctx, 820, 120, 1.0, cfg.glow) + birdFlock(430, 96, 6, lite(cfg.glow, 0.4));
  } else { /* chapter 4 boss — final altar */
    s += EL(600, 286, 330, 210, cfg.accent, ' opacity=".13"');
    s += starRing(600, 300, 360, 104, cfg.accent, 16) + starRing(600, 300, 300, 150, lite(cfg.accent, 0.3), 12);
    for (var orb = 0; orb < 9; orb++) { var oa2 = orb / 9 * Math.PI * 2; s += crystal(ctx, 600 + Math.cos(oa2) * 336, 300 + Math.sin(oa2) * 118, 17, orb % 2 ? '#b98fd4' : cfg.accent, orb * 28); }
    for (var col2 = 0; col2 < 6; col2++) s += columnArt(ctx, 150 + col2 * 180, 196, 274, cfg.stone, cfg.accent);
    s += segmentedBeam(ctx, cfg, 126);
    s += roseWindow(ctx, 600, 264, 47, cfg.glass);
    s += RC(438, 414, 324, 22, dark(cfg.stone, 0.28), ' stroke="' + INK + '" stroke-width="2.4"') + RC(474, 388, 252, 26, dark(cfg.stone, 0.14), ' stroke="' + INK + '" stroke-width="2.4"') + RC(510, 360, 180, 28, cfg.stone, ' stroke="' + INK + '" stroke-width="2.4"');
    s += statueArt(ctx, 330, 470, 186, cfg.stone, cfg.accent, true) + statueArt(ctx, 870, 470, 186, cfg.stone, cfg.accent, true);
    s += bannerArt(ctx, 196, 206, 56, 178, cfg.banner, cfg.accent) + bannerArt(ctx, 948, 206, 56, 178, cfg.banner, cfg.accent);
    if ((phase || 0) >= 2) { s += P('M452 120 L516 196 L486 262', 'none', ' stroke="#e05a6b" stroke-width="2" fill="none" opacity=".5"') + P('M764 104 L716 182 L748 248', 'none', ' stroke="#e05a6b" stroke-width="2" fill="none" opacity=".5"'); }
  }
  s += wallDressing(ctx, cfg);
  s += r38WallGlass(ctx, cfg);
  /* side architecture framing (keeps edges dense, centre readable) */
  s += columnArt(ctx, 44, 210, 260, cfg.stone, cfg.accent) + columnArt(ctx, 1156, 210, 260, cfg.stone, cfg.accent);
  s += archWindow(ctx, 58, 228, 70, 216, cfg.glass, true) + archWindow(ctx, 1072, 228, 70, 216, cfg.glass, true);
  s += candles(ctx, 96, 470, 4, cfg.accent) + candles(ctx, 1010, 470, 4, cfg.accent);
  s += s11Volumetric(ctx, cfg, chapterIdx, bossBool);
  /* light beams + fog */
  s += PG([[240, 60], [420, 60], [700, 470], [430, 470]], cfg.glow, ' opacity=".07"') + PG([[820, 40], [930, 40], [1010, 470], [820, 470]], cfg.glow, ' opacity=".06"');
  for (var fg = 0; fg < 6; fg++) s += EL(120 + fg * 195, 452 + (fg % 2) * 22, 150, 24, '#f6f1e8', ' opacity=".09"');
  s += floorArt(ctx, cfg);
  s += s11LightPools(ctx, cfg);
  /* Round 15: ivory arch vault + mist bands + ivory side landmarks in the
     scene body itself (kk palette: ivory toward 8%, burgundy mass down).
     Arches frame the centre without covering fighters; mist sits low. */
  s += P('M120 620 L120 300 Q120 84 600 44 Q1080 84 1080 300 L1080 620 L1012 620 L1012 308 Q1012 150 600 112 Q188 150 188 308 L188 620Z', '#f0e4cc', ' opacity=".07"');
  s += P('M188 620 L188 308 Q188 150 600 112 Q1012 150 1012 308 L1012 620', 'none', ' stroke="#d09050" stroke-width="6" fill="none" opacity=".5"');
  s += P('M120 620 L120 300 Q120 84 600 44 Q1080 84 1080 300 L1080 620', 'none', ' stroke="#b9823f" stroke-width="5" fill="none" opacity=".55"');
  for (var va = 0; va < 9; va++) { var vx = 240 + va * 90; s += P('M' + vx + ' ' + (118 - Math.abs(va - 4) * -13) + ' L' + vx + ' 196', 'none', ' stroke="#f0e4cc" stroke-width="4" fill="none" opacity=".4"'); }
  s += ST(600, 84, 30, '#f0e4cc', 0.95) + CI(600, 84, 12, s11GOLD, ' stroke="' + INK + '" stroke-width="2.4"');
  for (var mb = 0; mb < 5; mb++) s += EL(150 + mb * 225, 486 + (mb % 2) * 34, 215, 30, '#f0e4cc', ' opacity=".06"');
  for (var mb2 = 0; mb2 < 4; mb2++) s += EL(260 + mb2 * 230, 548 + (mb2 % 2) * 26, 190, 24, '#f3e5c3', ' opacity=".05"');
  s += PG([[86, 620], [86, 360], [118, 318], [150, 360], [150, 620]], '#5c2b1b', ' opacity=".95" stroke="' + s11GOLD + '" stroke-width="3"');
  s += PG([[1050, 620], [1050, 360], [1082, 318], [1114, 360], [1114, 620]], '#5c2b1b', ' opacity=".95" stroke="' + s11GOLD + '" stroke-width="3"');
  s += archWindow(ctx, 100, 408, 36, 96, cfg.glass, true) + archWindow(ctx, 1064, 408, 36, 96, cfg.glass, true);
  /* foreground corners */
  s += crystalCluster(ctx, 52, 596, 44, '#e84a8a') + crystalCluster(ctx, 1150, 600, 50, '#9860b0');
  s += branch(ctx, 18, 620, 150, -28, '#140f0a', dark(cfg.accent, 0.2)) + branch(ctx, 1186, 620, 160, 26, '#140f0a', dark(cfg.accent, 0.2));
  for (var rb = 0; rb < 16; rb++) s += PG([[40 + rb * 74, 612], [62 + rb * 74, 592 - (rb % 3) * 7], [84 + rb * 74, 612]], dark(cfg.stone, 0.35), ' opacity=".9"');
  s += s11Foreground(ctx, cfg, chapterIdx, bossBool);
  [392, 818].forEach(function (fx2) { s += EL(fx2, 540, 104, 92, '#f09030', ' opacity=".2"');
    s += LN(fx2, 620, fx2, 548, '#80552c', 7) + PG([[fx2 - 30, 620], [fx2 + 30, 620], [fx2 + 12, 604], [fx2 - 12, 604]], mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.2"');
    s += P('M' + (fx2 - 44) + ' 566 Q' + fx2 + ' 592 ' + (fx2 + 44) + ' 566', 'none', ' stroke="' + s11GOLD + '" stroke-width="6" fill="none"');
    s += candles(ctx, fx2 - 52, 566, 2, cfg.accent) + candles(ctx, fx2 - 13, 552, 1, cfg.accent) + candles(ctx, fx2 + 26, 566, 2, cfg.accent); });
  s += sparkles(ctx, 0, 120, 1200, 460, 46, [lite(cfg.glow, 0.5), '#ffffff', cfg.accent], 3.8);
  s += RC(0, 0, 1200, 620, '#20102a', ' opacity=".07"') + PG([[0, 0], [210, 0], [90, 620], [0, 620]], '#180c20', ' opacity=".13"') + PG([[1200, 0], [990, 0], [1110, 620], [1200, 620]], '#180c20', ' opacity=".13"');
  s += RC(3, 3, 1194, 614, 'none', ' stroke="' + s11GOLD + '" stroke-width="7" opacity=".8"') + RC(11, 11, 1178, 598, 'none', ' stroke="' + s11IVORY + '" stroke-width="2.4" opacity=".55"');
  s += scenePhaseLayer(ctx, cfg, chapterIdx, bossBool, phase || 1);
  s += r18Density(ctx, cfg, chapterIdx, bossBool);
  s += r28FlowerBeds(ctx);
  s += r37Roof(ctx, cfg, chapterIdx, bossBool);
  s += r29Scene(ctx, cfg, chapterIdx, bossBool);
  s += r43Scene(ctx, cfg);
  s += r44Scene(ctx, cfg);
  s += r45Scene(ctx, cfg);
  s += r46Scene(ctx, cfg, chapterIdx, bossBool);
  s += r43FinalScene(ctx, chapterIdx);
  s += r47Scene(ctx, chapterIdx);
  /* Round62 ch.1 battle facade repaint vs reference: dark-brown small-tile
     gables, amber jewel windows, complete central star disc above the
     beast, sun disc top-right behind the gable, deep-wine perspective
     carpet, candle halos, flower/crystal corners, red-brown brick wall.
     Light is additive amber only -- nothing darkens the centre. */
  if (chapterIdx === 0 && !bossBool) {
    var AMB = ['#ff9a1f', '#ffd23e', '#ff7a1a', '#e8381c', '#ffb52e', '#2e9e5b', '#ffe066'], i62, j62;
    /* violet night sky + far spires */
    s += RC(0, 0, 1200, 200, ctx.grad('#2c1822', '#140b10', 0.35, 1)); /* R53 roof sky brown-plum vs ref */
    s += EL(210, 56, 250, 54, '#9864bd', ' opacity=".16"') + EL(740, 34, 310, 58, '#7c4d9e', ' opacity=".15"') + EL(1090, 156, 180, 42, '#b070d0', ' opacity=".12"');
    s += sparkles(ctx, 0, 0, 1200, 168, 72, ['#ffffff', '#f4ce83', '#e8d8f4'], 3.2);
    [[30, 168, 58], [92, 140, 44], [1108, 140, 44], [1170, 168, 58]].forEach(function (sp) {
      s += PG([[sp[0] - sp[2] / 2, 196], [sp[0], sp[1] - 64], [sp[0] + sp[2] / 2, 196]], '#2a183c', ' stroke="' + INK + '" stroke-width="2.4"')
        + ST(sp[0], sp[1] - 70, 7, '#f4ce83', 0.9);
    });
    /* sun disc top-right, gable will overlap its lower third */
    s += EL(1072, 88, 112, 112, '#f09030', ' opacity=".18"') + rays(1072, 88, 48, 86, 16, '#f2a541', 0.92) + rays(1072, 88, 45, 70, 16, '#ffd23e', 0.5);
    s += CI(1072, 88, 46, ctx.rad('#ffe9a8', '#d97b26'), ' stroke="#7d3c14" stroke-width="4"')
      + CI(1072, 88, 36, 'none', ' stroke="#a85a10" stroke-width="3.4" opacity=".9"')
      + CI(1072, 88, 26, ctx.rad('#fff3c4', '#f2a541'), ' stroke="#b85a14" stroke-width="2.6"')
      + ST(1072, 88, 17, '#fff6da', 0.95) + CI(1072, 88, 5.5, '#c96a1e', ' stroke="' + INK + '" stroke-width="1.8"');
    /* deep red-brown brick wall, tinted courses + mortar */
    s += RC(0, 176, 1200, 300, ctx.grad('#3d1c0e', '#1d0c05', 0.55, 1)); /* R53 wall warm red-brown, G restored vs ref #783618 */
    for (i62 = 0; i62 < 11; i62++) for (j62 = 0; j62 < 16; j62++)
      if ((i62 * 11 + j62 * 7) % 6 === 0) s += RC(j62 * 76 + (i62 % 2) * 34 - 20, 182 + i62 * 26, 68, 22, (i62 + j62) % 2 ? '#4a2612' : '#301607', ' opacity=".42"');
    for (i62 = 0; i62 < 12; i62++) {
      s += LN(0, 196 + i62 * 26, 1200, 196 + i62 * 26, '#24100a', 2.4, 0.55);
      for (j62 = 0; j62 < 16; j62++) s += LN(j62 * 76 + (i62 % 2) * 38, 182 + i62 * 26, j62 * 76 + (i62 % 2) * 38, 208 + i62 * 26, '#24100a', 1.8, 0.42);
    }
    s += EL(600, 330, 540, 210, '#f09030', ' opacity=".02"');
    /* pilasters with capitals */
    [84, 260, 435, 765, 940, 1116].forEach(function (px) {
      s += RC(px - 13, 198, 26, 276, ctx.grad('#331407', '#180a03', 1, 0.12), ' stroke="' + INK + '" stroke-width="2.2"')
        + RC(px - 19, 192, 38, 15, mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.2"')
        + RC(px - 19, 458, 38, 16, mix(s11GOLD, '#80552c', 0.3), ' stroke="' + INK + '" stroke-width="2.2"')
        + LN(px - 6, 212, px - 6, 454, '#f0c860', 2.4, 0.4);
    });
    /* three dark-brown gables, dense small scallop tiles */
    [[36, 404, 90], [796, 1164, 90], [322, 878, 60]].forEach(function (g) {
      var cx = (g[0] + g[1]) / 2, half = (g[1] - g[0]) / 2, peak = g[2], eave = 186, tp = '', th = '', yy, hw, xx;
      s += PG([[g[0], eave], [cx, peak], [g[1], eave]], ctx.grad('#2c1206', '#140702', 0.35, 1), ' stroke="' + INK + '" stroke-width="4"');
      for (yy = eave - 14; yy > peak + 14; yy -= 14) {
        hw = half * (yy - peak) / (eave - peak) - 10;
        for (xx = cx - hw; xx < cx + hw - 18; xx += 24) tp += 'M' + f(xx) + ' ' + yy + 'Q' + f(xx + 12) + ' ' + (yy - 10) + ' ' + f(xx + 24) + ' ' + yy;
        th += 'M' + f(cx - hw) + ' ' + (yy + 3) + 'L' + f(cx + hw) + ' ' + (yy + 3);
      }
      s += P(th, 'none', ' stroke="#5c3016" stroke-width="2" fill="none" opacity=".2"')
        + P(tp, 'none', ' stroke="#1d0c05" stroke-width="3" fill="none" opacity=".8"')
        + PG([[cx, peak], [g[1], eave], [cx, eave]], '#1d0c05', ' opacity=".22"')
        + PG([[g[0], eave], [cx, peak], [cx, eave]], '#ffb347', ' opacity=".07"')
        + P('M' + g[0] + ' ' + eave + 'L' + cx + ' ' + peak + 'L' + g[1] + ' ' + eave, 'none', ' stroke="#7a5224" stroke-width="6" fill="none" stroke-linejoin="round"')
        + P('M' + g[0] + ' ' + eave + 'L' + cx + ' ' + peak + 'L' + g[1] + ' ' + eave, 'none', ' stroke="#f0c860" stroke-width="2" fill="none" opacity=".65" stroke-linejoin="round"')
        + LN(cx, peak - 14, cx, peak + 6, s11GOLD, 3.4) + ST(cx, peak - 18, 10, '#f4ce83', 0.95);
    });
    /* dormers on the centre roof */
    [455, 745].forEach(function (dx) {
      s += PG([[dx - 34, 150], [dx, 104], [dx + 34, 150]], ctx.grad('#40200e', '#1d0c05', 0.4, 1), ' stroke="#a8742f" stroke-width="3.4"')
        + archWindow(ctx, dx - 17, 118, 34, 54, AMB, true);
    });
    /* eave beam + dentils + small bunting on both sides */
    s += RC(0, 180, 1200, 17, ctx.grad('#2c1105', '#170903', 0.3, 1), ' stroke="' + INK + '" stroke-width="2.6"')
      + LN(0, 183, 1200, 183, '#f0c860', 2.4, 0.75);
    for (i62 = 0; i62 < 40; i62++) s += RC(10 + i62 * 30, 188, 13, 8, '#8a5a28', ' opacity=".85"');
    for (i62 = 0; i62 < 35; i62++) {
      if (i62 > 14 && i62 < 20) continue;
      var bx62 = 12 + i62 * 34, by62 = 200 + Math.sin(i62 / 34 * Math.PI) * 12;
      s += PG([[bx62, by62], [bx62 + 21, by62 + 2], [bx62 + 10, by62 + 21]], ['#a8242e', '#d97b26', '#2e6b3e', '#c69a50'][i62 % 4], ' opacity=".95" stroke="' + INK + '" stroke-width="1.5"');
    }
    /* green rune banners between the outer windows */
    [260, 940].forEach(function (bx) {
      s += P('M' + (bx - 27) + ' 204L' + (bx + 27) + ' 204L' + (bx + 27) + ' 318L' + bx + ' 348L' + (bx - 27) + ' 318Z',
          ctx.grad('#2e6b3e', '#0d2414', 0.4, 1), ' stroke="#c69a50" stroke-width="3"')
        + CI(bx, 252, 19, 'none', ' stroke="#8fd8a8" stroke-width="2.8"') + ST(bx, 252, 12, '#c8f0d4', 0.95)
        + LN(bx - 16, 292, bx + 16, 292, '#c69a50', 3, 0.9) + CI(bx, 312, 5, '#f4ce83');
    });
    /* six amber jewel windows: amber-weighted small panes, warm halo */
    [170, 350, 520, 680, 850, 1030].forEach(function (wx, wi) {
      /* windows shrunk again (60x164), muted amber jewel panes, halo faint: wall stays deep red-brown */
      var AMW = ['#b85a18', '#c2922e', '#a84814', '#8e3018', '#66742e', '#b85a18', '#9c4a20', '#3f6b2a'];
      s += EL(wx, 352, 44, 88, '#f09030', ' opacity=".08"')
        + P('M' + (wx - 30) + ' 432L' + (wx - 30) + ' 320Q' + (wx - 30) + ' 272 ' + wx + ' 268Q' + (wx + 30) + ' 272 ' + (wx + 30) + ' 320L' + (wx + 30) + ' 432Z',
            mix(s11GOLD, '#5c3a14', 0.5), ' stroke="' + INK + '" stroke-width="4"')
        + P('M' + (wx - 23) + ' 426L' + (wx - 23) + ' 322Q' + (wx - 23) + ' 282 ' + wx + ' 278Q' + (wx + 23) + ' 282 ' + (wx + 23) + ' 322L' + (wx + 23) + ' 426Z',
            '#220b07', ' stroke="#a87c34" stroke-width="3"');
      for (var rj = 0; rj < 8; rj++) {
        var ry62 = 298 + rj * 16, ins62 = rj === 0 ? 9 : rj === 1 ? 4 : 1;
        for (var ci62 = 0; ci62 < 4; ci62++) {
          var pw62 = (46 - ins62 * 2) / 4, px62 = wx - 23 + ins62 + ci62 * pw62;
          var pc62 = AMW[(wi * 3 + ci62 * 3 + rj * 5 + ((ci62 + rj) % 3)) % 8];
          s += RC(px62 + 1, ry62 + 1, pw62 - 2, 14.2, (ci62 + rj) % 4 === 0 ? lite(pc62, 0.2) : pc62, ' stroke="#2a1208" stroke-width="2.2"');
          if ((ci62 * 7 + rj * 3 + wi) % 6 === 0) s += PG([[px62 + 2, ry62 + 13], [px62 + pw62 * 0.55, ry62 + 2], [px62 + pw62 - 3, ry62 + 2], [px62 + pw62 * 0.4, ry62 + 13]], '#ffffff', ' opacity=".12"');
        }
      }
      for (var fw62 = 0; fw62 < 5; fw62++) {
        var fa62 = Math.PI * (0.14 + fw62 * 0.18);
        s += PG([[wx, 300], [wx + Math.cos(fa62) * 21, 300 - Math.sin(fa62) * 18], [wx + Math.cos(fa62 + 0.5) * 21, 300 - Math.sin(fa62 + 0.5) * 18]],
            AMW[(wi + fw62 * 2) % 8], ' stroke="#2a1208" stroke-width="2.4"');
      }
      s += LN(wx, 280, wx, 426, '#1d0c05', 3.4, 0.95)
        + RC(wx - 34, 428, 68, 9, mix(s11GOLD, '#5c3a14', 0.5), ' stroke="' + INK + '" stroke-width="2.2"')
        + ST(wx, 272, 7, '#c2922e', 0.9);
    });
    /* hanging lanterns on the inner pilasters */
    [435, 765].forEach(function (lx) {
      s += LN(lx, 198, lx, 226, '#2a1208', 3) + EL(lx, 246, 34, 40, '#ffb347', ' opacity=".22"')
        + RC(lx - 13, 226, 26, 36, 'none', ' stroke="#c69a50" stroke-width="3" rx="6"')
        + flame(lx, 256, 26, '#f09030', '#fff3c4');
    });
    /* centre door the carpet leads to */
    s += P('M548 474L548 348Q600 296 652 348L652 474Z', ctx.grad('#4a1608', '#1d0805', 0.5, 1), ' stroke="#c69a50" stroke-width="4.4"')
      + P('M562 474L562 356Q600 316 638 356L638 474Z', ctx.grad('#571222', '#26060f', 0.5, 1), ' stroke="#f0c860" stroke-width="2.4"')
      + LN(600, 330, 600, 474, '#c69a50', 3, 0.9) + ST(600, 386, 15, '#f4ce83', 0.95)
      + CI(584, 420, 5, '#f0c860') + CI(616, 420, 5, '#f0c860');
    /* complete central star disc above the beast */
    /* whole disc: centre lowered, rays end y60..224, clear of the top crop */
    s += EL(600, 142, 112, 112, '#f09030', ' opacity=".24"') + rays(600, 142, 58, 82, 16, '#e8871e', 0.92) + rays(600, 142, 54, 70, 16, '#ffd23e', 0.5);
    s += CI(600, 142, 59, mix(s11GOLD, '#80552c', 0.25), ' stroke="' + INK + '" stroke-width="4.4"')
      + CI(600, 142, 51, '#6d2210', ' stroke="#f0c860" stroke-width="3.4"');
    for (i62 = 0; i62 < 16; i62++) {
      var sa62 = i62 / 16 * Math.PI * 2;
      s += PG([[600 + Math.cos(sa62) * 23, 142 + Math.sin(sa62) * 23],
               [600 + Math.cos(sa62 + 0.2) * 49, 142 + Math.sin(sa62 + 0.2) * 49],
               [600 + Math.cos(sa62 + 0.39) * 23, 142 + Math.sin(sa62 + 0.39) * 23]],
          ['#e8871e', '#c42e16', '#e8b83a', '#2e7d4b'][i62 % 4], ' stroke="#1d0c05" stroke-width="2.6"');
    }
    s += CI(600, 142, 24, 'none', ' stroke="#f0c860" stroke-width="4"')
      + CI(600, 142, 17, ctx.rad('#e6fff6', '#2e9e8b'), ' stroke="' + INK + '" stroke-width="2.6"')
      + ST(600, 142, 10, '#ffffff', 0.95);
    /* floor: dark flagstones, warm window pools */
    s += RC(0, 474, 1200, 146, ctx.grad('#241a10', '#0d0704', 0.4, 1));
    [494, 520, 552, 590].forEach(function (fy) { s += LN(0, fy, 1200, fy, '#0d0805', 3, 0.8); });
    for (i62 = 0; i62 <= 12; i62++) s += LN(600 + (i62 * 100 - 600) * 0.46, 474, i62 * 100 - 60, 620, '#0d0805', 2.6, 0.65);
    [170, 350, 520, 680, 850, 1030].forEach(function (wx) { s += EL(wx, 488, 62, 10, '#f09030', ' opacity=".11"'); });
    /* deep-wine perspective carpet, gold trim, medallion diamonds */
    s += PG([[462, 474], [738, 474], [914, 620], [286, 620]], mix(s11GOLD, '#80552c', 0.35), ' stroke="' + INK + '" stroke-width="3.6"');
    s += PG([[478, 476], [722, 476], [886, 620], [314, 620]], ctx.grad('#7d1020', '#36060f', 0.5, 1), ' stroke="#f0c860" stroke-width="3.4"');
    s += PG([[502, 485], [698, 485], [844, 612], [356, 612]], 'none', ' stroke="#e8bc58" stroke-width="2.6" fill="none" opacity=".85"');
    s += PG([[542, 476], [646, 476], [764, 620], [566, 620]], '#ffffff', ' opacity=".055"');
    s += EL(600, 550, 196, 34, '#ffb347', ' opacity=".06"');
    [[496, 15], [522, 21], [554, 29], [592, 40]].forEach(function (md, mi) {
      s += PG([[600, md[0] - md[1] * 0.34], [600 + md[1], md[0]], [600, md[0] + md[1] * 0.34], [600 - md[1], md[0]]],
          mi % 2 ? '#5c0d1a' : '#6d101e', ' stroke="#f0c860" stroke-width="2.4"')
        + CI(600, md[0], 3 + mi * 1.4, ['#2e9e8b', '#ffd23e', '#e84a8a', '#9864bd'][mi], ' stroke="' + INK + '" stroke-width="1.4"');
    });
    for (i62 = 0; i62 < 7; i62++) {
      var ct62 = i62 / 6, cy62 = 486 + ct62 * 122;
      s += PG([[492 - ct62 * 138, cy62 - 6], [503 - ct62 * 138, cy62], [492 - ct62 * 138, cy62 + 6], [481 - ct62 * 138, cy62]], '#f0c860', ' opacity=".9"')
        + PG([[708 + ct62 * 138, cy62 - 6], [719 + ct62 * 138, cy62], [708 + ct62 * 138, cy62 + 6], [697 + ct62 * 138, cy62]], '#f0c860', ' opacity=".9"');
    }
    /* candle clusters along the wall base, warm halos */
    [120, 300, 470, 730, 900, 1080].forEach(function (cx) {
      s += EL(cx, 440, 58, 46, '#ffb347', ' opacity=".09"');
      [[-23, 36], [0, 50], [23, 30]].forEach(function (cd) {
        s += RC(cx + cd[0] - 6, 474 - cd[1], 12, cd[1], ctx.grad('#fff3d6', '#c9a45e', 0.8, 1), ' stroke="' + INK + '" stroke-width="1.6" rx="3"')
          + EL(cx + cd[0], 466 - cd[1], 17, 21, '#ffd97a', ' opacity=".3"')
          + flame(cx + cd[0], 470 - cd[1], 17, '#f09030', '#fff3c4');
      });
      s += RC(cx - 38, 472, 76, 7, '#5c3a14', ' rx="3" stroke="' + INK + '" stroke-width="1.6"');
    });
    /* wall sconces on the edge pilasters */
    [84, 1116].forEach(function (sx) {
      s += EL(sx, 306, 44, 52, '#ffb347', ' opacity=".1"')
        + PG([[sx - 13, 322], [sx + 13, 322], [sx + 7, 348], [sx - 7, 348]], ctx.grad('#c69a50', '#5c3a14', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"')
        + flame(sx, 324, 36, '#f0642e', '#ffe9a8');
    });
    /* flower + crystal corners */
    [1, -1].forEach(function (sd) {
      var cx = sd > 0 ? 108 : 1092;
      s += EL(cx, 584, 178, 72, '#16281c', ' stroke="' + INK + '" stroke-width="3"')
        + EL(cx - sd * 66, 566, 96, 44, '#1e3328') + EL(cx + sd * 58, 570, 100, 46, '#24382a');
      for (i62 = 0; i62 < 8; i62++) s += leaf(cx - sd * (126 - i62 * 34), 546 - (i62 % 3) * 11, 22, i62 % 2 ? '#2e6b3e' : '#385b32', sd * (-48 + i62 * 14));
      s += crystal(ctx, cx - sd * 66, 522, 46, '#e84a8a', -sd * 12)
        + crystal(ctx, cx + sd * 36, 540, 35, '#9864bd', sd * 14)
        + crystal(ctx, cx + sd * 108, 556, 25, '#2e9e8b', sd * 18);
      for (i62 = 0; i62 < 19; i62++) {
        var fx62 = cx - sd * 140 + sd * i62 * 15 + ((i62 * 37) % 9) - 4, fy62 = 520 + ((i62 * 31) % 54), fr62 = 11 + (i62 % 4) * 3;
        var fc62 = ['#e84a8a', '#d98ac8', '#9864bd', '#f2a8c8', '#e86aa8'][i62 % 5];
        for (var pt62 = 0; pt62 < 5; pt62++) {
          var pa62 = pt62 / 5 * Math.PI * 2 + i62;
          s += CI(fx62 + Math.cos(pa62) * fr62 * 0.52, fy62 + Math.sin(pa62) * fr62 * 0.52, fr62 * 0.58, fc62, ' stroke="' + INK + '" stroke-width="1.3"');
        }
        s += CI(fx62, fy62, fr62 * 0.34, '#f4ce83', ' stroke="' + INK + '" stroke-width="1.2"');
      }
    });
    /* god rays + floating embers, additive only */
    s += PG([[600, 142], [452, 474], [748, 474]], '#ffd97a', ' opacity=".04"')
      + PG([[1072, 88], [760, 474], [990, 474]], '#ffcf7a', ' opacity=".06"')
      + PG([[170, 250], [60, 474], [300, 474]], '#ffb347', ' opacity=".05"');
    s += sparkles(ctx, 50, 205, 1100, 355, 46, ['#ffd97a', '#ffffff', '#ff9a1f'], 3.4);
    s += RC(3, 3, 1194, 614, 'none', ' stroke="' + s11GOLD + '" stroke-width="6" opacity=".8"')
      + RC(11, 11, 1178, 598, 'none', ' stroke="' + s11IVORY + '" stroke-width="2.2" opacity=".5"');
  }
  return ctx.svg('0 0 1200 620', s, 'xMidYMid slice', specAttr('scene'));
}

/* ---------- card art ---------- */
var ATTR = { solar: ['#f2a541', '#ffd97a', '#7d3c14'], lunar: ['#d9c49a', '#f4e8c8', '#5a1c2f'], void: ['#9864bd', '#d6c0e5', '#411321'], nature: ['#2e9e6b', '#cfe0b8', '#173d28'], astral: ['#b07fe8', '#f0e4ff', '#241a4a'], wild: ['#d9a84f', '#ffd97a', '#532a36'], none: ['#b08a94', '#f3e5c3', '#311b22'] };
function cardSubject(ctx, kind, cx, cy, s, pal, card) {
  var c = pal[0], liteC = pal[1], out = '';
  switch (kind) {
    case 'shield': out += shieldArt(ctx, cx - s * 0.42, cy - s * 0.62, s * 0.84, s * 1.24, dark(c, 0.1), c, card.attr === 'lunar' ? 'moon' : card.attr === 'nature' ? 'leaf' : card.attr === 'void' ? 'eye' : 'sun'); out += rays(cx, cy, s * 0.55, s * 0.82, 12, liteC, 0.5); break;
    case 'moon': out += P('M' + (cx + s * 0.34) + ' ' + (cy - s * 0.62) + ' A' + s * 0.68 + ' ' + s * 0.68 + ' 0 1 0 ' + (cx + s * 0.34) + ' ' + (cy + s * 0.62) + ' A' + s * 0.54 + ' ' + s * 0.54 + ' 0 1 1 ' + (cx + s * 0.34) + ' ' + (cy - s * 0.62) + 'Z', ctx.grad('#ffffff', c, 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + crystal(ctx, cx + s * 0.42, cy + s * 0.3, s * 0.3, c, 18); break;
    case 'mirror': out += EL(cx, cy, s * 0.52, s * 0.72, ctx.grad('#f7edd2', dark(c, 0.35), 0.75, 1), ' stroke="' + c + '" stroke-width="6"') + PG([[cx - s * 0.36, cy + s * 0.55], [cx + s * 0.12, cy - s * 0.6], [cx + s * 0.36, cy - s * 0.6], [cx - s * 0.08, cy + s * 0.55]], '#ffffff', ' opacity=".4"') + P('M' + (cx - s * 0.3) + ' ' + (cy - s * 0.4) + ' L' + (cx + s * 0.05) + ' ' + (cy - s * 0.05) + ' L' + (cx - s * 0.14) + ' ' + (cy + s * 0.3), 'none', ' stroke="' + INK + '" stroke-width="2.6" fill="none" opacity=".8"') + ST(cx, cy - s * 0.18, s * 0.18, liteC, 0.95); break;
    case 'blackhole': out += CI(cx, cy, s * 0.44, ctx.rad('#542231', '#0b0306'), ' stroke="' + c + '" stroke-width="4"') + EL(cx, cy, s * 0.86, s * 0.26, 'none', ' stroke="' + c + '" stroke-width="6" opacity=".9" transform="rotate(-18 ' + cx + ' ' + cy + ')"') + EL(cx, cy, s * 0.7, s * 0.18, 'none', ' stroke="' + liteC + '" stroke-width="3.4" stroke-dasharray="9 7" transform="rotate(14 ' + cx + ' ' + cy + ')'); for (var i = 0; i < 7; i++) out += crystal(ctx, cx + Math.cos(i * 0.95) * s * 0.8, cy + Math.sin(i * 0.95) * s * 0.52, s * 0.16, c, i * 42); break;
    case 'tree': out += branch(ctx, cx - 6, cy + s * 0.72, s * 1.25, -16, '#3d2a18', c) + branch(ctx, cx + 8, cy + s * 0.72, s * 1.35, 14, '#33240f', lite(c, 0.2)) + P('M' + (cx - s * 0.14) + ' ' + (cy + s * 0.78) + ' Q' + (cx - s * 0.06) + ' ' + cy + ' ' + (cx - s * 0.2) + ' ' + (cy - s * 0.4) + ' L' + (cx + s * 0.16) + ' ' + (cy - s * 0.44) + ' Q' + (cx + s * 0.08) + ' ' + cy + ' ' + (cx + s * 0.16) + ' ' + (cy + s * 0.78) + 'Z', ctx.grad('#6d4c2c', '#2c1c0e', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"') + EL(cx, cy - s * 0.08, s * 0.2, s * 0.3, ctx.rad('#ffffff', c), ' stroke="' + INK + '" stroke-width="2.6"'); for (var j = 0; j < 9; j++) out += leaf(cx - s * 0.62 + j * s * 0.15, cy - s * 0.52 + (j % 3) * s * 0.2, s * 0.17, j % 2 ? c : lite(c, 0.3), -50 + j * 14); break;
    case 'seed': out += EL(cx, cy, s * 0.4, s * 0.58, ctx.rad('#ffffff', dark(c, 0.2)), ' stroke="' + INK + '" stroke-width="3.2"') + P('M' + cx + ' ' + (cy - s * 0.52) + ' Q' + (cx + s * 0.24) + ' ' + cy + ' ' + cx + ' ' + (cy + s * 0.52) + ' Q' + (cx - s * 0.24) + ' ' + cy + ' ' + cx + ' ' + (cy - s * 0.52), 'none', ' stroke="' + liteC + '" stroke-width="3.4" fill="none"') + branch(ctx, cx, cy - s * 0.5, s * 0.62, -24, '#3d2a18', c) + branch(ctx, cx, cy - s * 0.5, s * 0.62, 24, '#3d2a18', c) + runeCircle(cx, cy, s * 0.78, c, 0.8); break;
    case 'book': out += bookArt(ctx, cx, cy, s * 1.5, dark(c, 0.15), c, true) + sparkles(ctx, cx - s * 0.8, cy - s * 0.9, s * 1.6, s * 0.9, 12, [liteC, '#ffffff'], 4); break;
    case 'scroll': out += '<g transform="translate(' + cx + ' ' + cy + ') rotate(-8)">' + RC(-s * 0.62, -s * 0.52, s * 1.24, s * 1.04, ctx.grad('#f4e8c8', '#b49b68', 0.6, 1), ' stroke="' + INK + '" stroke-width="3" rx="8"') + EL(-s * 0.62, 0, s * 0.14, s * 0.52, ctx.grad('#e2d0a4', '#8a6f42'), ' stroke="' + INK + '" stroke-width="2.6"') + EL(s * 0.62, 0, s * 0.14, s * 0.52, ctx.grad('#e2d0a4', '#8a6f42'), ' stroke="' + INK + '" stroke-width="2.6"'); for (var l = 0; l < 5; l++) out += LN(-s * 0.42, -s * 0.32 + l * s * 0.17, s * (0.42 - (l % 3) * 0.14), -s * 0.32 + l * s * 0.17, '#6d5836', 3, 0.8); out += ST(0, s * 0.34, s * 0.16, c, 0.95) + '</g>'; break;
    case 'gate': out += P('M' + (cx - s * 0.56) + ' ' + (cy + s * 0.78) + ' L' + (cx - s * 0.56) + ' ' + (cy - s * 0.2) + ' Q' + cx + ' ' + (cy - s * 0.92) + ' ' + (cx + s * 0.56) + ' ' + (cy - s * 0.2) + ' L' + (cx + s * 0.56) + ' ' + (cy + s * 0.78) + ' L' + (cx + s * 0.36) + ' ' + (cy + s * 0.78) + ' L' + (cx + s * 0.36) + ' ' + (cy - s * 0.12) + ' Q' + cx + ' ' + (cy - s * 0.62) + ' ' + (cx - s * 0.36) + ' ' + (cy - s * 0.12) + ' L' + (cx - s * 0.36) + ' ' + (cy + s * 0.78) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + P('M' + (cx - s * 0.36) + ' ' + (cy + s * 0.78) + ' L' + (cx - s * 0.36) + ' ' + (cy - s * 0.12) + ' Q' + cx + ' ' + (cy - s * 0.62) + ' ' + (cx + s * 0.36) + ' ' + (cy - s * 0.12) + ' L' + (cx + s * 0.36) + ' ' + (cy + s * 0.78) + 'Z', ctx.rad(liteC, dark(c, 0.55)), ' opacity=".92"') + sparkles(ctx, cx - s * 0.34, cy - s * 0.5, s * 0.68, s * 1.1, 14, ['#ffffff', liteC], 3.6); break;
    case 'beast': out += P('M' + (cx - s * 0.72) + ' ' + (cy + s * 0.5) + ' Q' + (cx - s * 0.8) + ' ' + (cy - s * 0.34) + ' ' + (cx - s * 0.2) + ' ' + (cy - s * 0.52) + ' L' + (cx + s * 0.34) + ' ' + (cy - s * 0.72) + ' L' + (cx + s * 0.52) + ' ' + (cy - s * 0.3) + ' L' + (cx + s * 0.86) + ' ' + (cy - s * 0.06) + ' L' + (cx + s * 0.6) + ' ' + (cy + s * 0.3) + ' L' + (cx + s * 0.72) + ' ' + (cy + s * 0.66) + ' L' + (cx + s * 0.2) + ' ' + (cy + s * 0.5) + ' L' + (cx - s * 0.1) + ' ' + (cy + s * 0.78) + ' L' + (cx - s * 0.44) + ' ' + (cy + s * 0.5) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"') + eyesGlow(cx + s * 0.44, cy - s * 0.3, s * 0.13, '#ffffff', s * 0.05); for (var ft = 0; ft < 4; ft++) out += PG([[cx + s * 0.52 + ft * s * 0.1, cy + s * 0.08], [cx + s * 0.58 + ft * s * 0.1, cy + s * 0.08], [cx + s * 0.55 + ft * s * 0.1, cy + s * 0.26]], '#f2ead2'); out += crystalCluster(ctx, cx - s * 0.3, cy - s * 0.52, s * 0.34, c); break;
    case 'crown': out += crownArt(ctx, cx, cy, s * 1.5, c, ['#e05a6b', '#d9c49a', '#62b879'], /broken|shatter/.test(card.art || '')) + rays(cx, cy - s * 0.1, s * 0.7, s * 0.98, 12, liteC, 0.45); break;
    case 'flame': out += flame(cx, cy + s * 0.42, s * 1.25, dark(c, 0.05), liteC) + flame(cx - s * 0.42, cy + s * 0.55, s * 0.72, c, '#fff3c4') + flame(cx + s * 0.44, cy + s * 0.55, s * 0.8, c, '#fff3c4') + sparkles(ctx, cx - s * 0.8, cy - s * 0.9, s * 1.6, s * 1.2, 16, [liteC, c, '#ffffff'], 4); break;
    case 'crystal': out += crystalCluster(ctx, cx, cy + s * 0.18, s * 0.86, c) + runeCircle(cx, cy, s * 0.86, c, 0.65); break;
    case 'hourglass': out += '<g transform="translate(' + cx + ' ' + cy + ')">' + RC(-s * 0.5, -s * 0.78, s, s * 0.14, ctx.grad(lite(c, 0.4), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.6" rx="5"') + RC(-s * 0.5, s * 0.64, s, s * 0.14, ctx.grad(lite(c, 0.4), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.6" rx="5"') + P('M' + (-s * 0.38) + ' ' + (-s * 0.64) + ' Q' + (-s * 0.4) + ' ' + (-s * 0.1) + ' 0 0 Q' + (s * 0.4) + ' ' + (-s * 0.1) + ' ' + (s * 0.38) + ' ' + (-s * 0.64) + 'Z', '#f4e8c8', ' opacity=".5" stroke="' + INK + '" stroke-width="2.4"') + P('M' + (-s * 0.38) + ' ' + (s * 0.64) + ' Q' + (-s * 0.4) + ' ' + (s * 0.1) + ' 0 0 Q' + (s * 0.4) + ' ' + (s * 0.1) + ' ' + (s * 0.38) + ' ' + (s * 0.64) + 'Z', '#f4e8c8', ' opacity=".5" stroke="' + INK + '" stroke-width="2.4"') + PG([[0, -s * 0.06], [-s * 0.3, s * 0.6], [s * 0.3, s * 0.6]], c) + PG([[-s * 0.3, -s * 0.6], [s * 0.3, -s * 0.6], [0, -s * 0.18]], lite(c, 0.3)) + '</g>'; break;
    case 'eye': out += EL(cx, cy, s * 0.86, s * 0.54, ctx.grad('#ffffff', '#c4b293', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(cx, cy, s * 0.36, ctx.rad(liteC, dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="3"') + EL(cx, cy, s * 0.12, s * 0.26, '#0c0406') + CI(cx - s * 0.12, cy - s * 0.14, s * 0.07, '#ffffff'); for (var vn = 0; vn < 6; vn++) out += P('M' + (cx - s * 0.8 + vn * s * 0.14) + ' ' + (cy - s * 0.34) + ' Q' + (cx - s * 0.3) + ' ' + (cy - s * 0.1) + ' ' + (cx - s * 0.2) + ' ' + cy, 'none', ' stroke="#c24d63" stroke-width="2.2" fill="none" opacity=".75"'); break;
    case 'heart': out += P('M' + cx + ' ' + (cy + s * 0.72) + ' Q' + (cx - s * 0.95) + ' ' + (cy + s * 0.05) + ' ' + (cx - s * 0.62) + ' ' + (cy - s * 0.52) + ' Q' + (cx - s * 0.3) + ' ' + (cy - s * 0.92) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx + s * 0.3) + ' ' + (cy - s * 0.92) + ' ' + (cx + s * 0.62) + ' ' + (cy - s * 0.52) + ' Q' + (cx + s * 0.95) + ' ' + (cy + s * 0.05) + ' ' + cx + ' ' + (cy + s * 0.72) + 'Z', ctx.rad(liteC, dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="3.2"') + P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.44) + ' Q' + (cx - s * 0.2) + ' ' + (cy - s * 0.66) + ' ' + (cx - s * 0.06) + ' ' + (cy - s * 0.34), 'none', ' stroke="#ffffff" stroke-width="5" fill="none" opacity=".65"') + runeCircle(cx, cy, s * 0.9, c, 0.6); break;
    case 'comet': { var cbx = cx + s * 0.34, cby = cy - s * 0.30, cbr = s * 0.19,
      tpx = cx - s * 0.74, tpy = cy + s * 0.42;
      out += PG([[cbx - cbr * 0.15, cby + cbr * 0.6], [tpx, tpy], [cbx - cbr * 0.8, cby - cbr * 0.05]],
          ctx.grad('#e8e0ff', '#8a7ad8', 0.7, 1), ' opacity=".88" stroke="' + INK + '" stroke-width="2"')
        + P('M' + (cbx - cbr * 0.4) + ' ' + (cby + cbr * 0.35) + ' Q' + (cx - s * 0.2) + ' ' + (cy + s * 0.12) + ' ' + (tpx + s * 0.06) + ' ' + (tpy - s * 0.03), 'none',
            ' stroke="#ffffff" stroke-width="' + (s * 0.032) + '" fill="none" opacity=".85" stroke-linecap="round"')
        + P('M' + (cbx - cbr * 0.55) + ' ' + (cby + cbr * 0.1) + ' Q' + (cx - s * 0.24) + ' ' + (cy + s * 0.02) + ' ' + (tpx + s * 0.02) + ' ' + (tpy - s * 0.09), 'none',
            ' stroke="#b8c8ff" stroke-width="' + (s * 0.022) + '" fill="none" opacity=".7" stroke-linecap="round"')
        + CI(cbx, cby, cbr, ctx.rad('#ffe6f6', '#dc7fc4'), ' stroke="' + INK + '" stroke-width="2.6"')
        + CI(cbx - cbr * 0.34, cby - cbr * 0.38, cbr * 0.36, '#fff0fa', ' opacity=".92"')
        + sparkles(ctx, cx - s * 0.7, cy - s * 0.55, s * 1.3, s * 0.95, 10, ['#ffffff', '#cfd8ff'], 3); } break;
    case 'thorn': for (var th2 = 0; th2 < 7; th2++) { var tx2 = cx - s * 0.72 + th2 * s * 0.24, thh = s * (0.8 + (th2 % 3) * 0.34); out += P('M' + (tx2 - s * 0.11) + ' ' + (cy + s * 0.78) + ' Q' + tx2 + ' ' + (cy + s * 0.78 - thh * 0.6) + ' ' + (tx2 + (th2 % 2 ? s * 0.16 : -s * 0.1)) + ' ' + (cy + s * 0.78 - thh) + ' Q' + (tx2 + s * 0.12) + ' ' + (cy + s * 0.78 - thh * 0.5) + ' ' + (tx2 + s * 0.11) + ' ' + (cy + s * 0.78) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); out += leaf(tx2 + s * 0.14, cy + s * 0.3, s * 0.16, lite(c, 0.3), 48); } break;
    case 'fortress': out += RC(cx - s * 0.72, cy - s * 0.1, s * 1.44, s * 0.88, ctx.grad(lite(c, 0.3), dark(c, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="3"'); for (var bt = 0; bt < 6; bt++) out += RC(cx - s * 0.72 + bt * s * 0.26, cy - s * 0.34, s * 0.17, s * 0.26, ctx.grad(lite(c, 0.4), dark(c, 0.42)), ' stroke="' + INK + '" stroke-width="2.2"'); out += spire(ctx, cx - s * 0.98, cy + s * 0.78, s * 0.42, s * 1.5, dark(c, 0.15), c, false) + spire(ctx, cx + s * 0.56, cy + s * 0.78, s * 0.42, s * 1.5, dark(c, 0.15), c, false); out += P('M' + (cx - s * 0.2) + ' ' + (cy + s * 0.78) + ' L' + (cx - s * 0.2) + ' ' + (cy + s * 0.34) + ' Q' + cx + ' ' + (cy + s * 0.12) + ' ' + (cx + s * 0.2) + ' ' + (cy + s * 0.34) + ' L' + (cx + s * 0.2) + ' ' + (cy + s * 0.78) + 'Z', '#140f0a', ' stroke="' + c + '" stroke-width="2.6"') + ST(cx, cy + s * 0.28, s * 0.18, liteC, 0.95); break;
    case 'gauntlet': out += P('M' + (cx - s * 0.34) + ' ' + (cy + s * 0.78) + ' L' + (cx - s * 0.4) + ' ' + (cy - s * 0.06) + ' Q' + (cx - s * 0.42) + ' ' + (cy - s * 0.52) + ' ' + (cx - s * 0.1) + ' ' + (cy - s * 0.56) + ' L' + (cx - s * 0.06) + ' ' + (cy - s * 0.86) + ' L' + (cx + s * 0.12) + ' ' + (cy - s * 0.86) + ' L' + (cx + s * 0.16) + ' ' + (cy - s * 0.54) + ' Q' + (cx + s * 0.46) + ' ' + (cy - s * 0.44) + ' ' + (cx + s * 0.42) + ' ' + (cy + s * 0.1) + ' L' + (cx + s * 0.36) + ' ' + (cy + s * 0.78) + 'Z', ctx.grad(lite(c, 0.45), dark(c, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"'); for (var fg2 = 0; fg2 < 4; fg2++) out += LN(cx - s * 0.3 + fg2 * s * 0.2, cy - s * 0.34, cx - s * 0.3 + fg2 * s * 0.2, cy + s * 0.08, dark(c, 0.5), 3, 0.8); out += runeCircle(cx, cy + s * 0.34, s * 0.3, liteC, 0.95) + sword(ctx, cx + s * 0.06, cy - s * 0.7, s * 0.62, 0, '#faf8f3', c); break;
    case 'figure': out += cloak(ctx, cx, cy - s * 0.34, s * 1.05, s * 1.16, dark(c, 0.3), c) + robeBody(ctx, cx, cy - s * 0.3, s * 0.86, s * 1.08, dark(c, 0.05), c, true) + headArt(ctx, cx, cy - s * 0.62, s * 0.34, card.attr === 'void' ? 'hood' : 'mask', lite(c, 0.35), c, liteC) + sword(ctx, cx + s * 0.52, cy + s * 0.34, s * 1.05, 30, '#faf8f3', c); break;
    case 'orb': out += CI(cx, cy, s * 0.52, ctx.rad('#ffffff', dark(c, 0.3)), ' stroke="' + INK + '" stroke-width="3"') + EL(cx, cy, s * 0.88, s * 0.3, 'none', ' stroke="' + c + '" stroke-width="4.4" transform="rotate(-18 ' + cx + ' ' + cy + ')"') + EL(cx, cy, s * 0.3, s * 0.88, 'none', ' stroke="' + liteC + '" stroke-width="3" stroke-dasharray="8 7" transform="rotate(16 ' + cx + ' ' + cy + ')') + ST(cx, cy, s * 0.3, liteC, 0.95); break;
    case 'compass': out += CI(cx, cy, s * 0.68, ctx.grad(lite(c, 0.45), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(cx, cy, s * 0.54, ctx.rad('#f4e8c8', '#b49b68'), ' stroke="' + INK + '" stroke-width="2.4"') + ringTicks(cx, cy, s * 0.46, 16, dark(c, 0.3), s * 0.08, 2.6, 0.9) + PG([[cx, cy - s * 0.5], [cx + s * 0.11, cy], [cx, cy + s * 0.5], [cx - s * 0.11, cy]], c) + PG([[cx - s * 0.5, cy], [cx, cy - s * 0.11], [cx + s * 0.5, cy], [cx, cy + s * 0.11]], dark(c, 0.25)) + CI(cx, cy, s * 0.1, liteC, ' stroke="' + INK + '" stroke-width="2.2"'); break;
    case 'veil': for (var vl = 0; vl < 5; vl++) out += P('M' + (cx - s * 0.8 + vl * s * 0.36) + ' ' + (cy - s * 0.78) + ' Q' + (cx - s * 0.5 + vl * s * 0.36) + ' ' + cy + ' ' + (cx - s * 0.76 + vl * s * 0.36) + ' ' + (cy + s * 0.8) + ' L' + (cx - s * 0.44 + vl * s * 0.36) + ' ' + (cy + s * 0.8) + ' Q' + (cx - s * 0.2 + vl * s * 0.36) + ' ' + cy + ' ' + (cx - s * 0.46 + vl * s * 0.36) + ' ' + (cy - s * 0.78) + 'Z', vl % 2 ? lite(c, 0.45) : c, ' opacity=".55" stroke="' + INK + '" stroke-width="1.8"'); out += ST(cx, cy - s * 0.2, s * 0.24, '#ffffff', 0.95); break;
    case 'sun': out += rays(cx, cy, s * 0.44, s * 0.92, 16, c, 0.85) + CI(cx, cy, s * 0.48, ctx.rad('#fff6da', dark(c, 0.25)), ' stroke="' + INK + '" stroke-width="3"') + CI(cx, cy, s * 0.3, 'none', ' stroke="' + dark(c, 0.3) + '" stroke-width="2.6" stroke-dasharray="6 6"') + ST(cx, cy, s * 0.2, liteC, 0.95); break;
    default: /* sword — composition varies by hash */
      var ang = -38 + (hash(card.id) % 5) * 19, n = /three|triple|beams/.test(card.art || '') ? 3 : 1;
      for (var sw = 0; sw < n; sw++) out += sword(ctx, cx + (sw - (n - 1) / 2) * s * 0.52, cy + s * 0.52, s * 1.5, ang + (sw - (n - 1) / 2) * 26, '#faf8f3', c);
      out += P('M' + (cx - s * 0.9) + ' ' + (cy + s * 0.62) + ' Q' + cx + ' ' + (cy - s * 0.24) + ' ' + (cx + s * 0.9) + ' ' + (cy + s * 0.44), 'none', ' stroke="' + liteC + '" stroke-width="6" fill="none" opacity=".75"');
      out += sparkles(ctx, cx - s * 0.9, cy - s * 0.9, s * 1.8, s * 1.5, 16, [liteC, '#ffffff', c], 4.4);
  }
  return out + s11SubjectFinish(ctx, kind, cx, cy, s, pal, card || {});
}
function cardKind(card) {
  var t = ((card.art || '') + ' ' + (card.id || '')).toLowerCase();
  var rules = [['greatsword|sword|blade|slash|cleave|strike|needle|cut|whip|lash', 'sword'], ['black hole|blackhole|void gate|oblivion', 'blackhole'], ['mirror|reflection', 'mirror'], ['veil', 'veil'], ['moon|crescent|lunar', 'moon'], ['shield|aegis|bulwark|shell|armor|veil of|barrier', 'shield'], ['gauntlet|fist|hand', 'gauntlet'], ['fortress|wall|bastion|castle', 'fortress'], ['crown', 'crown'], ['compass', 'compass'], ['hourglass|clock|time|temporal', 'hourglass'], ['eye', 'eye'], ['heart|blood pact|covenant', 'heart'], ['meteor|comet', 'comet'], ['thorn|briar|root', 'thorn'], ['tree|forest|grove|orchard', 'tree'], ['seed|seedling|sprout|bloom|flower', 'seed'], ['contract|scroll', 'scroll'], ['book|pages|library|vault|knowledge|memory', 'book'], ['gate|door|prison|cage', 'gate'], ['beast|bite|spirit|deer|fox|guardian', 'beast'], ['flame|fire|burn|ember|sun descending|judgment', 'flame'], ['crystal|shard|fragment|prism|battery|rune', 'crystal'], ['orb|core|star seed|entropy', 'orb'], ['sun|solar|dawn|daybreak', 'sun'], ['knight|figure|ritual|oath|stand|charge|dance|form|phantom|dream', 'figure']];
  for (var i = 0; i < rules.length; i++) if (new RegExp(rules[i][0]).test(t)) return rules[i][1];
  return 'sword';
}
/* Round38 card compositions: 9 templates chosen by card-id hash so a hand
   of cards never repeats one arch panel + skyline + glass strip. The old
   panel composition survives only as 'arch' (1 of 9). Every other template
   is full-bleed with the subject at ss 100-124 (span >55% of the 300x220
   art, usually cropped by the frame edge like the reference close-ups).
   Starter/common hand cards are forced to five different templates. */
var CARD_TEMPLATES = ['closeup', 'slash', 'shieldwall', 'sigil', 'beast', 'tower', 'comet', 'vortex', 'arch'];
var CARD_TEMPLATE_FORCE = { shieldbreaker: 'closeup', sunstrike: 'slash', iron_guard: 'shieldwall', dawn_cleave: 'tower', comet_trail: 'comet',
  fortification: 'battlement', mirage: 'mirage', dream_prison: 'prison', thorn_strike: 'briar', seedling: 'sprout', world_tree: 'worldtree' };
function cardTemplate(card, h) { return CARD_TEMPLATE_FORCE[card.id] || CARD_TEMPLATES[h % CARD_TEMPLATES.length]; }
function cardTplBg(ctx, card, pal, h, tpl) {
  var s = '', c = pal[0], lc = pal[1];
  if (tpl === 'closeup') {
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#7e1e14', 0.45), '#14060a', 0.3, 1));
    s += PG([[0, 220], [0, 96], [196, 0], [300, 0], [300, 220]], ctx.grad(mix(c, '#8c1e10', 0.35), dark(pal[2], 0.35), 0.7, 1), ' opacity=".88" stroke="' + INK + '" stroke-width="5"');
    s += rays(236, 48, 40, 86, 14, lc, 0.75) + CI(236, 48, 42, ctx.rad('#fff6da', c), ' stroke="' + INK + '" stroke-width="5"');
    s += s11ShardBurst(ctx, 44, 186, 52, lc, 10) + sparkles(ctx, 0, 0, 300, 150, 18, ['#ffffff', lc], 3.4);
  } else if (tpl === 'slash') {
    s += RC(0, 0, 300, 220, ctx.grad('#2a0d12', '#0d0408', 0.4, 1));
    s += PG([[0, 220], [0, 150], [300, 44], [300, 220]], ctx.grad(mix(c, '#701018', 0.4), '#2a0a10', 0.6, 1), ' stroke="' + INK + '" stroke-width="5"');
    s += P('M-14 190 Q140 18 314 138', 'none', ' stroke="' + lc + '" stroke-width="17" fill="none" opacity=".92" stroke-linecap="round"');
    s += P('M-14 190 Q140 18 314 138', 'none', ' stroke="#ffffff" stroke-width="6" fill="none" opacity=".95" stroke-linecap="round"');
    s += P('M-14 214 Q150 56 314 176', 'none', ' stroke="' + c + '" stroke-width="10" fill="none" opacity=".85" stroke-linecap="round"');
    for (var i = 0; i < 6; i++) s += LN(18 + i * 48, 196 - i * 12, 74 + i * 48, 140 - i * 12, lc, 4, 0.55);
    s += s11ShardBurst(ctx, 258, 60, 46, lc, 9);
  } else if (tpl === 'shieldwall') {
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#4a2c1c', 0.5), '#170c08', 0.4, 1));
    for (var r = 0; r < 4; r++) for (var b = 0; b < 4; b++)
      s += RC(-18 + b * 82 + (r % 2) * 40, r * 56, 80, 54, ctx.grad(mix((r + b) % 2 ? '#6e4630' : '#59331f', pal[2], 0.3), '#241208', 0.7, 1), ' stroke="' + INK + '" stroke-width="4.4"');
    s += archWindow(ctx, 116, 8, 68, 104, GEM, true);
    s += shieldArt(ctx, 6, 116, 88, 118, dark(c, 0.25), c, 'sun') + shieldArt(ctx, 206, 116, 88, 118, dark(c, 0.25), c, 'moon');
    s += PG([[0, 220], [300, 220], [300, 204], [0, 204]], '#8c1420', ' stroke="' + INK + '" stroke-width="4"');
  } else if (tpl === 'sigil') {
    s += RC(0, 0, 300, 220, ctx.rad(mix(pal[2], '#3d1020', 0.5), '#0a0308'));
    s += CI(150, 110, 106, 'none', ' stroke="' + lc + '" stroke-width="6" opacity=".95"');
    s += CI(150, 110, 90, 'none', ' stroke="' + c + '" stroke-width="4" stroke-dasharray="14 9" opacity=".95"');
    s += runeCircle(150, 110, 76, lc, 0.95) + s11GemRing(ctx, 150, 110, 98, 8, 12);
    s += PG([[150, 14], [268, 178], [32, 178]], 'none', ' stroke="' + c + '" stroke-width="4" fill="none" opacity=".8"');
    s += sparkles(ctx, 0, 0, 300, 220, 22, ['#ffffff', lc, c], 3.2);
  } else if (tpl === 'beast') {
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#38182c', 0.45), '#0d0408', 0.35, 1));
    s += rays(244, 52, 44, 78, 12, lc, 0.6) + CI(244, 52, 46, ctx.rad('#fff6da', c), ' stroke="' + INK + '" stroke-width="5"');
    s += sparkles(ctx, 0, 0, 220, 120, 20, ['#ffffff', lc], 3.2);
    s += P('M0 220 L0 172 Q36 140 80 152 L102 114 L126 148 L162 108 L184 146 Q228 126 256 152 L290 128 L300 156 L300 220Z', '#12060a', ' stroke="' + INK + '" stroke-width="5"');
    s += CI(264, 160, 6.5, '#ff7a1a') + CI(264, 160, 2.6, '#fff3c4');
    for (var t = 0; t < 4; t++) s += PG([[238 + t * 15, 196], [246 + t * 15, 196], [242 + t * 15, 212]], '#f2ead2', ' stroke="' + INK + '" stroke-width="1.6"');
    s += LN(40, 196, 76, 182, lc, 4.4, 0.8) + LN(46, 208, 82, 194, lc, 4.4, 0.7);
  } else if (tpl === 'tower') {
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#5c2b1b', 0.5), '#170c08', 0.35, 1));
    s += sparkles(ctx, 0, 0, 300, 110, 20, ['#ffffff', lc], 3.2);
    [[-6, 34], [240, 14]].forEach(function (tw, ti) {
      s += RC(tw[0], tw[1] + 52, 66, 220 - tw[1] - 52, ctx.grad(mix(pal[2], '#8c4a2c', 0.45), '#241208', 0.75, 1), ' stroke="' + INK + '" stroke-width="4.4"');
      s += PG([[tw[0] - 8, tw[1] + 56], [tw[0] + 33, tw[1]], [tw[0] + 74, tw[1] + 56]], ctx.grad(lite(c, 0.3), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="4.4"');
      for (var wn = 0; wn < 3; wn++) s += RC(tw[0] + 22, tw[1] + 76 + wn * 44, 22, 30, GEM[(wn + ti * 3) % GEM.length], ' stroke="' + INK + '" stroke-width="3"');
      s += ST(tw[0] + 33, tw[1] - 4, 11, lc, 0.95);
    });
    s += archWindow(ctx, 102, 26, 96, 194, GEM, true);
    s += PG([[0, 220], [300, 220], [252, 192], [48, 192]], '#241208', ' stroke="' + INK + '" stroke-width="4"');
    s += PG([[118, 220], [182, 220], [168, 196], [132, 196]], '#a31226', ' stroke="' + s11GOLDL + '" stroke-width="3"');
  } else if (tpl === 'comet') {
    /* ref Comet Trail: purple-blue night fills 70%+, pink ball+tail <=3% */
    s += RC(0, 0, 300, 220, ctx.grad('#241040', '#0d0620', 0.4, 1));
    s += EL(88, 50, 112, 44, '#2c1a52', ' opacity=".5"')
       + EL(224, 152, 122, 54, '#1a2a5c', ' opacity=".42"')
       + EL(150, 98, 152, 72, '#311a5e', ' opacity=".26"');
    s += sparkles(ctx, 0, 0, 300, 220, 34, ['#ffffff', '#cfd8ff', '#e8d8ff'], 3);
    [[0, 104, 32, 58], [270, 118, 30, 76]].forEach(function (tw) {
      var tx = tw[0], ty = tw[1], twd = tw[2], apex = tw[3];
      s += PG([[tx - 4, ty + 2], [tx + twd / 2, apex], [tx + twd + 4, ty + 2]], '#2a1a44',
             ' stroke="' + INK + '" stroke-width="2.6"')
         + RC(tx, ty, twd, 220 - ty, ctx.grad('#24163e', '#120a26', 0.75, 1),
             ' stroke="' + INK + '" stroke-width="2.6"')
         + LN(tx + twd / 2, apex, tx + twd / 2, apex - 12, '#8a7ad8', 2.4)
         + ST(tx + twd / 2, apex - 16, 5, '#e8d8ff', 0.9);
      for (var wn = 0; wn < 3; wn++)
        s += RC(tx + twd / 2 - 3, ty + 22 + wn * 34, 6, 9, wn % 2 ? '#cfd8ff' : '#e8c87a',
             ' opacity=".9" stroke="' + INK + '" stroke-width="1.4"');
    });
    s += PG([[0, 220], [0, 208], [72, 200], [150, 208], [228, 200], [300, 206], [300, 220]],
      '#0a0518', ' opacity=".92"');
  } else if (tpl === 'battlement') {
    s += RC(0, 0, 300, 220, ctx.grad('#241208', '#0d0503', 0.4, 1));
    s += rays(150, 34, 30, 64, 12, lc, 0.55) + CI(150, 34, 30, ctx.rad('#fff6da', c), ' stroke="' + INK + '" stroke-width="5"');
    for (var bw = 0; bw < 6; bw++) s += RC(bw * 52 - 6, 96, 34, 30, ctx.grad('#7e492c', '#3d2411', 0.7, 1), ' stroke="' + INK + '" stroke-width="4"');
    for (var br = 0; br < 3; br++) for (var bb = 0; bb < 4; bb++)
      s += RC(-14 + bb * 82 + (br % 2) * 40, 126 + br * 34, 80, 32, ctx.grad(br % 2 ? '#59331f' : '#6e4630', '#241208', 0.7, 1), ' stroke="' + INK + '" stroke-width="4"');
    s += PG([[0, 220], [300, 220], [300, 206], [0, 206]], '#8c1420', ' stroke="' + INK + '" stroke-width="4"');
    s += sparkles(ctx, 0, 0, 300, 90, 14, ['#ffffff', lc], 3.2);
  } else if (tpl === 'mirage') {
    s += RC(0, 0, 300, 220, ctx.grad('#2a1230', '#0d0518', 0.35, 1));
    for (var md = 3; md >= 0; md--)
      s += CI(104 + md * 34, 78 - md * 10, 52 - md * 5, ctx.rad('#fff6da', c), ' opacity="' + (0.2 + md * 0.2) + '" stroke="' + INK + '" stroke-width="4"');
    s += P('M0 220 L0 168 Q80 132 160 162 Q240 190 300 158 L300 220Z', ctx.grad('#7e492c', '#2a1408', 0.6, 1), ' stroke="' + INK + '" stroke-width="4.4"');
    s += P('M0 220 L0 196 Q100 168 200 192 Q260 204 300 190 L300 220Z', '#170c08', ' opacity=".92"');
    s += sparkles(ctx, 0, 0, 300, 140, 30, ['#ffffff', lc, c], 3.4);
  } else if (tpl === 'prison') {
    s += RC(0, 0, 300, 220, ctx.rad(mix(pal[2], '#2a1230', 0.5), '#07030e'));
    s += CI(150, 96, 74, ctx.rad('#fff6da', c), ' opacity=".9" stroke="' + INK + '" stroke-width="5"');
    s += CI(150, 96, 30, '#170c08', ' stroke="' + lc + '" stroke-width="5"');
    s += PG([[136, 112], [164, 112], [176, 176], [124, 176]], '#170c08', ' stroke="' + lc + '" stroke-width="4"');
    for (var pb = 0; pb < 7; pb++) s += RC(14 + pb * 44, -6, 15, 232, ctx.grad('#4a3423', '#140a06', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.6"');
    s += RC(-4, 26, 308, 17, ctx.grad('#6e4630', '#241208', 0.7, 1), ' stroke="' + INK + '" stroke-width="4"');
    s += RC(-4, 178, 308, 17, ctx.grad('#6e4630', '#241208', 0.7, 1), ' stroke="' + INK + '" stroke-width="4"');
    s += sparkles(ctx, 0, 0, 300, 220, 16, ['#ffffff', lc], 3.2);
  } else if (tpl === 'briar') {
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#17351f', 0.55), '#071207', 0.4, 1));
    s += rays(252, 44, 36, 72, 12, lc, 0.6) + CI(252, 44, 38, ctx.rad('#fff6da', c), ' stroke="' + INK + '" stroke-width="5"');
    for (var bv = 0; bv < 5; bv++) {
      var by = 26 + bv * 44;
      s += P('M-16 ' + (by + 34) + ' Q90 ' + (by - 30) + ' 170 ' + (by + 12) + ' Q250 ' + (by + 48) + ' 316 ' + (by - 18), 'none',
        ' stroke="' + (bv % 2 ? '#1f7a4c' : '#14532d') + '" stroke-width="13" fill="none" stroke-linecap="round"');
      for (var bt = 0; bt < 6; bt++) { var bx = 22 + bt * 50 + (bv % 2) * 18;
        s += PG([[bx, by + 8], [bx + 15, by - 16], [bx + 22, by + 12]], '#e8e4c8', ' stroke="' + INK + '" stroke-width="2.4"'); }
    }
    s += sparkles(ctx, 0, 0, 300, 160, 16, ['#ffffff', lc], 3.2);
  } else if (tpl === 'sprout') {
    s += RC(0, 0, 300, 220, ctx.grad('#17351f', '#071207', 0.35, 1));
    s += rays(150, 58, 40, 92, 14, lc, 0.8) + CI(150, 58, 44, ctx.rad('#fff6da', c), ' stroke="' + INK + '" stroke-width="5"');
    for (var rn = 0; rn < 18; rn++) { var rx = 12 + (rn * 53) % 280, ry = 16 + (rn * 37) % 110;
      s += LN(rx, ry, rx - 7, ry + 20, '#bfe8d8', 3.4, 0.75); }
    s += EL(150, 226, 190, 74, ctx.grad('#59331f', '#170c08', 0.6, 1), ' stroke="' + INK + '" stroke-width="5"');
    s += EL(150, 196, 118, 30, '#3d2411', ' stroke="' + lc + '" stroke-width="3.4"');
    s += sparkles(ctx, 0, 0, 300, 180, 18, ['#ffffff', lc], 3.4);
  } else if (tpl === 'worldtree') {
    s += RC(0, 0, 300, 220, ctx.grad('#1d2b14', '#070d04', 0.35, 1));
    s += PG([[132, 220], [142, 92], [158, 92], [168, 220]], ctx.grad('#6e4630', '#241208', 0.7, 1), ' stroke="' + INK + '" stroke-width="5"');
    [[150, 52, 74], [82, 76, 52], [218, 76, 52], [116, 34, 44], [188, 34, 44]].forEach(function (cn) {
      s += CI(cn[0], cn[1], cn[2], ctx.rad('#62b879', '#14532d'), ' opacity=".94" stroke="' + INK + '" stroke-width="4.4"'); });
    for (var wr = 0; wr < 5; wr++) s += P('M150 214 Q' + (60 + wr * 45) + ' ' + (196 + (wr % 2) * 14) + ' ' + (18 + wr * 66) + ' 220', 'none',
      ' stroke="#59331f" stroke-width="11" fill="none" stroke-linecap="round"');
    s += sparkles(ctx, 0, 0, 300, 190, 30, ['#ffffff', lc, '#62b879'], 3.6);
  } else { /* vortex */
    s += RC(0, 0, 300, 220, ctx.rad(mix(pal[2], '#6d1408', 0.5), '#12040a'));
    for (var v = 0; v < 5; v++)
      s += EL(150, 110, 134 - v * 21, 90 - v * 14, 'none', ' stroke="' + ['#ff7a1a', '#e02030', '#ffd23e', c, lc][v] + '" stroke-width="' + (14 - v * 2) + '" stroke-dasharray="' + (150 - v * 18) + ' ' + (60 + v * 10) + '" opacity=".92" transform="rotate(' + (-24 + v * 17) + ' 150 110)"');
    s += flame(34, 216, 66, '#e84a1a', '#ffd23e') + flame(266, 216, 76, '#e02030', '#fff3c4') + flame(150, 228, 56, '#ff7a1a', '#ffe9a8');
    s += sparkles(ctx, 0, 0, 300, 180, 20, ['#ffd23e', '#ffffff', lc], 3.6);
  }
  return s;
}
/* Faceted-gem orbit seeded per card id: count, angle, radius, size, colour
   and cut rotation all differ card to card (crystal-facet language reused
   from s11Gem), so no two cards share the same jewel arrangement. */
function cardGemOrbit(ctx, card, h, cx, cy, ss) {
  var gr = RNG('cardgem' + (card.id || card.name)), s = '', gn = 2 + Math.floor(gr() * 3);
  for (var i = 0; i < gn; i++) {
    var a = gr() * Math.PI * 2;
    var gx = Math.max(18, Math.min(282, cx + Math.cos(a) * ss * (0.94 + gr() * 0.26)));
    var gy = Math.max(16, Math.min(202, cy + Math.sin(a) * ss * 0.8));
    s += s11Gem(ctx, gx, gy, 11 + gr() * 9, GEM[(h + i * 3) % GEM.length], gr() * 70 - 35);
  }
  /* one faceted crystal shard cluster grounding a bottom corner, side by seed */
  var left = gr() < 0.5;
  s += crystal(ctx, left ? 26 + gr() * 26 : 248 + gr() * 26, 216, 20 + gr() * 15,
    GEM[(h >>> 3) % GEM.length], (left ? -1 : 1) * (8 + gr() * 14));
  return s;
}
/* Round34 line C: painterly full-bleed card finish (reference: huge
   crossed swords / sun / shield filling the art window, deep-brown
   ground, thick gold frame). Sunburst wedges + halo disc behind the
   subject, stacked shadow/highlight copies for painted depth. */
function cardPainterly(ctx, pal, cx, cy, ss) {
  var s = '';
  for (var i = 0; i < 16; i++) {
    var a0 = i / 16 * Math.PI * 2, a1 = a0 + Math.PI / 16;
    s += PG([[cx, cy], [cx + Math.cos(a0) * 300, cy + Math.sin(a0) * 300],
      [cx + Math.cos(a1) * 300, cy + Math.sin(a1) * 300]],
      i % 2 ? pal[1] : '#000000', ' opacity="' + (i % 2 ? 0.17 : 0.2) + '"');
  }
  s += rays(cx, cy, ss * 0.72, ss * 1.12, 16, pal[1], 0.65);
  s += CI(cx, cy, ss * 0.62, ctx.rad('#fff6da', pal[0]),
    ' opacity=".55" stroke="' + INK + '" stroke-width="4.6"');
  s += CI(cx, cy, ss * 0.5, 'none',
    ' stroke="' + dark(pal[0], 0.35) + '" stroke-width="3.2" stroke-dasharray="10 8" opacity=".85"');
  s += EL(cx, cy + ss * 0.86, ss * 0.86, 16, '#000000', ' opacity=".55"');
  s += RC(0, 0, 300, 220, 'none', ' stroke="#12060a" stroke-width="34" opacity=".32"');
  return s;
}
function cardCrossed(ctx, cx, cy, ss, pal) {
  return sword(ctx, cx - ss * 0.52, cy + ss * 0.78, ss * 1.72, -44, '#fffaf0', pal[0]) +
    sword(ctx, cx + ss * 0.52, cy + ss * 0.78, ss * 1.72, 44, '#fffaf0', pal[0]) +
    ST(cx, cy - ss * 0.34, ss * 0.2, '#fff6da', 0.98);
}
function cardSubjectStack(subj, cx, cy) {
  return '<g transform="translate(9 11)" opacity=".52" style="filter:brightness(0)">' + subj + '</g>' +
    '<g transform="translate(-3 -5)" opacity=".17" style="filter:brightness(1.75) saturate(1.35)">' + subj + '</g>' +
    subj;
}
function cardFrame(ctx, h) {
  var s = RC(3, 3, 294, 214, 'none', ' stroke="#241203" stroke-width="11"');
  s += RC(4, 4, 292, 212, 'none', ' stroke="' + s11GOLD + '" stroke-width="7" opacity=".97"');
  s += RC(10, 10, 280, 200, 'none', ' stroke="' + s11IVORY + '" stroke-width="2.6" opacity=".75"');
  s += s11Gem(ctx, 12, 12, 11, GEM[h % GEM.length], 0) +
    s11Gem(ctx, 288, 12, 11, GEM[(h + 2) % GEM.length], 18) +
    s11Gem(ctx, 12, 208, 11, GEM[(h + 4) % GEM.length], -14) +
    s11Gem(ctx, 288, 208, 11, GEM[(h + 1) % GEM.length], 24);
  return s;
}
function cardArtTpl(ctx, card, pal, h, tpl) {
  var s = cardTplBg(ctx, card, pal, h, tpl);
  /* per-card motif stays, but behind the enlarged subject */
  if (tpl !== 'comet') s += '<g opacity=".88">' + s11CardMotif(ctx, card, pal) + '</g>';
  /* subject ss 108-140: span ~1.6-1.9x ss, i.e. 55%+ of the 300x220 art in
     at least one dimension for every kind, usually cropped by the frame */
  var geom = { closeup: [136, 112, 162, -6], slash: [150, 108, 152, -10], shieldwall: [150, 100, 148, 0],
    sigil: [150, 110, 146, 0], beast: [126, 100, 146, 0], tower: [150, 118, 148, 0],
    comet: [172, 104, 118, 0], vortex: [150, 108, 150, 0], battlement: [150, 104, 144, 0],
    mirage: [118, 116, 142, -5], prison: [150, 110, 138, 0], briar: [158, 104, 148, 7],
    sprout: [150, 122, 140, 0], worldtree: [150, 118, 142, 0] }[tpl];
  var kind = cardKind(card);
  var cx = geom[0] + ((h % 5) - 2) * 6, cy = geom[1] + (((h >>> 3) % 3) - 1) * 7;
  var ss = geom[2] + 18 + ((h >>> 5) % 3) * 4 + (card.rarity === 'legendary' ? 8 : card.rarity === 'rare' ? 5 : 0);
  if (tpl === 'comet') s += EL(212, 62, 92, 60, '#4a2a7a', ' opacity=".18"');
  else s += cardPainterly(ctx, pal, cx, cy, card.attr === 'astral' ? ss * 0.62 : ss);
  /* shieldwall/tower backgrounds carry a central arch window: bury it under
     a big non-arch geometric plate (diamond / hexagon / offset disc, chosen
     by hash) so the arch no longer reads as the card's motif; only stained-
     glass slivers peek out at the plate edges */
  if (tpl === 'shieldwall' || tpl === 'tower') {
    var pr = ss * 0.8, plate = h % 3;
    if (plate === 0) {
      s += PG([[cx, cy - pr], [cx + pr * 0.92, cy], [cx, cy + pr], [cx - pr * 0.92, cy]],
        ctx.grad(mix(pal[2], '#5c2b1b', 0.45), '#170c08', 0.6, 1), ' stroke="' + s11GOLD + '" stroke-width="5.4" opacity=".95"');
      s += PG([[cx, cy - pr * 0.82], [cx + pr * 0.75, cy], [cx, cy + pr * 0.82], [cx - pr * 0.75, cy]],
        'none', ' stroke="' + pal[1] + '" stroke-width="2.6" stroke-dasharray="10 7" fill="none" opacity=".85"');
    } else if (plate === 1) {
      var hex = [];
      for (var hx = 0; hx < 6; hx++) { var ha = hx / 6 * Math.PI * 2 + Math.PI / 6;
        hex.push([cx + Math.cos(ha) * pr, cy + Math.sin(ha) * pr * 0.94]); }
      s += PG(hex, ctx.grad(mix(pal[2], '#4a2c1c', 0.5), '#140a06', 0.6, 1),
        ' stroke="' + s11GOLD + '" stroke-width="5.4" opacity=".95"');
      s += ringTicks(cx, cy, pr * 0.8, 18, pal[1], 9, 2.8, 0.8);
    } else {
      var dx = cx + (h % 2 ? 30 : -30);
      s += CI(dx, cy - 8, pr * 0.94, ctx.rad(mix(pal[1], s11IVORY, 0.35), mix(pal[2], '#3d1410', 0.5)),
        ' stroke="' + s11GOLD + '" stroke-width="5.4" opacity=".95"');
      s += CI(dx, cy - 8, pr * 0.76, 'none', ' stroke="' + pal[0] + '" stroke-width="3" stroke-dasharray="12 8" opacity=".9"');
    }
    s += s11Gem(ctx, cx, cy - pr, 13, GEM[h % GEM.length], 0) +
         s11Gem(ctx, cx, cy + pr, 11, GEM[(h + 4) % GEM.length], 18);
  }
  if (tpl !== 'comet') {
    s += EL(cx, cy, ss * 0.98, ss * 0.86, pal[0], ' opacity=".2"');
    s += EL(cx, cy + ss * 0.8, ss * 0.74, 14, '#000000', ' opacity=".45"');
  }
  var subjSs = kind === 'shield' ? ss * 0.6 : card.id === 'counter_oath' ? ss * 0.58 : ss;
  var subj = cardSubject(ctx, kind, cx, cy, subjSs, pal, card);
  var flip = (h % 2 === 1) && tpl !== 'comet' && kind !== 'shield' && kind !== 'fortress' && kind !== 'compass';
  if (flip) subj = '<g transform="translate(' + (2 * cx) + ' 0) scale(-1 1)">' + subj + '</g>';
  /* per-card tilt for dynamic kinds; shields/fortresses/compasses stay upright */
  var tilt = tpl !== 'comet' && /^(sword|beast|comet|flame|thorn|veil|figure|gauntlet)$/.test(kind)
    ? ((h >>> 7) % 2 ? 1 : -1) * (3 + (h >>> 9) % 6) : 0;
  if (geom[3] + tilt) subj = '<g transform="rotate(' + (geom[3] + tilt) + ' ' + cx + ' ' + cy + ')">' + subj + '</g>';
  if (kind === 'sword') s += cardCrossed(ctx, cx, cy, ss, pal);
  if (tpl === 'comet') { s += subj; }
  else {
    s += cardSubjectStack(subj, cx, cy);
    s += cardGemOrbit(ctx, card, h, cx, cy, ss);
    if (card.rarity === 'legendary' || card.rarity === 'rare') s += runeCircle(cx, cy, ss * 0.98, s11GOLDL, 0.55);
    s += s11TypeMedallion(ctx, card, pal);
  }
  s += sparkles(ctx, 8, 8, 284, 200, 10, [pal[1], '#ffffff'], 3.2);
  s += cardFrame(ctx, h);
  return ctx.svg('0 0 300 220', s, 'xMidYMid slice', specAttr('cardArt') + ' data-template="' + tpl + '"');
}
function cardArt(card) {
  card = card || {}; var pal = ATTR[card.attr] || ATTR.none;
  var ctx = new Ctx('card' + (card.id || card.name)), h = hash(card.id || card.name);
  var tpl = cardTemplate(card, h);
  if (tpl !== 'arch') return cardArtTpl(ctx, card, pal, h, tpl);
  /* Former 'arch' slot, rebuilt as six NON-arch hero compositions (diag /
     disc / rift / horizon / orbit / shardfield, chosen by hash): no arch
     panel, no skyline, no glass strip, no columns. The per-card subject
     (weapon / beast / sigil / fortress / ...) stands at ss 120-140, span
     55%+ of the art, offset and tilted per variant + hash. */
  var kind = cardKind(card); if (kind === 'gate') kind = 'fortress';
  var variant = (h >>> 4) % 6;
  var vname = ['diag', 'disc', 'rift', 'horizon', 'orbit', 'shardfield'][variant];
  var place = [[128, 112, -7], [168, 104, 0], [182, 110, 5], [150, 94, 0], [150, 110, 0], [136, 112, -4]][variant];
  var cx = place[0] + ((h % 5) - 2) * 5, cy = place[1] + (((h >>> 3) % 3) - 1) * 6;
  var ss = 150 + ((h >>> 5) % 3) * 5 + (card.rarity === 'legendary' ? 10 : card.rarity === 'rare' ? 6 : 0);
  var s = '';
  if (variant === 0) { /* diag: diagonal split field + slash band */
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#2a0d12', 0.5), '#0d0408', 0.35, 1));
    s += PG([[0, 220], [0, 118], [212, 0], [300, 0], [300, 220]],
      ctx.grad(mix(pal[0], '#701018', 0.4), dark(pal[2], 0.35), 0.7, 1), ' opacity=".9" stroke="' + INK + '" stroke-width="5"');
    s += P('M-12 198 Q140 26 312 152', 'none', ' stroke="' + pal[1] + '" stroke-width="15" fill="none" opacity=".85" stroke-linecap="round"');
    s += P('M-12 198 Q140 26 312 152', 'none', ' stroke="#ffffff" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"');
    s += s11ShardBurst(ctx, 46, 44, 44, pal[1], 9);
  } else if (variant === 1) { /* disc: huge offset celestial disc */
    s += RC(0, 0, 300, 220, ctx.rad(mix(pal[2], '#3d1020', 0.5), '#0a0308'));
    s += rays(198, 96, 108, 142, 16, pal[1], 0.5);
    s += CI(198, 96, 120, ctx.rad('#fff6da', pal[0]), ' stroke="' + INK + '" stroke-width="5" opacity=".96"');
    s += CI(198, 96, 96, 'none', ' stroke="' + dark(pal[0], 0.3) + '" stroke-width="3.4" stroke-dasharray="12 9" opacity=".9"');
    s += ringTicks(198, 96, 126, 28, s11GOLDL, 10, 3, 0.8);
    s += PG([[0, 220], [300, 220], [300, 202], [0, 206]], '#170c08', ' stroke="' + s11GOLD + '" stroke-width="3.4"');
  } else if (variant === 2) { /* rift: jagged vertical tear of light */
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#2a1230', 0.55), '#07030e', 0.35, 1));
    s += PG([[88, -6], [120, 54], [98, 104], [130, 162], [106, 226], [62, 226], [84, 158], [56, 102], [78, 48], [50, -6]],
      ctx.grad(lite(pal[1], 0.3), pal[0], 0.4, 1), ' stroke="' + INK + '" stroke-width="4.4"');
    s += PG([[88, -6], [104, 56], [88, 106], [108, 160], [92, 226], [76, 226], [90, 156], [72, 100], [84, 46], [68, -6]],
      '#ffffff', ' opacity=".55"');
    s += s11ShardBurst(ctx, 40, 70, 40, pal[1], 9) + s11ShardBurst(ctx, 262, 170, 44, pal[0], 9);
    s += crystalCluster(ctx, 36, 210, 30, pal[0]) + crystalCluster(ctx, 268, 212, 26, pal[1]);
  } else if (variant === 3) { /* horizon: low terrain, sun disc behind subject */
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#5c2b1b', 0.5), '#170c08', 0.35, 1));
    s += rays(150, 198, 104, 146, 18, pal[1], 0.55);
    s += CI(150, 198, 116, ctx.rad('#fff6da', pal[0]), ' stroke="' + INK + '" stroke-width="5" opacity=".96"');
    s += PG([[0, 220], [0, 180], [72, 158], [142, 184], [222, 160], [300, 186], [300, 220]],
      ctx.grad('#3d241a', '#12060a', 0.5, 1), ' stroke="' + INK + '" stroke-width="4.4"');
    s += P('M-6 206 Q76 190 150 202 Q226 214 306 198', 'none',
      ' stroke="' + s11GOLD + '" stroke-width="4" fill="none" opacity=".8" stroke-dasharray="12 8" stroke-linecap="round"');
  } else if (variant === 4) { /* orbit: tilted rings + faceted gem ring */
    s += RC(0, 0, 300, 220, ctx.rad(mix(pal[2], '#38182c', 0.5), '#0d0408'));
    for (var ob = 0; ob < 3; ob++)
      s += EL(150, 110, 140 - ob * 24, 54 - ob * 9, 'none',
        ' stroke="' + [pal[0], pal[1], s11GOLDL][ob] + '" stroke-width="' + (6 - ob) +
        '" opacity=".9" transform="rotate(' + (-18 + ob * 15) + ' 150 110)"');
    s += s11GemRing(ctx, 150, 110, 120, 7, 12) + runeCircle(150, 110, 94, pal[1], 0.8);
  } else { /* shardfield: faceted crystal field, top facet band */
    s += RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#241019', 0.5), '#0a0308', 0.35, 1));
    for (var fb = 0; fb < 6; fb++)
      s += PG([[fb * 52 - 6, 0], [fb * 52 + 26, 34 + (fb % 3) * 12], [fb * 52 + 52, 0]],
        GEM[(fb * 3 + (h % 5)) % GEM.length], ' opacity=".8" stroke="' + INK + '" stroke-width="2.2"');
    s += crystal(ctx, 42, 224, 88, pal[0], -12) + crystal(ctx, 98, 226, 56, pal[1], 10) +
         crystal(ctx, 264, 224, 80, GEM[h % GEM.length], 14) + crystal(ctx, 214, 226, 50, pal[0], -9);
    s += s11ShardBurst(ctx, 150, 60, 62, pal[1], 12);
  }
  /* seeded constellation: every card id keeps its own star pattern */
  var cpts = [], cr = RNG('const' + (card.id || card.name));
  for (var ci2 = 0; ci2 < 6; ci2++) cpts.push([16 + cr() * 268, 12 + cr() * 84]);
  for (var cj = 0; cj < 5; cj++) s += LN(cpts[cj][0], cpts[cj][1], cpts[cj + 1][0], cpts[cj + 1][1], s11GOLDL, 1.5, 0.5);
  cpts.forEach(function (pt, pi) { s += ST(pt[0], pt[1], pi % 2 ? 5 : 7.5, pi % 2 ? '#ffffff' : s11GOLDL, 0.9); });
  /* attribute celestial mark in the corner away from the subject */
  var discX = cx < 150 ? 262 : 38, discY = 40;
  if (card.attr === 'solar') s += rays(discX, discY, 20, 36, 12, s11GOLDL, 0.9) + CI(discX, discY, 21, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"');
  else if (card.attr === 'lunar') s += s11Phase(ctx, discX, discY, 21, pal[0], h % 5);
  else if (card.attr === 'void') s += CI(discX, discY, 19, ctx.rad('#3d1c2c', '#0b0306'), ' stroke="' + s11VIOLET + '" stroke-width="3.2"') + EL(discX, discY, 34, 11, 'none', ' stroke="' + s11VIOLET + '" stroke-width="3.6" transform="rotate(-18 ' + discX + ' ' + discY + ')"');
  else if (card.attr === 'nature') s += CI(discX, discY, 20, ctx.rad('#e8e4c8', '#1f7a4c'), ' stroke="' + INK + '" stroke-width="3"') + leaf(discX, discY, 15, s11EMERALD, 24);
  else if (card.attr === 'wild') s += s11GemRing(ctx, discX, discY, 24, 5, 9) + CI(discX, discY, 8, '#fff6da', ' stroke="' + s11GOLD + '" stroke-width="2.4"');
  else s += ST(discX, discY, 25, '#fff6da', 0.98) + CI(discX, discY, 9, s11GOLDL, ' stroke="' + INK + '" stroke-width="2.2"');
  /* per-card signature motif behind the subject */
  s += '<g opacity=".78">' + s11CardMotif(ctx, card, pal) + '</g>';
  s += cardPainterly(ctx, pal, cx, cy, ss);
  s += EL(cx, cy, ss * 0.98, ss * 0.86, pal[0], ' opacity=".18"');
  s += EL(cx, cy + ss * 0.8, ss * 0.74, 14, '#000000', ' opacity=".45"');
  var subj = cardSubject(ctx, kind, cx, cy, ss, pal, card);
  var flip = (h % 2 === 1) && kind !== 'shield' && kind !== 'fortress' && kind !== 'compass';
  if (flip) subj = '<g transform="translate(' + (2 * cx) + ' 0) scale(-1 1)">' + subj + '</g>';
  var tilt = /^(sword|beast|comet|flame|thorn|veil|figure|gauntlet)$/.test(kind)
    ? ((h >>> 7) % 2 ? 1 : -1) * (3 + (h >>> 9) % 6) : 0;
  if (place[2] + tilt) subj = '<g transform="rotate(' + (place[2] + tilt) + ' ' + cx + ' ' + cy + ')">' + subj + '</g>';
  if (kind === 'sword') s += cardCrossed(ctx, cx, cy, ss, pal);
  s += cardSubjectStack(subj, cx, cy);
  s += cardGemOrbit(ctx, card, h, cx, cy, ss);
  if (card.rarity === 'legendary' || card.rarity === 'rare') s += runeCircle(cx, cy, ss * 0.98, s11GOLDL, 0.55);
  if (card.attr === 'wild') { var wc = [s11GOLDL, s11IVORY, s11VIOLET, s11EMERALD, s11RUBY];
    for (var wi = 0; wi < 5; wi++) s += s11Gem(ctx, cx + Math.cos(wi / 5 * Math.PI * 2 - 1.57) * 122,
      cy + Math.sin(wi / 5 * Math.PI * 2 - 1.57) * 92, 12, wc[wi], wi * 30); }
  s += s11TypeMedallion(ctx, card, pal);
  s += sparkles(ctx, 8, 8, 284, 200, 14, [pal[1], '#ffffff', s11GOLDL], 3.4);
  s += cardFrame(ctx, h);
  return ctx.svg('0 0 300 220', s, 'xMidYMid slice', specAttr('cardArt') + ' data-template="' + vname + '"');
}
/* ---------- relics & potions ---------- */
function relicObject(ctx, t, cx, cy, s, c, accent) {
  if (!ctx.s11r) {
    ctx.s11r = 1;
    var s11main = relicObject(ctx, t, cx, cy, s, c, accent);
    ctx.s11r = 0;
    return s11main +
      s11Gem(ctx, cx + s * 0.66, cy - s * 0.64, s * 0.17, s11EMERALD, 14) +
      ST(cx - s * 0.58, cy - s * 0.5, s * 0.16, '#ffffff', 0.92);
  }
  if (/crown/.test(t)) return crownArt(ctx, cx, cy, s * 1.6, c, ['#e05a6b', '#d9c49a', '#62b879'], /broken/.test(t));
  if (/sword|blade|dagger/.test(t)) return sword(ctx, cx, cy + s * 0.62, s * 1.5, 24, '#faf8f3', c);
  if (/shield|aegis|armor/.test(t)) return shieldArt(ctx, cx - s * 0.44, cy - s * 0.6, s * 0.88, s * 1.24, dark(c, 0.1), c, /moon|crescent/.test(t) ? 'moon' : 'sun');
  if (/seed|sprout|flower|leaf|branch|thorn/.test(t)) return EL(cx, cy, s * 0.38, s * 0.56, ctx.rad('#ffffff', dark(c, 0.2)), ' stroke="' + INK + '" stroke-width="3"') + branch(ctx, cx, cy - s * 0.48, s * 0.6, -24, '#3d2a18', c) + branch(ctx, cx, cy - s * 0.48, s * 0.6, 24, '#3d2a18', c);
  if (/heart/.test(t)) return cardSubject(ctx, 'heart', cx, cy, s * 0.82, [c, lite(c, 0.55), '#2a0d16'], {});
  if (/clock|gear|hourglass|time/.test(t)) return gear(ctx, cx, cy, s * 0.62, c, 11) + LN(cx, cy, cx, cy - s * 0.44, INK, 4) + LN(cx, cy, cx + s * 0.32, cy + s * 0.18, INK, 4);
  if (/eye/.test(t)) return cardSubject(ctx, 'eye', cx, cy, s * 0.85, [c, lite(c, 0.55), '#290f17'], {});
  if (/flame|ember|fire/.test(t)) return flame(cx, cy + s * 0.5, s * 1.25, dark(c, 0.05), lite(c, 0.65)) + RC(cx - s * 0.4, cy + s * 0.42, s * 0.8, s * 0.18, dark(accent, 0.3), ' rx="4" stroke="' + INK + '" stroke-width="2"');
  if (/book|library|scroll|page/.test(t)) return bookArt(ctx, cx, cy, s * 1.35, dark(c, 0.12), c, /open|library/.test(t));
  if (/key/.test(t)) return CI(cx - s * 0.34, cy - s * 0.3, s * 0.3, 'none', ' stroke="' + c + '" stroke-width="8"') + LN(cx - s * 0.14, cy - s * 0.1, cx + s * 0.52, cy + s * 0.56, c, 9) + LN(cx + s * 0.3, cy + s * 0.34, cx + s * 0.52, cy + s * 0.2, c, 8) + LN(cx + s * 0.48, cy + s * 0.52, cx + s * 0.68, cy + s * 0.38, c, 8);
  if (/scale|balance/.test(t)) return LN(cx, cy - s * 0.62, cx, cy + s * 0.5, c, 6) + LN(cx - s * 0.66, cy - s * 0.42, cx + s * 0.66, cy - s * 0.42, c, 5) + P('M' + (cx - s * 0.92) + ' ' + (cy + s * 0.08) + ' Q' + (cx - s * 0.66) + ' ' + (cy + s * 0.34) + ' ' + (cx - s * 0.4) + ' ' + (cy + s * 0.08) + 'Z', ctx.grad(lite(c, 0.45), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.4"') + P('M' + (cx + s * 0.4) + ' ' + (cy + s * 0.08) + ' Q' + (cx + s * 0.66) + ' ' + (cy + s * 0.34) + ' ' + (cx + s * 0.92) + ' ' + (cy + s * 0.08) + 'Z', ctx.grad(lite(c, 0.45), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.4"') + chain(cx - s * 0.66, cy - s * 0.42, cx - s * 0.88, cy + s * 0.06, 2, c) + chain(cx + s * 0.66, cy - s * 0.42, cx + s * 0.88, cy + s * 0.06, 2, c) + CI(cx, cy - s * 0.66, s * 0.13, lite(c, 0.55), ' stroke="' + INK + '" stroke-width="2.2"');
  if (/banner|flag|spear/.test(t)) return bannerArt(ctx, cx - s * 0.34, cy - s * 0.72, s * 0.68, s * 1.44, dark(c, 0.15), c);
  if (/halo|ring|circle/.test(t)) return haloRays(cx, cy, s * 0.78, c, 14) + CI(cx, cy, s * 0.3, ctx.rad('#ffffff', c), ' stroke="' + INK + '" stroke-width="2.6"');
  if (/throne|steps|ascension/.test(t)) return RC(cx - s * 0.44, cy - s * 0.66, s * 0.88, s * 0.92, ctx.grad(lite(c, 0.4), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8" rx="7"') + crownArt(ctx, cx, cy - s * 0.42, s * 0.72, c, ['#e05a6b', '#d9c49a', '#62b879'], false) + RC(cx - s * 0.62, cy + s * 0.34, s * 1.24, s * 0.18, dark(c, 0.3), ' stroke="' + INK + '" stroke-width="2.2"');
  if (/gate|door/.test(t)) return cardSubject(ctx, 'gate', cx, cy, s * 0.85, [c, lite(c, 0.55), '#290f17'], {});
  if (/mask/.test(t)) return headArt(ctx, cx, cy, s * 0.72, 'mask', lite(c, 0.4), c, lite(c, 0.65));
  if (/wing|feather/.test(t)) return wing(ctx, cx - s * 0.1, cy + s * 0.3, s * 0.95, 1, lite(c, 0.35), dark(c, 0.15));
  if (/moon|crescent/.test(t)) return cardSubject(ctx, 'moon', cx, cy, s * 0.85, [c, lite(c, 0.55), '#290f17'], {});
  if (/sun|star|eclipse|meteor/.test(t)) return cardSubject(ctx, /meteor/.test(t) ? 'comet' : 'sun', cx, cy, s * 0.85, [c, lite(c, 0.6), '#2a1c10'], {});
  if (/skull/.test(t)) return headArt(ctx, cx, cy, s * 0.72, 'skull', c, accent, lite(c, 0.65));
  if (/card/.test(t)) { var out = ''; for (var i = -1; i <= 1; i++) out += '<g transform="translate(' + (cx + i * s * 0.34) + ' ' + cy + ') rotate(' + i * 16 + ')">' + RC(-s * 0.3, -s * 0.46, s * 0.6, s * 0.92, ctx.grad(lite(c, 0.4), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="6"') + ST(0, -s * 0.08, s * 0.2, lite(c, 0.65), 0.95) + '</g>'; return out; }
  if (/anvil|hammer/.test(t)) return PG([[cx - s * 0.72, cy - s * 0.24], [cx + s * 0.72, cy - s * 0.24], [cx + s * 0.34, cy + s * 0.08], [cx + s * 0.4, cy + s * 0.52], [cx - s * 0.4, cy + s * 0.52], [cx - s * 0.34, cy + s * 0.08]], ctx.grad(lite(c, 0.45), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + flame(cx, cy - s * 0.44, s * 0.55, '#f08c2e', '#fff3c4');
  if (/compass|map/.test(t)) return cardSubject(ctx, 'compass', cx, cy, s * 0.85, [c, lite(c, 0.55), '#241c10'], {});
  if (/prism|crystal|gem|shard|orb|vessel|bottle/.test(t)) return crystalCluster(ctx, cx, cy + s * 0.14, s * 0.72, c) + runeCircle(cx, cy, s * 0.82, c, 0.65);
  return crystalCluster(ctx, cx, cy + s * 0.14, s * 0.72, c) + ST(cx, cy - s * 0.5, s * 0.22, lite(c, 0.65), 0.95);
}
var RELIC_COLORS = ['#d9a84f', '#d9c49a', '#9864bd', '#62b879', '#e05a6b', '#c69a50', '#62b879', '#d98a94'];
/* every one of the 28 relics gets its own silhouette, keyed by id */
function relicById(ctx, id, c) {
  var s = '';
  switch (id) {
    case 'sunstone': return rays(50, 50, 24, 42, 12, c, 0.95) + CI(50, 50, 25, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"') + PG([[50, 32], [64, 50], [50, 68], [36, 50]], '#f09030', ' stroke="' + INK + '" stroke-width="2.4"');
    case 'war_banner': return LN(38, 12, 38, 90, '#5a3d24', 6) + PG([[38, 14], [84, 26], [38, 44]], ctx.grad('#b03030', '#6d1420', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[38, 44], [76, 54], [38, 70]], ctx.grad('#e0453a', '#7d1a26', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[38, 4], [46, 16], [30, 16]], '#ffd97a', ' stroke="' + INK + '" stroke-width="2"');
    case 'meteor_core': return CI(50, 52, 30, ctx.rad('#5a4636', '#140c08'), ' stroke="' + INK + '" stroke-width="3"') + CI(50, 52, 16, ctx.rad('#fff3c4', '#e05a2e'), ' stroke="' + INK + '" stroke-width="2.4"') + P('M28 34 L44 48 M72 30 L58 46 M30 72 L46 60', 'none', ' stroke="#f08c2e" stroke-width="3.4" fill="none" stroke-linecap="round"') + flame(50, 26, 20, '#f08c2e', '#ffe9a8');
    case 'blade_of_dawn': return sword(ctx, 50, 84, 72, 18, '#ffffff', '#f09030') + rays(50, 30, 10, 24, 10, '#f09030', 0.9) + CI(50, 30, 11, ctx.rad('#fff6da', '#d9a84f'), ' stroke="' + INK + '" stroke-width="2.2"');
    case 'ancient_buckler': return CI(50, 50, 34, ctx.grad('#d2c5ae', '#724c52', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(50, 50, 24, 'none', ' stroke="' + c + '" stroke-width="4"') + CI(50, 50, 12, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2.6"') + P('M34 32 L46 46 M68 66 L56 54', 'none', ' stroke="#472831" stroke-width="3" fill="none"');
    case 'moonplate': return shieldArt(ctx, 22, 14, 56, 74, '#d1b686', '#f4e8c8', 'moon') + P('M66 22 A26 26 0 1 0 66 74 A20 20 0 1 1 66 22Z', '#f7edd2', ' opacity=".9"');
    case 'protective_halo': return haloRays(50, 50, 44, '#ffd97a', 16) + EL(50, 50, 34, 15, 'none', ' stroke="#ffd97a" stroke-width="8"') + EL(50, 50, 34, 15, 'none', ' stroke="#fff6da" stroke-width="3"') + P('M74 40 L84 30', 'none', ' stroke="#1b0a0f" stroke-width="7" fill="none"');
    case 'thorn_ring': s = CI(50, 54, 26, 'none', ' stroke="#3d2a18" stroke-width="10"'); for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; s += PG([[50 + Math.cos(a) * 28, 54 + Math.sin(a) * 28], [50 + Math.cos(a + 0.18) * 42, 54 + Math.sin(a + 0.18) * 42], [50 + Math.cos(a + 0.36) * 28, 54 + Math.sin(a + 0.36) * 28]], '#62b879', ' stroke="' + INK + '" stroke-width="1.8"'); } return s + CI(50, 24, 9, ctx.rad('#e8e4c8', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.2"');
    case 'star_clock': return gear(ctx, 50, 50, 38, c, 12) + CI(50, 50, 27, ctx.rad('#fff6da', '#c9a24d'), ' stroke="' + INK + '" stroke-width="3"') + LN(50, 50, 50, 30, INK, 4.4) + LN(50, 50, 66, 58, INK, 4.4) + ST(50, 50, 7, '#e05a6b');
    case 'ancient_quill': return P('M74 12 Q40 22 30 62 Q26 80 18 90 Q34 84 52 66 Q78 40 74 12Z', ctx.grad('#ffffff', '#e2d1b4', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + P('M70 18 Q46 44 24 84', 'none', ' stroke="' + c + '" stroke-width="3.4" fill="none"') + sparkles(ctx, 14, 10, 72, 72, 10, ['#ffd97a', '#ffffff'], 3.4);
    case 'astral_gem': return crystal(ctx, 50, 84, 52, '#b98fd4', 0) + crystal(ctx, 30, 84, 30, '#d9c49a', -18) + crystal(ctx, 70, 84, 30, '#d98a94', 18) + RC(24, 84, 52, 8, ctx.grad('#c9a24d', '#6d4c26', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" rx="3"');
    case 'arcane_engine': return gear(ctx, 38, 40, 24, '#c8b38f', 10) + gear(ctx, 66, 64, 20, '#c9a24d', 9) + CI(50, 52, 13, ctx.rad('#ffffff', '#bb5768'), ' stroke="' + INK + '" stroke-width="2.6"') + sparkles(ctx, 12, 8, 76, 76, 8, ['#e2d1b4', '#ffffff'], 3.2);
    case 'solar_crown': return rays(50, 46, 26, 44, 12, '#f09030', 0.9) + crownArt(ctx, 50, 44, 72, '#d9a84f', ['#e05a6b', '#d9c49a', '#62b879'], false);
    case 'echo_lens': return CI(38, 50, 26, '#f4e3bb', ' opacity=".55" stroke="#d9c49a" stroke-width="4"') + CI(62, 50, 26, '#e4d7ee', ' opacity=".55" stroke="#9864bd" stroke-width="4"') + P('M62 30 A24 24 0 1 0 62 70 A19 19 0 1 1 62 30Z', '#ffffff', ' opacity=".85"');
    case 'entropy_vessel': return potionBottle(ctx, 50, 54, 54, 78, '#945bbc', 1) + PG([[26, 26], [40, 38], [24, 44]], '#421623', ' stroke="#b98fd4" stroke-width="2"') + PG([[76, 22], [64, 38], [80, 44]], '#421623', ' stroke="#b98fd4" stroke-width="2"');
    case 'seed_amulet': return chain(24, 16, 76, 16, 26, '#c9a24d') + EL(50, 62, 19, 27, ctx.rad('#e8e4c8', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="3"') + branch(ctx, 50, 44, 30, -14, '#3d2a18', '#62b879') + branch(ctx, 50, 44, 30, 16, '#3d2a18', '#67c98d');
    case 'golden_coin': return CI(50, 50, 36, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="3.6"') + CI(50, 50, 28, 'none', ' stroke="#8a5a24" stroke-width="3"') + PG([[34, 66], [34, 42], [44, 52], [50, 36], [56, 52], [66, 42], [66, 66]], '#c9962e', ' stroke="' + INK + '" stroke-width="2.4"');
    case 'merchant_badge': return PG([[50, 8], [84, 30], [76, 74], [50, 92], [24, 74], [16, 30]], ctx.grad('#d8a24d', '#7d4c1e', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + relicObject(ctx, 'scale', 50, 52, 26, '#fff3c4', c);
    case 'campfire_ember': return potionBottle(ctx, 50, 56, 50, 74, '#e98a4d', 0) + flame(50, 66, 34, '#e05a2e', '#ffe9a8');
    case 'shattered_throne': return RC(30, 30, 40, 44, ctx.grad('#c9a24d', '#5a3d24', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + PG([[30, 32], [50, 10], [70, 32]], ctx.grad('#c69a50', '#80552c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"') + RC(24, 72, 52, 10, '#7d2430', ' stroke="' + INK + '" stroke-width="2.4"') + PG([[18, 20], [28, 34], [14, 40]], '#ffd97a') + PG([[84, 16], [74, 32], [88, 38]], '#ffd97a') + P('M50 34 L42 52 L56 62 L46 76', 'none', ' stroke="#140c08" stroke-width="3.4" fill="none"');
    case 'silent_moon': return CI(50, 50, 34, ctx.rad('#ffffff', '#cbb586'), ' stroke="' + INK + '" stroke-width="3.2"') + CI(38, 40, 8, '#decba9') + CI(62, 62, 10, '#d2bb93') + RC(22, 44, 56, 13, '#290f17', ' stroke="' + c + '" stroke-width="2.4" rx="6"') + ST(50, 50, 6, '#ffffff', 0.95);
    case 'broken_sun': return rays(50, 50, 26, 44, 12, '#d9a84f', 0.9) + CI(50, 50, 27, ctx.rad('#fff6da', '#c96a1e'), ' stroke="' + INK + '" stroke-width="3.2"') + P('M50 24 L42 44 L58 54 L46 76', 'none', ' stroke="#3d1c08" stroke-width="4.4" fill="none" stroke-linejoin="round"');
    case 'infinite_compass': return CI(50, 50, 36, ctx.grad('#e9dcc0', '#a8895a', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + ringTicks(50, 50, 30, 12, '#5a4630', 6, 2.6, 0.95) + PG([[50, 18], [58, 50], [50, 82], [42, 50]], '#b03030', ' stroke="' + INK + '" stroke-width="2"') + PG([[18, 50], [50, 42], [82, 50], [50, 58]], '#b64c5e', ' stroke="' + INK + '" stroke-width="2"') + CI(50, 50, 7, '#ffd97a', ' stroke="' + INK + '" stroke-width="2.2"');
    case 'requiem_orb': s = CI(50, 50, 27, ctx.rad('#ffffff', '#b85a6a'), ' stroke="' + INK + '" stroke-width="3"'); ['#d9a84f', '#d9c49a', '#9864bd', '#62b879', '#e05a6b'].forEach(function (cc, i) { var a = i / 5 * Math.PI * 2 - 1.2; s += CI(50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38, 8, cc, ' stroke="' + INK + '" stroke-width="2"'); }); return s + ST(50, 50, 13, '#ffffff', 0.95);
    case 'crown_of_dawn': return crownArt(ctx, 50, 42, 76, '#d9a84f', ['#f09030', '#e05a6b', '#d9c49a'], true) + rays(50, 74, 12, 26, 9, '#f09030', 0.9) + CI(50, 74, 12, ctx.rad('#fff6da', '#d9a84f'), ' stroke="' + INK + '" stroke-width="2.4"');
    case 'moonthread_prism': return P('M34 16 A36 36 0 1 0 34 84 A28 28 0 1 1 34 16Z', ctx.grad('#ffffff', '#d1b686', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + crystal(ctx, 64, 78, 40, '#d9c49a', 8) + chain(30, 22, 66, 40, 10, '#f4e3bb');
    case 'heart_of_abyss': return cardSubject(ctx, 'heart', 50, 52, 34, ['#9864bd', '#e4d7ee', '#310e19'], {}) + chain(18, 30, 82, 70, 6, '#6e3a43') + chain(82, 30, 18, 70, 6, '#6e3a43') + CI(50, 52, 10, ctx.rad('#ffffff', '#945bbc'));
    case 'seed_of_eternity': return EL(50, 58, 24, 34, ctx.rad('#e8e4c8', '#1f7a4c'), ' stroke="' + INK + '" stroke-width="3.4"') + branch(ctx, 50, 34, 44, -20, '#3d2a18', '#62b879') + branch(ctx, 50, 34, 44, 22, '#3d2a18', '#67c98d') + P('M38 44 Q50 58 62 44 M38 66 Q50 80 62 66', 'none', ' stroke="#ffd97a" stroke-width="3" fill="none"');
    default: return null;
  }
}
function relicIcon(relic) {
  relic = relic || {}; var ctx = new Ctx('relic' + (relic.id || relic.icon));
  var h = hash(relic.id || relic.icon), c = RELIC_COLORS[h % RELIC_COLORS.length];
  var plate = h % 4, s = '';
  var platePath = plate === 0 ? null
    : plate === 1 ? 'M50 4 L88 20 L88 52 Q88 82 50 96 Q12 82 12 52 L12 20Z'
    : plate === 2 ? 'M50 3 L92 28 L92 72 L50 97 L8 72 L8 28Z'
    : 'M18 96 L18 38 Q18 6 50 6 Q82 6 82 38 L82 96Z';
  /* ivory plate with wide molten-gold border: ivory/gold share up, wine down */
  var ivoryFill = ctx.rad('#fff6da', mix(s11IVORY, c, 0.42));
  var insetFill = ctx.rad(mix(c, '#4a2a1c', 0.5), '#1d0f0a');
  if (platePath) {
    s += P(platePath, ivoryFill, ' stroke="' + s11GOLD + '" stroke-width="5.6" stroke-linejoin="round"');
    s += '<g transform="translate(50 50) scale(.82) translate(-50 -50)">' + P(platePath, insetFill, ' stroke="' + s11GOLDL + '" stroke-width="3.4" stroke-linejoin="round"') + '</g>';
  } else {
    s += CI(50, 50, 47, ivoryFill, ' stroke="' + s11GOLD + '" stroke-width="5.6"');
    s += CI(50, 50, 38.5, insetFill, ' stroke="' + s11GOLDL + '" stroke-width="3"');
  }
  s += rays(50, 50, 30, 37, 16, s11GOLDL, 0.42);
  s += s11GemRing(ctx, 50, 50, 43.5, 8, 5.2);
  /* pedestal shadow + object with cast-shadow thickness copy */
  s += EL(50, 88, 30, 6.5, '#000000', ' opacity=".5"') + EL(50, 86.5, 24, 4.6, s11GOLD, ' opacity=".55"');
  var obj = relicById(ctx, relic.id, c);
  if (!obj) obj = relicObject(ctx, String(relic.icon || relic.id || '').toLowerCase(), 50, 52, 34, c, '#c69a50');
  s += obj;
  /* per-relic faceted jewel accent */
  var jewel = { sunstone: [50, 50, s11RUBY], blade_of_dawn: [50, 30, s11GOLDL], solar_crown: [50, 58, s11RUBY],
    crown_of_dawn: [50, 74, s11GOLDL], astral_gem: [50, 34, s11VIOLET], requiem_orb: [50, 50, s11EMERALD],
    heart_of_abyss: [50, 52, s11VIOLET], seed_of_eternity: [50, 58, s11EMERALD], golden_coin: [50, 50, s11RUBY],
    infinite_compass: [50, 50, s11EMERALD], moonthread_prism: [64, 46, s11VIOLET], star_clock: [50, 50, s11RUBY],
    thorn_ring: [50, 24, s11EMERALD], protective_halo: [50, 50, s11GOLDL], silent_moon: [50, 50, s11VIOLET],
    broken_sun: [50, 50, s11RUBY], echo_lens: [50, 50, s11EMERALD], entropy_vessel: [50, 54, s11VIOLET],
    campfire_ember: [50, 60, s11RUBY], seed_amulet: [50, 62, s11EMERALD], merchant_badge: [50, 26, s11EMERALD],
    shattered_throne: [50, 52, s11VIOLET], arcane_engine: [50, 52, s11RUBY], ancient_quill: [66, 26, s11GOLDL],
    war_banner: [46, 30, s11GOLDL], meteor_core: [50, 52, s11RUBY], ancient_buckler: [50, 50, s11EMERALD],
    moonplate: [50, 44, s11VIOLET] }[relic.id];
  if (jewel) s += s11Gem(ctx, jewel[0], jewel[1], 8.5, jewel[2], 0);
  /* material gloss sweep + sparkles */
  s += PG([[22, 88], [52, 10], [68, 10], [40, 88]], '#ffffff', ' opacity=".13"');
  s += sparkles(ctx, 10, 8, 80, 80, 7, [s11GOLDL, '#ffffff', s11EMERALD], 3);
  return ctx.svg('0 0 100 100', s, null, specAttr('relic'));
}
/* Round 23 B: one bottle silhouette, stopper and contents per potion
   (A-302..A-307) -- never one bottle recoloured. Glass reads through a
   bright left refraction streak, a visible liquid surface, a thick base
   band and bubbles; the contents emblem sits inside the liquid. */
function potionGlass(ctx, body, color, liquidY, liquidW) {
  var s = P(body, ctx.grad(lite(color, 0.42), dark(color, 0.42), 0.75, 1),
    ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
  s += EL(40, liquidY, liquidW, 4.6, lite(color, 0.55), ' opacity=".85"');
  var hx = 40 - liquidW * 0.92, rx2 = 40 + liquidW * 0.95;
  s += P('M' + f(hx) + ' ' + (liquidY + 6) + ' Q' + f(hx - 3) + ' 72 ' + f(hx + 2) + ' 90', 'none',
    ' stroke="#ffffff" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".55"');
  s += P('M' + f(rx2) + ' ' + (liquidY + 4) + ' Q' + f(rx2 + 3) + ' 70 ' + f(rx2 - 2) + ' 88', 'none',
    ' stroke="' + lite(color, 0.7) + '" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"');
  for (var i = 0; i < 5; i++)
    s += CI(40 + ((i % 3) - 1) * liquidW * 0.55, 84 - Math.floor(i / 3) * 13 - (i % 2) * 4, 2 + (i % 2) * 1.3, '#ffffff', ' opacity=".7"');
  return s;
}
function potionCork(kind) {
  if (kind === 'metal') return RC(29, 8, 22, 13, '#8a7a72', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
    + LN(33, 10, 33, 19, '#f0e4cc', 2.4, 0.8) + LN(40, 10, 40, 19, '#5d4c42', 2.2, 0.8) + LN(47, 10, 47, 19, '#f0e4cc', 2.4, 0.8);
  if (kind === 'crystal') return PG([[40, 2], [50, 14], [45, 24], [35, 24], [30, 14]], '#d6c0e5',
    ' stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"') + LN(40, 4, 40, 22, '#ffffff', 2, 0.85);
  if (kind === 'gold') return RC(28, 9, 24, 12, '#c69a50', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
    + ST(40, 15, 4.6, '#fff3c4', 0.95) + LN(30, 11, 50, 11, '#f4ce83', 2, 0.9);
  if (kind === 'darklid') return RC(24, 10, 32, 11, '#2c1a20', ' stroke="#9864bd" stroke-width="2.4" rx="3"')
    + LN(28, 15.5, 52, 15.5, '#9864bd', 2, 0.85);
  return RC(31, 7, 18, 15, '#c8a06a', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
    + LN(35, 9, 35, 20, '#8a6a42', 2.2, 0.85) + LN(41, 9, 41, 20, '#8a6a42', 2.2, 0.85) + LN(46, 9, 46, 20, '#8a6a42', 2.2, 0.85);
}
function potionById(ctx, id, color) {
  var s = '';
  switch (id) {
    case 'healing_elixir': /* round belly, wood cork, white rune heart */
      s += potionGlass(ctx, 'M31 22 L49 22 L49 34 Q66 44 66 66 Q66 94 40 94 Q14 94 14 66 Q14 44 31 34Z', color, 46, 17);
      s += P('M40 80 Q24 66 28 54 Q31 45 40 52 Q49 45 52 54 Q56 66 40 80Z', '#fff6da', ' stroke="' + INK + '" stroke-width="2.2"');
      s += LN(40, 58, 40, 72, '#d94d58', 4) + LN(33, 65, 47, 65, '#d94d58', 4);
      s += potionCork('cork') + chain(31, 30, 58, 44, 7, '#c8a86a');
      break;
    case 'energy_tonic': /* slender tube, metal cap, trapped lightning */
      s += potionGlass(ctx, 'M29 20 L51 20 L51 86 Q51 95 40 95 Q29 95 29 86Z', color, 34, 10);
      s += PG([[43, 40], [33, 62], [40, 62], [36, 84], [50, 56], [42, 56], [48, 40]], '#fff3c4',
        ' stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"');
      s += RC(27, 8, 26, 13, '#8a7a72', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
        + LN(32, 10, 32, 19, '#f0e4cc', 2.4, 0.85) + LN(40, 10, 40, 19, '#5d4c42', 2.2, 0.85) + LN(48, 10, 48, 19, '#f0e4cc', 2.4, 0.85);
      s += LN(29, 30, 51, 30, '#c69a50', 3.4) + LN(29, 90, 51, 90, dark(color, 0.45), 3.4);
      break;
    case 'shield_potion': /* hexagonal bottle in a silver shield frame */
      s += potionGlass(ctx, 'M40 24 L62 38 L62 72 L40 94 L18 72 L18 38Z', color, 44, 15);
      s += P('M40 36 L56 44 L56 64 Q56 80 40 88 Q24 80 24 64 L24 44Z', 'none',
        ' stroke="#e9dcc0" stroke-width="4.4" fill="none" stroke-linejoin="round"');
      s += ST(40, 62, 10, '#f4ce83', 0.95) + CI(40, 62, 4, '#fff6da');
      s += potionCork('metal') + LN(18, 38, 62, 38, '#b6a38d', 3, 0.9);
      break;
    case 'moonwater': /* crescent bottle, flowing moonlight waves */
      s += P('M58 18 A42 42 0 1 0 58 94 A33 33 0 1 1 58 18Z',
        ctx.grad(lite(color, 0.45), dark(color, 0.4), 0.7, 1),
        ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
      for (var wv = 0; wv < 3; wv++)
        s += P('M16 ' + (58 + wv * 13) + ' Q28 ' + (48 + wv * 13) + ' 40 ' + (58 + wv * 13) + ' T64 ' + (58 + wv * 13),
          'none', ' stroke="#fff6da" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"');
      s += ST(30, 36, 7, '#ffffff', 0.95) + ST(46, 28, 5, '#f4ce83', 0.9);
      s += P('M22 34 Q16 58 24 82', 'none', ' stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"');
      s += potionCork('crystal');
      break;
    case 'fire_flask': /* round flask, flame dancing inside */
      s += potionGlass(ctx, 'M32 22 L48 22 L48 36 Q64 46 64 68 Q64 94 40 94 Q16 94 16 68 Q16 46 32 36Z', color, 48, 16);
      s += flame(40, 84, 44, '#e05a2e', '#ffe9a8') + flame(30, 86, 24, '#f08c2e', '#fff3c4') + flame(51, 86, 20, '#d94d58', '#ffe9a8');
      s += potionCork('cork') + chain(32, 30, 60, 48, 8, '#8a7a72') + CI(61, 49, 4.6, '#f08c2e', ' stroke="' + INK + '" stroke-width="1.6"');
      break;
    case 'stardust_flask': /* wide-mouth round bottle, floating tiny stars */
      s += potionGlass(ctx, 'M24 26 L56 26 Q68 44 68 66 Q68 94 40 94 Q12 94 12 66 Q12 44 24 26Z', color, 40, 19);
      [[28, 58, 7], [46, 50, 5.4], [54, 72, 6.4], [34, 78, 5], [44, 84, 4.2]].forEach(function (p) {
        s += ST(p[0], p[1], p[2], '#fff6da', 0.96) + CI(p[0], p[1], 1.8, '#f4ce83');
      });
      s += RC(22, 15, 36, 12, '#c69a50', ' stroke="' + INK + '" stroke-width="2.2" rx="4"')
        + LN(25, 18, 55, 18, '#f4ce83', 2.2, 0.9) + ST(40, 21, 4, '#fff3c4', 0.95);
      break;
    case 'resolve_extract': /* angular shoulders, sun emblem, gold cap */
      s += potionGlass(ctx, 'M30 22 L50 22 L62 40 L62 88 Q62 95 54 95 L26 95 Q18 95 18 88 L18 40Z', color, 46, 15);
      s += rays(40, 66, 11, 20, 10, '#f4ce83', 0.95) + CI(40, 66, 11, ctx.rad('#fff6da', '#d97b26'),
        ' stroke="' + INK + '" stroke-width="2.2"');
      s += LN(18, 40, 62, 40, '#c69a50', 3.4) + LN(18, 90, 62, 90, dark(color, 0.45), 3.4);
      s += potionCork('gold');
      break;
    case 'echo_extract': /* two connected spheres, a crescent in each */
      s += P('M40 30 Q58 24 62 40', 'none', ' stroke="' + INK + '" stroke-width="9" fill="none" stroke-linecap="round"')
        + P('M40 30 Q58 24 62 40', 'none', ' stroke="' + lite(color, 0.4) + '" stroke-width="5" fill="none" stroke-linecap="round"');
      s += CI(34, 66, 27, ctx.grad(lite(color, 0.42), dark(color, 0.42), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"')
        + CI(60, 44, 16, ctx.grad(lite(color, 0.5), dark(color, 0.35), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"');
      s += P('M40 48 A19 19 0 1 0 40 84 A15 15 0 1 1 40 48Z', '#fff6da', ' opacity=".92"')
        + P('M64 33 A12 12 0 1 0 64 55 A9.4 9.4 0 1 1 64 33Z', '#f4e3bb', ' opacity=".92"');
      s += P('M18 52 Q14 70 22 84', 'none', ' stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"');
      s += RC(27, 16, 16, 14, '#8a7a72', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
        + LN(31, 18, 31, 28, '#f0e4cc', 2.2, 0.85) + LN(38, 18, 38, 28, '#5d4c42', 2.2, 0.85);
      break;
    case 'entropy_extract': /* black cylinder, spiralling void shards */
      s += potionGlass(ctx, 'M20 22 L60 22 L60 88 Q60 95 52 95 L28 95 Q20 95 20 88Z', '#3a2438', 36, 16);
      for (var sh = 0; sh < 6; sh++) {
        var sa = sh / 6 * Math.PI * 2, sx = 40 + Math.cos(sa) * 13, sy = 62 + Math.sin(sa) * 20;
        s += crystal(ctx, sx, sy, 10 - (sh % 3) * 2, sh % 2 ? '#9864bd' : '#d6c0e5', sh * 47);
      }
      s += CI(40, 62, 8, '#0b0306', ' stroke="#9864bd" stroke-width="2.6"')
        + EL(40, 62, 19, 6.4, 'none', ' stroke="#b98fd4" stroke-width="2.6" transform="rotate(-18 40 62)"');
      s += LN(24, 30, 34, 46, '#9864bd', 2.4, 0.8) + LN(56, 34, 47, 50, '#9864bd', 2.4, 0.8);
      s += potionCork('darklid');
      break;
    case 'seed_extract': /* wood-and-glass container, sprout inside */
      s += P('M22 30 Q22 14 40 14 Q58 14 58 30 L58 78 L22 78Z',
        ctx.grad(lite(color, 0.4), dark(color, 0.35), 0.75, 1),
        ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"');
      s += EL(40, 62, 11, 15, ctx.rad('#ffffff', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.4"')
        + branch(ctx, 40, 52, 30, -26, '#3d2a18', '#62b879') + branch(ctx, 40, 52, 30, 26, '#3d2a18', '#7ed6a0')
        + leaf(28, 30, 10, '#62b879', -40) + leaf(52, 28, 10, '#7ed6a0', 40);
      s += P('M28 34 Q26 54 30 72', 'none', ' stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"');
      s += RC(17, 76, 46, 18, ctx.grad('#8a5a34', '#4c2c14', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="4"')
        + LN(17, 82, 63, 82, '#c69a50', 3) + LN(28, 78, 28, 92, '#3d2412', 2.6, 0.8) + LN(52, 78, 52, 92, '#3d2412', 2.6, 0.8)
        + ST(40, 88, 4.6, '#f4ce83', 0.95);
      s += RC(30, 4, 20, 12, '#6d4c26', ' stroke="' + INK + '" stroke-width="2.2" rx="3"')
        + LN(35, 6, 35, 14, '#c8a06a', 2.2, 0.9) + LN(44, 6, 44, 14, '#c8a06a', 2.2, 0.9);
      break;
    default:
      s += potionBottle(ctx, 40, 58, 52, 76, color, hash(id) % 4);
  }
  return s;
}
function potionIcon(potion) {
  potion = potion || {}; var ctx = new Ctx('potion' + (potion.id || potion.icon));
  var color = potion.color || RELIC_COLORS[hash(potion.id || potion.icon) % RELIC_COLORS.length];
  var s = EL(40, 56, 34, 46, color, ' opacity=".18"') + shadow(40, 102, 26);
  s += potionById(ctx, potion.id || '', color);
  s += sparkles(ctx, 6, 8, 68, 84, 9, [lite(color, 0.6), '#ffffff'], 3);
  return ctx.svg('-15 0 110 110', s, null, specAttr('potion'));
}

/* ---------- icons & logo ---------- */
function iconPath(name, c) {
  var L = lite(c, 0.5), D = dark(c, 0.35);
  switch (name) {
    case 'heart': return P('M50 84 Q14 56 22 30 Q30 12 50 28 Q70 12 78 30 Q86 56 50 84Z', c, ' stroke="' + INK + '" stroke-width="4"') + P('M32 32 Q40 22 47 30', 'none', ' stroke="#ffffff" stroke-width="5" fill="none" opacity=".7"');
    case 'coin': { var cn = CI(50, 50, 37, c, ' stroke="' + INK + '" stroke-width="4"') + CI(50, 50, 28, 'none', ' stroke="' + D + '" stroke-width="3.4"') + ringTicks(50, 50, 31, 24, D, 3.4, 2, 0.9) + ST(50, 54, 13, L); for (var ti = 0; ti < 7; ti++) { var ta = -Math.PI / 2 + (ti - 3) * 0.42; cn += PG([[50 + Math.cos(ta) * 21 - 3.4, 50 + Math.sin(ta) * 21 + 4], [50 + Math.cos(ta) * 21, 50 + Math.sin(ta) * 21 - 5], [50 + Math.cos(ta) * 21 + 3.4, 50 + Math.sin(ta) * 21 + 4]], D); } return cn + LN(30, 34, 42, 26, '#ffffff', 4, 0.65); }
    case 'deck': case 'card': return '<g transform="rotate(-10 50 50)">' + RC(24, 16, 52, 70, D, ' stroke="' + INK + '" stroke-width="4" rx="7"') + '</g><g transform="rotate(8 50 50)">' + RC(26, 14, 52, 70, c, ' stroke="' + INK + '" stroke-width="4" rx="7"') + ST(52, 42, 14, L) + LN(38, 64, 66, 64, L, 5) + '</g>';
    case 'crown': return PG([[16, 72], [16, 34], [34, 52], [50, 24], [66, 52], [84, 34], [84, 72]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + CI(50, 60, 8, '#e05a6b', ' stroke="' + INK + '" stroke-width="3"') + CI(30, 62, 6, '#d9c49a') + CI(70, 62, 6, '#62b879');
    case 'relic': return CI(50, 44, 30, 'none', ' stroke="' + c + '" stroke-width="6"') + PG([[50, 22], [64, 40], [56, 62], [44, 62], [36, 40]], L, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"') + PG([[50, 22], [64, 40], [50, 46]], '#ffffff', ' opacity=".65"') + RC(26, 76, 48, 10, D, ' stroke="' + INK + '" stroke-width="3" rx="3"') + ST(50, 44, 6, '#ffffff', 0.95);
    case 'potion': case 'flask': return P('M42 14 L58 14 L58 34 Q80 52 76 72 Q72 90 50 90 Q28 90 24 72 Q20 52 42 34Z', c, ' stroke="' + INK + '" stroke-width="4"') + CI(42, 68, 6, '#ffffff', ' opacity=".8"') + CI(58, 56, 4.4, '#ffffff', ' opacity=".8"') + RC(40, 6, 20, 10, '#c8a06a', ' stroke="' + INK + '" stroke-width="3" rx="3"');
    case 'map': return RC(18, 16, 64, 68, '#e9dcc0', ' stroke="' + INK + '" stroke-width="4" rx="6"') + P('M28 68 Q42 40 56 56 Q66 66 72 34', 'none', ' stroke="' + c + '" stroke-width="5" fill="none" stroke-dasharray="7 6" stroke-linecap="round"') + CI(28, 68, 6, D, ' stroke="' + INK + '" stroke-width="2.6"') + ST(72, 30, 9, c) + EL(18, 50, 7, 34, '#c8b68d', ' stroke="' + INK + '" stroke-width="3"') + EL(82, 50, 7, 34, '#c8b68d', ' stroke="' + INK + '" stroke-width="3"');
    case 'compass': return CI(50, 50, 38, '#e9dcc0', ' stroke="' + c + '" stroke-width="6"') + ringTicks(50, 50, 30, 12, D, 5, 2.6, 0.9) + PG([[50, 20], [60, 50], [50, 80], [40, 50]], c) + PG([[20, 50], [50, 40], [80, 50], [50, 60]], D) + CI(50, 50, 7, L, ' stroke="' + INK + '" stroke-width="3"');
    case 'settings': case 'gear': { var g = ''; for (var i = 0; i < 8; i++) g += '<g transform="translate(50 50) rotate(' + i * 45 + ')">' + RC(-8, -42, 16, 22, c, ' stroke="' + INK + '" stroke-width="3"') + '</g>'; return g + CI(50, 50, 27, c, ' stroke="' + INK + '" stroke-width="4"') + CI(50, 50, 12, '#290f17', ' stroke="' + L + '" stroke-width="3"'); }
    case 'pause': return RC(28, 20, 15, 60, c, ' stroke="' + INK + '" stroke-width="4" rx="4"') + RC(57, 20, 15, 60, c, ' stroke="' + INK + '" stroke-width="4" rx="4"');
    case 'energy': case 'bolt': return PG([[56, 6], [24, 56], [44, 56], [36, 94], [78, 40], [56, 40]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"');
    case 'shield': return P('M50 10 L84 22 L84 50 Q84 78 50 92 Q16 78 16 50 L16 22Z', c, ' stroke="' + INK + '" stroke-width="4"') + P('M50 20 L74 29 L74 50 Q74 70 50 81 Q26 70 26 50 L26 29Z', L, ' opacity=".55"') + ST(50, 48, 13, '#ffffff', 0.92);
    case 'sword': return PG([[72, 8], [84, 20], [40, 64], [28, 52]], c, ' stroke="' + INK + '" stroke-width="4"') + LN(24, 62, 40, 78, D, 9) + LN(32, 70, 18, 86, '#5a3d24', 9) + CI(16, 88, 7, L, ' stroke="' + INK + '" stroke-width="3"');
    case 'star': return ST(50, 50, 40, c) + ST(50, 50, 18, L, 0.9);
    case 'moon': return P('M66 12 A40 40 0 1 0 66 88 A32 32 0 1 1 66 12Z', c, ' stroke="' + INK + '" stroke-width="4"') + ST(72, 30, 9, L);
    case 'sun': return rays(50, 50, 26, 44, 12, c, 0.95) + CI(50, 50, 25, L, ' stroke="' + INK + '" stroke-width="4"');
    case 'eye': return EL(50, 50, 42, 26, '#faf8f3', ' stroke="' + INK + '" stroke-width="4"') + CI(50, 50, 16, c, ' stroke="' + INK + '" stroke-width="3"') + CI(50, 50, 7, INK) + CI(44, 43, 4, '#ffffff');
    case 'key': return CI(34, 34, 20, 'none', ' stroke="' + c + '" stroke-width="10"') + LN(48, 48, 84, 84, c, 10) + LN(68, 68, 84, 56, c, 9) + LN(80, 80, 94, 68, c, 9);
    case 'gem': return PG([[50, 90], [16, 40], [32, 14], [68, 14], [84, 40]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + PG([[50, 90], [32, 14], [50, 40]], L, ' opacity=".65"') + LN(16, 40, 84, 40, D, 4);
    case 'scroll': return RC(24, 16, 52, 68, '#e9dcc0', ' stroke="' + INK + '" stroke-width="4" rx="6"') + EL(24, 50, 9, 34, '#c8b68d', ' stroke="' + INK + '" stroke-width="3"') + EL(76, 50, 9, 34, '#c8b68d', ' stroke="' + INK + '" stroke-width="3"') + LN(38, 36, 64, 36, D, 5) + LN(38, 50, 64, 50, D, 5) + ST(50, 68, 8, c);
    case 'flame': return flame(50, 78, 66, c, L);
    case 'leaf': return leaf(50, 50, 38, c, 24);
    case 'tree': { var tctx = new Ctx('treeicon'); return branch(tctx, 46, 88, 58, -24, '#3d2a18', c) + branch(tctx, 54, 88, 62, 22, '#33240f', L) + P('M42 90 Q46 58 40 38 L60 38 Q54 58 58 90Z', '#5a3d24', ' stroke="' + INK + '" stroke-width="3.4"') + leaf(50, 26, 20, c, 0) + leaf(28, 40, 15, L, -42) + leaf(72, 40, 15, c, 42) + EL(50, 90, 26, 6, D); }
    case 'skull': return EL(50, 42, 32, 34, '#e9e2d0', ' stroke="' + INK + '" stroke-width="4"') + RC(34, 66, 32, 20, '#ddd2b8', ' stroke="' + INK + '" stroke-width="4" rx="5"') + EL(38, 44, 9, 12, INK) + EL(62, 44, 9, 12, INK) + CI(38, 44, 3.4, c) + CI(62, 44, 3.4, c) + PG([[50, 54], [44, 68], [56, 68]], INK);
    case 'clock': return CI(50, 50, 40, '#e9dcc0', ' stroke="' + c + '" stroke-width="7"') + LN(50, 50, 50, 26, INK, 6) + LN(50, 50, 68, 60, INK, 6) + CI(50, 50, 6, c);
    case 'book': return P('M50 24 Q32 12 16 18 L16 82 Q32 76 50 88 Q68 76 84 82 L84 18 Q68 12 50 24Z', c, ' stroke="' + INK + '" stroke-width="4"') + LN(50, 24, 50, 88, D, 4) + LN(26, 36, 42, 32, L, 4) + LN(58, 32, 74, 36, L, 4);
    case 'trophy': return P('M28 14 L72 14 L72 40 Q72 62 50 62 Q28 62 28 40Z', c, ' stroke="' + INK + '" stroke-width="4"') + P('M28 22 Q8 24 14 42 Q20 56 34 52', 'none', ' stroke="' + c + '" stroke-width="7" fill="none"') + P('M72 22 Q92 24 86 42 Q80 56 66 52', 'none', ' stroke="' + c + '" stroke-width="7" fill="none"') + RC(44, 62, 12, 14, D) + RC(30, 76, 40, 10, c, ' stroke="' + INK + '" stroke-width="3" rx="3"') + ST(50, 38, 12, L);
    case 'check': return P('M16 54 L40 78 L86 22', 'none', ' stroke="' + c + '" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"');
    case 'lock': return RC(22, 44, 56, 44, c, ' stroke="' + INK + '" stroke-width="4" rx="8"') + P('M34 44 L34 32 Q34 14 50 14 Q66 14 66 32 L66 44', 'none', ' stroke="' + c + '" stroke-width="9" fill="none"') + CI(50, 62, 8, INK) + LN(50, 66, 50, 78, INK, 6);
    case 'arrow': return PG([[14, 38], [58, 38], [58, 20], [90, 50], [58, 80], [58, 62], [14, 62]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"');
    case 'plus': return PG([[42, 14], [58, 14], [58, 42], [86, 42], [86, 58], [58, 58], [58, 86], [42, 86], [42, 58], [14, 58], [14, 42], [42, 42]], c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
    case 'minus': return RC(14, 42, 72, 16, c, ' stroke="' + INK + '" stroke-width="3.4" rx="6"');
    case 'x': return LN(24, 24, 76, 76, c, 14) + LN(76, 24, 24, 76, c, 14);
    case 'info': return CI(50, 50, 40, c, ' stroke="' + INK + '" stroke-width="4"') + CI(50, 30, 7, '#ffffff') + RC(43, 44, 14, 32, '#ffffff', ' rx="6"');
    case 'help': return CI(50, 50, 40, c, ' stroke="' + INK + '" stroke-width="4"') + P('M36 38 Q36 22 52 22 Q68 22 68 38 Q68 50 52 56 L52 66', 'none', ' stroke="#ffffff" stroke-width="9" fill="none" stroke-linecap="round"') + CI(52, 80, 6, '#ffffff');
    case 'sound': return PG([[16, 40], [34, 40], [58, 20], [58, 80], [34, 60], [16, 60]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + P('M68 34 Q82 50 68 66', 'none', ' stroke="' + c + '" stroke-width="7" fill="none" stroke-linecap="round"') + P('M78 24 Q98 50 78 76', 'none', ' stroke="' + L + '" stroke-width="6" fill="none" stroke-linecap="round"');
    case 'mute': return PG([[16, 40], [34, 40], [58, 20], [58, 80], [34, 60], [16, 60]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + LN(68, 36, 88, 64, '#e05a6b', 9) + LN(88, 36, 68, 64, '#e05a6b', 9);
    case 'save': return RC(16, 14, 68, 72, c, ' stroke="' + INK + '" stroke-width="4" rx="8"') + RC(30, 14, 40, 28, '#e9dcc0', ' stroke="' + INK + '" stroke-width="3"') + RC(30, 56, 40, 30, '#e9dcc0', ' stroke="' + INK + '" stroke-width="3"');
    case 'door': case 'gate': return P('M24 88 L24 36 Q24 12 50 12 Q76 12 76 36 L76 88Z', c, ' stroke="' + INK + '" stroke-width="4"') + P('M36 88 L36 40 Q36 24 50 24 Q64 24 64 40 L64 88Z', D) + CI(60, 58, 5, L);
    case 'chest': return RC(14, 42, 72, 44, c, ' stroke="' + INK + '" stroke-width="4" rx="6"') + P('M14 44 Q14 16 50 16 Q86 16 86 44Z', L, ' stroke="' + INK + '" stroke-width="4"') + RC(42, 40, 16, 24, '#e9c46b', ' stroke="' + INK + '" stroke-width="3" rx="4"') + LN(14, 58, 86, 58, D, 4);
    case 'anvil': return PG([[12, 34], [88, 34], [62, 52], [66, 78], [34, 78], [38, 52]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + RC(26, 78, 48, 10, D, ' rx="3"');
    case 'orbit': return CI(50, 50, 15, c, ' stroke="' + INK + '" stroke-width="3.4"') + EL(50, 50, 42, 17, 'none', ' stroke="' + c + '" stroke-width="5" transform="rotate(-20 50 50)"') + CI(86, 34, 8, L, ' stroke="' + INK + '" stroke-width="3"') + CI(18, 70, 6, L);
    case 'wing': { var wctx = new Ctx('wingicon'); return wing(wctx, 18, 66, 62, 1, lite(c, 0.35), dark(c, 0.15)); }
    case 'chain': return chain(18, 30, 82, 70, 8, c);
    case 'drop': return P('M50 8 Q78 44 78 64 Q78 90 50 90 Q22 90 22 64 Q22 44 50 8Z', c, ' stroke="' + INK + '" stroke-width="4"') + EL(38, 62, 8, 13, '#ffffff', ' opacity=".55"');
    case 'hammer': return '<g transform="rotate(32 50 50)">' + RC(44, 38, 12, 52, '#5a3d24', ' stroke="' + INK + '" stroke-width="3.4"') + RC(20, 12, 60, 30, c, ' stroke="' + INK + '" stroke-width="4" rx="7"') + '</g>';
    case 'scales': return relicObject(new Ctx('scalesicon'), 'scales', 50, 52, 34, c, c);
    case 'lantern': return RC(30, 26, 40, 56, 'none', ' stroke="' + c + '" stroke-width="6" rx="8"') + flame(50, 66, 38, '#f08c2e', '#fff3c4') + P('M34 26 Q50 8 66 26', 'none', ' stroke="' + c + '" stroke-width="6" fill="none"');
    case 'tent': return PG([[50, 14], [90, 86], [10, 86]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + PG([[50, 44], [68, 86], [32, 86]], D);
    case 'campfire': return flame(50, 66, 52, c, L) + LN(24, 84, 76, 72, '#5a3d24', 9) + LN(24, 72, 76, 84, '#3d2a18', 9);
    case 'hero': return PG([[50, 8], [58, 34], [84, 22], [68, 44], [90, 52], [64, 58], [72, 86], [50, 68], [28, 86], [36, 58], [10, 52], [32, 44], [16, 22], [42, 34]], c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"') + CI(50, 50, 13, L, ' stroke="' + INK + '" stroke-width="3"') + ST(50, 50, 7, '#ffffff', 0.95);
    case 'home': return PG([[50, 10], [90, 46], [78, 46], [78, 88], [22, 88], [22, 46], [10, 46]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + P('M40 88 L40 60 Q50 50 60 60 L60 88Z', D) + ST(50, 34, 7, L, 0.95);
    case 'play': return CI(50, 50, 40, 'none', ' stroke="' + c + '" stroke-width="6"') + PG([[40, 30], [72, 50], [40, 70]], c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"');
    case 'target': return CI(50, 50, 38, 'none', ' stroke="' + c + '" stroke-width="6"') + CI(50, 50, 23, 'none', ' stroke="' + L + '" stroke-width="5"') + CI(50, 50, 8, c) + LN(50, 4, 50, 20, c, 6) + LN(50, 80, 50, 96, c, 6) + LN(4, 50, 20, 50, c, 6) + LN(80, 50, 96, 50, c, 6);
    case 'undo': return P('M36 26 L16 46 L36 66', 'none', ' stroke="' + c + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"') + P('M20 46 L58 46 Q84 46 84 70 Q84 90 60 90 L34 90', 'none', ' stroke="' + c + '" stroke-width="10" fill="none" stroke-linecap="round"');
    case 'void': return CI(50, 50, 21, '#260b13', ' stroke="' + c + '" stroke-width="4"') + EL(50, 50, 43, 15, 'none', ' stroke="' + c + '" stroke-width="5" transform="rotate(-18 50 50)"') + EL(50, 50, 34, 10, 'none', ' stroke="' + L + '" stroke-width="3" stroke-dasharray="6 5" transform="rotate(14 50 50)"') + ST(82, 22, 7, L, 0.9);
    case 'broken-sword': return PG([[64, 12], [78, 24], [52, 50], [42, 40]], c, ' stroke="' + INK + '" stroke-width="3.4"') + PG([[44, 58], [54, 66], [34, 84], [26, 74]], L, ' stroke="' + INK + '" stroke-width="3.4"') + LN(24, 66, 38, 80, D, 8) + CI(20, 86, 7, D, ' stroke="' + INK + '" stroke-width="3"');
    case 'hourglass': return PG([[30, 12], [70, 12], [54, 46], [70, 88], [30, 88], [46, 46]], c, ' stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"') + PG([[40, 74], [60, 74], [50, 56]], L) + LN(24, 12, 76, 12, D, 7) + LN(24, 88, 76, 88, D, 7);

    /* Round24 B section78 resource set: coin reverse, chest tiers, keys,
       shard/contract/map fragment, blessing seal/medal/stardust. Static. */
    case 'coin-reverse': { var cr = CI(50, 50, 37, c, ' stroke="' + INK + '" stroke-width="4"') + CI(50, 50, 29, 'none', ' stroke="' + D + '" stroke-width="3"') + CI(50, 50, 20, 'none', ' stroke="' + D + '" stroke-width="2.4"');
      for (var ei = 0; ei < 8; ei++) { var ea = ei / 8 * Math.PI * 2 - Math.PI / 2; cr += PG([[50 + Math.cos(ea) * 26, 50 + Math.sin(ea) * 26], [50 + Math.cos(ea + 0.32) * 11, 50 + Math.sin(ea + 0.32) * 11], [50 + Math.cos(ea - 0.32) * 11, 50 + Math.sin(ea - 0.32) * 11]], D); }
      return cr + CI(50, 50, 7, L, ' stroke="' + INK + '" stroke-width="2.4"') + LN(26, 66, 38, 72, D, 2.6, 0.8) + LN(62, 28, 74, 34, D, 2.6, 0.8) + LN(30, 32, 40, 27, '#ffffff', 3.4, 0.6); }
    case 'chest-plain': return RC(13, 44, 74, 42, '#5a3d24', ' stroke="' + INK + '" stroke-width="4" rx="6"') + P('M13 46 Q13 15 50 15 Q87 15 87 46Z', '#6e4a2c', ' stroke="' + INK + '" stroke-width="4"') + LN(13, 58, 87, 58, '#3d2a18', 4) + LN(13, 72, 87, 72, '#3d2a18', 3) + RC(13, 44, 9, 42, '#8a6a3a', ' stroke="' + INK + '" stroke-width="2.6"') + RC(78, 44, 9, 42, '#8a6a3a', ' stroke="' + INK + '" stroke-width="2.6"') + P('M20 44 Q22 20 50 18', 'none', ' stroke="#8a6a3a" stroke-width="6" fill="none"') + P('M80 44 Q78 20 50 18', 'none', ' stroke="#8a6a3a" stroke-width="6" fill="none"') + RC(41, 40, 18, 24, '#4a4238', ' stroke="' + INK + '" stroke-width="3" rx="4"') + CI(50, 50, 4.6, '#d9c49a') + LN(50, 53, 50, 60, '#d9c49a', 3.4) + LN(26, 66, 36, 62, '#2e1f12', 2.4, 0.85) + LN(64, 78, 76, 74, '#2e1f12', 2.4, 0.85) + CI(17.5, 50, 2.4, '#d9c49a') + CI(82.5, 50, 2.4, '#d9c49a');
    case 'chest-fine': return RC(13, 44, 74, 42, '#4a2430', ' stroke="' + INK + '" stroke-width="4" rx="6"') + P('M13 46 Q13 15 50 15 Q87 15 87 46Z', '#5c2b3a', ' stroke="' + INK + '" stroke-width="4"') + LN(13, 58, 87, 58, '#2e141c', 4) + RC(13, 44, 8, 42, '#cbb586', ' stroke="' + INK + '" stroke-width="2.6"') + RC(79, 44, 8, 42, '#cbb586', ' stroke="' + INK + '" stroke-width="2.6"') + EL(50, 46, 34, 12, 'none', ' stroke="#cbb586" stroke-width="2.6" stroke-dasharray="5 4"') + PG([[50, 30], [60, 44], [50, 60], [40, 44]], '#d94d58', ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"') + PG([[50, 30], [60, 44], [50, 46]], '#ffffff', ' opacity=".55"') + ST(24, 68, 6, '#cbb586', 0.9) + ST(76, 68, 6, '#cbb586', 0.9) + LN(28, 80, 72, 80, '#cbb586', 2.6, 0.8);
    case 'chest-legendary': { var lg = EL(50, 88, 36, 8, 'none', ' stroke="#c69a50" stroke-width="3"') + EL(50, 88, 24, 5, 'none', ' stroke="#f4ce83" stroke-width="2.4" stroke-dasharray="4 3"') + RC(13, 42, 74, 42, '#211218', ' stroke="#c69a50" stroke-width="4" rx="6"') + P('M13 44 Q13 13 50 13 Q87 13 87 44Z', '#391923', ' stroke="#c69a50" stroke-width="4"') + LN(13, 56, 87, 56, '#c69a50', 3.4) + LN(13, 70, 87, 70, '#8a5a24', 2.6) + P('M24 42 Q26 20 50 17', 'none', ' stroke="#c69a50" stroke-width="5" fill="none"') + P('M76 42 Q74 20 50 17', 'none', ' stroke="#c69a50" stroke-width="5" fill="none"');
      lg += CI(50, 46, 15, '#f4ce83', ' opacity=".28"') + CI(50, 46, 10, 'none', ' stroke="#f4ce83" stroke-width="4"') + ST(50, 46, 7, '#fff6da') + CI(50, 46, 3, '#c69a50');
      for (var li = 0; li < 5; li++) lg += ST(22 + li * 14, 78, 4.6, '#f4ce83', 0.9);
      return lg + LN(30, 28, 40, 22, '#ffffff', 3, 0.55); }
    case 'key-iron': return CI(32, 32, 19, 'none', ' stroke="#6b5a4a" stroke-width="10"') + LN(46, 46, 84, 84, '#6b5a4a', 10) + LN(66, 66, 82, 54, '#6b5a4a', 9) + LN(78, 78, 92, 66, '#6b5a4a', 9) + CI(32, 32, 8, 'none', ' stroke="#4a3a2c" stroke-width="3"') + LN(52, 52, 60, 60, '#4a3a2c', 3, 0.8);
    case 'key-silver': return '<g transform="translate(6 -2) scale(0.62)">' + P('M66 12 A40 40 0 1 0 66 88 A32 32 0 1 1 66 12Z', '#e9e2d0', ' stroke="' + INK + '" stroke-width="5"') + '</g>' + LN(40, 56, 40, 90, '#cbb586', 9) + LN(40, 74, 58, 74, '#cbb586', 8) + LN(40, 87, 54, 87, '#cbb586', 8) + ST(74, 18, 7, '#ffffff', 0.95);
    case 'key-gold': return CI(32, 32, 20, 'none', ' stroke="#c69a50" stroke-width="10"') + ST(32, 32, 11, '#f4ce83') + LN(47, 47, 85, 85, '#c69a50', 10) + PG([[64, 64], [84, 50], [76, 72]], '#f4ce83', ' stroke="' + INK + '" stroke-width="2.6"') + PG([[78, 78], [94, 66], [88, 86]], '#f4ce83', ' stroke="' + INK + '" stroke-width="2.6"') + CI(85, 85, 5, '#d94d58', ' stroke="' + INK + '" stroke-width="2.2"');
    case 'key-temple': return CI(34, 30, 18, 'none', ' stroke="#c69a50" stroke-width="8"') + EL(34, 30, 26, 10, 'none', ' stroke="#f4ce83" stroke-width="3" transform="rotate(-24 34 30)"') + LN(46, 44, 82, 82, '#c69a50', 9) + ST(66, 66, 9, '#f4ce83') + LN(76, 76, 90, 62, '#c69a50', 8) + CI(82, 82, 4.6, '#4d9b73', ' stroke="' + INK + '" stroke-width="2"');
    case 'key-void': return CI(32, 32, 19, '#260b13', ' stroke="#9864bd" stroke-width="7"') + EL(32, 32, 27, 10, 'none', ' stroke="#9864bd" stroke-width="3.4" stroke-dasharray="6 4" transform="rotate(-18 32 32)"') + P('M46 46 L64 58 L56 68 L84 84', 'none', ' stroke="#7c4d9e" stroke-width="9" fill="none" stroke-linecap="round"') + PG([[70, 70], [88, 58], [82, 78]], '#9864bd', ' stroke="' + INK + '" stroke-width="2.4"') + ST(84, 24, 6, '#d6c0e5', 0.95);
    case 'shard': { var shctx = new Ctx('shardicon'); return crystal(shctx, 50, 52, 34, dark(c, 0.28), -8) + crystal(shctx, 28, 66, 20, c, -34) + crystal(shctx, 72, 68, 18, dark(c, 0.45), 30) + ST(50, 30, 8, '#ffffff', 0.95) + EL(50, 88, 30, 6, '#000000', ' opacity=".35"'); }
    case 'contract': return RC(22, 12, 56, 76, '#e9dcc0', ' stroke="' + INK + '" stroke-width="4" rx="5"') + EL(22, 50, 8, 38, '#c8b68d', ' stroke="' + INK + '" stroke-width="3"') + LN(36, 28, 66, 28, D, 4) + LN(36, 40, 66, 40, D, 4) + LN(36, 52, 56, 52, D, 4) + CI(62, 72, 13, '#a4232e', ' stroke="' + INK + '" stroke-width="3"') + ST(62, 72, 7, '#f4ce83') + P('M56 82 L50 94 L60 88 L66 94 L64 82Z', '#7d1a24', ' stroke="' + INK + '" stroke-width="2.2"');
    case 'map-fragment': return P('M16 22 L44 14 L70 24 L86 16 L82 52 L88 80 L58 86 L34 76 L14 84 L20 50Z', '#e9dcc0', ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + P('M28 66 Q42 38 56 54 Q66 64 74 32', 'none', ' stroke="' + c + '" stroke-width="4.6" fill="none" stroke-dasharray="7 6" stroke-linecap="round"') + ST(74, 28, 8, c) + CI(28, 66, 5.4, D, ' stroke="' + INK + '" stroke-width="2.4"') + LN(20, 34, 34, 30, D, 3, 0.7) + LN(58, 74, 72, 70, D, 3, 0.7);
    case 'blessing': return RC(26, 78, 48, 10, '#8a5a24', ' stroke="' + INK + '" stroke-width="3" rx="3"') + PG([[34, 78], [66, 78], [58, 64], [42, 64]], '#c69a50', ' stroke="' + INK + '" stroke-width="3"') + CI(50, 42, 24, 'none', ' stroke="#c69a50" stroke-width="5"') + ST(50, 42, 17, '#f4ce83') + CI(50, 42, 6, '#fff6da', ' stroke="' + INK + '" stroke-width="2.2"') + ST(24, 26, 6, '#f4ce83', 0.9) + ST(76, 26, 6, '#f4ce83', 0.9);
    case 'medal': return PG([[36, 8], [50, 34], [64, 8], [76, 8], [60, 40], [40, 40], [24, 8]], '#7d2430', ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"') + CI(50, 64, 27, '#c69a50', ' stroke="' + INK + '" stroke-width="4"') + CI(50, 64, 20, 'none', ' stroke="#8a5a24" stroke-width="3"') + PG([[38, 76], [38, 56], [46, 64], [50, 52], [54, 64], [62, 56], [62, 76]], '#8a5a24') + LN(34, 50, 44, 44, '#ffffff', 3.4, 0.65);
    case 'stardust': { var sd = ''; var sctx = new Ctx('stardusticon'); for (var si2 = 0; si2 < 9; si2++) sd += ST(20 + sctx.r() * 60, 16 + sctx.r() * 62, 4 + sctx.r() * 7, ['#f4ce83', '#ffffff', '#c69a50'][si2 % 3], 0.65 + sctx.r() * 0.35); return sd + P('M26 84 Q50 62 74 84 Q50 74 26 84Z', '#8a5a24', ' stroke="' + INK + '" stroke-width="3"') + CI(50, 50, 5, '#fff6da'); }
    default: return ST(50, 50, 38, c) + CI(50, 50, 13, L, ' stroke="' + INK + '" stroke-width="3"');
  }
}
function icon(name, color, size) {
  var ctx = new Ctx('icon' + name);
  var c = color || '#c69a50';
  return ctx.svg('0 0 100 100', iconPath(String(name || 'star').toLowerCase(), c), null, specAttr('icon') + sizeAttr(size));
}
/* achievement medallions: one semantic shape + colour per achievement,
   backplate shape rotates so the 40 never read as one repeated star */
var ACH_ART = {
  first_blood: ['sword', '#e05a6b'], first_star: ['star', '#ffd97a'], eclipse_ach: ['orbit', '#d9a84f'],
  unbroken_ach: ['shield', '#d9c49a'], survivor: ['heart', '#d98a94'], collector: ['deck', '#b98fd4'],
  relic_hunter: ['chest', '#d9a84f'], merchant_friend: ['scales', '#ffd97a'], purified: ['gem', '#62b879'],
  master_smith: ['anvil', '#f08c2e'], elite_slayer: ['skull', '#e9e2d0'], starstorm_ach: ['bolt', '#f0e4cc'],
  solar_master: ['sun', '#f09030'], lunar_master: ['moon', '#d9c49a'], void_master: ['orbit', '#9864bd'],
  nature_master: ['leaf', '#62b879'], astral_master: ['star', '#f0e4cc'], dawnbreaker: ['sun', '#f2a541'],
  moonlit_victory: ['moon', '#f4e3bb'], lord_of_abyss: ['crown', '#9864bd'], eternal_bloom: ['leaf', '#7ed6a0'],
  small_but_deadly: ['sword', '#62b879'], grand_library: ['book', '#d9c49a'], overkill: ['flame', '#e05a6b'],
  unbreakable: ['shield', '#c69a50'], corrupted_world: ['drop', '#9864bd'], inferno: ['flame', '#f0642e'],
  living_forest: ['tree', '#62b879'], echo_chamber_ach: ['deck', '#d9c49a'], frugal_hero: ['coin', '#ffd97a'],
  explorer: ['map', '#d9a84f'], curious_mind: ['eye', '#62b879'], potion_master: ['potion', '#62b879'],
  boss_hunter: ['trophy', '#ffd97a'], completionist: ['book', '#b98fd4'], archivist: ['scroll', '#e9dcc0'],
  relic_scholar: ['key', '#c69a50'], ascendant: ['wing', '#f4e3bb'], beyond_heaven: ['gate', '#f0e4cc'],
  astral_requiem_ach: ['crown', '#ffd97a']
};
function achievementIcon(ach, done, size) {
  ach = ach || {};
  var spec = ACH_ART[ach.id] || ['trophy', '#c69a50'];
  var ctx = new Ctx('ach' + (ach.id || ach.icon));
  var c = done ? spec[1] : mix(spec[1], '#887b6d', 0.62);
  var h = hash(ach.id || ach.icon), plate = h % 4, s = '';
  var plateFill = ctx.rad(mix(c, '#3f222b', done ? 0.34 : 0.55), '#1b0a0f');
  if (plate === 0) s += CI(50, 50, 47, plateFill, ' stroke="' + c + '" stroke-width="3.2"');
  else if (plate === 1) s += P('M50 4 L88 20 L88 52 Q88 82 50 96 Q12 82 12 52 L12 20Z', plateFill, ' stroke="' + c + '" stroke-width="3.2"');
  else if (plate === 2) s += PG([[50, 3], [92, 28], [92, 72], [50, 97], [8, 72], [8, 28]], plateFill, ' stroke="' + c + '" stroke-width="3.2"');
  else s += P('M18 96 L18 38 Q18 6 50 6 Q82 6 82 38 L82 96Z', plateFill, ' stroke="' + c + '" stroke-width="3.2"');
  s += rays(50, 50, 33, 44, 14, c, done ? 0.42 : 0.18);
  s += '<g transform="translate(13 13) scale(0.74)">' + iconPath(spec[0], c) + '</g>';
  if (done) s += sparkles(ctx, 12, 10, 76, 76, 6, [lite(c, 0.6), '#ffffff'], 3);
  else s += '<g opacity=".92">' + RC(62, 62, 30, 26, '#3a2c1c', ' stroke="#c69a50" stroke-width="3" rx="5"')
    + P('M69 62 L69 54 Q69 42 77 42 Q85 42 85 54 L85 62', 'none', ' stroke="#c69a50" stroke-width="5" fill="none"')
    + CI(77, 73, 4.6, '#f0d070') + LN(77, 76, 77, 83, '#f0d070', 3.4) + '</g>';
  return ctx.svg('0 0 100 100', s, null, specAttr('achievement') + sizeAttr(size));
}
function attrIcon(attr, size) {
  var pal = ATTR[attr] || ATTR.astral, ctx = new Ctx('attr' + attr), s = '';
  if (attr === 'solar') s = rays(50, 50, 24, 45, 12, pal[0], 0.95) + CI(50, 50, 24, ctx.rad('#fff6da', pal[0]), ' stroke="' + INK + '" stroke-width="3.4"');
  else if (attr === 'lunar') s = P('M64 10 A42 42 0 1 0 64 90 A34 34 0 1 1 64 10Z', ctx.grad('#ffffff', pal[0], 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + ST(72, 28, 10, pal[1]);
  else if (attr === 'void') s = CI(50, 50, 24, ctx.rad('#542231', '#0b0306'), ' stroke="' + pal[0] + '" stroke-width="3.4"') + EL(50, 50, 44, 15, 'none', ' stroke="' + pal[0] + '" stroke-width="5" transform="rotate(-18 50 50)"');
  else if (attr === 'nature') s = leaf(50, 50, 40, pal[0], 22) + leaf(34, 62, 24, lite(pal[0], 0.3), -38) + CI(66, 66, 9, pal[1], ' stroke="' + INK + '" stroke-width="2.6"');
  else if (attr === 'wild') { var wc = ['#d9a84f', '#d9c49a', '#9864bd', '#62b879', '#f0e4cc']; for (var i = 0; i < 5; i++) s += crystal(ctx, 50 + Math.cos(i / 5 * Math.PI * 2 - 1.57) * 30, 50 + Math.sin(i / 5 * Math.PI * 2 - 1.57) * 30, 17, wc[i], i * 36); s += CI(50, 50, 13, '#ffffff', ' stroke="' + INK + '" stroke-width="3"'); }
  else if (attr === 'none') s = PG([[50, 12], [66, 38], [58, 52], [70, 78], [42, 88], [28, 60], [38, 44], [30, 26]], pal[0], ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"') + P('M50 16 L44 42 L56 56 L46 84', 'none', ' stroke="#2a1810" stroke-width="4" fill="none" stroke-linecap="round"') + CI(50, 50, 7, pal[1], ' stroke="' + INK + '" stroke-width="2.4"');
  else s = ST(50, 50, 42, pal[0]) + CI(50, 50, 14, '#ffffff', ' stroke="' + INK + '" stroke-width="3"') + EL(50, 50, 44, 16, 'none', ' stroke="' + pal[1] + '" stroke-width="3.4" transform="rotate(-20 50 50)"');
  return ctx.svg('0 0 100 100', s, null, specAttr('attr') + sizeAttr(size));
}
var STATUS_COLORS = { strength: '#e05a6b', weak: '#a28fb0', vulnerable: '#f08c2e', frail: '#d9c49a', burn: '#f0642e', corrosion: '#9864bd', regen: '#62b879', thorns: '#3f9e68', ward: '#c69a50', barrier: '#c69a50', focus: '#ffd97a', echo: '#d9c49a', resolve: '#d9a84f', entropy: '#b98fd4', seed: '#7ed6a0', mark: '#e05a6b', silence: '#b5a68d', haste: '#62b879', retain: '#c9a24d', stasis: '#f4e3bb' };
/* Round22 B: semantic icon grammar (A-330/333/334/335/336). Static shapes
   only -- no new SMIL (frame-rate budget). Palette: burgundy-brown palace
   ground, molten gold, emerald, functional red attack / green life /
   purple magic / orange energy, jade-cyan as a small accent only. */
/* Downward-slashing blade: tip at the BOTTOM, hilt on top (A-333). */
function downBlade(ctx, x, y, len, ang, blade, accent) {
  var w = len * 0.09;
  return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">'
    + PG([[0, len * 0.55], [w, len * 0.14], [w * 0.72, -len * 0.3], [-w * 0.72, -len * 0.3], [-w, len * 0.14]],
        ctx.grad(lite(blade, 0.1), dark(blade, 0.18), 0.85, 1), ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"')
    + PG([[0, len * 0.55], [w, len * 0.14], [w * 0.72, -len * 0.3], [0, -len * 0.3]], '#ffffff', ' opacity=".2"')
    + LN(0, -len * 0.25, 0, len * 0.43, accent, 2.6, 0.95)
    + P('M' + (-len * 0.19) + ' ' + (-len * 0.27) + ' Q0 ' + (-len * 0.37) + ' ' + (len * 0.19) + ' ' + (-len * 0.27)
        + ' L' + (len * 0.15) + ' ' + (-len * 0.2) + ' Q0 ' + (-len * 0.28) + ' ' + (-len * 0.15) + ' ' + (-len * 0.2) + 'Z',
        ctx.grad(lite(accent, 0.4), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"')
    + RC(-len * 0.038, -len * 0.47, len * 0.076, len * 0.17, '#2a1c12', ' stroke="' + INK + '" stroke-width="1.6"')
    + LN(-len * 0.038, -len * 0.42, len * 0.038, -len * 0.38, accent, 2)
    + LN(-len * 0.038, -len * 0.35, len * 0.038, -len * 0.31, accent, 2)
    + CI(0, -len * 0.52, len * 0.058, ctx.rad(lite(accent, 0.7), dark(accent, 0.2)), ' stroke="' + INK + '" stroke-width="2"')
    + '</g>';
}
/* Broken purple sword (A-335 weaken/debuff): two fragments, jagged break
   gap with shards; droop rotates the tip fragment down for weaken. */
function brokenBlade(ctx, droop) {
  var tip = PG([[80, 12], [89, 23], [61, 47], [54, 41], [60, 37], [52, 33], [64, 18]],
      ctx.grad('#c9a3e0', '#6d3d8f', 0.85, 1), ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"')
    + LN(76, 18, 60, 40, '#e9d7f5', 2.6, 0.9);
  var s = '<g transform="rotate(' + droop + ' 60 36)">' + tip + '</g>'
    + PG([[46, 50], [55, 59], [41, 73], [32, 64], [40, 62], [36, 55]],
        ctx.grad('#b98fd4', '#54256e', 0.85, 1), ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"')
    + LN(25, 61, 43, 79, '#8a6d3c', 8)
    + LN(33, 71, 20, 85, '#2a1c12', 8.5)
    + CI(17, 88, 6.5, ctx.rad('#d9c49a', '#6d4c26'), ' stroke="' + INK + '" stroke-width="2.2"')
    + PG([[52, 52], [60, 54], [54, 61]], '#9864bd', ' stroke="' + INK + '" stroke-width="1.8"')
    + PG([[44, 44], [50, 46], [45, 52]], '#b98fd4', ' stroke="' + INK + '" stroke-width="1.8"')
    + ST(52, 50, 7, '#e9d7f5', 0.95);
  return s;
}
/* Complete unbroken gold shield, jade-cyan gem accent only (A-334;
   no blue ground, no scratches or cracks). */
function goldShield(ctx) {
  var s = P('M50 9 L83 20 L83 48 Q83 77 50 91 Q17 77 17 48 L17 20Z',
      ctx.grad('#f4ce83', '#8a5f22', 0.8, 1), ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"')
    + P('M50 17 L75 26 L75 48 Q75 71 50 83 Q25 71 25 48 L25 26Z',
      ctx.grad('#50302d', '#211218', 0.75, 1), ' stroke="#f4ce83" stroke-width="2.2"')
    + LN(50, 19, 50, 81, '#c69a50', 3, 0.75)
    + LN(27, 34, 73, 34, '#c69a50', 2.4, 0.55)
    + rays(50, 49, 15, 21, 8, '#f4ce83', 0.8)
    + PG([[50, 33], [61, 49], [50, 65], [39, 49]], '#63c7b2', ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"')
    + PG([[50, 33], [61, 49], [50, 49]], '#ffffff', ' opacity=".45"')
    + CI(50, 49, 3.6, '#eafff8')
    + LN(23, 26, 23, 58, '#ffffff', 3.4, 0.45);
  for (var i = 0; i < 5; i++) s += CI(29 + i * 10.5, 15.5 + Math.abs(i - 2) * 1.6, 2.5, '#fff3c4', ' stroke="' + INK + '" stroke-width="1.2"');
  return s;
}
/* White-green life flower (A-334 heal): ivory petals, emerald leaves. */
function lifeFlower(ctx) {
  var s = P('M50 56 Q47 72 50 88', 'none', ' stroke="#4d9b73" stroke-width="6" fill="none" stroke-linecap="round"')
    + leaf(31, 74, 18, '#4d9b73', -54) + leaf(69, 74, 18, '#62b879', 54);
  for (var i = 0; i < 6; i++) {
    s += '<g transform="translate(50 42) rotate(' + (i * 60) + ')">'
      + EL(0, -18, 10.5, 18, ctx.grad('#ffffff', '#cfe8c8', 0.5, 1), ' stroke="' + INK + '" stroke-width="2.2"')
      + EL(0, -30, 5, 7.5, '#62b879', ' opacity=".9"')
      + LN(0, -6, 0, -28, '#4d9b73', 2, 0.65) + '</g>';
  }
  s += CI(50, 42, 11.5, ctx.rad('#fff3c4', '#c69a50'), ' stroke="' + INK + '" stroke-width="2.6"')
    + CI(45, 38, 2.4, '#8a5f22') + CI(54, 40, 2.4, '#8a5f22') + CI(49, 47, 2.4, '#8a5f22')
    + ST(20, 22, 6, '#ffffff', 0.9) + ST(82, 28, 5, '#a8e6b8', 0.9);
  return s;
}
/* Rising gold war banner (A-335 buff): spear finial, waving gold flag,
   ascending chevrons under it. */
function warBanner(ctx) {
  var s = rays(56, 28, 26, 36, 10, '#c69a50', 0.35)
    + LN(34, 14, 34, 89, '#5a3d24', 7)
    + LN(32, 16, 32, 87, '#c69a50', 2, 0.8)
    + PG([[34, 3], [40.5, 16], [27.5, 16]], ctx.grad('#fff3c4', '#c69a50', 0.6, 1), ' stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"')
    + P('M34 18 Q57 8 80 18 Q68 29 80 42 Q57 34 34 45Z',
        ctx.grad('#f4ce83', '#a87c2e', 0.85, 1), ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"')
    + P('M34 38 Q57 29 78 37 Q68 42 80 42 Q57 34 34 45Z', '#7d2430', ' opacity=".92"')
    + ST(56, 26, 9.5, '#7d2430', 0.97) + ST(56, 26, 4, '#f4ce83', 0.95)
    + PG([[40, 44], [46, 44], [43, 52]], '#c69a50', ' stroke="' + INK + '" stroke-width="1.6"')
    + PG([[58, 40], [64, 40], [61, 48]], '#c69a50', ' stroke="' + INK + '" stroke-width="1.6"')
    + EL(34, 91, 17, 5.5, '#6d4c26', ' stroke="' + INK + '" stroke-width="2"');
  for (var i = 0; i < 3; i++) {
    var y = 60 + i * 12;
    s += P('M48 ' + y + ' L63 ' + (y - 9) + ' L78 ' + y, 'none',
      ' stroke="#f4ce83" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="' + (1 - i * 0.26) + '"');
  }
  return s;
}
/* Void droplet (A-336 corrupt): black void core inside a purple drop,
   tilted orbit ring, satellite drips. */
function voidDrop(ctx) {
  return EL(50, 56, 42, 14, 'none', ' stroke="#9864bd" stroke-width="4" transform="rotate(-16 50 56)" opacity=".85"')
    + P('M50 7 Q79 42 79 63 Q79 89 50 89 Q21 89 21 63 Q21 42 50 7Z',
        ctx.rad('#9864bd', '#12040e'), ' stroke="' + INK + '" stroke-width="3.4"')
    + CI(50, 62, 16, '#0b0306', ' stroke="#b98fd4" stroke-width="3"')
    + EL(50, 62, 23, 7.5, 'none', ' stroke="#d6c0e5" stroke-width="2.6" transform="rotate(-16 50 62)" opacity=".9"')
    + ST(50, 62, 6, '#e9d7f5', 0.95)
    + EL(36, 50, 6, 11, '#ffffff', ' opacity=".4" transform="rotate(-14 36 50)"')
    + P('M84 30 Q90 39 90 44 Q90 50 84 50 Q78 50 78 44 Q78 39 84 30Z', '#9864bd', ' stroke="' + INK + '" stroke-width="2"')
    + P('M15 62 Q20 69 20 73 Q20 78 15 78 Q10 78 10 73 Q10 69 15 62Z', '#7c4d9e', ' stroke="' + INK + '" stroke-width="2"');
}
/* Broken black card (A-336 curse): near-black card split by a jagged
   crack into two offset halves, purple shards falling away. */
function brokenCard(ctx) {
  var s = '<g transform="rotate(-7 50 50)">'
    + PG([[30, 13], [70, 13], [70, 40], [58, 46], [63, 53], [50, 47], [44, 55], [30, 48]],
        ctx.grad('#3a2432', '#0c0406', 0.8, 1), ' stroke="#9864bd" stroke-width="3.2" stroke-linejoin="round"')
    + PG([[30, 56], [44, 63], [50, 55], [63, 61], [58, 54], [70, 48], [70, 87], [30, 87]],
        ctx.grad('#2a1826', '#070203', 0.8, 1), ' stroke="#9864bd" stroke-width="3.2" stroke-linejoin="round"')
    + ST(50, 31, 11, '#9864bd', 0.95) + CI(50, 31, 4, '#0c0406')
    + LN(38, 72, 62, 72, '#7c4d9e', 4.5, 0.9) + LN(42, 80, 58, 80, '#7c4d9e', 4, 0.75)
    + '</g>'
    + PG([[76, 58], [86, 64], [77, 70]], '#9864bd', ' stroke="' + INK + '" stroke-width="1.8"')
    + PG([[18, 34], [26, 38], [18, 45]], '#7c4d9e', ' stroke="' + INK + '" stroke-width="1.8"')
    + ST(82, 24, 6, '#b98fd4', 0.9);
  return s;
}
/* A-330 plates: positive = complete smooth double ring; negative =
   spiked warning silhouette with a broken inner ring. */
var STATUS_NEG = { weak: 1, vulnerable: 1, frail: 1, burn: 1, corrosion: 1, mark: 1, silence: 1, entropy: 1 };
function statusPlate(ctx, c, neg) {
  if (!neg) {
    return CI(50, 50, 46, ctx.rad(mix(c, '#311b22', 0.5), '#1b0a0f'), ' stroke="' + c + '" stroke-width="3.4"')
      + CI(50, 50, 41.5, 'none', ' stroke="' + lite(c, 0.45) + '" stroke-width="1.8" opacity=".85"')
      + CI(50, 6.5, 2.6, lite(c, 0.55)) + CI(50, 93.5, 2.6, lite(c, 0.55))
      + CI(6.5, 50, 2.6, lite(c, 0.55)) + CI(93.5, 50, 2.6, lite(c, 0.55));
  }
  var pts = [];
  for (var i = 0; i < 24; i++) {
    var a = i / 24 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 39.5 : 47.5;
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  return PG(pts, ctx.rad(mix(c, '#311b22', 0.45), '#16060c'),
      ' stroke="' + c + '" stroke-width="3" stroke-linejoin="round"')
    + CI(50, 50, 37, 'none', ' stroke="' + c + '" stroke-width="2.6" stroke-dasharray="11 7" opacity=".6"');
}
function statusIcon(id, size) {
  var c = STATUS_COLORS[id] || '#c69a50', ctx = new Ctx('status' + id), s = '';
  var neg = !!STATUS_NEG[id];
  s = statusPlate(ctx, c, neg);
  var inner = '';
  switch (id) {
    case 'strength': inner = P('M28 66 Q20 38 40 28 L40 18 Q52 12 58 22 L72 28 Q82 44 70 56 L66 66Z', c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"')
      + LN(40, 30, 40, 52, dark(c, 0.45), 3.4) + LN(52, 26, 52, 50, dark(c, 0.45), 3.4) + LN(63, 30, 62, 52, dark(c, 0.45), 3.4)
      + P('M30 44 Q50 36 72 44', 'none', ' stroke="' + lite(c, 0.55) + '" stroke-width="4" fill="none" opacity=".85"')
      + RC(26, 64, 44, 16, dark(c, 0.3), ' stroke="' + INK + '" stroke-width="3.2" rx="4"')
      + CI(36, 72, 3.4, '#f4ce83') + CI(48, 72, 3.4, '#f4ce83') + CI(60, 72, 3.4, '#f4ce83')
      + LN(34, 34, 34, 56, '#ffffff', 3.4, 0.55); break;
    case 'weak': inner = '<g transform="translate(4 4) scale(.92)">' + iconPath('broken-sword', c) + '</g>' + P('M52 76 L64 86 L76 76', 'none', ' stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"'); break;
    case 'vulnerable': inner = breastplate(ctx, 50, 20, 56, 62, '#7d2430', c, null) + P('M50 24 L42 46 L56 58 L46 80', 'none', ' stroke="#13060a" stroke-width="5" fill="none" stroke-linecap="round"') + P('M42 46 L28 40 M56 58 L72 52', 'none', ' stroke="#13060a" stroke-width="3.6" fill="none"'); break;
    case 'frail': inner = P('M50 14 L78 26 L78 52 Q78 76 50 88 Q22 76 22 52 L22 26Z', c, ' opacity=".85" stroke="' + INK + '" stroke-width="3.4"') + LN(38, 30, 54, 50, INK, 4) + LN(54, 50, 42, 72, INK, 4) + LN(54, 50, 68, 42, INK, 3.2) + LN(47, 61, 34, 66, INK, 3.2); break;
    case 'burn': inner = flame(50, 80, 64, dark(c, 0.25), c) + flame(50, 80, 46, c, '#f4ce83') + flame(50, 80, 28, '#f08c2e', '#fff3c4')
      + CI(30, 34, 3.4, '#f4ce83') + CI(70, 28, 2.8, '#f08c2e') + CI(62, 44, 2.2, '#fff3c4'); break;
    case 'corrosion': inner = PG([[28, 78], [44, 60], [58, 72], [72, 58], [76, 82], [36, 88]], '#8a7a72', ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"')
      + P('M50 10 Q74 40 74 58 Q74 80 50 80 Q26 80 26 58 Q26 40 50 10Z', c, ' stroke="' + INK + '" stroke-width="3.4" opacity=".94"')
      + CI(41, 58, 6, '#ffffff', ' opacity=".85"') + CI(59, 46, 4.4, '#ffffff', ' opacity=".8"') + CI(52, 68, 3.4, '#e4d7ee', ' opacity=".9"')
      + P('M36 78 Q40 88 36 94 M62 76 Q66 86 62 92', 'none', ' stroke="' + c + '" stroke-width="4.4" fill="none" stroke-linecap="round"'); break;
    case 'regen': inner = P('M50 86 Q48 62 50 44', 'none', ' stroke="' + dark(c, 0.3) + '" stroke-width="6" fill="none" stroke-linecap="round"') + leaf(36, 42, 20, c, -42) + leaf(64, 34, 22, lite(c, 0.3), 42) + CI(50, 24, 8, '#f0e4cc', ' stroke="' + INK + '" stroke-width="2.6"') + EL(50, 88, 24, 6, dark(c, 0.45)); break;
    case 'thorns': inner = ''; for (var i = 0; i < 5; i++) inner += PG([[24 + i * 13, 82], [30 + i * 13, 22 + (i % 2) * 16], [38 + i * 13, 82]], c, ' stroke="' + INK + '" stroke-width="2.6"'); break;
    case 'ward': inner = haloRays(50, 50, 38, c, 12) + CI(50, 50, 15, lite(c, 0.55), ' stroke="' + INK + '" stroke-width="3"'); break;
    case 'barrier': inner = shieldArt(ctx, 24, 14, 52, 72, c, '#c69a50', 'sun') + CI(50, 50, 40, 'none', ' stroke="' + lite(c, 0.5) + '" stroke-width="4" stroke-dasharray="8 7" opacity=".85"'); break;
    case 'focus': inner = CI(50, 50, 32, 'none', ' stroke="' + c + '" stroke-width="6"') + LN(50, 8, 50, 28, c, 6) + LN(50, 72, 50, 92, c, 6) + LN(8, 50, 28, 50, c, 6) + LN(72, 50, 92, 50, c, 6) + CI(50, 50, 9, c); break;
    case 'echo': inner = P('M58 14 A37 37 0 1 0 58 86 A29 29 0 1 1 58 14Z', dark(c, 0.18), ' stroke="' + INK + '" stroke-width="3.4" opacity=".75"')
      + P('M72 22 A30 30 0 1 0 72 78 A23 23 0 1 1 72 22Z', lite(c, 0.35), ' stroke="' + INK + '" stroke-width="3.2"')
      + ST(80, 24, 6, '#ffffff', 0.95); break;
    case 'resolve': inner = rays(50, 46, 20, 40, 12, c, 0.9) + sword(ctx, 50, 62, 52, 0, '#f0e4cc', c); break;
    case 'entropy': inner = PG([[50, 18], [76, 38], [66, 74], [34, 74], [24, 38]], '#3a2438', ' stroke="' + c + '" stroke-width="3.4" stroke-linejoin="round"')
      + PG([[50, 18], [76, 38], [50, 50]], lite(c, 0.3), ' opacity=".8"') + PG([[24, 38], [50, 50], [34, 74]], dark(c, 0.3), ' opacity=".85"')
      + PG([[50, 50], [66, 74], [34, 74]], c, ' opacity=".55"') + CI(50, 50, 8, '#0b0306', ' stroke="' + lite(c, 0.5) + '" stroke-width="2.6"')
      + PG([[14, 16], [26, 24], [16, 32]], c) + PG([[86, 14], [76, 26], [88, 32]], lite(c, 0.4)) + PG([[82, 84], [70, 78], [76, 68]], c); break;
    case 'seed': inner = EL(50, 56, 19, 27, ctx.rad('#ffffff', dark(c, 0.2)), ' stroke="' + INK + '" stroke-width="3"') + branch(ctx, 50, 34, 30, -22, '#3d2a18', c) + branch(ctx, 50, 34, 30, 22, '#3d2a18', c); break;
    case 'mark': inner = P('M14 34 L14 14 L34 14 M66 14 L86 14 L86 34 M86 66 L86 86 L66 86 M34 86 L14 86 L14 66', 'none',
        ' stroke="' + c + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"')
      + CI(50, 50, 17, 'none', ' stroke="' + lite(c, 0.45) + '" stroke-width="5"') + CI(50, 50, 7, c)
      + LN(50, 24, 50, 34, c, 5) + LN(50, 66, 50, 76, c, 5) + LN(24, 50, 34, 50, c, 5) + LN(66, 50, 76, 50, c, 5); break;
    case 'silence': inner = ST(50, 50, 24, c, 0.92) + CI(50, 50, 34, 'none', ' stroke="' + lite(c, 0.4) + '" stroke-width="3" stroke-dasharray="5 6"') + chain(16, 30, 84, 70, 10, '#b6a38d') + chain(16, 70, 84, 30, 10, '#8a7a72'); break;
    case 'haste': inner = wing(ctx, 30, 58, 56, 1, lite(c, 0.35), dark(c, 0.1)) + wing(ctx, 24, 76, 44, 1, c, dark(c, 0.3)) + LN(14, 34, 40, 34, lite(c, 0.5), 5) + LN(10, 48, 32, 48, lite(c, 0.4), 5); break;
    case 'retain': inner = RC(28, 14, 44, 66, c, ' stroke="' + INK + '" stroke-width="3.4" rx="7"') + ST(50, 42, 13, '#ffffff', 0.92) + PG([[28, 62], [72, 62], [72, 76], [60, 68], [50, 78], [40, 68], [28, 76]], '#7d2430', ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"'); break;
    case 'stasis': inner = '<g transform="translate(14 10) scale(.72)">' + iconPath('hourglass', c) + '</g>' + LN(28, 16, 40, 30, '#f0e4cc', 4) + LN(72, 16, 60, 30, '#f0e4cc', 4) + ST(50, 50, 9, '#ffffff', 0.9); break;
    default: inner = ST(50, 50, 32, c);
  }
  var k = neg ? 0.86 : 0.93;
  return ctx.svg('0 0 100 100',
    s + '<g transform="translate(50 50) scale(' + k + ') translate(-50 -50)">' + inner + '</g>',
    null, specAttr('status') + sizeAttr(size));
}
function intentIcon(intent, size) {
  var colors = { attack: '#d94d58', multi: '#f08c2e', block: '#c69a50', buff: '#c69a50', debuff: '#9864bd', curse: '#9864bd', summon: '#62b879', charge: '#ffd97a', heal: '#62b879', special: '#f0d070', corrupt: '#9864bd', weaken: '#b98fd4', defend: '#c69a50' };
  var c = colors[intent] || '#c69a50', ctx = new Ctx('intent' + intent);
  var s = CI(50, 50, 46, ctx.rad(mix(c, '#311b22', 0.5), '#1b0a0f'), ' stroke="' + c + '" stroke-width="3"');
  switch (intent) {
    case 'attack': /* A-333: one red blade slashing DOWN, slash arc + impact */
      s += P('M22 26 Q58 40 74 78', 'none', ' stroke="#d94d58" stroke-width="8" fill="none" stroke-linecap="round" opacity=".45"')
        + P('M16 38 Q48 50 62 84', 'none', ' stroke="#ff8f9a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"')
        + downBlade(ctx, 46, 48, 74, -26, '#d94d58', '#f4ce83')
        + ST(66, 82, 10, '#ffd97a', 0.95) + ST(80, 68, 6, '#ff8f9a', 0.9);
      break;
    case 'multi': /* A-333: three interleaved downward blades, tips crossing */
      s += P('M14 30 Q40 44 52 80', 'none', ' stroke="#d94d58" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"')
        + P('M86 30 Q60 44 48 80', 'none', ' stroke="#f08c2e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"')
        + downBlade(ctx, 30, 46, 62, -34, '#c93a4a', '#f4ce83')
        + downBlade(ctx, 70, 46, 62, 34, '#f0642e', '#f4ce83')
        + downBlade(ctx, 50, 44, 70, 0, '#d94d58', '#ffd97a')
        + ST(50, 84, 8, '#ffd97a', 0.95) + ST(28, 76, 6, '#ff8f9a', 0.9) + ST(72, 76, 6, '#ffb37a', 0.9);
      break;
    case 'block': /* A-334: complete gold shield, jade accent */
      s += goldShield(ctx);
      break;
    case 'defend': /* complete gold shield inside a ward ring */
      s += '<g transform="translate(50 52) scale(.84) translate(-50 -50)">' + goldShield(ctx) + '</g>'
        + CI(50, 50, 43, 'none', ' stroke="#f0d070" stroke-width="3.6" stroke-dasharray="9 7"')
        + ST(50, 9, 7.5, '#f0d070', 0.95);
      break;
    case 'heal': /* A-334: white-green life flower */
      s += lifeFlower(ctx);
      break;
    case 'buff': /* A-335: rising gold war banner */
      s += warBanner(ctx);
      break;
    case 'debuff': /* A-335: broken purple sword + sinking chevrons */
      s += brokenBlade(ctx, -6)
        + P('M58 74 L70 84 L82 74', 'none', ' stroke="#9864bd" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"')
        + P('M58 86 L70 96 L82 86', 'none', ' stroke="#b98fd4" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"');
      break;
    case 'weaken': /* A-335: broken purple sword, tip fragment drooping */
      s += brokenBlade(ctx, 24)
        + P('M70 66 L70 86 M60 76 L70 88 L80 76', 'none', ' stroke="#b98fd4" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"');
      break;
    case 'corrupt': /* A-336: void droplet */
      s += voidDrop(ctx);
      break;
    case 'curse': /* A-336: broken black card */
      s += brokenCard(ctx);
      break;
    case 'summon':
      s += '<g transform="translate(14 14) scale(.72)">' + iconPath('gate', '#62b879') + '</g>'
        + ST(50, 30, 8, '#a8e6b8', 0.95);
      break;
    case 'charge':
      s += '<g transform="translate(14 14) scale(.72)">' + iconPath('bolt', '#f08c2e') + '</g>';
      break;
    case 'special':
      s += '<g transform="translate(14 14) scale(.72)">' + iconPath('orbit', '#f0d070') + '</g>';
      break;
    default:
      s += '<g transform="translate(14 14) scale(.72)">' + iconPath('star', c) + '</g>';
  }
  if (intent === 'attack' || intent === 'multi' || intent === 'charge') {
    s += '<g><circle cx="50" cy="50" r="44" fill="none" stroke="#d94d58" stroke-width="3.4" opacity=".8">'
       + (artGate().motion
          ? '<animate attributeName="r" ' + smilSteps(8, function (t) { return (44.5 + 2.5 * Math.sin(t * Math.PI * 2 - Math.PI / 2)).toFixed(1); }) + ' dur="2.4s" repeatCount="indefinite"/>'
          + '<animate attributeName="opacity" ' + smilSteps(8, function (t) { return (0.58 + 0.28 * Math.sin(t * Math.PI * 2 + Math.PI / 2)).toFixed(2); }) + ' dur="2.4s" repeatCount="indefinite"/>'
          : '')
       + '</circle></g>';
  }
  if (intent === 'charge') s += CI(50, 50, 9, '#fff3c4') + '<g><circle cx="50" cy="50" r="13" fill="none" stroke="#ffd97a" stroke-width="3">'
       + (artGate().motion
          ? '<animate attributeName="r" ' + smilSteps(8, function (t) { return (8 + 9 * t).toFixed(1); }) + ' dur="2s" repeatCount="indefinite"/>'
          + '<animate attributeName="opacity" ' + smilSteps(8, function (t) { return (0.95 - 0.85 * t).toFixed(2); }) + ' dur="2s" repeatCount="indefinite"/>'
          : '')
       + '</circle></g>';
  return ctx.svg('0 0 100 100', s, null, specAttr('intent') + sizeAttr(size));
}
function nodeIcon(type, size) {
  var ctx = new Ctx('node' + type), s = '', c = '#c69a50', inner = '';
  switch (type) {
    case 'battle': c = '#ff5a4e';
      inner = sword(ctx, 36, 78, 62, -32, '#ffffff', c) + sword(ctx, 64, 78, 62, 32, '#ffe9a8', c) + ST(50, 34, 9, '#ffd97a', 0.95); break;
    case 'elite': c = '#f08c2e';
      inner = headArt(ctx, 50, 52, 34, 'skull', '#e9e2d0', c, '#ff4a3a') + PG([[26, 30], [34, 12], [44, 26], [50, 10], [56, 26], [66, 12], [74, 30]], '#b03030', ' stroke="' + INK + '" stroke-width="2.4"'); break;
    case 'boss': c = '#ffd97a';
      inner = rays(50, 52, 28, 44, 12, c, 0.85) + RC(24, 26, 52, 58, ctx.grad('#7d2430', '#3d0f16', 0.7, 1), ' stroke="#c69a50" stroke-width="3.4" rx="8"') + PG([[24, 30], [50, 8], [76, 30]], ctx.grad('#6d4c26', '#241408', 0.7, 1), ' stroke="#c69a50" stroke-width="3"') + crownArt(ctx, 50, 52, 62, '#d9a84f', ['#e05a6b', '#d9c49a', '#62b879'], false) + RC(18, 82, 64, 8, '#c69a50', ' stroke="' + INK + '" stroke-width="2.2"'); break;
    case 'event': c = '#b98fd4';
      inner = RC(26, 18, 48, 64, ctx.grad('#f2e6c8', '#c9b183', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="7"') + EL(26, 50, 8, 32, '#e9dcc0', ' stroke="' + INK + '" stroke-width="2.4"') + EL(74, 50, 8, 32, '#e9dcc0', ' stroke="' + INK + '" stroke-width="2.4"') + P('M40 40 Q40 26 52 26 Q64 26 62 38 Q60 46 50 50 L50 58', 'none', ' stroke="#945bbc" stroke-width="6" fill="none" stroke-linecap="round"') + CI(50, 70, 4.4, '#945bbc'); break;
    case 'shop': c = '#ffcf4d';
      inner = PG([[14, 30], [26, 14], [74, 14], [86, 30], [74, 24], [62, 32], [50, 24], [38, 32], [26, 24]], ctx.grad('#b64c5e', '#531c2c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"')
        + relicObject(ctx, 'scales', 50, 62, 34, '#e8b64d', '#c69a50')
        + CI(24, 86, 7.5, '#ffd97a', ' stroke="' + INK + '" stroke-width="2"') + CI(76, 86, 7.5, '#ffd97a', ' stroke="' + INK + '" stroke-width="2"'); break;
    case 'camp': c = '#ff8a3a';
      inner = PG([[50, 16], [88, 78], [12, 78]], ctx.grad('#b64c5e', '#531c2c', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + PG([[50, 42], [68, 78], [32, 78]], '#290f17') + flame(50, 78, 34, '#e05a2e', '#ffe9a8') + LN(30, 86, 70, 80, '#5a3d24', 7) + LN(30, 80, 70, 86, '#5a3d24', 7) + EL(24, 88, 9, 6, '#8a7a72', ' stroke="' + INK + '" stroke-width="2"') + EL(76, 88, 9, 6, '#8a7a72', ' stroke="' + INK + '" stroke-width="2"') + EL(50, 92, 10, 5.4, '#6d5a52', ' stroke="' + INK + '" stroke-width="2"'); break;
    case 'treasure': c = '#c69a50';
      inner = RC(16, 44, 68, 40, ctx.grad('#8a5a34', '#4c2c14', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="5"') + P('M16 46 Q18 20 50 20 Q82 20 84 46Z', ctx.grad('#a86f3e', '#5a3d24', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + RC(16, 42, 68, 9, '#c9a24d', ' stroke="' + INK + '" stroke-width="2.2"') + RC(42, 40, 16, 24, '#ffd97a', ' stroke="' + INK + '" stroke-width="2.6" rx="4"') + CI(50, 50, 4.6, INK) + sparkles(ctx, 14, 6, 72, 30, 8, ['#ffd97a', '#ffffff'], 3.4); break;
    case 'forge': case 'smith': c = '#f2a541';
      inner = PG([[12, 58], [88, 58], [64, 72], [68, 88], [32, 88], [36, 72]], ctx.grad('#c8b38f', '#633d43', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + '<g transform="rotate(34 50 42)">' + RC(44, 34, 12, 44, '#5a3d24', ' stroke="' + INK + '" stroke-width="2.4"') + RC(28, 14, 44, 24, ctx.grad('#f1e9db', '#9e6d75', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="4"') + '</g>' + sparkles(ctx, 16, 44, 68, 24, 9, ['#ffd97a', '#f08c2e'], 3.4); break;
    case 'alchemy': c = '#62b879';
      inner = potionBottle(ctx, 28, 64, 34, 52, '#9864bd', 1) + potionBottle(ctx, 72, 64, 34, 52, '#e05a6b', 3) + potionBottle(ctx, 50, 54, 44, 72, '#2fbf71', 2) + CI(38, 22, 6, '#cfe0b8', ' opacity=".85"') + CI(64, 16, 4.6, '#cfe0b8', ' opacity=".85"'); break;
    case 'shrine': c = '#e2d1b4';
      inner = P('M24 88 L24 40 Q24 14 50 14 Q76 14 76 40 L76 88Z', ctx.grad('#723a43', '#36131e', 0.7, 1), ' stroke="' + c + '" stroke-width="3.4"') + ST(50, 40, 15, '#fff3c4', 0.98) + RC(30, 66, 40, 8, ctx.grad('#c8b38f', '#6d5836', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + RC(36, 74, 8, 14, '#6d5836') + RC(56, 74, 8, 14, '#6d5836') + P('M40 66 Q50 56 60 66Z', '#c69a50', ' stroke="' + INK + '" stroke-width="2.2"') + flame(50, 62, 16, '#f08c2e', '#ffe9a8') + candles(ctx, 24, 90, 1, c) + candles(ctx, 68, 90, 1, c); break;
    case 'hidden': c = '#62b879';
      inner = EL(50, 50, 40, 25, ctx.grad('#ffffff', '#c0ad8d', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(50, 50, 15, ctx.rad('#f0e4cc', '#2e6b45'), ' stroke="' + INK + '" stroke-width="2.6"') + EL(50, 50, 5.5, 11, '#0c0406') + CI(44, 42, 4, '#ffffff'); break;
    case 'observatory': c = '#d9c49a';
      inner = EL(50, 50, 44, 17, 'none', ' stroke="' + c + '" stroke-width="3.4" transform="rotate(-18 50 50)"')
        + EL(50, 50, 36, 12, 'none', ' stroke="#9864bd" stroke-width="2.6" stroke-dasharray="6 5" transform="rotate(16 50 50)"')
        + '<g transform="rotate(-38 50 52)">' + RC(42, 8, 16, 58, ctx.grad('#e9dcc0', '#8a6d3c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8" rx="6"')
        + RC(39, 4, 22, 12, '#7d2430', ' stroke="' + INK + '" stroke-width="2.4" rx="4"') + CI(50, 62, 8, '#391923', ' stroke="#c69a50" stroke-width="2.6"') + '</g>'
        + LN(50, 66, 34, 90, '#6d4c26', 6) + LN(50, 66, 66, 90, '#6d4c26', 6) + ST(80, 24, 8, '#ffd97a', 0.95) + ST(20, 34, 6, '#f0e4cc', 0.9); break;
    case 'rift': c = '#9864bd';
      inner = P('M50 6 L62 34 L46 48 L64 66 L50 94 L38 66 L54 48 L38 34Z', ctx.grad('#3d0f2e', '#12040e', 0.7, 1), ' stroke="' + c + '" stroke-width="3.6" stroke-linejoin="round"')
        + P('M50 16 L57 36 L47 48 L58 64 L50 84', 'none', ' stroke="#d6c0e5" stroke-width="3.4" fill="none" stroke-linecap="round"')
        + crystal(ctx, 24, 30, 13, c, -24) + crystal(ctx, 78, 38, 11, '#b98fd4', 28) + crystal(ctx, 26, 74, 10, '#7c4d9e', 18) + crystal(ctx, 76, 78, 12, c, -16)
        + sparkles(ctx, 10, 8, 80, 84, 9, ['#d6c0e5', '#9864bd'], 3); break;
    case 'start': c = '#ffffff';
      inner = LN(34, 12, 34, 90, '#5a3d24', 6) + PG([[34, 14], [80, 28], [34, 46]], ctx.grad('#62b879', '#1f7a4c', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + ST(52, 30, 8, '#ffffff', 0.95); break;
    default:
      inner = ST(50, 50, 34, c) + CI(50, 50, 12, '#fff3c4', ' stroke="' + INK + '" stroke-width="2.6"');
  }
  s += CI(50, 50, 47, ctx.rad(mix(c, '#3f222b', 0.34), '#1b0a0f'), ' stroke="' + c + '" stroke-width="3.6"');
  s += ringTicks(50, 50, 41, 12, lite(c, 0.5), 5, 2.6, 0.95);
  s += inner;
  return ctx.svg('0 0 100 100', s, null, specAttr('node') + sizeAttr(size));
}

/* Round24 B section97 attack-effect shapes: one silhouette per effect
   family, static SVG for the UI fx overlay (CSS owns the motion).
   Wiring: ui fx layer calls AR.Art.fxArt(kind, color). */
function fxArt(kind, color) {
  var c = color || '#f4ce83', ctx = new Ctx('fx' + kind), s = '', i;
  switch (kind) {
    case 'slash': /* A-506 thick tapering metal arc + contact sparks */
      s += P('M18 82 Q52 8 96 20 Q58 34 34 88Z', '#f0e4cc', ' opacity=".92"') + P('M30 84 Q58 26 92 26 Q60 40 42 86Z', c, ' opacity=".85"');
      for (i = 0; i < 6; i++) s += ST(78 + (i % 3) * 8, 18 + Math.floor(i / 3) * 14, 6, '#ffffff', 0.95);
      break;
    case 'heavy': /* A-507 charged overhead arc + ground shock + rubble */
      s += P('M50 4 Q92 30 88 78 Q70 40 50 30 Q30 40 12 78 Q8 30 50 4Z', c, ' opacity=".9"') + P('M50 16 Q76 36 74 68 Q62 42 50 36 Q38 42 26 68 Q24 36 50 16Z', '#fff6da', ' opacity=".9"');
      s += EL(50, 88, 42, 9, 'none', ' stroke="' + c + '" stroke-width="5"') + EL(50, 88, 26, 6, 'none', ' stroke="#f0e4cc" stroke-width="3.4"');
      for (i = 0; i < 7; i++) s += PG([[16 + i * 11, 86], [21 + i * 11, 76 - (i % 3) * 5], [26 + i * 11, 86]], '#6e4a2c', ' stroke="' + INK + '" stroke-width="2"');
      break;
    case 'multi': /* A-508 three staggered blades converging */
      for (i = 0; i < 3; i++) s += '<g transform="translate(' + (i * 22 - 22) + ' ' + (i * 10 - 8) + ') rotate(' + (i * 14 - 14) + ' 50 50)">' + P('M26 86 Q50 18 82 14 Q54 32 40 88Z', i === 1 ? '#fff6da' : c, ' opacity=".9"') + '</g>';
      s += ST(72, 22, 9, '#ffffff', 0.95);
      break;
    case 'fire': /* A-509 bright core, orange-red outer flame, embers */
      s += flame(50, 88, 78, '#d94d2e', '#f08c2e') + flame(50, 86, 50, '#f08c2e', '#ffd23e') + flame(50, 84, 28, '#ffd23e', '#fff6da');
      for (i = 0; i < 8; i++) s += CI(24 + ctx.r() * 52, 14 + ctx.r() * 40, 2.6, '#f08c2e', ' opacity=".9"');
      break;
    case 'moonblade': /* A-510 slender silver crescent + mirror shards */
      s += P('M70 6 A46 46 0 1 0 70 94 A37 37 0 1 1 70 6Z', '#f0e4cc', ' stroke="' + INK + '" stroke-width="3"') + P('M64 14 A38 38 0 1 0 64 86 A30 30 0 1 1 64 14Z', c, ' opacity=".55"');
      for (i = 0; i < 5; i++) s += crystal(ctx, 76 + (i % 2) * 12, 22 + i * 14, 9, '#e9e2d0', i * 36);
      break;
    case 'voidrift': /* A-511 inward rift, orbiting shards, dark core */
      s += P('M50 6 L62 34 L88 30 L66 50 L90 70 L62 66 L52 94 L40 66 L12 72 L34 50 L10 30 L38 34Z', '#260b13', ' stroke="#9864bd" stroke-width="3.6" stroke-linejoin="round"') + CI(50, 50, 15, '#0b0306', ' stroke="#9864bd" stroke-width="3"') + EL(50, 50, 44, 15, 'none', ' stroke="#9864bd" stroke-width="3.4" stroke-dasharray="7 5" transform="rotate(-18 50 50)"');
      for (i = 0; i < 6; i++) s += crystal(ctx, 50 + Math.cos(i) * 40, 50 + Math.sin(i) * 34, 8, '#b98fd4', i * 40);
      break;
    case 'roots': /* A-512 ground roots, glowing leaves, thorns */
      for (i = 0; i < 5; i++) s += P('M' + (18 + i * 16) + ' 92 Q' + (26 + i * 14) + ' ' + (58 - (i % 3) * 12) + ' ' + (14 + i * 18) + ' ' + (34 - (i % 2) * 10), 'none', ' stroke="#2e6b45" stroke-width="7" fill="none" stroke-linecap="round"');
      for (i = 0; i < 7; i++) s += leaf(18 + i * 11, 30 + (i % 3) * 14, 13, i % 2 ? '#62b879' : '#7ed6a0', i * 34 - 60);
      s += EL(50, 92, 44, 8, '#173d28', ' opacity=".8"') + ST(50, 52, 8, '#cfe0b8', 0.9);
      break;
    case 'astral': /* A-513 orbiting stars, constellation lines, meteor tail */
      s += EL(50, 52, 42, 17, 'none', ' stroke="' + c + '" stroke-width="3.4" transform="rotate(-20 50 52)"') + CI(50, 52, 13, '#fff6da', ' stroke="' + INK + '" stroke-width="2.6"');
      var pts = [[16, 30], [38, 16], [64, 24], [84, 44], [70, 76], [34, 80]];
      for (i = 0; i < pts.length; i++) { s += ST(pts[i][0], pts[i][1], 9, c, 0.95); if (i) s += LN(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], lite(c, 0.4), 2.4, 0.8); }
      s += P('M84 10 L58 34 L70 36 L92 16Z', '#ffffff', ' opacity=".85"');
      break;
    case 'heal': /* A-514 rising warm petals + life flower core */
      s += '<g transform="translate(18 14) scale(0.64)">' + lifeFlower(ctx) + '</g>';
      for (i = 0; i < 8; i++) s += EL(20 + i * 9, 84 - (i % 4) * 16, 5, 9, i % 2 ? '#7ed6a0' : '#f4ce83', ' opacity=".85" transform="rotate(' + (i * 24 - 60) + ' ' + (20 + i * 9) + ' ' + (84 - (i % 4) * 16) + ')"');
      break;
    case 'shield': /* A-515 layered translucent shield plates + halo */
      s += '<g transform="translate(14 8) scale(0.72)">' + goldShield(ctx) + '</g>' + EL(50, 50, 46, 20, 'none', ' stroke="#f4ce83" stroke-width="3.4" opacity=".85" transform="rotate(-14 50 50)"') + ST(50, 18, 7, '#fff6da', 0.95);
      break;
    case 'shieldbreak': /* A-516 cracked shield, shards scattering out */
      s += P('M50 10 L80 20 L80 46 Q80 70 50 86 L50 10Z', '#c69a50', ' stroke="' + INK + '" stroke-width="3.4"') + P('M46 14 L22 22 L24 48 Q28 68 46 80Z', '#8a5a24', ' stroke="' + INK + '" stroke-width="3.4" transform="translate(-4 3) rotate(-7 34 48)"');
      s += P('M50 12 L42 34 L56 48 L44 66 L52 84', 'none', ' stroke="#fff6da" stroke-width="3.6" fill="none"');
      for (i = 0; i < 7; i++) s += PG([[14 + i * 12, 20 + (i % 3) * 26], [20 + i * 12, 14 + (i % 3) * 26], [22 + i * 12, 26 + (i % 3) * 26]], '#f4ce83', ' stroke="' + INK + '" stroke-width="1.8"');
      break;
    default: s += ST(50, 50, 38, c) + CI(50, 50, 13, lite(c, 0.5), ' stroke="' + INK + '" stroke-width="3"');
  }
  return ctx.svg('0 0 100 100', s, null, specAttr('icon'));
}
function logoArt() {
  var ctx = new Ctx('logo'), s = '';
  s += EL(320, 104, 210, 92, '#c69a50', ' opacity=".14"');
  s += wing(ctx, 262, 122, 118, -1, '#e9c46b', '#6d4c26') + wing(ctx, 378, 122, 118, 1, '#e9c46b', '#6d4c26');
  s += starRing(320, 104, 196, 58, '#c69a50', 14);
  s += starRing(320, 104, 168, 92, '#e2d1b4', 12);
  /* throne silhouette */
  s += RC(272, 66, 96, 104, ctx.grad('#3a2c1c', '#120c06', 0.65, 1), ' stroke="' + '#c69a50' + '" stroke-width="3" rx="9"');
  s += PG([[272, 70], [320, 14], [368, 70]], ctx.grad('#6d4c26', '#241408', 0.7, 1), ' stroke="' + '#c69a50' + '" stroke-width="3"');
  s += crownArt(ctx, 320, 62, 76, '#c69a50', ['#e05a6b', '#d9c49a', '#62b879'], true);
  s += RC(292, 118, 56, 52, ctx.grad('#7d2430', '#3d0f16', 0.7, 1), ' stroke="' + '#c69a50' + '" stroke-width="2.4" rx="7"');
  /* eclipse core in front of throne back */
  s += rays(320, 104, 34, 54, 16, '#f2d98a', 0.9) + CI(320, 104, 32, '#11070a', ' stroke="' + '#f2d98a' + '" stroke-width="4"') + ST(320, 104, 13, '#fff6da', 0.95);
  s += sparkles(ctx, 60, 10, 520, 180, 34, ['#ffd97a', '#ffffff', '#e2d1b4'], 3.8);
  s += '<text x="320" y="234" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="54" font-weight="700" letter-spacing="6" fill="#f1dda8" stroke="#241408" stroke-width="1.2">ASTRAL REQUIEM</text>';
  s += LN(120, 252, 278, 252, '#c9a24d', 2.6) + LN(362, 252, 520, 252, '#c9a24d', 2.6) + ST(320, 252, 11, '#c69a50');
  s += '<text x="320" y="282" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="19" letter-spacing="9" fill="#ded0b9">THE SHATTERED HEAVENS</text>';
  return ctx.svg('0 0 640 300', s, null, specAttr('logo'));
}
function frameOrnament(color) {
  var c = color || '#c69a50', ctx = new Ctx('frame');
  var corner = function (x, y, sx, sy) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')">' + P('M0 34 L0 10 Q0 0 10 0 L34 0 L34 7 L12 7 Q7 7 7 12 L7 34Z', c) + ST(17, 17, 8, lite(c, 0.5)) + '</g>'; };
  return ctx.svg('0 0 100 100', corner(2, 2, 1, 1) + corner(98, 2, -1, 1) + corner(2, 98, 1, -1) + corner(98, 98, -1, -1), 'none', specAttr('frame'));
}
AR.Art = {
  logo: function () { return logoArt(); },
  hero: function (charId, growthStage, state) { return heroArt(charId, growthStage, state); },
  enemy: function (def, opts) { return enemyArt(def, opts); },
  npc: function (def, state) { return npcArt(def, state); },
  cardArt: function (card) { return cardArt(card); },
  relicIcon: function (relic) { return relicIcon(relic); },
  potionIcon: function (potion) { return potionIcon(potion); },
  scene: function (chapterIdx, bossBool, phase) { return sceneArt(chapterIdx, bossBool, phase); },
  attrIcon: function (attr, size) { return attrIcon(attr, size); },
  statusIcon: function (id, size) { return statusIcon(id, size); },
  intentIcon: function (intent, size) { return intentIcon(intent, size); },
  nodeIcon: function (type, size) { return nodeIcon(type, size); },
  icon: function (name, color, size) { return icon(name, color, size); },
  achievementIcon: function (ach, done, size) { return achievementIcon(ach, done, size); },
  summonArt: function (id, state) { return summonArt(id, state); },
  frameOrnament: function (color) { return frameOrnament(color); },
  resonanceFx: function (id, color) { return resonanceFxArt(id, color); },
  fxArt: function (kind, color) { return fxArt(kind, color); },
  fxKinds: ['slash', 'heavy', 'multi', 'fire', 'moonblade', 'voidrift', 'roots', 'astral', 'heal', 'shield', 'shieldbreak'],
  spec: ART_SPEC,
  states: ART_STATES.slice(),
  npcStates: ART_STATES.concat(['greet', 'talk', 'trade', 'refuse'])
};
})();
