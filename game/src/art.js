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
function Ctx(seed) { this.p = 'g' + (++UID) + '_'; this.defs = []; this.r = RNG(seed); this.n = 0; }
Ctx.prototype.grad = function (c1, c2, x2, y2) { var id = this.p + (this.n++); this.defs.push('<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 0.7 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + mix(c1, c2, 0.55) + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>'); return 'url(#' + id + ')'; };
Ctx.prototype.rad = function (c1, c2) { var id = this.p + (this.n++); this.defs.push('<radialGradient id="' + id + '" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".6" stop-color="' + mix(c1, c2, 0.6) + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>'); return 'url(#' + id + ')'; };
Ctx.prototype.svg = function (vb, body, par) { return '<svg viewBox="' + vb + '" preserveAspectRatio="' + (par || 'xMidYMid meet') + '" xmlns="http://www.w3.org/2000/svg"><defs>' + this.defs.join('') + '</defs>' + body + '</svg>'; };
function f(n) { return Math.round(n * 10) / 10; }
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
function chain(x1, y1, x2, y2, sag, c) { var s = '', n = 9; for (var i = 0; i <= n; i++) { var t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag; s += EL(x, y, 6, 4, 'none', ' stroke="' + c + '" stroke-width="2.4" transform="rotate(' + (i % 2 ? 55 : -25) + ' ' + f(x) + ' ' + f(y) + ')"'); } return s; }
function wing(ctx, x, y, s, dir, c1, c2) { var out = ''; for (var row = 0; row < 3; row++) { var n = 6 - row; for (var i = 0; i < n; i++) { var t = i / (n - 1 || 1), fx = x + dir * (t * s * (1 - row * 0.16)), fy = y - Math.sin(t * 1.25) * s * 0.52 + row * s * 0.17, fl = s * (0.62 - row * 0.13) * (0.55 + t * 0.6), ang = dir * (18 + t * 52) + (dir < 0 ? 180 : 0); out += '<g transform="translate(' + f(fx) + ' ' + f(fy) + ') rotate(' + f(ang) + ')">' + P('M0 0 Q' + fl * 0.32 + ' ' + (-fl * 0.16) + ' ' + fl + ' 0 Q' + fl * 0.3 + ' ' + fl * 0.2 + ' 0 ' + fl * 0.1 + 'Z', ctx.grad(lite(row ? c2 : c1, 0.25), dark(row ? c1 : c2, 0.3), 1, 0.3), ' stroke="' + INK + '" stroke-width="1.6"') + LN(2, 1, fl * 0.92, 0, lite(c1, 0.55), 1.2, 0.65) + '</g>'; } } return out; }
function sword(ctx, x, y, len, ang, blade, accent) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + PG([[0, -len], [len * 0.055, -len * 0.82], [len * 0.045, 0], [-len * 0.045, 0], [-len * 0.055, -len * 0.82]], ctx.grad(lite(blade, 0.6), dark(blade, 0.25), 1, 0.1), ' stroke="' + INK + '" stroke-width="2"') + PG([[0, -len], [len * 0.055, -len * 0.82], [len * 0.045, 0], [0, 0]], '#ffffff', ' opacity=".38"') + LN(0, -len * 0.94, 0, -4, accent, 2.6, 0.95) + P('M' + (-len * 0.17) + ' 4 Q0 ' + (-len * 0.06) + ' ' + len * 0.17 + ' 4 L' + len * 0.13 + ' ' + len * 0.07 + ' Q0 ' + len * 0.02 + ' ' + (-len * 0.13) + ' ' + len * 0.07 + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"') + RC(-len * 0.035, len * 0.06, len * 0.07, len * 0.17, '#2a1c12', ' stroke="' + INK + '" stroke-width="1.6"') + LN(-len * 0.035, len * 0.1, len * 0.035, len * 0.14, accent, 2) + LN(-len * 0.035, len * 0.16, len * 0.035, len * 0.2, accent, 2) + CI(0, len * 0.28, len * 0.055, ctx.rad(lite(accent, 0.7), dark(accent, 0.2)), ' stroke="' + INK + '" stroke-width="2"') + ST(0, -len * 0.55, len * 0.07, '#ffffff', 0.75) + '</g>'; }
function shieldArt(ctx, x, y, w, h, c, accent, emblem) { var d = 'M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.42) + ' Q' + (x + w) + ' ' + (y + h * 0.82) + ' ' + (x + w / 2) + ' ' + (y + h) + ' Q' + x + ' ' + (y + h * 0.82) + ' ' + x + ' ' + (y + h * 0.42) + 'Z'; var s = P(d, ctx.grad(dark(accent, 0.1), dark(accent, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="3"'); var ix = x + w * 0.1, iy = y + h * 0.07, iw = w * 0.8, ih = h * 0.84; s += P('M' + ix + ' ' + iy + ' L' + (ix + iw) + ' ' + iy + ' L' + (ix + iw) + ' ' + (iy + ih * 0.42) + ' Q' + (ix + iw) + ' ' + (iy + ih * 0.8) + ' ' + (ix + iw / 2) + ' ' + (iy + ih) + ' Q' + ix + ' ' + (iy + ih * 0.8) + ' ' + ix + ' ' + (iy + ih * 0.42) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.5), 0.75, 1), ' stroke="' + lite(accent, 0.35) + '" stroke-width="2"'); s += PO('M' + (x + w * 0.55) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.42) + ' Q' + (x + w) + ' ' + (y + h * 0.82) + ' ' + (x + w / 2) + ' ' + (y + h) + ' Q' + (x + w * 0.58) + ' ' + (y + h * 0.6) + ' ' + (x + w * 0.55) + ' ' + y + 'Z', '#000000', 0.28); s += LN(x + w * 0.16, y + h * 0.1, x + w * 0.16, y + h * 0.62, '#ffffff', 3, 0.4); for (var i = 0; i < 7; i++) s += CI(x + w * (0.1 + i * 0.133), y + h * 0.045, 2.6, lite(accent, 0.55)); var cx = x + w / 2, cy = y + h * 0.42; if (emblem === 'moon') s += P('M' + (cx + w * 0.16) + ' ' + (cy - h * 0.16) + ' A' + w * 0.2 + ' ' + w * 0.2 + ' 0 1 0 ' + (cx + w * 0.16) + ' ' + (cy + h * 0.16) + ' A' + w * 0.16 + ' ' + w * 0.16 + ' 0 1 1 ' + (cx + w * 0.16) + ' ' + (cy - h * 0.16) + 'Z', lite(accent, 0.55)); else if (emblem === 'eye') s += EL(cx, cy, w * 0.2, h * 0.1, '#f9f5ee') + CI(cx, cy, w * 0.08, accent) + CI(cx, cy, w * 0.035, INK); else if (emblem === 'leaf') s += leaf(cx, cy, h * 0.17, lite(accent, 0.3), 18); else s += rays(cx, cy, w * 0.07, w * 0.24, 8, lite(accent, 0.45), 0.95) + CI(cx, cy, w * 0.11, ctx.rad('#fff3c4', accent), ' stroke="' + INK + '" stroke-width="2"'); s += LN(x + w * 0.72, y + h * 0.18, x + w * 0.6, y + h * 0.34, INK, 2, 0.55) + LN(x + w * 0.3, y + h * 0.66, x + w * 0.42, y + h * 0.78, INK, 2, 0.45); return s; }
function staffArt(ctx, x, y, len, ang, wood, glow, kind) { var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">'; s += P('M-4 ' + len + ' Q-7 ' + len * 0.4 + ' -3 0 L4 0 Q7 ' + len * 0.45 + ' 4 ' + len + 'Z', ctx.grad(lite(wood, 0.3), dark(wood, 0.5), 1, 0.2), ' stroke="' + INK + '" stroke-width="2"'); for (var i = 0; i < 5; i++) s += LN(-4, len * (0.18 + i * 0.17), 4, len * (0.24 + i * 0.17), dark(wood, 0.55), 2, 0.8); if (kind === 'blackhole') { s += CI(0, -26, 24, ctx.rad('#542231', '#0b0306'), ' stroke="' + glow + '" stroke-width="2.4"') + EL(0, -26, 44, 13, 'none', ' stroke="' + glow + '" stroke-width="3" opacity=".85" transform="rotate(-18 0 -26)"') + EL(0, -26, 36, 9, 'none', ' stroke="' + lite(glow, 0.5) + '" stroke-width="2" stroke-dasharray="6 5" transform="rotate(14 0 -26)"'); for (var j = 0; j < 6; j++) s += crystal(ctx, Math.cos(j) * 40, -26 + Math.sin(j * 2.1) * 20, 9, glow, j * 40); } else if (kind === 'seed') { s += branch(ctx, -3, 6, 52, -32, wood, glow) + branch(ctx, 3, 6, 52, 32, wood, glow) + EL(0, -30, 19, 26, ctx.rad('#d8ffe9', dark(glow, 0.25)), ' stroke="' + INK + '" stroke-width="2.4"') + P('M0 -52 Q10 -30 0 -8 Q-10 -30 0 -52', 'none', ' stroke="' + lite(glow, 0.6) + '" stroke-width="2.4" fill="none"') + sparkles(ctx, -34, -62, 68, 60, 8, [glow, '#ffffff'], 3.4); } else if (kind === 'astrolabe') { s += CI(0, -34, 30, 'none', ' stroke="' + glow + '" stroke-width="3.4"') + EL(0, -34, 38, 14, 'none', ' stroke="' + lite(glow, 0.4) + '" stroke-width="2.6" transform="rotate(-24 0 -34)"') + EL(0, -34, 14, 38, 'none', ' stroke="' + lite(glow, 0.25) + '" stroke-width="2.2" transform="rotate(18 0 -34)"') + crystal(ctx, 0, -34, 20, glow, 0) + ringTicks(0, -34, 31, 12, glow, 5, 2, 0.9); } else { s += crystalCluster(ctx, 0, -30, 26, glow); } return s + '</g>'; }
function axeArt(ctx, x, y, len, ang, c, accent) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + RC(-4, -len * 0.2, 8, len, ctx.grad('#5a3d24', '#241408', 1, 0), ' stroke="' + INK + '" stroke-width="2"') + P('M4 ' + (-len * 0.34) + ' Q' + len * 0.42 + ' ' + (-len * 0.3) + ' ' + len * 0.4 + ' ' + len * 0.06 + ' Q' + len * 0.18 + ' ' + len * 0.02 + ' 4 ' + len * 0.08 + 'Z', ctx.grad(lite(c, 0.55), dark(c, 0.4), 1, 0.4), ' stroke="' + INK + '" stroke-width="2.6"') + P('M' + len * 0.34 + ' ' + (-len * 0.26) + ' Q' + len * 0.42 + ' ' + (-len * 0.08) + ' ' + len * 0.36 + ' ' + len * 0.02 + ' L' + len * 0.28 + ' ' + (-len * 0.1) + 'Z', '#ffffff', ' opacity=".5"') + CI(len * 0.14, -len * 0.12, 7, accent, ' stroke="' + INK + '" stroke-width="2"') + PG([[-4, -len * 0.3], [-len * 0.2, -len * 0.18], [-4, -len * 0.05]], dark(c, 0.2), ' stroke="' + INK + '" stroke-width="2"') + '</g>'; }
function bookArt(ctx, x, y, w, c, accent, open) { var h = w * 0.78; if (!open) return '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + RC(-w / 2, -h / 2, w, h, ctx.grad(lite(c, 0.3), dark(c, 0.5), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="4"') + RC(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 'none', ' stroke="' + accent + '" stroke-width="2" rx="3"') + ST(0, -h * 0.08, w * 0.2, accent) + LN(-w * 0.28, h * 0.22, w * 0.28, h * 0.22, accent, 2.4) + LN(-w * 0.2, h * 0.34, w * 0.2, h * 0.34, lite(accent, 0.3), 2) + RC(-w / 2, -h / 2, 9, h, dark(c, 0.55)) + '</g>'; var s = ''; for (var i = 0; i < 5; i++) { s += LN(-w * 0.42, -h * 0.22 + i * h * 0.13, -w * 0.1, -h * 0.28 + i * h * 0.13, '#6d5836', 2, 0.75) + LN(w * 0.1, -h * 0.28 + i * h * 0.13, w * 0.42, -h * 0.22 + i * h * 0.13, '#6d5836', 2, 0.75); } return '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + P('M0 ' + (-h * 0.32) + ' Q' + (-w * 0.3) + ' ' + (-h * 0.52) + ' ' + (-w / 2) + ' ' + (-h * 0.4) + ' L' + (-w / 2) + ' ' + h * 0.42 + ' Q' + (-w * 0.28) + ' ' + h * 0.3 + ' 0 ' + h * 0.46 + 'Z', ctx.grad('#f4e8c8', '#b49b68', 0.4, 1), ' stroke="' + INK + '" stroke-width="2.4"') + P('M0 ' + (-h * 0.32) + ' Q' + w * 0.3 + ' ' + (-h * 0.52) + ' ' + w / 2 + ' ' + (-h * 0.4) + ' L' + w / 2 + ' ' + h * 0.42 + ' Q' + w * 0.28 + ' ' + h * 0.3 + ' 0 ' + h * 0.46 + 'Z', ctx.grad('#fff6da', '#c9ae76', 0.6, 1), ' stroke="' + INK + '" stroke-width="2.4"') + s + ST(0, -h * 0.05, w * 0.13, accent, 0.9) + '</g>'; }
function crownArt(ctx, x, y, w, c, gems, broken) { var h = w * 0.52, s = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">'; var pts = [[-w / 2, h * 0.4], [-w / 2, -h * 0.32], [-w * 0.3, h * 0.02], [-w * 0.16, -h * 0.52], [0, -h * 0.05], [w * 0.18, -h * (broken ? 0.2 : 0.58)], [w * 0.32, h * 0.02], [w / 2, -h * 0.36], [w / 2, h * 0.4]]; s += PG(pts, ctx.grad(lite(c, 0.5), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"'); s += RC(-w / 2, h * 0.28, w, h * 0.2, dark(c, 0.35), ' stroke="' + INK + '" stroke-width="2"'); [-0.32, 0, 0.32].forEach(function (t, i) { s += CI(w * t, h * 0.12, w * 0.07, ctx.rad(lite(gems[i % gems.length], 0.6), dark(gems[i % gems.length], 0.25)), ' stroke="' + INK + '" stroke-width="1.8"'); }); s += LN(-w * 0.42, -h * 0.2, -w * 0.42, h * 0.3, '#ffffff', 3, 0.45); if (broken) s += LN(w * 0.12, -h * 0.2, w * 0.2, h * 0.1, INK, 2.4) + LN(w * 0.2, h * 0.1, w * 0.14, h * 0.34, INK, 2.4); return s + '</g>'; }
function haloRays(cx, cy, r, c, n) { return rays(cx, cy, r * 0.72, r, n || 16, c, 0.5) + CI(cx, cy, r * 0.74, 'none', ' stroke="' + c + '" stroke-width="2.6" opacity=".8"') + CI(cx, cy, r * 0.6, 'none', ' stroke="' + lite(c, 0.4) + '" stroke-width="1.4" stroke-dasharray="4 6" opacity=".7"'); }
function cloak(ctx, cx, top, w, h, c, accent) { var s = P('M' + (cx - w * 0.32) + ' ' + top + ' Q' + (cx - w * 0.62) + ' ' + (top + h * 0.5) + ' ' + (cx - w * 0.55) + ' ' + (top + h) + ' L' + (cx - w * 0.2) + ' ' + (top + h * 0.94) + ' L' + (cx - w * 0.05) + ' ' + (top + h) + ' L' + (cx + w * 0.14) + ' ' + (top + h * 0.93) + ' L' + (cx + w * 0.34) + ' ' + (top + h) + ' L' + (cx + w * 0.56) + ' ' + (top + h * 0.96) + ' Q' + (cx + w * 0.6) + ' ' + (top + h * 0.45) + ' ' + (cx + w * 0.32) + ' ' + top + ' Q' + cx + ' ' + (top - h * 0.05) + ' ' + (cx - w * 0.32) + ' ' + top + 'Z', ctx.grad(lite(c, 0.22), dark(c, 0.62), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"'); for (var i = -2; i <= 2; i++) s += P('M' + (cx + i * w * 0.16) + ' ' + (top + h * 0.12) + ' Q' + (cx + i * w * 0.2) + ' ' + (top + h * 0.55) + ' ' + (cx + i * w * 0.17) + ' ' + (top + h * 0.95), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="3" fill="none" opacity=".65"'); s += LN(cx - w * 0.5, top + h * 0.97, cx + w * 0.52, top + h * 0.95, accent, 2.4, 0.75); return s; }
function pauldron(ctx, x, y, s, dir, c, accent) { var out = ''; for (var i = 0; i < 3; i++) { var w = s * (1 - i * 0.17), yy = y + i * s * 0.3; out += P('M' + (x - w * 0.55) + ' ' + (yy + s * 0.42) + ' Q' + x + ' ' + (yy - s * 0.5) + ' ' + (x + w * 0.55) + ' ' + (yy + s * 0.42) + ' Q' + x + ' ' + (yy + s * 0.62) + ' ' + (x - w * 0.55) + ' ' + (yy + s * 0.42) + 'Z', ctx.grad(lite(c, 0.45 - i * 0.1), dark(c, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.2"'); out += LN(x - w * 0.4, yy + s * 0.36, x + w * 0.4, yy + s * 0.36, accent, 1.8, 0.7); } out += PG([[x + dir * s * 0.42, y - s * 0.18], [x + dir * s * 0.85, y - s * 0.52], [x + dir * s * 0.55, y + s * 0.12]], ctx.grad(lite(accent, 0.4), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"'); return out; }
function breastplate(ctx, cx, y, w, h, c, accent, emblem) { var s = P('M' + (cx - w / 2) + ' ' + y + ' Q' + cx + ' ' + (y - h * 0.1) + ' ' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.72) + ' Q' + cx + ' ' + (y + h) + ' ' + (cx - w * 0.4) + ' ' + (y + h * 0.72) + 'Z', ctx.grad(lite(c, 0.42), dark(c, 0.52), 0.78, 1), ' stroke="' + INK + '" stroke-width="2.8"'); s += PO('M' + (cx + w * 0.08) + ' ' + y + ' L' + (cx + w / 2) + ' ' + y + ' L' + (cx + w * 0.4) + ' ' + (y + h * 0.72) + ' Q' + cx + ' ' + (y + h) + ' ' + (cx + w * 0.02) + ' ' + (y + h * 0.8) + 'Z', '#000000', 0.3); s += P('M' + (cx - w * 0.4) + ' ' + (y + h * 0.3) + ' Q' + (cx - w * 0.18) + ' ' + (y + h * 0.48) + ' ' + cx + ' ' + (y + h * 0.34) + ' Q' + (cx + w * 0.18) + ' ' + (y + h * 0.48) + ' ' + (cx + w * 0.4) + ' ' + (y + h * 0.3), 'none', ' stroke="' + dark(c, 0.5) + '" stroke-width="2.6" fill="none" opacity=".8"'); for (var i = 0; i < 3; i++) s += LN(cx - w * (0.34 - i * 0.05), y + h * (0.56 + i * 0.14), cx + w * (0.34 - i * 0.05), y + h * (0.56 + i * 0.14), dark(c, 0.45), 2.2, 0.75); s += LN(cx, y + h * 0.08, cx, y + h * 0.9, lite(c, 0.55), 2.4, 0.7); s += LN(cx - w * 0.42, y + h * 0.06, cx - w * 0.34, y + h * 0.66, '#ffffff', 3.4, 0.42); if (emblem === 'core') s += CI(cx, y + h * 0.36, w * 0.14, ctx.rad('#ffffff', accent), ' stroke="' + INK + '" stroke-width="2.4"') + runeCircle(cx, y + h * 0.36, w * 0.2, accent, 0.85); else if (emblem === 'moon') s += P('M' + (cx + w * 0.1) + ' ' + (y + h * 0.2) + ' A' + w * 0.15 + ' ' + w * 0.15 + ' 0 1 0 ' + (cx + w * 0.1) + ' ' + (y + h * 0.52) + ' A' + w * 0.12 + ' ' + w * 0.12 + ' 0 1 1 ' + (cx + w * 0.1) + ' ' + (y + h * 0.2) + 'Z', lite(accent, 0.5)); else if (emblem === 'leaf') s += leaf(cx, y + h * 0.36, h * 0.17, lite(accent, 0.35), 15); else if (emblem) s += rays(cx, y + h * 0.36, w * 0.06, w * 0.17, 8, lite(accent, 0.45), 0.95) + CI(cx, y + h * 0.36, w * 0.08, ctx.rad('#fff3c4', accent), ' stroke="' + INK + '" stroke-width="2"'); for (var j = 0; j < 6; j++) s += CI(cx - w * 0.42 + j * w * 0.168, y + h * 0.05, 2.2, lite(accent, 0.5)); return s; }
function armoredLegs(ctx, cx, y, h, c, accent, skirt) { var s = ''; if (skirt) { for (var i = -2; i <= 2; i++) s += PG([[cx + i * 17 - 10, y], [cx + i * 17 + 10, y], [cx + i * 19 + 7, y + h * 0.34], [cx + i * 19 - 7, y + h * 0.34]], ctx.grad(lite(c, 0.3), dark(c, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2"'); } [-1, 1].forEach(function (dir) { var lx = cx + dir * 24; s += P('M' + (lx - 15) + ' ' + y + ' L' + (lx + 15) + ' ' + y + ' L' + (lx + dir * 8 + 11) + ' ' + (y + h * 0.82) + ' L' + (lx + dir * 8 - 11) + ' ' + (y + h * 0.82) + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.4"'); s += EL(lx + dir * 4, y + h * 0.48, 13, 11, ctx.grad(lite(accent, 0.35), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); s += LN(lx - 12, y + h * 0.3, lx + 12, y + h * 0.3, dark(c, 0.5), 2.2, 0.8) + LN(lx - 10, y + h * 0.68, lx + 13, y + h * 0.68, dark(c, 0.5), 2.2, 0.8); s += PG([[lx + dir * 8 - 13, y + h * 0.82], [lx + dir * 8 + 13, y + h * 0.82], [lx + dir * 22, y + h], [lx + dir * 8 - 15, y + h]], ctx.grad(lite(c, 0.25), dark(c, 0.6)), ' stroke="' + INK + '" stroke-width="2.2"'); }); return s; }
function robeBody(ctx, cx, y, w, h, c, accent, trim) { var s = P('M' + (cx - w * 0.34) + ' ' + y + ' Q' + cx + ' ' + (y - 12) + ' ' + (cx + w * 0.34) + ' ' + y + ' Q' + (cx + w * 0.46) + ' ' + (y + h * 0.55) + ' ' + (cx + w * 0.52) + ' ' + (y + h) + ' L' + (cx + w * 0.24) + ' ' + (y + h * 0.95) + ' L' + cx + ' ' + (y + h) + ' L' + (cx - w * 0.26) + ' ' + (y + h * 0.94) + ' L' + (cx - w * 0.52) + ' ' + (y + h) + ' Q' + (cx - w * 0.46) + ' ' + (y + h * 0.5) + ' ' + (cx - w * 0.34) + ' ' + y + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.6), 0.78, 1), ' stroke="' + INK + '" stroke-width="2.8"'); s += PO('M' + (cx + w * 0.05) + ' ' + y + ' L' + (cx + w * 0.34) + ' ' + y + ' Q' + (cx + w * 0.46) + ' ' + (y + h * 0.55) + ' ' + (cx + w * 0.52) + ' ' + (y + h) + ' L' + cx + ' ' + (y + h) + ' Q' + (cx + w * 0.08) + ' ' + (y + h * 0.5) + ' ' + (cx + w * 0.05) + ' ' + y + 'Z', '#000000', 0.3); for (var i = -2; i <= 2; i++) s += P('M' + (cx + i * w * 0.13) + ' ' + (y + h * 0.16) + ' Q' + (cx + i * w * 0.17) + ' ' + (y + h * 0.55) + ' ' + (cx + i * w * 0.19) + ' ' + (y + h * 0.96), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="2.6" fill="none" opacity=".6"'); s += P('M' + (cx - w * 0.2) + ' ' + y + ' L' + cx + ' ' + (y + h * 0.3) + ' L' + (cx + w * 0.2) + ' ' + y + ' L' + (cx + w * 0.1) + ' ' + (y - 4) + ' L' + cx + ' ' + (y + h * 0.18) + ' L' + (cx - w * 0.1) + ' ' + (y - 4) + 'Z', ctx.grad(lite(accent, 0.35), dark(accent, 0.4)), ' stroke="' + INK + '" stroke-width="2"'); s += RC(cx - w * 0.3, y + h * 0.42, w * 0.6, 13, '#241408', ' stroke="' + accent + '" stroke-width="1.8"') + CI(cx, y + h * 0.42 + 6.5, 8, ctx.rad(lite(accent, 0.65), dark(accent, 0.25)), ' stroke="' + INK + '" stroke-width="2"'); if (trim) for (var j = 0; j < 7; j++) s += ST(cx - w * 0.36 + j * w * 0.12, y + h * 0.9, 5, lite(accent, 0.45), 0.85); return s; }
function arm(ctx, x, y, x2, y2, c, accent, gauntlet) { var mx = (x + x2) / 2, my = (y + y2) / 2 + 12; var s = P('M' + x + ' ' + y + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2, 'none', ' stroke="' + dark(c, 0.35) + '" stroke-width="21" fill="none" stroke-linecap="round"') + P('M' + x + ' ' + (y - 3) + ' Q' + mx + ' ' + (my - 4) + ' ' + x2 + ' ' + (y2 - 3), 'none', ' stroke="' + lite(c, 0.3) + '" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"'); s += CI(mx, my, 11, ctx.grad(lite(accent, 0.35), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); if (gauntlet) { s += CI(x2, y2, 12, ctx.grad(lite(c, 0.45), dark(c, 0.5)), ' stroke="' + INK + '" stroke-width="2.2"'); for (var i = -1; i <= 1; i++) s += LN(x2 + i * 6, y2 + 6, x2 + i * 7, y2 + 15, dark(c, 0.4), 3.4); } else s += CI(x2, y2, 8.5, '#c99b76', ' stroke="' + INK + '" stroke-width="1.8"'); return s; }
function eyesGlow(cx, cy, gap, c, r) { r = r || 3.4; return EL(cx - gap, cy, r * 1.7, r * 0.72, c) + EL(cx + gap, cy, r * 1.7, r * 0.72, c) + CI(cx - gap, cy, r * 0.55, '#ffffff') + CI(cx + gap, cy, r * 0.55, '#ffffff') + EL(cx, cy, gap * 2.6, r * 2.6, c, ' opacity=".16"'); }
function headArt(ctx, cx, cy, s, kind, c, accent, glow) { var g = ctx.grad(lite(c, 0.45), dark(c, 0.55), 0.75, 1), out = '';
  if (kind === 'helm') { out += P('M' + (cx - s * 0.52) + ' ' + (cy + s * 0.62) + ' L' + (cx - s * 0.5) + ' ' + (cy - s * 0.1) + ' Q' + (cx - s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + cx + ' ' + (cy - s * 0.86) + ' Q' + (cx + s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.1) + ' L' + (cx + s * 0.52) + ' ' + (cy + s * 0.62) + ' Q' + cx + ' ' + (cy + s * 0.82) + ' ' + (cx - s * 0.52) + ' ' + (cy + s * 0.62) + 'Z', g, ' stroke="' + INK + '" stroke-width="2.8"'); out += PO('M' + (cx + s * 0.08) + ' ' + (cy - s * 0.84) + ' Q' + (cx + s * 0.48) + ' ' + (cy - s * 0.78) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.1) + ' L' + (cx + s * 0.52) + ' ' + (cy + s * 0.62) + ' Q' + (cx + s * 0.24) + ' ' + (cy + s * 0.74) + ' ' + (cx + s * 0.06) + ' ' + (cy + s * 0.7) + 'Z', '#000000', 0.32); out += RC(cx - s * 0.4, cy - s * 0.14, s * 0.8, s * 0.2, '#0e0508', ' rx="' + s * 0.08 + '"'); out += eyesGlow(cx, cy - s * 0.04, s * 0.2, glow, s * 0.07); for (var i = -2; i <= 2; i++) out += LN(cx + i * s * 0.13, cy + s * 0.24, cx + i * s * 0.13, cy + s * 0.52, dark(c, 0.6), 3); out += LN(cx, cy - s * 0.84, cx, cy - s * 0.2, lite(accent, 0.45), 3.4) + CI(cx, cy - s * 0.62, s * 0.1, ctx.rad('#ffffff', accent), ' stroke="' + INK + '" stroke-width="2"'); out += P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.95) + ' ' + (cy - s * 0.72) + ' ' + (cx - s * 1.02) + ' ' + (cy - s * 0.18) + ' Q' + (cx - s * 0.72) + ' ' + (cy - s * 0.3) + ' ' + (cx - s * 0.5) + ' ' + (cy - s * 0.08) + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); out += P('M' + (cx + s * 0.5) + ' ' + (cy - s * 0.42) + ' Q' + (cx + s * 0.95) + ' ' + (cy - s * 0.72) + ' ' + (cx + s * 1.02) + ' ' + (cy - s * 0.18) + ' Q' + (cx + s * 0.72) + ' ' + (cy - s * 0.3) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.08) + 'Z', ctx.grad(lite(accent, 0.4), dark(accent, 0.45)), ' stroke="' + INK + '" stroke-width="2"'); }
  else if (kind === 'hood') { out += P('M' + cx + ' ' + (cy - s * 0.95) + ' Q' + (cx + s * 0.78) + ' ' + (cy - s * 0.6) + ' ' + (cx + s * 0.72) + ' ' + (cy + s * 0.72) + ' L' + (cx + s * 0.4) + ' ' + (cy + s * 0.55) + ' Q' + (cx + s * 0.46) + ' ' + (cy - s * 0.2) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.46) + ' ' + (cy - s * 0.2) + ' ' + (cx - s * 0.4) + ' ' + (cy + s * 0.55) + ' L' + (cx - s * 0.72) + ' ' + (cy + s * 0.72) + ' Q' + (cx - s * 0.78) + ' ' + (cy - s * 0.6) + ' ' + cx + ' ' + (cy - s * 0.95) + 'Z', g, ' stroke="' + INK + '" stroke-width="2.8"'); out += EL(cx, cy + s * 0.08, s * 0.42, s * 0.52, '#0c0406'); out += eyesGlow(cx, cy - s * 0.02, s * 0.19, glow, s * 0.07); out += P('M' + (cx - s * 0.62) + ' ' + (cy - s * 0.5) + ' Q' + cx + ' ' + (cy - s * 0.95) + ' ' + (cx + s * 0.62) + ' ' + (cy - s * 0.5), 'none', ' stroke="' + lite(accent, 0.4) + '" stroke-width="3" fill="none" opacity=".85"'); }
  else if (kind === 'mask') { out += P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.55) + ' Q' + cx + ' ' + (cy - s * 0.9) + ' ' + (cx + s * 0.5) + ' ' + (cy - s * 0.55) + ' L' + (cx + s * 0.42) + ' ' + (cy + s * 0.3) + ' L' + cx + ' ' + (cy + s * 0.85) + ' L' + (cx - s * 0.42) + ' ' + (cy + s * 0.3) + 'Z', ctx.grad(lite(c, 0.55), dark(c, 0.45), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"'); out += PO('M' + cx + ' ' + (cy - s * 0.82) + ' Q' + (cx + s * 0.5) + ' ' + (cy - s * 0.55) + ' ' + (cx + s * 0.42) + ' ' + (cy + s * 0.3) + ' L' + cx + ' ' + (cy + s * 0.85) + 'Z', '#000000', 0.3); out += EL(cx - s * 0.2, cy - s * 0.08, s * 0.13, s * 0.07, '#0c0406', ' transform="rotate(-14 ' + (cx - s * 0.2) + ' ' + cy + ')"') + EL(cx + s * 0.2, cy - s * 0.08, s * 0.13, s * 0.07, '#0c0406', ' transform="rotate(14 ' + (cx + s * 0.2) + ' ' + cy + ')"'); out += eyesGlow(cx, cy - s * 0.08, s * 0.2, glow, s * 0.055); out += LN(cx, cy - s * 0.7, cx, cy + s * 0.62, dark(accent, 0.25), 2.4, 0.8) + P('M' + (cx - s * 0.34) + ' ' + (cy + s * 0.34) + ' Q' + cx + ' ' + (cy + s * 0.46) + ' ' + (cx + s * 0.34) + ' ' + (cy + s * 0.34), 'none', ' stroke="' + dark(c, 0.55) + '" stroke-width="2.4" fill="none"'); out += ST(cx, cy - s * 0.5, s * 0.13, lite(accent, 0.55)); }
  else if (kind === 'skull') { out += EL(cx, cy - s * 0.08, s * 0.5, s * 0.58, ctx.rad('#f2ead2', '#8d7c58'), ' stroke="' + INK + '" stroke-width="2.8"'); out += RC(cx - s * 0.3, cy + s * 0.34, s * 0.6, s * 0.34, ctx.grad('#e6d9b8', '#7d6a44'), ' stroke="' + INK + '" stroke-width="2.4" rx="5"'); out += EL(cx - s * 0.2, cy - s * 0.06, s * 0.15, s * 0.19, '#0c0406') + EL(cx + s * 0.2, cy - s * 0.06, s * 0.15, s * 0.19, '#0c0406'); out += eyesGlow(cx, cy - s * 0.04, s * 0.2, glow, s * 0.06); out += PG([[cx, cy + s * 0.1], [cx - s * 0.09, cy + s * 0.32], [cx + s * 0.09, cy + s * 0.32]], '#0c0406'); for (var i2 = -2; i2 <= 2; i2++) out += LN(cx + i2 * s * 0.12, cy + s * 0.4, cx + i2 * s * 0.12, cy + s * 0.64, '#5d4c2c', 2.4); out += LN(cx - s * 0.34, cy - s * 0.5, cx - s * 0.18, cy - s * 0.28, '#6d5836', 2.2) + LN(cx + s * 0.3, cy - s * 0.56, cx + s * 0.2, cy - s * 0.34, '#6d5836', 2.2); }
  else if (kind === 'hair') { out += EL(cx, cy, s * 0.46, s * 0.58, ctx.grad('#8a6a52', '#3d2a1e', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.6"'); out += PO('M' + cx + ' ' + (cy - s * 0.58) + ' Q' + (cx + s * 0.46) + ' ' + (cy - s * 0.4) + ' ' + (cx + s * 0.44) + ' ' + cy + ' Q' + (cx + s * 0.4) + ' ' + (cy + s * 0.5) + ' ' + cx + ' ' + (cy + s * 0.58) + 'Z', '#000000', 0.35); out += P('M' + (cx - s * 0.55) + ' ' + (cy + s * 0.75) + ' Q' + (cx - s * 0.62) + ' ' + (cy - s * 0.55) + ' ' + cx + ' ' + (cy - s * 0.72) + ' Q' + (cx + s * 0.62) + ' ' + (cy - s * 0.55) + ' ' + (cx + s * 0.55) + ' ' + (cy + s * 0.75) + ' L' + (cx + s * 0.38) + ' ' + (cy + s * 0.5) + ' Q' + (cx + s * 0.42) + ' ' + (cy - s * 0.3) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx - s * 0.42) + ' ' + (cy - s * 0.3) + ' ' + (cx - s * 0.38) + ' ' + (cy + s * 0.5) + 'Z', ctx.grad(lite(c, 0.35), dark(c, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"'); out += eyesGlow(cx, cy - s * 0.04, s * 0.19, glow, s * 0.06); out += LN(cx - s * 0.12, cy + s * 0.34, cx + s * 0.12, cy + s * 0.34, '#2c1c12', 2.6); }
  else { out += EL(cx, cy, s * 0.48, s * 0.6, g, ' stroke="' + INK + '" stroke-width="2.8"') + eyesGlow(cx, cy, s * 0.2, glow, s * 0.07); }
  return out;
}

/* ---------- heroes ---------- */
var HERO_ACCENT = { dawn: '#ffb52e', lunar: '#dcc7a2', void: '#c9acdd', verdant: '#6fe8a8' };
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
function heroArt(charId, growthStage) {
  var stage = Math.max(1, Math.min(4, growthStage || 1));
  var accent = HERO_ACCENT[charId] || HERO_ACCENT.dawn;
  var ctx = new Ctx('hero' + charId), s = '';
  if (charId === 'lunar') {
    s += EL(150, 205, 118, 150, '#d9c49a', ' opacity=".13"') + haloRays(150, 118, 96, '#e2d1b4', 12);
    s += P('M196 46 A74 74 0 1 0 196 190 A58 58 0 1 1 196 46Z', ctx.grad('#f7edd2', '#caab74', 0.7, 1), ' opacity=".9"');
    for (var i = 0; i < 5; i++) s += crystal(ctx, 52 + i * 12, 128 + (i % 3) * 46, 15, '#e5d6bb', -24 + i * 13);
    s += shadow(150, 398, 86) + cloak(ctx, 150, 132, 166, 258, '#963d4c', '#dcc7a2');
    s += robeBody(ctx, 150, 142, 128, 248, '#b64c5e', '#f7edd2', true);
    s += arm(ctx, 104, 168, 66, 238, '#742f3b', '#d9c49a', false) + arm(ctx, 196, 168, 238, 226, '#742f3b', '#d9c49a', false);
    for (var j = 0; j < 4; j++) s += P('M66 238 Q150 ' + (196 + j * 26) + ' 238 226', 'none', ' stroke="#f4e3bb" stroke-width="1.8" fill="none" opacity=".75"');
    s += staffArt(ctx, 242, 150, 196, 7, '#c8b38f', '#d9c49a', 'astrolabe');
    s += headArt(ctx, 150, 102, 46, 'mask', '#f1e9db', '#d9c49a', '#e5d5b9');
    s += P('M112 66 Q96 150 104 238 L122 238 Q116 150 126 82Z', ctx.grad('#fbf9f6', '#cbb586', 0.7, 1), ' stroke="' + INK + '" stroke-width="2"') + P('M188 66 Q204 150 196 238 L178 238 Q184 150 174 82Z', ctx.grad('#f8f4ed', '#ccaf7e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2"');
    s += sparkles(ctx, 30, 40, 240, 330, 22, ['#f4e3bb', '#ffffff', '#d9c49a'], 4);
  } else if (charId === 'void') {
    s += EL(150, 205, 120, 152, '#9864bd', ' opacity=".15"') + runeCircle(150, 190, 112, '#9864bd', 0.5);
    s += tentacle(96, 250, 74, -1, '#421623', '#b98fd4') + tentacle(204, 250, 74, 1, '#421623', '#b98fd4') + tentacle(100, 170, 60, -1, '#310e19', '#9864bd') + tentacle(200, 170, 60, 1, '#310e19', '#9864bd');
    s += shadow(150, 398, 88) + cloak(ctx, 150, 130, 172, 262, '#681e34', '#c9acdd');
    s += armoredLegs(ctx, 150, 268, 122, '#3d1521', '#9864bd', true);
    s += breastplate(ctx, 150, 142, 122, 132, '#973e4d', '#e4d7ee', 'core');
    for (var i2 = 0; i2 < 6; i2++) s += crystal(ctx, 196 + (i2 % 3) * 13, 150 + Math.floor(i2 / 3) * 34, 13, '#9864bd', 24 + i2 * 9);
    s += pauldron(ctx, 88, 148, 46, -1, '#3d1521', '#9864bd') + pauldron(ctx, 212, 148, 52, 1, '#310e19', '#b98fd4');
    s += arm(ctx, 92, 178, 58, 262, '#3d1521', '#9864bd', true) + arm(ctx, 208, 178, 244, 244, '#310e19', '#b98fd4', true);
    s += chain(96, 258, 204, 258, 26, '#795a8f');
    s += staffArt(ctx, 248, 142, 210, 6, '#280f17', '#9864bd', 'blackhole');
    s += headArt(ctx, 150, 100, 46, 'hood', '#310e19', '#9864bd', '#d6c0e5');
    s += P('M150 52 L176 96 L162 128 L150 92 L138 128 L124 96Z', ctx.grad('#542231', '#220a11', 0.7, 1), ' stroke="' + INK + '" stroke-width="2"') + crystal(ctx, 150, 58, 15, '#b98fd4', 0);
    s += sparkles(ctx, 26, 36, 248, 340, 24, ['#b98fd4', '#9864bd', '#ffffff'], 4);
  } else if (charId === 'verdant') {
    s += EL(150, 205, 120, 152, '#6fbf8f', ' opacity=".14"') + haloRays(150, 120, 94, '#8fe6bb', 12);
    s += branch(ctx, 66, 392, 210, -24, '#3d2a18', '#3f9e68') + branch(ctx, 238, 392, 224, 22, '#33240f', '#57b97e');
    s += shadow(150, 398, 88) + cloak(ctx, 150, 134, 164, 256, '#1f7a4c', '#6fe8a8');
    s += robeBody(ctx, 150, 144, 126, 246, '#2f9e63', '#d8ffe9', true);
    for (var i3 = 0; i3 < 9; i3++) s += leaf(102 + (i3 % 3) * 44, 196 + Math.floor(i3 / 3) * 52, 15, i3 % 2 ? '#3f9e68' : '#67c98d', -40 + i3 * 17);
    s += pauldron(ctx, 90, 150, 42, -1, '#4a3520', '#6fbf8f') + pauldron(ctx, 210, 150, 42, 1, '#4a3520', '#6fbf8f');
    s += arm(ctx, 94, 176, 60, 254, '#1f5638', '#6fbf8f', false) + arm(ctx, 206, 176, 242, 240, '#1f5638', '#6fbf8f', false);
    s += staffArt(ctx, 246, 138, 214, 6, '#4a3520', '#6fbf8f', 'seed');
    s += headArt(ctx, 150, 102, 45, 'hair', '#2c1c12', '#6fbf8f', '#a8ffc9');
    s += branch(ctx, 126, 72, 54, -38, '#3d2a18', '#57b97e') + branch(ctx, 174, 72, 54, 38, '#3d2a18', '#57b97e');
    for (var j2 = 0; j2 < 7; j2++) s += CI(116 + j2 * 11, 66 - Math.sin(j2 / 6 * Math.PI) * 12, 4.6, j2 % 2 ? '#ffd7e8' : '#fff3c4', ' stroke="' + INK + '" stroke-width="1.2"');
    s += sparkles(ctx, 28, 40, 244, 340, 24, ['#a8ffc9', '#ffe9a8', '#6fbf8f'], 4);
  } else { /* dawn */
    s += EL(150, 205, 122, 154, '#d9a84f', ' opacity=".16"') + haloRays(150, 122, 102, '#f2c96b', 18);
    s += wing(ctx, 104, 150, 92, -1, '#e9c46b', '#8a5a24') + wing(ctx, 196, 150, 92, 1, '#e9c46b', '#8a5a24');
    s += shadow(150, 398, 92) + cloak(ctx, 150, 128, 176, 264, '#a12633', '#ffb52e');
    s += armoredLegs(ctx, 150, 268, 124, '#dccdb3', '#ffb52e', true);
    s += breastplate(ctx, 150, 140, 112, 136, '#ebe0cc', '#ffb52e', 'sun');
    s += pauldron(ctx, 92, 146, 48, -1, '#ebe0cc', '#ffb52e') + pauldron(ctx, 208, 146, 42, 1, '#dccdb3', '#ffb52e');
    s += arm(ctx, 88, 178, 62, 252, '#dccdb3', '#ffb52e', true) + arm(ctx, 212, 178, 246, 238, '#dccdb3', '#ffb52e', true);
    s += shieldArt(ctx, 14, 196, 92, 132, '#af4859', '#ffb52e', 'sun');
    s += sword(ctx, 252, 238, 178, 24, '#f3ede1', '#d9a84f');
    s += flame(252, 92, 26, '#f08c2e', '#ffe9a8');
    s += headArt(ctx, 150, 98, 47, 'helm', '#f1e9db', '#ffb52e', '#ffe9a8');
    /* big crimson-gold plume so the hero never reads as a grey enemy knight */
    s += P('M150 44 Q192 12 224 36 Q194 42 182 66 Q202 54 218 66 Q188 76 168 92 L150 66Z', ctx.grad('#b83a3e', '#6e1c26', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"');
    s += P('M150 44 Q116 16 88 38 Q116 42 126 64 Q110 54 96 64 Q122 74 140 92Z', ctx.grad('#d9a24a', '#9a5f22', 0.2, 1), ' stroke="' + INK + '" stroke-width="2.6"');
    s += sparkles(ctx, 24, 34, 252, 340, 22, ['#ffd97a', '#ffffff', '#d9a84f'], 4);
  }
  return ctx.svg('0 0 300 420', growthBack(ctx, stage, accent) + s + growthFront(ctx, stage, accent));
}
/* ---------- NPCs ---------- */
function npcArt(def) {
  var id = (def && def.id) || '', ctx = new Ctx('npc' + id), a = (def && def.art) || {};
  var c1 = a.c1 || '#723a43', c2 = a.c2 || '#c69a50', s = '';
  s += EL(130, 180, 104, 140, c2, ' opacity=".13"') + runeCircle(130, 168, 96, c2, 0.35) + shadow(130, 344, 78);
  var robe = true, head = 'hair', hc = '#2c1c12', glow = lite(c2, 0.55);
  if (id === 'curator_of_stars') { head = 'hair'; }
  else if (id === 'ember_smith') { robe = false; head = 'hair'; }
  else if (id === 'moon_alchemist') { head = 'hair'; }
  else if (id === 'blind_astronomer') { head = 'hood'; }
  else if (id === 'keeper_last_flame') { head = 'hood'; }
  else if (id === 'archivist') { head = 'mask'; }
  else if (id === 'masked_gambler') { head = 'mask'; }
  else if (id === 'broken_pilgrim') { head = 'hood'; }
  else if (id === 'silent_priestess') { head = 'mask'; }
  else if (id === 'wandering_duelist') { robe = false; head = 'hair'; }
  else if (id === 'ancient_dryad') { head = 'hair'; }
  else if (id === 'dying_celestial') { robe = false; head = 'mask'; }
  s += cloak(ctx, 130, 118, 138, 222, dark(c1, 0.25), c2);
  if (robe) s += robeBody(ctx, 130, 128, 116, 212, c1, c2, true);
  else { s += armoredLegs(ctx, 130, 232, 108, c1, c2, true) + breastplate(ctx, 130, 126, 112, 116, c1, c2, 'sun'); }
  s += arm(ctx, 82, 156, 52, 230, c1, c2, false) + arm(ctx, 178, 156, 208, 222, c1, c2, false);
  /* signature props per NPC */
  if (id === 'curator_of_stars') {
    s += RC(28, 150, 52, 118, ctx.grad('#5a3d24', '#241408', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="6"');
    for (var i = 0; i < 4; i++) s += RC(34, 162 + i * 27, 40, 20, dark(c1, 0.1), ' stroke="' + c2 + '" stroke-width="1.6" rx="3"') + CI(54, 172 + i * 27, 5, c2);
    s += CI(104, 88, 15, 'none', ' stroke="' + c2 + '" stroke-width="3"') + CI(156, 88, 15, 'none', ' stroke="' + c2 + '" stroke-width="3"') + LN(119, 88, 141, 88, c2, 3);
    s += chain(96, 238, 164, 238, 20, c2) + CI(130, 262, 10, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2"');
    s += bookArt(ctx, 208, 238, 54, c1, c2, false);
  } else if (id === 'ember_smith') {
    s += pauldron(ctx, 76, 132, 44, -1, '#6d6a66', '#f08c2e') + pauldron(ctx, 184, 132, 44, 1, '#6d6a66', '#f08c2e');
    s += PG([[196, 268], [238, 268], [226, 292], [238, 292], [238, 312], [196, 312], [196, 292], [208, 292]], ctx.grad('#b0a89a', '#584548', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += '<g transform="translate(214 214) rotate(32)">' + RC(-4, 0, 8, 58, '#5a3d24', ' stroke="' + INK + '" stroke-width="2"') + RC(-24, -20, 48, 24, ctx.grad('#d0c7b8', '#8c5d65', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4" rx="4"') + '</g>';
    s += flame(52, 286, 34, '#f08c2e', '#ffe9a8') + flame(74, 300, 24, '#e05a2e', '#ffd97a');
    s += P('M104 118 Q130 168 156 118 L148 176 Q130 190 112 176Z', ctx.grad('#e8e2d4', '#8d8574', 0.7, 1), ' stroke="' + INK + '" stroke-width="2"');
    s += sparkles(ctx, 30, 220, 200, 110, 16, ['#ffd97a', '#f08c2e'], 3.4);
  } else if (id === 'moon_alchemist') {
    for (var j = 0; j < 4; j++) s += potionBottle(ctx, 66 + j * 42, 272, 30, 46, ['#d9c49a', '#6fbf8f', '#d98a94', '#ffd97a'][j], j);
    s += CI(104, 86, 16, '#f4e3bb', ' opacity=".4" stroke="' + c2 + '" stroke-width="3"') + CI(156, 86, 16, '#f4e3bb', ' opacity=".4" stroke="' + c2 + '" stroke-width="3"') + LN(120, 86, 140, 86, c2, 3);
    s += crystalCluster(ctx, 216, 210, 30, '#d9c49a') + bookArt(ctx, 46, 210, 50, c1, c2, true);
    s += sparkles(ctx, 30, 60, 200, 260, 18, ['#f4e3bb', '#ffffff'], 3.6);
  } else if (id === 'blind_astronomer') {
    s += RC(92, 74, 76, 20, ctx.grad('#742f3b', '#290f17', 0.7, 1), ' stroke="' + c2 + '" stroke-width="2" rx="8"');
    for (var k = 0; k < 6; k++) s += ST(102 + k * 12, 84, 4.4, '#f4e3bb', 0.95);
    s += staffArt(ctx, 214, 128, 196, 5, '#8a6f42', c2, 'astrolabe');
    s += gear(ctx, 48, 150, 24, c2, 9) + gear(ctx, 58, 216, 17, lite(c2, 0.2), 8);
    s += bookArt(ctx, 130, 268, 74, c1, c2, true);
  } else if (id === 'keeper_last_flame') {
    s += '<g transform="translate(212 218)">' + RC(-20, -30, 40, 58, 'none', ' stroke="' + c2 + '" stroke-width="3.4" rx="6"') + P('M-20 -30 Q0 -52 20 -30', 'none', ' stroke="' + c2 + '" stroke-width="3" fill="none"') + flame(0, 14, 34, '#f08c2e', '#fff3c4') + EL(0, 0, 34, 40, '#ffd97a', ' opacity=".18"') + '</g>';
    s += flame(52, 308, 30, '#e05a2e', '#ffd97a') + RC(30, 306, 46, 10, '#3d2a18', ' rx="4"');
    s += sparkles(ctx, 40, 80, 190, 240, 16, ['#ffd97a', '#f08c2e'], 3.4);
  } else if (id === 'archivist') {
    s += bookArt(ctx, 44, 150, 56, c1, c2, true) + bookArt(ctx, 218, 138, 50, dark(c1, 0.15), c2, false) + bookArt(ctx, 208, 228, 58, c1, c2, true);
    s += P('M52 262 Q84 226 74 190 Q96 224 84 266 Q66 276 52 262Z', ctx.grad('#ffffff', '#ccbfa9', 0.7, 1), ' stroke="' + INK + '" stroke-width="2"');
    for (var m = 0; m < 5; m++) s += LN(88, 150 + m * 18, 120, 144 + m * 18, lite(c2, 0.5), 2, 0.8);
    s += sparkles(ctx, 26, 50, 208, 280, 18, [lite(c2, 0.5), '#ffffff'], 3.6);
  } else if (id === 'masked_gambler') {
    s += PO('M130 44 Q168 52 166 96 L130 132Z', '#c69a50', 0.55);
    [[52, 232, '#e05a6b'], [208, 222, '#d9c49a'], [130, 292, '#6fbf8f']].forEach(function (d, di) {
      s += '<g transform="translate(' + d[0] + ' ' + d[1] + ') rotate(' + (di * 14 - 12) + ')">' + RC(-21, -21, 42, 42, ctx.grad(lite(d[2], 0.45), dark(d[2], 0.4), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6" rx="8"');
      [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]].slice(0, di + 3).forEach(function (p) { s += CI(p[0], p[1], 4.4, '#ffffff'); });
      s += '</g>';
    });
    s += chain(94, 240, 166, 240, 22, c2) + CI(130, 266, 11, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2"');
  } else if (id === 'broken_pilgrim') {
    s += staffArt(ctx, 214, 120, 220, 4, '#5a4630', c2, 'crystal');
    s += PG([[38, 250], [84, 206], [104, 262], [60, 292]], ctx.grad('#9a938a', '#4c463e', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + ST(70, 244, 13, c2, 0.9);
    for (var n2 = 0; n2 < 4; n2++) s += LN(96, 170 + n2 * 16, 128, 164 + n2 * 16, lite(c2, 0.45), 2.2, 0.85);
    s += flame(52, 318, 22, '#f08c2e', '#ffe9a8');
  } else if (id === 'silent_priestess') {
    s += haloRays(130, 92, 72, c2, 14);
    s += crystal(ctx, 130, 238, 40, '#faf8f3', 0) + EL(130, 238, 52, 44, '#f6f1e8', ' opacity=".2"');
    s += wing(ctx, 96, 150, 66, -1, '#f5f0e8', '#b5a68d') + wing(ctx, 164, 150, 66, 1, '#f5f0e8', '#b5a68d');
    s += sparkles(ctx, 34, 60, 192, 260, 16, ['#ffffff', lite(c2, 0.5)], 3.6);
  } else if (id === 'wandering_duelist') {
    s += cloak(ctx, 150, 116, 120, 224, '#7d2430', c2);
    s += sword(ctx, 216, 228, 150, 38, '#f6f1e8', c2);
    s += EL(130, 62, 58, 13, ctx.grad(lite(c1, 0.35), dark(c1, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + P('M96 62 Q100 26 130 24 Q160 26 164 62Z', ctx.grad(lite(c1, 0.4), dark(c1, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + flame(168, 34, 20, '#e05a6b', '#ffd7de');
    s += pauldron(ctx, 80, 134, 40, -1, c1, c2);
  } else if (id === 'ancient_dryad') {
    s += branch(ctx, 58, 344, 240, -18, '#3d2a18', '#57b97e') + branch(ctx, 204, 344, 252, 16, '#33240f', '#3f9e68');
    s += branch(ctx, 104, 70, 62, -42, '#3d2a18', '#67c98d') + branch(ctx, 156, 70, 62, 42, '#3d2a18', '#67c98d');
    for (var q = 0; q < 10; q++) s += leaf(84 + (q % 4) * 32, 180 + Math.floor(q / 4) * 54, 16, q % 2 ? '#3f9e68' : '#7ed6a0', -45 + q * 19);
    s += EL(130, 226, 17, 24, ctx.rad('#d8ffe9', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.2"');
    s += sparkles(ctx, 30, 50, 200, 290, 22, ['#a8ffc9', '#ffe9a8'], 3.8);
  } else if (id === 'dying_celestial') {
    s += wing(ctx, 92, 140, 108, -1, '#faf8f3', '#a8987d');
    s += PO('M168 140 Q226 96 244 160 Q206 150 182 196Z', '#d2c5ae', 0.5);
    s += breastplate(ctx, 130, 126, 116, 122, '#d2c5ae', c2, 'core');
    s += LN(104, 140, 122, 196, INK, 2.6, 0.8) + LN(122, 196, 108, 238, INK, 2.6, 0.8) + LN(158, 132, 146, 188, INK, 2.6, 0.8);
    s += haloRays(130, 88, 66, c2, 12);
    for (var r2 = 0; r2 < 8; r2++) s += crystal(ctx, 52 + r2 * 22, 300 + (r2 % 3) * 16, 11, '#f2eadc', r2 * 24);
    s += sparkles(ctx, 24, 40, 212, 300, 26, ['#ffffff', lite(c2, 0.5)], 4);
  }
  s += headArt(ctx, 130, 88, 42, head, head === 'mask' ? lite(c1, 0.45) : c1, c2, glow);
  if (id === 'curator_of_stars') s += CI(112, 84, 14, 'none', ' stroke="' + c2 + '" stroke-width="3"') + CI(148, 84, 14, 'none', ' stroke="' + c2 + '" stroke-width="3"') + LN(126, 84, 134, 84, c2, 3);
  if (id === 'moon_alchemist') s += CI(112, 82, 15, '#f4e3bb', ' opacity=".38" stroke="' + c2 + '" stroke-width="3"') + CI(148, 82, 15, '#f4e3bb', ' opacity=".38" stroke="' + c2 + '" stroke-width="3"');
  if (id === 'blind_astronomer') { s += RC(94, 70, 72, 19, ctx.grad('#742f3b', '#290f17', 0.7, 1), ' stroke="' + c2 + '" stroke-width="2" rx="8"'); for (var t2 = 0; t2 < 6; t2++) s += ST(104 + t2 * 11, 79.5, 4, '#f4e3bb', 0.95); }
  return ctx.svg('0 0 260 360', s);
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
function summonArt(id) {
  var ctx = new Ctx('summon' + id), s = '';
  if (id === 'guardian') {
    s += shadow(100, 178, 62) + crystalCluster(ctx, 34, 150, 22, '#6fbf8f') + crystalCluster(ctx, 168, 154, 18, '#8fe6bb');
    s += P('M52 176 Q44 92 78 58 Q100 40 124 58 Q156 92 148 176 L124 164 L104 178 L84 164Z', ctx.grad('#6d5a42', '#2c2013', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    for (var i = 0; i < 5; i++) s += LN(58 + i * 4, 84 + i * 18, 142 - i * 4, 78 + i * 18, '#241408', 2.4, 0.65);
    s += branch(ctx, 74, 62, 58, -34, '#3d2a18', '#57b97e') + branch(ctx, 128, 62, 58, 34, '#3d2a18', '#57b97e');
    s += EL(100, 118, 20, 27, ctx.rad('#d8ffe9', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.4"') + runeCircle(100, 118, 34, '#6fbf8f', 0.8);
    s += eyesGlow(100, 76, 15, '#a8ffc9', 4);
    s += P('M52 104 Q14 118 20 158 L48 150Z', ctx.grad('#5a4630', '#241408', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"') + P('M148 104 Q186 118 180 158 L152 150Z', ctx.grad('#5a4630', '#241408', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += sparkles(ctx, 20, 26, 160, 140, 16, ['#a8ffc9', '#ffe9a8'], 3.6);
  } else {
    s += shadow(100, 178, 64) + EL(100, 110, 76, 62, '#6fbf8f', ' opacity=".14"');
    s += P('M36 138 Q18 84 58 62 Q96 44 132 66 Q164 86 156 128 Q146 162 104 166 Q52 168 36 138Z', ctx.grad('#8fe6bb', '#1f6b45', 0.75, 1), ' stroke="' + INK + '" stroke-width="2.8"');
    s += PO('M104 50 Q150 70 156 128 Q146 162 104 166 Q122 108 104 50Z', '#000000', 0.24);
    s += P('M132 66 L176 44 L166 88 Q150 104 132 92Z', ctx.grad('#a8f0c8', '#2e8a5c', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += PG([[146, 52], [132, 12], [162, 38]], ctx.grad('#d8ffe9', '#57b97e'), ' stroke="' + INK + '" stroke-width="2"') + PG([[164, 46], [172, 8], [184, 44]], ctx.grad('#d8ffe9', '#57b97e'), ' stroke="' + INK + '" stroke-width="2"');
    s += branch(ctx, 148, 44, 44, 30, '#3d2a18', '#67c98d');
    s += eyesGlow(158, 70, 0.1, '#eafff2', 4.4) + CI(174, 82, 4, INK);
    s += P('M40 120 Q2 104 10 58 Q44 66 58 100Z', ctx.grad('#67c98d', '#175c38', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    for (var j = 0; j < 6; j++) s += leaf(22 + j * 7, 66 + j * 10, 11, j % 2 ? '#3f9e68' : '#8fe6bb', -50 + j * 18);
    [-38, 38].forEach(function (dx) { s += RC(100 + dx - 8, 152, 15, 26, ctx.grad('#57b97e', '#175c38', 0.7, 1), ' stroke="' + INK + '" stroke-width="2" rx="6"'); });
    for (var k = 0; k < 7; k++) s += CI(44 + k * 18, 184, 4, k % 2 ? '#ffd7e8' : '#fff3c4');
    s += sparkles(ctx, 16, 20, 168, 150, 18, ['#a8ffc9', '#ffffff'], 3.6);
  }
  return ctx.svg('0 0 200 200', s);
}

/* ---------- enemies & bosses ---------- */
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
  if (o.weapon) s += o.weapon(ctx);
  if (o.front) s += o.front(ctx);
  s += headArt(ctx, 160, 84, o.big ? 48 : 43, o.head || 'helm', o.headC || o.c1, o.c2, o.glow);
  if (o.crown) s += crownArt(ctx, 160, 24, o.big ? 136 : 104, o.c2, [o.glow, '#e05a6b', '#d9c49a'], o.brokenCrown);
  s += sparkles(ctx, 26, 26, 268, 262, 14, [lite(o.glow, 0.4), '#ffffff'], 3.4);
  return s;
}
function beastBody(ctx, c1, c2, glow, o) {
  o = o || {}; var s = shadow(160, 300, 104);
  s += P('M52 238 Q34 150 96 118 Q160 88 228 116 Q278 138 272 206 Q266 262 196 274 L84 274 Q56 266 52 238Z', ctx.grad(lite(c1, 0.32), dark(c1, 0.58), 0.78, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += PO('M188 102 Q262 128 272 206 Q266 262 196 274 L168 274 Q206 190 188 102Z', '#000000', 0.3);
  for (var i = 0; i < 7; i++) s += PG([[76 + i * 26, 122 - Math.sin(i / 6 * Math.PI) * 22], [90 + i * 26, 76 - Math.sin(i / 6 * Math.PI) * 30], [104 + i * 26, 120 - Math.sin(i / 6 * Math.PI) * 20]], ctx.grad(lite(c2, 0.45), dark(c2, 0.4)), ' stroke="' + INK + '" stroke-width="2"');
  [-72, -24, 34, 82].forEach(function (dx, li) { s += P('M' + (160 + dx - 15) + ' 252 L' + (160 + dx + 15) + ' 252 L' + (160 + dx + (li % 2 ? 8 : -6)) + ' 300 L' + (160 + dx - 18) + ' 300Z', ctx.grad(lite(c1, 0.22), dark(c1, 0.6), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.4"'); for (var t = -1; t <= 1; t++) s += PG([[160 + dx + t * 10 - 4, 300], [160 + dx + t * 10 + 4, 300], [160 + dx + t * 13, 312]], '#e8e2d4', ' stroke="' + INK + '" stroke-width="1.4"'); });
  /* head right, snarling, glowing eyes, fangs — no smile */
  s += P('M224 128 Q282 104 300 148 Q306 196 268 220 Q226 236 206 200 Q196 156 224 128Z', ctx.grad(lite(c1, 0.4), dark(c1, 0.5), 0.75, 1), ' stroke="' + INK + '" stroke-width="3"');
  s += PG([[232, 122], [218, 76], [254, 104]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.2"') + PG([[268, 112], [276, 66], [292, 108]], ctx.grad(lite(c2, 0.4), dark(c2, 0.45)), ' stroke="' + INK + '" stroke-width="2.2"');
  s += eyesGlow(258, 152, 17, glow, 4.6);
  s += P('M238 196 Q268 182 296 196 Q282 222 252 220 Q238 212 238 196Z', '#1a0508', ' stroke="' + INK + '" stroke-width="2.4"');
  for (var f2 = 0; f2 < 5; f2++) s += PG([[244 + f2 * 12, 194], [250 + f2 * 12, 194], [247 + f2 * 12, 210]], '#f2ead2');
  for (var f3 = 0; f3 < 4; f3++) s += PG([[250 + f3 * 12, 218], [256 + f3 * 12, 218], [253 + f3 * 12, 206]], '#e2d6b8');
  s += LN(230, 138, 252, 146, INK, 3.4) + LN(288, 138, 268, 146, INK, 3.4);
  if (o.core) s += CI(150, 192, 30, ctx.rad('#ffffff', glow), ' stroke="' + INK + '" stroke-width="2.6"') + runeCircle(150, 192, 44, glow, 0.85);
  if (o.crystals) { s += crystalCluster(ctx, 104, 128, 30, c2) + crystalCluster(ctx, 196, 116, 24, glow); }
  s += sparkles(ctx, 30, 40, 260, 240, 14, [lite(glow, 0.4), '#ffffff'], 3.4);
  return s;
}
function enemyArt(def, opts) {
  def = def || {}; opts = opts || {};
  var a = def.art || {}, body = a.body || 'knight';
  /* enemies read dark + hostile vs the bright heroes: armour pressed down,
     accent shifted toward ember-red, eye glow forced red/violet */
  var c1 = dark(a.c1 || '#8c5d65', 0.3), c2 = mix(a.c2 || '#c69a50', '#d84a2e', 0.22);
  var glow = mix(a.glow || lite(c2, 0.5), hash(def.id || body) % 2 ? '#ff4a3a' : '#b28acf', 0.45);
  var ctx = new Ctx('enemy' + (def.id || body) + (opts.phase || 0)), s = '';
  s += EL(160, 162, 132, 138, glow, ' opacity=".12"');
  var H = function (o) { o.c1 = o.c1 || c1; o.c2 = o.c2 || c2; o.glow = glow; return humanoid(ctx, o); };
  switch (body) {
    case 'pilgrim': s += H({ robe: true, head: 'hood', cloakC: dark(c1, 0.3), weapon: function (c) { return staffArt(c, 258, 108, 190, 5, '#5a4630', glow, 'crystal'); }, front: function (c) { var t = ''; for (var i = 0; i < 5; i++) t += CI(118 + i * 21, 196 + Math.sin(i) * 8, 7, ctx.rad('#ffe9a8', c2), ' stroke="' + INK + '" stroke-width="1.8"'); return chain(104, 188, 216, 188, 18, c2) + t; } }); break;
    case 'sentinel': case 'colossus': case 'titan': case 'throne':
      s += shadow(160, 304, 102);
      if (body === 'throne') { s += RC(84, 18, 152, 190, ctx.grad(lite(c2, 0.3), dark(c2, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="10"') + crownArt(ctx, 160, 44, 96, c2, [glow, '#e05a6b', '#d9c49a'], true); for (var i = 0; i < 5; i++) s += RC(98 + i * 27, 76, 15, 104, dark(c1, 0.25), ' stroke="' + INK + '" stroke-width="1.8"'); }
      if (body === 'colossus') { s += PG([[58, 130], [86, 30], [112, 130]], ctx.grad(lite(c1, 0.35), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[208, 130], [234, 30], [262, 130]], ctx.grad(lite(c1, 0.35), dark(c1, 0.5)), ' stroke="' + INK + '" stroke-width="2.6"'); for (var j = 0; j < 6; j++) s += CI(84, 66 + j * 11, 4, ['#e05a6b', '#d9c49a', '#ffd97a'][j % 3]) + CI(236, 66 + j * 11, 4, ['#d9c49a', '#6fbf8f', '#d98a94'][j % 3]); }
      s += armoredLegs(ctx, 160, 222, 80, c1, c2, true);
      s += breastplate(ctx, 160, 112, 150, 118, c1, c2, 'core');
      if (body === 'colossus') { s += CI(160, 156, 34, 'none', ' stroke="' + c2 + '" stroke-width="3"'); for (var k = 0; k < 8; k++) { var ang = k / 8 * Math.PI * 2; s += PG([[160 + Math.cos(ang) * 12, 156 + Math.sin(ang) * 12], [160 + Math.cos(ang + 0.39) * 32, 156 + Math.sin(ang + 0.39) * 32], [160 + Math.cos(ang + 0.78) * 12, 156 + Math.sin(ang + 0.78) * 12]], ['#e05a6b', '#d9c49a', '#ffd97a', '#6fbf8f'][k % 4], ' opacity=".9"'); } }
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
    case 'beast': s += beastBody(ctx, c1, c2, glow, { crystals: true }); break;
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
      s += EL(160, 150, 96, 104, glow, ' opacity=".16"');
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
      s += EL(160, 158, 118, 96, glow, ' opacity=".15"');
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
    case 'god': case 'king':
      s += H({ big: true, head: 'helm', crown: true, brokenCrown: true, cloakC: body === 'king' ? '#4d1620' : dark(c1, 0.3), emblem: 'sun',
        back: function (c) { var t = haloRays(160, 92, 92, c2, 16); if (body === 'god') { t += wing(c, 104, 140, 104, -1, '#f3ede1', c2) + wing(c, 216, 140, 104, 1, '#f3ede1', c2); t += EL(160, 58, 104, 30, 'none', ' stroke="' + c2 + '" stroke-width="3.4" stroke-dasharray="16 10" transform="rotate(-12 160 58)"'); for (var i = 0; i < 6; i++) t += crystal(c, 66 + i * 38, 34 + Math.sin(i * 1.2) * 16, 13, glow, i * 28); } return t; },
        weapon: function (c) { return sword(c, 262, 228, 186, 22, '#faf8f3', c2) + shieldArt(c, 16, 176, 84, 122, c1, c2, 'sun'); },
        front: function (c) { return chain(104, 238, 216, 238, 26, c2); } });
      break;
    case 'herald':
      s += H({ robe: true, head: 'hood', pauldrons: false,
        back: function (c) { var t = EL(160, 158, 128, 52, 'none', ' stroke="' + c2 + '" stroke-width="2.6" opacity=".85" transform="rotate(-16 160 158)"') + EL(160, 158, 112, 96, 'none', ' stroke="' + lite(c2, 0.35) + '" stroke-width="2" stroke-dasharray="7 8" opacity=".8"'); [[40, 110, 17, '#d98a94'], [282, 96, 14, '#d9c49a'], [52, 228, 12, '#6fbf8f'], [272, 238, 19, '#ffd97a'], [160, 36, 11, '#b98fd4']].forEach(function (pl) { t += CI(pl[0], pl[1], pl[2], ctx.rad(lite(pl[3], 0.55), dark(pl[3], 0.4)), ' stroke="' + INK + '" stroke-width="2.2"') + EL(pl[0], pl[1], pl[2] * 1.7, pl[2] * 0.42, 'none', ' stroke="' + lite(pl[3], 0.5) + '" stroke-width="2.4" transform="rotate(-18 ' + pl[0] + ' ' + pl[1] + ')'); }); return t; },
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
  /* hostile finish on every enemy: battle damage cracks, ember motes, dark hem */
  s += P('M96 118 L122 168 L104 214 M226 104 L206 156 L228 198 M150 246 L172 282', 'none', ' stroke="#13060a" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"');
  for (var em = 0; em < 10; em++) s += CI(52 + ctx.r() * 216, 236 + ctx.r() * 66, 1.8 + ctx.r() * 2.6, em % 2 ? '#ff7a3a' : '#ff4a3a', ' opacity=".85"');
  s += EL(160, 306, 118, 15, '#0b0306', ' opacity=".5"');
  if (opts.boss) {
    /* bosses loom a full size larger, crowned by a spiked ember halo */
    var halo = rays(160, 148, 118, 152, 18, '#d84a2e', 0.34) + CI(160, 148, 126, 'none', ' stroke="' + c2 + '" stroke-width="3" stroke-dasharray="10 12" opacity=".8"');
    s = halo + '<g transform="translate(160 318) scale(1.09) translate(-160 -318)">' + s + '</g>';
    s += sparkles(ctx, 18, 18, 284, 284, 16, [lite(glow, 0.55), '#ffb52e'], 4.2);
  }
  return ctx.svg('0 0 320 320', s);
}

/* ---------- scenes ---------- */
function archWindow(ctx, x, y, w, h, colors, lit) {
  var s = P('M' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + h * 0.32) + ' Q' + x + ' ' + y + ' ' + (x + w / 2) + ' ' + y + ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + h * 0.32) + ' L' + (x + w) + ' ' + (y + h) + 'Z', ctx.grad(lite(colors[0], 0.25), dark(colors[0], 0.45), 0.6, 1), ' stroke="' + INK + '" stroke-width="3"');
  var cols = 3, rows = 5;
  for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
    var cx = x + w * (0.18 + i * 0.32), cy = y + h * (0.16 + j * 0.17);
    s += RC(cx - w * 0.11, cy - h * 0.065, w * 0.22, h * 0.13, mix(colors[(i + j * 2) % colors.length], '#2e131b', 0.22), ' opacity="' + (lit ? 0.95 : 0.6) + '" stroke="' + INK + '" stroke-width="1.4"');
  }
  s += LN(x + w / 2, y + 4, x + w / 2, y + h, INK, 3, 0.85) + LN(x + 3, y + h * 0.42, x + w - 3, y + h * 0.42, INK, 2.4, 0.8);
  s += P('M' + (x - 6) + ' ' + (y + h) + ' L' + (x - 6) + ' ' + (y + h * 0.3) + ' Q' + (x - 6) + ' ' + (y - 8) + ' ' + (x + w / 2) + ' ' + (y - 14) + ' Q' + (x + w + 6) + ' ' + (y - 8) + ' ' + (x + w + 6) + ' ' + (y + h * 0.3) + ' L' + (x + w + 6) + ' ' + (y + h), 'none', ' stroke="' + lite(colors[0], 0.35) + '" stroke-width="3" fill="none" opacity=".8"');
  return s;
}
function roseWindow(ctx, cx, cy, r, colors) {
  var s = CI(cx, cy, r + 9, dark(colors[0], 0.35), ' stroke="' + INK + '" stroke-width="3"') + CI(cx, cy, r, ctx.rad(lite(colors[1], 0.35), dark(colors[0], 0.4)), ' stroke="' + INK + '" stroke-width="2.6"');
  for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; s += PG([[cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3], [cx + Math.cos(a + 0.26) * r * 0.94, cy + Math.sin(a + 0.26) * r * 0.94], [cx + Math.cos(a + 0.52) * r * 0.3, cy + Math.sin(a + 0.52) * r * 0.3]], mix(colors[i % colors.length], '#2e131b', 0.3), ' opacity=".95" stroke="' + INK + '" stroke-width="1.6"'); }
  s += CI(cx, cy, r * 0.3, ctx.rad('#fff6da', colors[2]), ' stroke="' + INK + '" stroke-width="2.4"') + ringTicks(cx, cy, r + 4, 24, lite(colors[2], 0.4), 7, 2.4, 0.9);
  return s;
}
function spire(ctx, x, baseY, w, h, c, accent, broken) {
  var s = RC(x, baseY - h * 0.62, w, h * 0.62, ctx.grad(lite(c, 0.28), dark(c, 0.55), 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"');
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
  var s = RC(x - 17, y, 34, 16, ctx.grad(lite(accent, 0.35), dark(accent, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  s += RC(x - 13, y + 16, 26, h - 32, ctx.grad(lite(c, 0.42), dark(c, 0.5), 1, 0.1), ' stroke="' + INK + '" stroke-width="2.2"');
  for (var i = -1; i <= 1; i++) s += LN(x + i * 8, y + 20, x + i * 8, y + h - 20, dark(c, 0.5), 2, 0.65);
  s += RC(x - 18, y + h - 16, 36, 16, ctx.grad(lite(accent, 0.3), dark(accent, 0.5), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  s += LN(x - 9, y + 18, x - 9, y + h - 18, '#ffffff', 3, 0.4);
  return s;
}
function bannerArt(ctx, x, y, w, h, c, accent) {
  var s = LN(x - 6, y, x + w + 6, y, accent, 4);
  s += P('M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.82) + ' L' + (x + w / 2) + ' ' + (y + h) + ' L' + x + ' ' + (y + h * 0.82) + 'Z', ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
  s += PO('M' + (x + w * 0.55) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h * 0.82) + ' L' + (x + w / 2) + ' ' + (y + h) + ' Q' + (x + w * 0.58) + ' ' + (y + h * 0.5) + ' ' + (x + w * 0.55) + ' ' + y + 'Z', '#000000', 0.28);
  s += ST(x + w / 2, y + h * 0.36, w * 0.26, lite(accent, 0.5), 0.95) + LN(x + 8, y + h * 0.68, x + w - 8, y + h * 0.68, accent, 2.4, 0.85);
  return s;
}
function statueArt(ctx, x, baseY, h, c, accent, kneel) {
  var s = RC(x - 30, baseY - 14, 60, 14, ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2"');
  s += cloak(ctx, x, baseY - h * 0.72, h * 0.52, h * 0.72, dark(c, 0.18), accent);
  s += robeBody(ctx, x, baseY - h * 0.78, h * 0.44, h * 0.64, c, accent, false);
  s += headArt(ctx, x, baseY - h * 0.9, h * 0.15, 'hood', dark(c, 0.1), accent, lite(accent, 0.45));
  s += sword(ctx, x + h * 0.2, baseY - h * 0.34, h * 0.42, 180, lite(c, 0.4), accent);
  if (kneel) s += EL(x - 22, baseY - 20, 24, 12, dark(c, 0.3)) + EL(x + 24, baseY - 20, 24, 12, dark(c, 0.35));
  return s;
}
function candles(ctx, x, y, n, accent) {
  var s = '';
  for (var i = 0; i < n; i++) { var cx = x + i * 26, hh = 26 + ctx.r() * 34; s += RC(cx - 6, y - hh, 12, hh, ctx.grad('#f4e8c8', '#a98f5c', 0.8, 1), ' stroke="' + INK + '" stroke-width="1.6" rx="3"') + flame(cx, y - hh - 4, 15 + ctx.r() * 7, '#f08c2e', '#fff3c4') + EL(cx, y - hh - 8, 17, 22, '#ffd97a', ' opacity=".16"'); }
  return s + RC(x - 16, y, n * 26 + 8, 8, dark(accent, 0.3), ' rx="3"');
}
function floorArt(ctx, cfg) {
  var s = P('M0 470 L1200 470 L1200 620 L0 620Z', ctx.grad(cfg.floor1, cfg.floor2, 0.4, 1));
  for (var i = 0; i <= 12; i++) { var x = i * 100; s += LN(600 + (x - 600) * 0.42, 470, x - 140 + i * 24, 620, dark(cfg.floor1, 0.45), 2.4, 0.75); }
  [492, 522, 560, 606].forEach(function (y, ri) { s += LN(0, y, 1200, y, dark(cfg.floor1, 0.4), 2.4, 0.7); for (var j = 0; j < 14; j++) if ((j + ri) % 3 === 0) s += RC(30 + j * 86, y + 5, 44, 9, lite(cfg.accent, 0.25), ' opacity=".18"'); });
  /* woven carpet runner with a filled medallion — pattern, not orbit lines */
  s += PG([[470, 470], [730, 470], [860, 620], [340, 620]], ctx.grad(cfg.banner, dark(cfg.banner, 0.55), 0.5, 1), ' stroke="' + cfg.accent + '" stroke-width="3"');
  s += PG([[512, 482], [688, 482], [792, 606], [408, 606]], 'none', ' stroke="' + lite(cfg.accent, 0.4) + '" stroke-width="2.4" fill="none" opacity=".85"');
  for (var dp = 0; dp < 7; dp++) { var dy = 492 + dp * 18, dw = 58 + dp * 17; s += PG([[600, dy - 8], [600 + dw * 0.32, dy], [600, dy + 8], [600 - dw * 0.32, dy]], dp % 2 ? lite(cfg.accent, 0.35) : cfg.glass[dp % cfg.glass.length], ' opacity=".8"'); }
  s += EL(600, 548, 150, 30, ctx.grad(lite(cfg.accent, 0.3), dark(cfg.accent, 0.45), 0.6, 1), ' opacity=".55" stroke="' + INK + '" stroke-width="2"');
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
  for (var rf2 = 0; rf2 < 12; rf2++) s += EL(70 + rf2 * 98 + (rf2 % 3) * 18, 500 + (rf2 % 4) * 30, 34, 6.5, lite(cfg.glow, 0.4), ' opacity=".22"');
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
  for (var i = 0; i < 6; i++) { var cx = x + w * (0.12 + i * 0.16), cy = y + (i % 2) * 13; s += EL(cx, cy, w * 0.15, 20 + (i % 3) * 6, ctx.grad(lite(c, 0.42), dark(c, 0.32), 0.7, 1), ' opacity=".88"'); }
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
  s += cloudBank(ctx, -40, 66, 430, cfg.far, cfg.accent) + cloudBank(ctx, 820, 52, 420, cfg.far, cfg.accent);
  s += cloudBank(ctx, 330, 30, 520, mix(cfg.far, cfg.sky1, 0.4), cfg.glow);
  s += cloudBank(ctx, 60, 150, 340, mix(cfg.far, cfg.sky1, 0.55), cfg.accent) + cloudBank(ctx, 800, 138, 360, mix(cfg.far, cfg.sky1, 0.55), cfg.glow);
  s += birdFlock(150, 128, 7, lite(cfg.glow, 0.35)) + birdFlock(880, 158, 6, lite(cfg.glow, 0.3)) + birdFlock(520, 92, 5, lite(cfg.glow, 0.28));
  s += constellation(ctx, 96, 196, 0.92, cfg.accent) + constellation(ctx, 880, 232, 0.78, cfg.glow) + constellation(ctx, 470, 150, 0.62, cfg.accent);
  /* distant mountain ridge + a second, smaller spire row behind the main skyline */
  s += P('M0 470 L90 356 L190 420 L310 330 L430 414 L560 344 L700 420 L830 336 L960 414 L1080 352 L1200 418 L1200 470Z', dark(cfg.far, 0.42), ' opacity=".8"');
  for (var i = 0; i < 12; i++) { var sx = 14 + i * 102 + (i % 2) * 18; s += spire(ctx, sx, 470, 38, 168 + (i % 3) * 44, dark(cfg.far, 0.18), cfg.accent, i % 4 === 3); }
  /* hanging pennant strings from the top corners */
  [[0, 1], [1200, -1]].forEach(function (side) {
    for (var j = 0; j < 9; j++) { var px = side[0] + side[1] * (26 + j * 40), py = 12 + j * 15; s += PG([[px, py], [px + side[1] * 30, py + 8], [px + side[1] * 6, py + 34]], [cfg.banner, cfg.accent, cfg.glass[j % cfg.glass.length]][j % 3], ' stroke="' + INK + '" stroke-width="1.8" opacity=".95"'); }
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
    s += RC(seg[0], y, seg[1] - seg[0], 30, ctx.grad(lite(cfg.stone, 0.34), dark(cfg.stone, 0.48), 0.6, 1), ' stroke="' + INK + '" stroke-width="2.6"');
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
    var c = [cfg.banner, dark(cfg.accent, 0.35), cfg.banner, dark(cfg.glass[1], 0.3)][i];
    s += LN(x - 34, 178, x + 34, 178, cfg.accent, 4);
    s += P('M' + (x - 30) + ' 178 L' + (x + 30) + ' 178 L' + (x + 30) + ' 322 L' + x + ' 352 L' + (x - 30) + ' 322Z',
      ctx.grad(lite(c, 0.3), dark(c, 0.55), 0.75, 1), ' stroke="' + INK + '" stroke-width="2.4"');
    s += RC(x - 30, 196, 60, 9, lite(cfg.accent, 0.4), ' opacity=".85"') + RC(x - 30, 300, 60, 9, lite(cfg.accent, 0.4), ' opacity=".85"');
    s += i % 2 ? CI(x, 250, 21, 'none', ' stroke="' + lite(cfg.accent, 0.5) + '" stroke-width="3"') + ST(x, 250, 12, lite(cfg.accent, 0.55))
      : ST(x, 250, 22, lite(cfg.accent, 0.5)) + CI(x, 250, 6, '#fff6da');
    for (var fr = 0; fr < 5; fr++) s += LN(x - 22 + fr * 11, 330, x - 22 + fr * 11, 344, lite(cfg.accent, 0.35), 2.4, 0.9);
  });
  /* arched niches with guardian statues + candle glow */
  [322, 600, 878].forEach(function (x, i) {
    s += P('M' + (x - 44) + ' 470 L' + (x - 44) + ' 330 Q' + x + ' 282 ' + (x + 44) + ' 330 L' + (x + 44) + ' 470Z',
      ctx.grad(dark(cfg.stone, 0.35), dark(cfg.stone, 0.72), 0.6, 1), ' stroke="' + lite(cfg.accent, 0.3) + '" stroke-width="2.6" opacity=".92"');
    s += EL(x, 392, 34, 52, cfg.glow, ' opacity=".16"');
    s += statueArt(ctx, x, 470, 148, dark(cfg.stone, 0.08), cfg.accent, i === 1);
    s += candles(ctx, x - 40, 470, 2, cfg.accent) + candles(ctx, x + 16, 470, 2, cfg.accent);
  });
  /* wall torches: bracket, flame, halo — four pools of warm light */
  [128, 408, 792, 1072].forEach(function (x) {
    s += EL(x, 300, 58, 74, '#ffb52e', ' opacity=".15"');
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
  return ctx.svg('0 0 240 240', s);
}
function sceneArt(chapterIdx, bossBool, phase) {
  var CFGS = [
    { sky1: '#391923', sky2: '#211218', far: '#43252c', mid: '#50302d', stone: '#6e4a3c', accent: '#c69a50', glow: '#f4ce83', floor1: '#3a2226', floor2: '#211218', glass: ['#e8a83e', '#d94d58', '#f4ce83', '#4d9b73'], banner: '#6e1f2a' },
    { sky1: '#33161f', sky2: '#1d0f14', far: '#3d2029', mid: '#4c2a30', stone: '#66423c', accent: '#d9c49a', glow: '#f4e3bb', floor1: '#352026', floor2: '#1d0f14', glass: ['#f4ce83', '#9864bd', '#f0e4cc', '#4d9b73'], banner: '#571f2c' },
    { sky1: '#2c1420', sky2: '#180b10', far: '#3a1c28', mid: '#4a2432', stone: '#5f3a3a', accent: '#9864bd', glow: '#c39bd8', floor1: '#2e1a22', floor2: '#180b10', glass: ['#9864bd', '#d94d58', '#e8a83e', '#f4ce83'], banner: '#4a1c30' },
    { sky1: '#2a1218', sky2: '#160a0e', far: '#38202a', mid: '#4a2c2a', stone: '#65463a', accent: '#c69a50', glow: '#f4ce83', floor1: '#301a1e', floor2: '#160a0e', glass: ['#c69a50', '#f4ce83', '#9864bd', '#d94d58'], banner: '#571f24' }
  ];
  var cfg = CFGS[Math.max(0, Math.min(3, chapterIdx || 0))];
  var ctx = new Ctx('scene' + chapterIdx + (bossBool ? 'boss' : '') + (phase || 0)), s = '';
  s += RC(0, 0, 1200, 620, ctx.grad(cfg.sky1, cfg.sky2, 0.3, 1));
  /* nebula + stars */
  for (var nb = 0; nb < 9; nb++) s += EL(120 + ctx.r() * 960, 40 + ctx.r() * 220, 130 + ctx.r() * 190, 34 + ctx.r() * 52, [cfg.accent, '#8a4d5e', '#7c4d9e', '#4d7a5e'][nb % 4], ' opacity=".13"');
  s += sparkles(ctx, 0, 0, 1200, 380, 170, ['#ffffff', lite(cfg.glow, 0.4), cfg.accent], 3.6);
  s += skyDensity(ctx, cfg, chapterIdx);
  /* celestial body — off-centre, detailed, never a giant flat disc */
  if (chapterIdx === 0) {
    s += EL(1032, 96, 92, 92, '#f2a541', ' opacity=".18"') + CI(1032, 96, 45, ctx.rad('#fff3c4', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"');
    s += rays(1032, 96, 48, 72, 16, '#f2c96b', 0.6);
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
    s += crownArt(ctx, 600, 226, 92, cfg.accent, ['#e05a6b', '#d9c49a', '#6fbf8f'], true);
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
  /* side architecture framing (keeps edges dense, centre readable) */
  s += columnArt(ctx, 44, 210, 260, cfg.stone, cfg.accent) + columnArt(ctx, 1156, 210, 260, cfg.stone, cfg.accent);
  s += archWindow(ctx, 66, 250, 58, 170, cfg.glass, true) + archWindow(ctx, 1076, 250, 58, 170, cfg.glass, true);
  s += candles(ctx, 96, 470, 4, cfg.accent) + candles(ctx, 1010, 470, 4, cfg.accent);
  /* light beams + fog */
  s += PG([[240, 60], [420, 60], [700, 470], [430, 470]], cfg.glow, ' opacity=".07"') + PG([[820, 40], [930, 40], [1010, 470], [820, 470]], cfg.glow, ' opacity=".06"');
  for (var fg = 0; fg < 6; fg++) s += EL(120 + fg * 195, 452 + (fg % 2) * 22, 150, 24, '#f6f1e8', ' opacity=".09"');
  s += floorArt(ctx, cfg);
  /* foreground corners */
  s += crystalCluster(ctx, 52, 596, 44, cfg.accent) + crystalCluster(ctx, 1150, 600, 50, cfg.accent);
  s += branch(ctx, 18, 620, 150, -28, '#140f0a', dark(cfg.accent, 0.2)) + branch(ctx, 1186, 620, 160, 26, '#140f0a', dark(cfg.accent, 0.2));
  for (var rb = 0; rb < 16; rb++) s += PG([[40 + rb * 74, 612], [62 + rb * 74, 592 - (rb % 3) * 7], [84 + rb * 74, 612]], dark(cfg.stone, 0.35), ' opacity=".9"');
  s += sparkles(ctx, 0, 120, 1200, 460, 70, [lite(cfg.glow, 0.5), '#ffffff', cfg.accent], 3.8);
  s += RC(0, 0, 1200, 620, 'none', ' stroke="' + dark(cfg.accent, 0.25) + '" stroke-width="6" opacity=".55"');
  return ctx.svg('0 0 1200 620', s, 'xMidYMid slice');
}

/* ---------- card art ---------- */
var ATTR = { solar: ['#f2a541', '#ffd97a', '#7d3c14'], lunar: ['#d9c49a', '#f4e8c8', '#5a1c2f'], void: ['#9864bd', '#d6c0e5', '#411321'], nature: ['#6fbf8f', '#c9f5da', '#173d28'], astral: ['#f0e7d8', '#ffffff', '#5c2a39'], wild: ['#d9a84f', '#d9c49a', '#532a36'], none: ['#a28fb0', '#e7dbf0', '#311b22'] };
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
    case 'crown': out += crownArt(ctx, cx, cy, s * 1.5, c, ['#e05a6b', '#d9c49a', '#6fbf8f'], /broken|shatter/.test(card.art || '')) + rays(cx, cy - s * 0.1, s * 0.7, s * 0.98, 12, liteC, 0.45); break;
    case 'flame': out += flame(cx, cy + s * 0.42, s * 1.25, dark(c, 0.05), liteC) + flame(cx - s * 0.42, cy + s * 0.55, s * 0.72, c, '#fff3c4') + flame(cx + s * 0.44, cy + s * 0.55, s * 0.8, c, '#fff3c4') + sparkles(ctx, cx - s * 0.8, cy - s * 0.9, s * 1.6, s * 1.2, 16, [liteC, c, '#ffffff'], 4); break;
    case 'crystal': out += crystalCluster(ctx, cx, cy + s * 0.18, s * 0.86, c) + runeCircle(cx, cy, s * 0.86, c, 0.65); break;
    case 'hourglass': out += '<g transform="translate(' + cx + ' ' + cy + ')">' + RC(-s * 0.5, -s * 0.78, s, s * 0.14, ctx.grad(lite(c, 0.4), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.6" rx="5"') + RC(-s * 0.5, s * 0.64, s, s * 0.14, ctx.grad(lite(c, 0.4), dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="2.6" rx="5"') + P('M' + (-s * 0.38) + ' ' + (-s * 0.64) + ' Q' + (-s * 0.4) + ' ' + (-s * 0.1) + ' 0 0 Q' + (s * 0.4) + ' ' + (-s * 0.1) + ' ' + (s * 0.38) + ' ' + (-s * 0.64) + 'Z', '#f4e8c8', ' opacity=".5" stroke="' + INK + '" stroke-width="2.4"') + P('M' + (-s * 0.38) + ' ' + (s * 0.64) + ' Q' + (-s * 0.4) + ' ' + (s * 0.1) + ' 0 0 Q' + (s * 0.4) + ' ' + (s * 0.1) + ' ' + (s * 0.38) + ' ' + (s * 0.64) + 'Z', '#f4e8c8', ' opacity=".5" stroke="' + INK + '" stroke-width="2.4"') + PG([[0, -s * 0.06], [-s * 0.3, s * 0.6], [s * 0.3, s * 0.6]], c) + PG([[-s * 0.3, -s * 0.6], [s * 0.3, -s * 0.6], [0, -s * 0.18]], lite(c, 0.3)) + '</g>'; break;
    case 'eye': out += EL(cx, cy, s * 0.86, s * 0.54, ctx.grad('#ffffff', '#c4b293', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(cx, cy, s * 0.36, ctx.rad(liteC, dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="3"') + EL(cx, cy, s * 0.12, s * 0.26, '#0c0406') + CI(cx - s * 0.12, cy - s * 0.14, s * 0.07, '#ffffff'); for (var vn = 0; vn < 6; vn++) out += P('M' + (cx - s * 0.8 + vn * s * 0.14) + ' ' + (cy - s * 0.34) + ' Q' + (cx - s * 0.3) + ' ' + (cy - s * 0.1) + ' ' + (cx - s * 0.2) + ' ' + cy, 'none', ' stroke="#c24d63" stroke-width="2.2" fill="none" opacity=".75"'); break;
    case 'heart': out += P('M' + cx + ' ' + (cy + s * 0.72) + ' Q' + (cx - s * 0.95) + ' ' + (cy + s * 0.05) + ' ' + (cx - s * 0.62) + ' ' + (cy - s * 0.52) + ' Q' + (cx - s * 0.3) + ' ' + (cy - s * 0.92) + ' ' + cx + ' ' + (cy - s * 0.42) + ' Q' + (cx + s * 0.3) + ' ' + (cy - s * 0.92) + ' ' + (cx + s * 0.62) + ' ' + (cy - s * 0.52) + ' Q' + (cx + s * 0.95) + ' ' + (cy + s * 0.05) + ' ' + cx + ' ' + (cy + s * 0.72) + 'Z', ctx.rad(liteC, dark(c, 0.4)), ' stroke="' + INK + '" stroke-width="3.2"') + P('M' + (cx - s * 0.5) + ' ' + (cy - s * 0.44) + ' Q' + (cx - s * 0.2) + ' ' + (cy - s * 0.66) + ' ' + (cx - s * 0.06) + ' ' + (cy - s * 0.34), 'none', ' stroke="#ffffff" stroke-width="5" fill="none" opacity=".65"') + runeCircle(cx, cy, s * 0.9, c, 0.6); break;
    case 'comet': out += CI(cx + s * 0.42, cy - s * 0.36, s * 0.34, ctx.rad('#ffffff', c), ' stroke="' + INK + '" stroke-width="2.8"'); for (var tl = 0; tl < 6; tl++) out += P('M' + (cx + s * 0.3) + ' ' + (cy - s * 0.3 + tl * s * 0.1) + ' Q' + (cx - s * 0.3) + ' ' + (cy + tl * s * 0.06) + ' ' + (cx - s * 0.92) + ' ' + (cy + s * 0.52 + tl * s * 0.05), 'none', ' stroke="' + (tl % 2 ? liteC : c) + '" stroke-width="' + (7 - tl) + '" fill="none" opacity="' + (0.9 - tl * 0.12) + '"'); out += sparkles(ctx, cx - s * 0.9, cy - s * 0.2, s * 1.5, s * 0.9, 14, [liteC, '#ffffff'], 4); break;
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
  return out;
}
function cardKind(card) {
  var t = ((card.art || '') + ' ' + (card.id || '')).toLowerCase();
  var rules = [['greatsword|sword|blade|slash|cleave|strike|needle|cut|whip|lash', 'sword'], ['black hole|blackhole|void gate|oblivion', 'blackhole'], ['mirror|reflection', 'mirror'], ['veil', 'veil'], ['moon|crescent|lunar', 'moon'], ['shield|aegis|bulwark|shell|armor|veil of|barrier', 'shield'], ['gauntlet|fist|hand', 'gauntlet'], ['fortress|wall|bastion|castle', 'fortress'], ['crown', 'crown'], ['compass', 'compass'], ['hourglass|clock|time|temporal', 'hourglass'], ['eye', 'eye'], ['heart|blood pact|covenant', 'heart'], ['meteor|comet', 'comet'], ['thorn|briar|root', 'thorn'], ['tree|forest|grove|orchard', 'tree'], ['seed|seedling|sprout|bloom|flower', 'seed'], ['book|scroll|pages|library|vault|knowledge|memory', 'book'], ['contract|scroll', 'scroll'], ['gate|door|prison|cage', 'gate'], ['beast|bite|spirit|deer|fox|guardian', 'beast'], ['flame|fire|burn|ember|sun descending|judgment', 'flame'], ['crystal|shard|fragment|prism|battery|rune', 'crystal'], ['orb|core|star seed|entropy', 'orb'], ['sun|solar|dawn|daybreak', 'sun'], ['knight|figure|ritual|oath|stand|charge|dance|form|phantom|dream', 'figure']];
  for (var i = 0; i < rules.length; i++) if (new RegExp(rules[i][0]).test(t)) return rules[i][1];
  return 'sword';
}
function cardArt(card) {
  card = card || {}; var pal = ATTR[card.attr] || ATTR.none;
  var ctx = new Ctx('card' + (card.id || card.name)), h = hash(card.id || card.name);
  var s = RC(0, 0, 300, 220, ctx.grad(mix(pal[2], '#290f17', 0.35), '#11070a', 0.35, 1));
  for (var nb = 0; nb < 4; nb++) s += EL(50 + ctx.r() * 200, 26 + ctx.r() * 90, 70 + ctx.r() * 80, 20 + ctx.r() * 26, pal[0], ' opacity=".16"');
  s += sparkles(ctx, 0, 0, 300, 160, 42, ['#ffffff', pal[1], pal[0]], 3.2);
  /* architecture silhouettes, varied */
  var variant = h % 4;
  if (variant === 0) { s += spire(ctx, 8, 196, 44, 150, dark(pal[2], 0.05), pal[0], h % 3 === 0) + spire(ctx, 248, 196, 44, 168, dark(pal[2], 0.05), pal[0], false); }
  else if (variant === 1) { s += columnArt(ctx, 36, 62, 134, mix(pal[2], '#8c5d65', 0.4), pal[0]) + columnArt(ctx, 264, 62, 134, mix(pal[2], '#8c5d65', 0.4), pal[0]) + RC(14, 44, 272, 18, dark(pal[2], 0.1), ' stroke="' + INK + '" stroke-width="2.2"'); }
  else if (variant === 2) { s += archWindow(ctx, 18, 56, 52, 140, [pal[0], '#e05a6b', '#d9c49a', pal[1]], true) + archWindow(ctx, 230, 56, 52, 140, [pal[0], '#6fbf8f', '#ffd97a', pal[1]], true); }
  else { s += branch(ctx, 22, 210, 150, -20, '#140f0a', pal[0]) + branch(ctx, 282, 210, 160, 18, '#140f0a', pal[0]) + crystalCluster(ctx, 44, 196, 26, pal[0]) + crystalCluster(ctx, 258, 198, 22, pal[1]); }
  s += P('M0 220 L0 186 Q90 168 160 184 Q240 168 300 188 L300 220Z', ctx.grad(dark(pal[2], 0.25), '#0e0508', 0.4, 1));
  s += EL(150, 198, 108, 16, pal[0], ' opacity=".22"') + starRing(150, 198, 104, 15, pal[0], 12);
  s += PG([[104, 0], [168, 0], [236, 196], [120, 196]], pal[1], ' opacity=".1"');
  var kind = cardKind(card);
  s += EL(150, 108, 92, 82, pal[0], ' opacity=".17"');
  s += cardSubject(ctx, kind, 150, 104, 74, pal, card);
  if (card.rarity === 'legendary' || card.rarity === 'rare') s += runeCircle(150, 104, 92, pal[1], 0.55);
  if (card.attr === 'wild') { var wc = ['#d9a84f', '#d9c49a', '#9864bd', '#6fbf8f', '#f0e4cc']; for (var wi = 0; wi < 5; wi++) s += crystal(ctx, 150 + Math.cos(wi / 5 * Math.PI * 2 - 1.57) * 96, 104 + Math.sin(wi / 5 * Math.PI * 2 - 1.57) * 78, 17, wc[wi], wi * 36); }
  s += sparkles(ctx, 8, 8, 284, 200, 20, [pal[1], '#ffffff'], 3.6);
  s += RC(2, 2, 296, 216, 'none', ' stroke="' + pal[0] + '" stroke-width="3" opacity=".65"');
  return ctx.svg('0 0 300 220', s, 'xMidYMid slice');
}
/* ---------- relics & potions ---------- */
function relicObject(ctx, t, cx, cy, s, c, accent) {
  if (/crown/.test(t)) return crownArt(ctx, cx, cy, s * 1.6, c, ['#e05a6b', '#d9c49a', '#6fbf8f'], /broken/.test(t));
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
  if (/throne|steps|ascension/.test(t)) return RC(cx - s * 0.44, cy - s * 0.66, s * 0.88, s * 0.92, ctx.grad(lite(c, 0.4), dark(c, 0.45), 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8" rx="7"') + crownArt(ctx, cx, cy - s * 0.42, s * 0.72, c, ['#e05a6b', '#d9c49a', '#6fbf8f'], false) + RC(cx - s * 0.62, cy + s * 0.34, s * 1.24, s * 0.18, dark(c, 0.3), ' stroke="' + INK + '" stroke-width="2.2"');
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
var RELIC_COLORS = ['#d9a84f', '#d9c49a', '#9864bd', '#6fbf8f', '#e05a6b', '#c69a50', '#6fbf8f', '#d98a94'];
/* every one of the 28 relics gets its own silhouette, keyed by id */
function relicById(ctx, id, c) {
  var s = '';
  switch (id) {
    case 'sunstone': return rays(50, 50, 24, 42, 12, c, 0.95) + CI(50, 50, 25, ctx.rad('#fff6da', '#d97b26'), ' stroke="' + INK + '" stroke-width="3"') + PG([[50, 32], [64, 50], [50, 68], [36, 50]], '#ffb52e', ' stroke="' + INK + '" stroke-width="2.4"');
    case 'war_banner': return LN(38, 12, 38, 90, '#5a3d24', 6) + PG([[38, 14], [84, 26], [38, 44]], ctx.grad('#c22e3e', '#6d1420', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[38, 44], [76, 54], [38, 70]], ctx.grad('#e0453a', '#7d1a26', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + PG([[38, 4], [46, 16], [30, 16]], '#ffd97a', ' stroke="' + INK + '" stroke-width="2"');
    case 'meteor_core': return CI(50, 52, 30, ctx.rad('#5a4636', '#140c08'), ' stroke="' + INK + '" stroke-width="3"') + CI(50, 52, 16, ctx.rad('#fff3c4', '#e05a2e'), ' stroke="' + INK + '" stroke-width="2.4"') + P('M28 34 L44 48 M72 30 L58 46 M30 72 L46 60', 'none', ' stroke="#f08c2e" stroke-width="3.4" fill="none" stroke-linecap="round"') + flame(50, 26, 20, '#f08c2e', '#ffe9a8');
    case 'blade_of_dawn': return sword(ctx, 50, 84, 72, 18, '#ffffff', '#ffb52e') + rays(50, 30, 10, 24, 10, '#ffb52e', 0.9) + CI(50, 30, 11, ctx.rad('#fff6da', '#d9a84f'), ' stroke="' + INK + '" stroke-width="2.2"');
    case 'ancient_buckler': return CI(50, 50, 34, ctx.grad('#d2c5ae', '#724c52', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(50, 50, 24, 'none', ' stroke="' + c + '" stroke-width="4"') + CI(50, 50, 12, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2.6"') + P('M34 32 L46 46 M68 66 L56 54', 'none', ' stroke="#472831" stroke-width="3" fill="none"');
    case 'moonplate': return shieldArt(ctx, 22, 14, 56, 74, '#d1b686', '#f4e8c8', 'moon') + P('M66 22 A26 26 0 1 0 66 74 A20 20 0 1 1 66 22Z', '#f7edd2', ' opacity=".9"');
    case 'protective_halo': return haloRays(50, 50, 44, '#ffd97a', 16) + EL(50, 50, 34, 15, 'none', ' stroke="#ffd97a" stroke-width="8"') + EL(50, 50, 34, 15, 'none', ' stroke="#fff6da" stroke-width="3"') + P('M74 40 L84 30', 'none', ' stroke="#1b0a0f" stroke-width="7" fill="none"');
    case 'thorn_ring': s = CI(50, 54, 26, 'none', ' stroke="#3d2a18" stroke-width="10"'); for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; s += PG([[50 + Math.cos(a) * 28, 54 + Math.sin(a) * 28], [50 + Math.cos(a + 0.18) * 42, 54 + Math.sin(a + 0.18) * 42], [50 + Math.cos(a + 0.36) * 28, 54 + Math.sin(a + 0.36) * 28]], '#57b97e', ' stroke="' + INK + '" stroke-width="1.8"'); } return s + CI(50, 24, 9, ctx.rad('#d8ffe9', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="2.2"');
    case 'star_clock': return gear(ctx, 50, 50, 38, c, 12) + CI(50, 50, 27, ctx.rad('#fff6da', '#c9a24d'), ' stroke="' + INK + '" stroke-width="3"') + LN(50, 50, 50, 30, INK, 4.4) + LN(50, 50, 66, 58, INK, 4.4) + ST(50, 50, 7, '#e05a6b');
    case 'ancient_quill': return P('M74 12 Q40 22 30 62 Q26 80 18 90 Q34 84 52 66 Q78 40 74 12Z', ctx.grad('#ffffff', '#e2d1b4', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + P('M70 18 Q46 44 24 84', 'none', ' stroke="' + c + '" stroke-width="3.4" fill="none"') + sparkles(ctx, 14, 10, 72, 72, 10, ['#ffd97a', '#ffffff'], 3.4);
    case 'astral_gem': return crystal(ctx, 50, 84, 52, '#b98fd4', 0) + crystal(ctx, 30, 84, 30, '#d9c49a', -18) + crystal(ctx, 70, 84, 30, '#d98a94', 18) + RC(24, 84, 52, 8, ctx.grad('#c9a24d', '#6d4c26', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.2" rx="3"');
    case 'arcane_engine': return gear(ctx, 38, 40, 24, '#c8b38f', 10) + gear(ctx, 66, 64, 20, '#c9a24d', 9) + CI(50, 52, 13, ctx.rad('#ffffff', '#bb5768'), ' stroke="' + INK + '" stroke-width="2.6"') + sparkles(ctx, 12, 8, 76, 76, 8, ['#e2d1b4', '#ffffff'], 3.2);
    case 'solar_crown': return rays(50, 46, 26, 44, 12, '#ffb52e', 0.9) + crownArt(ctx, 50, 44, 72, '#d9a84f', ['#e05a6b', '#d9c49a', '#6fbf8f'], false);
    case 'echo_lens': return CI(38, 50, 26, '#f4e3bb', ' opacity=".55" stroke="#d9c49a" stroke-width="4"') + CI(62, 50, 26, '#e4d7ee', ' opacity=".55" stroke="#9864bd" stroke-width="4"') + P('M62 30 A24 24 0 1 0 62 70 A19 19 0 1 1 62 30Z', '#ffffff', ' opacity=".85"');
    case 'entropy_vessel': return potionBottle(ctx, 50, 54, 54, 78, '#945bbc', 1) + PG([[26, 26], [40, 38], [24, 44]], '#421623', ' stroke="#b98fd4" stroke-width="2"') + PG([[76, 22], [64, 38], [80, 44]], '#421623', ' stroke="#b98fd4" stroke-width="2"');
    case 'seed_amulet': return chain(24, 16, 76, 16, 26, '#c9a24d') + EL(50, 62, 19, 27, ctx.rad('#d8ffe9', '#2e7d4f'), ' stroke="' + INK + '" stroke-width="3"') + branch(ctx, 50, 44, 30, -14, '#3d2a18', '#57b97e') + branch(ctx, 50, 44, 30, 16, '#3d2a18', '#67c98d');
    case 'golden_coin': return CI(50, 50, 36, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="3.6"') + CI(50, 50, 28, 'none', ' stroke="#8a5a24" stroke-width="3"') + PG([[34, 66], [34, 42], [44, 52], [50, 36], [56, 52], [66, 42], [66, 66]], '#c9962e', ' stroke="' + INK + '" stroke-width="2.4"');
    case 'merchant_badge': return PG([[50, 8], [84, 30], [76, 74], [50, 92], [24, 74], [16, 30]], ctx.grad('#d8a24d', '#7d4c1e', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + relicObject(ctx, 'scale', 50, 52, 26, '#fff3c4', c);
    case 'campfire_ember': return potionBottle(ctx, 50, 56, 50, 74, '#e98a4d', 0) + flame(50, 66, 34, '#e05a2e', '#ffe9a8');
    case 'shattered_throne': return RC(30, 30, 40, 44, ctx.grad('#c9a24d', '#5a3d24', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + PG([[30, 32], [50, 10], [70, 32]], ctx.grad('#c69a50', '#8a5a24', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.6"') + RC(24, 72, 52, 10, '#7d2430', ' stroke="' + INK + '" stroke-width="2.4"') + PG([[18, 20], [28, 34], [14, 40]], '#ffd97a') + PG([[84, 16], [74, 32], [88, 38]], '#ffd97a') + P('M50 34 L42 52 L56 62 L46 76', 'none', ' stroke="#140c08" stroke-width="3.4" fill="none"');
    case 'silent_moon': return CI(50, 50, 34, ctx.rad('#ffffff', '#cbb586'), ' stroke="' + INK + '" stroke-width="3.2"') + CI(38, 40, 8, '#decba9') + CI(62, 62, 10, '#d2bb93') + RC(22, 44, 56, 13, '#290f17', ' stroke="' + c + '" stroke-width="2.4" rx="6"') + ST(50, 50, 6, '#ffffff', 0.95);
    case 'broken_sun': return rays(50, 50, 26, 44, 12, '#d9a84f', 0.9) + CI(50, 50, 27, ctx.rad('#fff6da', '#c96a1e'), ' stroke="' + INK + '" stroke-width="3.2"') + P('M50 24 L42 44 L58 54 L46 76', 'none', ' stroke="#3d1c08" stroke-width="4.4" fill="none" stroke-linejoin="round"');
    case 'infinite_compass': return CI(50, 50, 36, ctx.grad('#e9dcc0', '#a8895a', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + ringTicks(50, 50, 30, 12, '#5a4630', 6, 2.6, 0.95) + PG([[50, 18], [58, 50], [50, 82], [42, 50]], '#c22e3e', ' stroke="' + INK + '" stroke-width="2"') + PG([[18, 50], [50, 42], [82, 50], [50, 58]], '#b64c5e', ' stroke="' + INK + '" stroke-width="2"') + CI(50, 50, 7, '#ffd97a', ' stroke="' + INK + '" stroke-width="2.2"');
    case 'requiem_orb': s = CI(50, 50, 27, ctx.rad('#ffffff', '#b85a6a'), ' stroke="' + INK + '" stroke-width="3"'); ['#d9a84f', '#d9c49a', '#9864bd', '#6fbf8f', '#e05a6b'].forEach(function (cc, i) { var a = i / 5 * Math.PI * 2 - 1.2; s += CI(50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38, 8, cc, ' stroke="' + INK + '" stroke-width="2"'); }); return s + ST(50, 50, 13, '#ffffff', 0.95);
    case 'crown_of_dawn': return crownArt(ctx, 50, 42, 76, '#d9a84f', ['#ffb52e', '#e05a6b', '#d9c49a'], true) + rays(50, 74, 12, 26, 9, '#ffb52e', 0.9) + CI(50, 74, 12, ctx.rad('#fff6da', '#d9a84f'), ' stroke="' + INK + '" stroke-width="2.4"');
    case 'moonthread_prism': return P('M34 16 A36 36 0 1 0 34 84 A28 28 0 1 1 34 16Z', ctx.grad('#ffffff', '#d1b686', 0.7, 1), ' stroke="' + INK + '" stroke-width="2.8"') + crystal(ctx, 64, 78, 40, '#d9c49a', 8) + chain(30, 22, 66, 40, 10, '#f4e3bb');
    case 'heart_of_abyss': return cardSubject(ctx, 'heart', 50, 52, 34, ['#9864bd', '#e4d7ee', '#310e19'], {}) + chain(18, 30, 82, 70, 6, '#6e3a43') + chain(82, 30, 18, 70, 6, '#6e3a43') + CI(50, 52, 10, ctx.rad('#ffffff', '#945bbc'));
    case 'seed_of_eternity': return EL(50, 58, 24, 34, ctx.rad('#d8ffe9', '#1f7a4c'), ' stroke="' + INK + '" stroke-width="3.4"') + branch(ctx, 50, 34, 44, -20, '#3d2a18', '#57b97e') + branch(ctx, 50, 34, 44, 22, '#3d2a18', '#67c98d') + P('M38 44 Q50 58 62 44 M38 66 Q50 80 62 66', 'none', ' stroke="#ffd97a" stroke-width="3" fill="none"');
    default: return null;
  }
}
function relicIcon(relic) {
  relic = relic || {}; var ctx = new Ctx('relic' + (relic.id || relic.icon));
  var h = hash(relic.id || relic.icon), c = RELIC_COLORS[h % RELIC_COLORS.length];
  /* backplate shape rotates by relic so the row never reads as one plain disc */
  var plate = h % 4, s = '';
  var plateFill = ctx.rad(mix(c, '#3f222b', 0.42), '#1b0a0f');
  if (plate === 0) s += CI(50, 50, 47, plateFill, ' stroke="' + c + '" stroke-width="3"');
  else if (plate === 1) s += P('M50 4 L88 20 L88 52 Q88 82 50 96 Q12 82 12 52 L12 20Z', plateFill, ' stroke="' + c + '" stroke-width="3"');
  else if (plate === 2) s += PG([[50, 3], [92, 28], [92, 72], [50, 97], [8, 72], [8, 28]], plateFill, ' stroke="' + c + '" stroke-width="3"');
  else s += P('M18 96 L18 38 Q18 6 50 6 Q82 6 82 38 L82 96Z', plateFill, ' stroke="' + c + '" stroke-width="3"');
  s += rays(50, 50, 32, 44, 16, c, 0.38);
  var obj = relicById(ctx, relic.id, c);
  s += obj || relicObject(ctx, String(relic.icon || relic.id || '').toLowerCase(), 50, 52, 34, c, '#c69a50');
  s += sparkles(ctx, 10, 8, 80, 80, 7, [lite(c, 0.6), '#ffffff'], 3);
  return ctx.svg('0 0 100 100', s);
}
function potionIcon(potion) {
  potion = potion || {}; var ctx = new Ctx('potion' + (potion.id || potion.icon));
  var color = potion.color || RELIC_COLORS[hash(potion.id || potion.icon) % RELIC_COLORS.length];
  var s = EL(40, 56, 34, 46, color, ' opacity=".18"') + shadow(40, 102, 26);
  s += potionBottle(ctx, 40, 58, 52, 76, color, hash(potion.id || potion.icon) % 4);
  s += sparkles(ctx, 6, 8, 68, 84, 9, [lite(color, 0.6), '#ffffff'], 3);
  return ctx.svg('0 0 80 110', s);
}

/* ---------- icons & logo ---------- */
function iconPath(name, c) {
  var L = lite(c, 0.5), D = dark(c, 0.35);
  switch (name) {
    case 'heart': return P('M50 84 Q14 56 22 30 Q30 12 50 28 Q70 12 78 30 Q86 56 50 84Z', c, ' stroke="' + INK + '" stroke-width="4"') + P('M32 32 Q40 22 47 30', 'none', ' stroke="#ffffff" stroke-width="5" fill="none" opacity=".7"');
    case 'coin': return CI(50, 50, 36, c, ' stroke="' + INK + '" stroke-width="4"') + CI(50, 50, 26, 'none', ' stroke="' + D + '" stroke-width="4"') + ST(50, 50, 15, L);
    case 'deck': case 'card': return '<g transform="rotate(-10 50 50)">' + RC(24, 16, 52, 70, D, ' stroke="' + INK + '" stroke-width="4" rx="7"') + '</g><g transform="rotate(8 50 50)">' + RC(26, 14, 52, 70, c, ' stroke="' + INK + '" stroke-width="4" rx="7"') + ST(52, 42, 14, L) + LN(38, 64, 66, 64, L, 5) + '</g>';
    case 'relic': case 'crown': return PG([[16, 72], [16, 34], [34, 52], [50, 24], [66, 52], [84, 34], [84, 72]], c, ' stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"') + CI(50, 60, 8, '#e05a6b', ' stroke="' + INK + '" stroke-width="3"') + CI(30, 62, 6, '#d9c49a') + CI(70, 62, 6, '#6fbf8f');
    case 'potion': case 'flask': return P('M42 14 L58 14 L58 34 Q80 52 76 72 Q72 90 50 90 Q28 90 24 72 Q20 52 42 34Z', c, ' stroke="' + INK + '" stroke-width="4"') + CI(42, 68, 6, '#ffffff', ' opacity=".8"') + CI(58, 56, 4.4, '#ffffff', ' opacity=".8"') + RC(40, 6, 20, 10, '#c8a06a', ' stroke="' + INK + '" stroke-width="3" rx="3"');
    case 'map': case 'compass': return CI(50, 50, 38, '#e9dcc0', ' stroke="' + c + '" stroke-width="6"') + PG([[50, 20], [60, 50], [50, 80], [40, 50]], c) + PG([[20, 50], [50, 40], [80, 50], [50, 60]], D) + CI(50, 50, 7, L, ' stroke="' + INK + '" stroke-width="3"');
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
    default: return ST(50, 50, 38, c) + CI(50, 50, 13, L, ' stroke="' + INK + '" stroke-width="3"');
  }
}
function icon(name, color) {
  var ctx = new Ctx('icon' + name);
  var c = color || '#c69a50';
  return ctx.svg('0 0 100 100', iconPath(String(name || 'star').toLowerCase(), c));
}
/* achievement medallions: one semantic shape + colour per achievement,
   backplate shape rotates so the 40 never read as one repeated star */
var ACH_ART = {
  first_blood: ['sword', '#e05a6b'], first_star: ['star', '#ffd97a'], eclipse_ach: ['orbit', '#d9a84f'],
  unbroken_ach: ['shield', '#d9c49a'], survivor: ['heart', '#d98a94'], collector: ['deck', '#b98fd4'],
  relic_hunter: ['chest', '#d9a84f'], merchant_friend: ['scales', '#ffd97a'], purified: ['gem', '#6fbf8f'],
  master_smith: ['anvil', '#f08c2e'], elite_slayer: ['skull', '#e9e2d0'], starstorm_ach: ['bolt', '#f0e4cc'],
  solar_master: ['sun', '#ffb52e'], lunar_master: ['moon', '#d9c49a'], void_master: ['orbit', '#9864bd'],
  nature_master: ['leaf', '#6fbf8f'], astral_master: ['star', '#f0e4cc'], dawnbreaker: ['sun', '#f2a541'],
  moonlit_victory: ['moon', '#f4e3bb'], lord_of_abyss: ['crown', '#9864bd'], eternal_bloom: ['leaf', '#7ed6a0'],
  small_but_deadly: ['sword', '#6fbf8f'], grand_library: ['book', '#d9c49a'], overkill: ['flame', '#e05a6b'],
  unbreakable: ['shield', '#c69a50'], corrupted_world: ['drop', '#9864bd'], inferno: ['flame', '#f0642e'],
  living_forest: ['tent', '#6fbf8f'], echo_chamber_ach: ['deck', '#d9c49a'], frugal_hero: ['coin', '#ffd97a'],
  explorer: ['map', '#d9a84f'], curious_mind: ['eye', '#6fbf8f'], potion_master: ['potion', '#6fbf8f'],
  boss_hunter: ['trophy', '#ffd97a'], completionist: ['book', '#b98fd4'], archivist: ['scroll', '#e9dcc0'],
  relic_scholar: ['key', '#c69a50'], ascendant: ['wing', '#f4e3bb'], beyond_heaven: ['gate', '#f0e4cc'],
  astral_requiem_ach: ['crown', '#ffd97a']
};
function achievementIcon(ach, done) {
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
  return ctx.svg('0 0 100 100', s);
}
function attrIcon(attr, size) {
  var pal = ATTR[attr] || ATTR.astral, ctx = new Ctx('attr' + attr), s = '';
  if (attr === 'solar') s = rays(50, 50, 24, 45, 12, pal[0], 0.95) + CI(50, 50, 24, ctx.rad('#fff6da', pal[0]), ' stroke="' + INK + '" stroke-width="3.4"');
  else if (attr === 'lunar') s = P('M64 10 A42 42 0 1 0 64 90 A34 34 0 1 1 64 10Z', ctx.grad('#ffffff', pal[0], 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + ST(72, 28, 10, pal[1]);
  else if (attr === 'void') s = CI(50, 50, 24, ctx.rad('#542231', '#0b0306'), ' stroke="' + pal[0] + '" stroke-width="3.4"') + EL(50, 50, 44, 15, 'none', ' stroke="' + pal[0] + '" stroke-width="5" transform="rotate(-18 50 50)"');
  else if (attr === 'nature') s = leaf(50, 50, 40, pal[0], 22) + leaf(34, 62, 24, lite(pal[0], 0.3), -38) + CI(66, 66, 9, pal[1], ' stroke="' + INK + '" stroke-width="2.6"');
  else if (attr === 'wild') { var wc = ['#d9a84f', '#d9c49a', '#9864bd', '#6fbf8f', '#f0e4cc']; for (var i = 0; i < 5; i++) s += crystal(ctx, 50 + Math.cos(i / 5 * Math.PI * 2 - 1.57) * 30, 50 + Math.sin(i / 5 * Math.PI * 2 - 1.57) * 30, 17, wc[i], i * 36); s += CI(50, 50, 13, '#ffffff', ' stroke="' + INK + '" stroke-width="3"'); }
  else s = ST(50, 50, 42, pal[0]) + CI(50, 50, 14, '#ffffff', ' stroke="' + INK + '" stroke-width="3"') + EL(50, 50, 44, 16, 'none', ' stroke="' + pal[1] + '" stroke-width="3.4" transform="rotate(-20 50 50)"');
  return ctx.svg('0 0 100 100', s);
}
var STATUS_COLORS = { strength: '#e05a6b', weak: '#a28fb0', vulnerable: '#f08c2e', frail: '#d9c49a', burn: '#f0642e', corrosion: '#9864bd', regen: '#6fbf8f', thorns: '#3f9e68', ward: '#c69a50', barrier: '#c69a50', focus: '#ffd97a', echo: '#d9c49a', resolve: '#d9a84f', entropy: '#b98fd4', seed: '#7ed6a0', mark: '#e05a6b', silence: '#b5a68d', haste: '#6fbf8f', retain: '#c9a24d', stasis: '#f4e3bb' };
function statusIcon(id) {
  var c = STATUS_COLORS[id] || '#c69a50', ctx = new Ctx('status' + id), s = '';
  s = CI(50, 50, 46, ctx.rad(mix(c, '#311b22', 0.5), '#1b0a0f'), ' stroke="' + c + '" stroke-width="3"');
  var inner = '';
  switch (id) {
    case 'strength': inner = P('M30 78 Q22 44 44 34 L44 20 Q58 14 64 28 L78 34 Q84 52 70 62 L66 78Z', c, ' stroke="' + INK + '" stroke-width="3.4"'); break;
    case 'weak': inner = P('M62 18 Q44 40 56 58 Q66 72 52 86', 'none', ' stroke="' + c + '" stroke-width="10" fill="none" stroke-linecap="round"'); break;
    case 'vulnerable': inner = EL(50, 50, 34, 22, '#faf8f3', ' stroke="' + INK + '" stroke-width="3.4"') + CI(50, 50, 13, c) + CI(50, 50, 6, INK); break;
    case 'frail': inner = P('M50 14 L78 26 L78 52 Q78 76 50 88 Q22 76 22 52 L22 26Z', c, ' opacity=".85" stroke="' + INK + '" stroke-width="3.4"') + LN(38, 30, 54, 50, INK, 4) + LN(54, 50, 42, 72, INK, 4); break;
    case 'burn': inner = flame(50, 76, 58, c, '#fff3c4'); break;
    case 'corrosion': inner = P('M50 12 Q76 44 76 62 Q76 86 50 86 Q24 86 24 62 Q24 44 50 12Z', c, ' stroke="' + INK + '" stroke-width="3.4"') + CI(42, 62, 6, '#ffffff', ' opacity=".8"') + CI(60, 50, 4.4, '#ffffff', ' opacity=".8"'); break;
    case 'regen': inner = P('M50 82 Q20 58 26 34 Q32 16 50 30 Q68 16 74 34 Q80 58 50 82Z', c, ' stroke="' + INK + '" stroke-width="3.4"') + PG([[45, 34], [55, 34], [55, 45], [66, 45], [66, 55], [55, 55], [55, 66], [45, 66], [45, 55], [34, 55], [34, 45], [45, 45]], '#ffffff'); break;
    case 'thorns': inner = ''; for (var i = 0; i < 5; i++) inner += PG([[24 + i * 13, 82], [30 + i * 13, 22 + (i % 2) * 16], [38 + i * 13, 82]], c, ' stroke="' + INK + '" stroke-width="2.6"'); break;
    case 'ward': inner = haloRays(50, 50, 38, c, 12) + CI(50, 50, 15, lite(c, 0.55), ' stroke="' + INK + '" stroke-width="3"'); break;
    case 'barrier': inner = CI(50, 50, 34, 'none', ' stroke="' + c + '" stroke-width="7"') + CI(50, 50, 21, 'none', ' stroke="' + lite(c, 0.45) + '" stroke-width="5" stroke-dasharray="7 6"') + ST(50, 50, 11, '#ffffff', 0.92); break;
    case 'focus': inner = CI(50, 50, 32, 'none', ' stroke="' + c + '" stroke-width="6"') + LN(50, 8, 50, 28, c, 6) + LN(50, 72, 50, 92, c, 6) + LN(8, 50, 28, 50, c, 6) + LN(72, 50, 92, 50, c, 6) + CI(50, 50, 9, c); break;
    case 'echo': inner = P('M66 16 A38 38 0 1 0 66 84 A30 30 0 1 1 66 16Z', c, ' stroke="' + INK + '" stroke-width="3.4"') + P('M78 30 A26 26 0 1 0 78 70', 'none', ' stroke="' + lite(c, 0.5) + '" stroke-width="5" fill="none" opacity=".85"'); break;
    case 'resolve': inner = rays(50, 50, 22, 42, 12, c, 0.95) + CI(50, 50, 22, lite(c, 0.55), ' stroke="' + INK + '" stroke-width="3.4"'); break;
    case 'entropy': inner = CI(50, 50, 19, '#260b13', ' stroke="' + c + '" stroke-width="3.4"') + EL(50, 50, 40, 14, 'none', ' stroke="' + c + '" stroke-width="5" transform="rotate(-18 50 50)"'); break;
    case 'seed': inner = EL(50, 56, 19, 27, ctx.rad('#ffffff', dark(c, 0.2)), ' stroke="' + INK + '" stroke-width="3"') + branch(ctx, 50, 34, 30, -22, '#3d2a18', c) + branch(ctx, 50, 34, 30, 22, '#3d2a18', c); break;
    case 'mark': inner = CI(50, 50, 34, 'none', ' stroke="' + c + '" stroke-width="6"') + CI(50, 50, 19, 'none', ' stroke="' + lite(c, 0.45) + '" stroke-width="5"') + CI(50, 50, 7, c); break;
    case 'silence': inner = PG([[18, 40], [34, 40], [56, 22], [56, 78], [34, 60], [18, 60]], c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"') + LN(64, 34, 86, 66, '#e05a6b', 9) + LN(86, 34, 64, 66, '#e05a6b', 9); break;
    case 'haste': inner = PG([[56, 8], [26, 54], [44, 54], [36, 92], [76, 42], [56, 42]], c, ' stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"'); break;
    case 'retain': inner = RC(28, 18, 44, 64, c, ' stroke="' + INK + '" stroke-width="3.4" rx="7"') + ST(50, 44, 13, '#ffffff', 0.92) + LN(38, 66, 62, 66, '#ffffff', 5, 0.85); break;
    case 'stasis': inner = CI(50, 50, 36, '#e9dcc0', ' stroke="' + c + '" stroke-width="6"') + LN(50, 50, 50, 28, INK, 6) + LN(50, 50, 66, 58, INK, 6) + LN(24, 20, 76, 80, '#e05a6b', 7, 0.9); break;
    default: inner = ST(50, 50, 32, c);
  }
  return ctx.svg('0 0 100 100', s + inner);
}
function intentIcon(intent) {
  var map = { attack: ['sword', '#e05a6b'], multi: ['sword', '#f08c2e'], block: ['shield', '#c69a50'], buff: ['arrow', '#6fbf8f'], debuff: ['eye', '#b98fd4'], curse: ['skull', '#9864bd'], summon: ['gate', '#6fbf8f'], charge: ['bolt', '#ffd97a'], heal: ['heart', '#6fbf8f'] };
  var m = map[intent] || ['star', '#c69a50'], ctx = new Ctx('intent' + intent);
  var s = CI(50, 50, 46, ctx.rad(mix(m[1], '#311b22', 0.5), '#1b0a0f'), ' stroke="' + m[1] + '" stroke-width="3"');
  s += '<g transform="translate(14 14) scale(.72)">' + iconPath(m[0], m[1]) + '</g>';
  if (intent === 'multi') s += '<g transform="translate(38 8) scale(.52)">' + iconPath('sword', '#ffd97a') + '</g>';
  return ctx.svg('0 0 100 100', s);
}
function nodeIcon(type) {
  var ctx = new Ctx('node' + type), s = '', c = '#c69a50', inner = '';
  switch (type) {
    case 'battle': c = '#ff5a4e';
      inner = sword(ctx, 36, 78, 62, -32, '#ffffff', c) + sword(ctx, 64, 78, 62, 32, '#ffe9a8', c) + ST(50, 34, 9, '#ffd97a', 0.95); break;
    case 'elite': c = '#f08c2e';
      inner = headArt(ctx, 50, 52, 34, 'skull', '#e9e2d0', c, '#ff4a3a') + PG([[26, 30], [34, 12], [44, 26], [50, 10], [56, 26], [66, 12], [74, 30]], '#c22e3e', ' stroke="' + INK + '" stroke-width="2.4"'); break;
    case 'boss': c = '#ffd97a';
      inner = rays(50, 52, 28, 44, 12, c, 0.85) + crownArt(ctx, 50, 46, 72, '#d9a84f', ['#e05a6b', '#d9c49a', '#6fbf8f'], false); break;
    case 'event': c = '#b98fd4';
      inner = RC(26, 18, 48, 64, ctx.grad('#f2e6c8', '#c9b183', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="7"') + EL(26, 50, 8, 32, '#e9dcc0', ' stroke="' + INK + '" stroke-width="2.4"') + EL(74, 50, 8, 32, '#e9dcc0', ' stroke="' + INK + '" stroke-width="2.4"') + P('M40 40 Q40 26 52 26 Q64 26 62 38 Q60 46 50 50 L50 58', 'none', ' stroke="#945bbc" stroke-width="6" fill="none" stroke-linecap="round"') + CI(50, 70, 4.4, '#945bbc'); break;
    case 'shop': c = '#ffcf4d';
      inner = P('M38 30 Q50 18 62 30 L72 52 Q84 78 50 86 Q16 78 28 52Z', ctx.grad('#e8b64d', '#8a5a24', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + RC(36, 26, 28, 10, '#7d2430', ' stroke="' + INK + '" stroke-width="2.4" rx="4"') + CI(50, 62, 14, ctx.rad('#ffe9a8', '#b8862e'), ' stroke="' + INK + '" stroke-width="2.6"') + ST(50, 62, 7, '#8a5a24', 0.95) + CI(24, 84, 8, '#ffd97a', ' stroke="' + INK + '" stroke-width="2"') + CI(78, 84, 8, '#ffd97a', ' stroke="' + INK + '" stroke-width="2"'); break;
    case 'camp': c = '#ff8a3a';
      inner = PG([[50, 16], [88, 78], [12, 78]], ctx.grad('#b64c5e', '#531c2c', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + PG([[50, 42], [68, 78], [32, 78]], '#290f17') + flame(50, 78, 34, '#e05a2e', '#ffe9a8') + LN(30, 86, 70, 80, '#5a3d24', 7) + LN(30, 80, 70, 86, '#5a3d24', 7); break;
    case 'treasure': c = '#c69a50';
      inner = RC(16, 44, 68, 40, ctx.grad('#8a5a34', '#4c2c14', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="5"') + P('M16 46 Q18 20 50 20 Q82 20 84 46Z', ctx.grad('#a86f3e', '#5a3d24', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + RC(16, 42, 68, 9, '#c9a24d', ' stroke="' + INK + '" stroke-width="2.2"') + RC(42, 40, 16, 24, '#ffd97a', ' stroke="' + INK + '" stroke-width="2.6" rx="4"') + CI(50, 50, 4.6, INK) + sparkles(ctx, 14, 6, 72, 30, 8, ['#ffd97a', '#ffffff'], 3.4); break;
    case 'forge': c = '#f2a541';
      inner = PG([[12, 58], [88, 58], [64, 72], [68, 88], [32, 88], [36, 72]], ctx.grad('#c8b38f', '#633d43', 0.7, 1), ' stroke="' + INK + '" stroke-width="3"') + '<g transform="rotate(34 50 42)">' + RC(44, 34, 12, 44, '#5a3d24', ' stroke="' + INK + '" stroke-width="2.4"') + RC(28, 14, 44, 24, ctx.grad('#f1e9db', '#9e6d75', 0.7, 1), ' stroke="' + INK + '" stroke-width="3" rx="4"') + '</g>' + sparkles(ctx, 16, 44, 68, 24, 9, ['#ffd97a', '#f08c2e'], 3.4); break;
    case 'alchemy': c = '#6fbf8f';
      inner = potionBottle(ctx, 50, 56, 56, 80, '#2fbf71', 2) + CI(30, 26, 7, '#a8ffc9', ' opacity=".85"') + CI(70, 20, 5.4, '#a8ffc9', ' opacity=".85"') + CI(62, 34, 4, '#ffffff', ' opacity=".9"'); break;
    case 'shrine': c = '#e2d1b4';
      inner = P('M24 88 L24 40 Q24 14 50 14 Q76 14 76 40 L76 88Z', ctx.grad('#723a43', '#36131e', 0.7, 1), ' stroke="' + c + '" stroke-width="3.4"') + ST(50, 48, 17, '#fff3c4', 0.98) + candles(ctx, 30, 90, 2, c) + candles(ctx, 62, 90, 1, c); break;
    case 'hidden': c = '#6fbf8f';
      inner = EL(50, 50, 40, 25, ctx.grad('#ffffff', '#c0ad8d', 0.7, 1), ' stroke="' + INK + '" stroke-width="3.4"') + CI(50, 50, 15, ctx.rad('#a8fff2', '#147d72'), ' stroke="' + INK + '" stroke-width="2.6"') + EL(50, 50, 5.5, 11, '#0c0406') + CI(44, 42, 4, '#ffffff'); break;
    case 'start': c = '#ffffff';
      inner = LN(34, 12, 34, 90, '#5a3d24', 6) + PG([[34, 14], [80, 28], [34, 46]], ctx.grad('#6fbf8f', '#1f7a4c', 0.8, 1), ' stroke="' + INK + '" stroke-width="2.6"') + ST(52, 30, 8, '#ffffff', 0.95); break;
    default:
      inner = ST(50, 50, 34, c) + CI(50, 50, 12, '#fff3c4', ' stroke="' + INK + '" stroke-width="2.6"');
  }
  s += CI(50, 50, 47, ctx.rad(mix(c, '#3f222b', 0.34), '#1b0a0f'), ' stroke="' + c + '" stroke-width="3.6"');
  s += ringTicks(50, 50, 41, 12, lite(c, 0.5), 5, 2.6, 0.95);
  s += inner;
  return ctx.svg('0 0 100 100', s);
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
  s += crownArt(ctx, 320, 62, 76, '#c69a50', ['#e05a6b', '#d9c49a', '#6fbf8f'], true);
  s += RC(292, 118, 56, 52, ctx.grad('#7d2430', '#3d0f16', 0.7, 1), ' stroke="' + '#c69a50' + '" stroke-width="2.4" rx="7"');
  /* eclipse core in front of throne back */
  s += rays(320, 104, 34, 54, 16, '#f2d98a', 0.9) + CI(320, 104, 32, '#11070a', ' stroke="' + '#f2d98a' + '" stroke-width="4"') + ST(320, 104, 13, '#fff6da', 0.95);
  s += sparkles(ctx, 60, 10, 520, 180, 34, ['#ffd97a', '#ffffff', '#e2d1b4'], 3.8);
  s += '<text x="320" y="234" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="54" font-weight="700" letter-spacing="6" fill="#f1dda8" stroke="#241408" stroke-width="1.2">ASTRAL REQUIEM</text>';
  s += LN(120, 252, 278, 252, '#c9a24d', 2.6) + LN(362, 252, 520, 252, '#c9a24d', 2.6) + ST(320, 252, 11, '#c69a50');
  s += '<text x="320" y="282" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="19" letter-spacing="9" fill="#ded0b9">THE SHATTERED HEAVENS</text>';
  return ctx.svg('0 0 640 300', s);
}
function frameOrnament(color) {
  var c = color || '#c69a50', ctx = new Ctx('frame');
  var corner = function (x, y, sx, sy) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')">' + P('M0 34 L0 10 Q0 0 10 0 L34 0 L34 7 L12 7 Q7 7 7 12 L7 34Z', c) + ST(17, 17, 8, lite(c, 0.5)) + '</g>'; };
  return ctx.svg('0 0 100 100', corner(2, 2, 1, 1) + corner(98, 2, -1, 1) + corner(2, 98, 1, -1) + corner(98, 98, -1, -1), 'none');
}
AR.Art = {
  logo: function () { return logoArt(); },
  hero: function (charId, growthStage) { return heroArt(charId, growthStage); },
  enemy: function (def, opts) { return enemyArt(def, opts); },
  npc: function (def) { return npcArt(def); },
  cardArt: function (card) { return cardArt(card); },
  relicIcon: function (relic) { return relicIcon(relic); },
  potionIcon: function (potion) { return potionIcon(potion); },
  scene: function (chapterIdx, bossBool, phase) { return sceneArt(chapterIdx, bossBool, phase); },
  attrIcon: function (attr, size) { return attrIcon(attr, size); },
  statusIcon: function (id) { return statusIcon(id); },
  intentIcon: function (intent) { return intentIcon(intent); },
  nodeIcon: function (type) { return nodeIcon(type); },
  icon: function (name, color) { return icon(name, color); },
  achievementIcon: function (ach, done) { return achievementIcon(ach, done); },
  summonArt: function (id) { return summonArt(id); },
  frameOrnament: function (color) { return frameOrnament(color); },
  resonanceFx: function (id, color) { return resonanceFxArt(id, color); }
};
})();
