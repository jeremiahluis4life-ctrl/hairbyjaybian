/* Braid art: a painted back view of a client (head, neck, shoulders) with braids built strand by strand.
   Design space is 470 x 620 (the builder's SVG viewBox); the head sits at (200,130).
   Braids are stamped from small pre-rendered strand textures, so a full head redraws in a few ms. */
(function(){
const TAU = Math.PI * 2;
const HEAD = {cx: 200, cy: 130, rx: 80, ry: 94};
const rnd = s => { s = Math.sin(s * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // stable per-index noise
const SKIN = {lo: '#2f1b10', mid: '#5a3522', hi: '#7c4d33', scalp: '#4f2f1f', part: '#7a4c34'};
const HAIR = [['#0c0806', '#2a1d16', '#4a3528'], ['#0a0705', '#231811', '#3e2c21'], ['#0d0907', '#2f2119', '#54402f']]; // 1B in three tones
const LOCH = ['#0f0a07', '#33231a', '#5a4231'];

// ---- strand textures -------------------------------------------------------------------
function lobeSprite(Lp, Wp, tone, seed){
  const c = document.createElement('canvas'); c.width = Math.ceil(Lp + 2); c.height = Math.ceil(Wp + 2);
  const g = c.getContext('2d'), rx = Lp / 2, ry = Wp / 2;
  g.translate(c.width / 2, c.height / 2);
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.clip();
  let gr = g.createLinearGradient(0, -ry, 0, ry);
  gr.addColorStop(0, tone[0]); gr.addColorStop(.38, tone[1]); gr.addColorStop(.62, tone[1]); gr.addColorStop(1, tone[0]);
  g.fillStyle = gr; g.fillRect(-rx, -ry, Lp, Wp);
  // individual strands: they bunch together at both ends of the segment, like a real plait
  const n = Math.max(10, Math.round(Wp * 1.6));
  for (let i = 0; i < n; i++){
    const y = -ry + Wp * (i + rnd(seed + i)) / n, light = rnd(seed * 3 + i) > .55;
    g.strokeStyle = light ? tone[2] : tone[0];
    g.globalAlpha = light ? .25 + .3 * rnd(i + 9) : .35;
    g.lineWidth = Math.max(.5, Wp / 34);
    g.beginPath();
    for (let k = 0; k <= 12; k++){ const x = -rx + Lp * k / 12, t = x / rx; g[k ? 'lineTo' : 'moveTo'](x, y * Math.sqrt(Math.max(0, 1 - t * t)) * 1.02); }
    g.stroke();
  }
  g.globalAlpha = 1;
  // sheen (light from upper left) and soft occlusion where the segment tucks under its neighbours
  gr = g.createLinearGradient(0, -ry, 0, ry);
  gr.addColorStop(.12, 'rgba(255,226,196,0)'); gr.addColorStop(.3, 'rgba(255,226,196,.2)'); gr.addColorStop(.42, 'rgba(255,226,196,0)');
  g.fillStyle = gr; g.fillRect(-rx, -ry, Lp, Wp);
  gr = g.createLinearGradient(-rx, 0, rx, 0);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.22, 'rgba(0,0,0,0)'); gr.addColorStop(.78, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr; g.fillRect(-rx, -ry, Lp, Wp);
  return c;
}
function locSprite(Dp, seed){
  const c = document.createElement('canvas'); c.width = Math.ceil(Dp * .7 + 2); c.height = Math.ceil(Dp + 2);
  const g = c.getContext('2d'), rx = Dp * .35, ry = Dp / 2;
  g.translate(c.width / 2, c.height / 2);
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.clip();
  const gr = g.createLinearGradient(0, -ry, 0, ry);
  gr.addColorStop(0, LOCH[0]); gr.addColorStop(.3, LOCH[1]); gr.addColorStop(.45, LOCH[2]); gr.addColorStop(.6, LOCH[1]); gr.addColorStop(1, LOCH[0]);
  g.fillStyle = gr; g.fillRect(-rx, -ry, rx * 2, Dp);
  // matted fibres
  for (let i = 0; i < Dp * 3; i++){
    const x = (rnd(seed + i) - .5) * rx * 2, y = (rnd(seed + i * 7) - .5) * Dp, a = rnd(i * 13) * TAU, l = Dp * (.06 + .1 * rnd(i));
    g.strokeStyle = rnd(i * 5) > .5 ? 'rgba(120,90,66,.35)' : 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(.5, Dp / 40);
    g.beginPath(); g.arc(x, y, l, a, a + 1.6); g.stroke();
  }
  return c;
}
function cuffSprite(Lp, Wp){
  const c = document.createElement('canvas'); c.width = Math.ceil(Lp + 2); c.height = Math.ceil(Wp + 2);
  const g = c.getContext('2d'), r = Math.min(Lp, Wp) * .22;
  g.translate(1, 1);
  const gr = g.createLinearGradient(0, 0, 0, Wp);
  gr.addColorStop(0, '#5a3b14'); gr.addColorStop(.22, '#c99a4e'); gr.addColorStop(.36, '#f6dca0'); gr.addColorStop(.55, '#b88a3e'); gr.addColorStop(1, '#4a3010');
  g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, Lp, Wp, r); g.fill();
  g.strokeStyle = 'rgba(60,36,10,.55)'; g.lineWidth = Math.max(.6, Lp / 18);
  for (let k = 1; k < 4; k++){ const x = Lp * k / 4; g.beginPath(); g.moveTo(x, 1); g.lineTo(x, Wp - 1); g.stroke(); }
  return c;
}
function curlTexture(px){ // short curly hair close to the scalp, used under the partings
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d');
  g.fillStyle = '#140d09'; g.fillRect(0, 0, px, px);
  for (let i = 0; i < px * 2.2; i++){
    const x = rnd(i) * px, y = rnd(i * 3.3) * px, r = 1 + rnd(i * 7.7) * px / 40, a = rnd(i * 1.9) * TAU;
    g.strokeStyle = rnd(i * 2.1) > .6 ? 'rgba(92,66,50,.55)' : 'rgba(0,0,0,.5)'; g.lineWidth = Math.max(.6, px / 160);
    g.beginPath(); g.arc(x, y, r, a, a + 2.4); g.stroke();
  }
  return c;
}

// ---- paths -------------------------------------------------------------------------------
function quad(out, x0, y0, x1, y1, x2, y2, n){
  for (let i = out.length ? 1 : 0; i <= n; i++){
    const t = i / n, u = 1 - t;
    out.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
  }
}
function measure(pts){
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, d, len: d[d.length - 1]};
}
function walker(P){
  let i = 1;
  return s => {
    while (i < P.d.length - 1 && P.d[i] < s) i++;
    const a = P.pts[i - 1], b = P.pts[i], seg = P.d[i] - P.d[i - 1] || 1, t = clamp01((s - P.d[i - 1]) / seg);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
}
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// roots on the back of the head, laid out like a real parting grid (brick pattern)
function boxRoots(cols, rows){
  const H = HEAD, out = [], top = H.cy - H.ry * .86, bot = H.cy + H.ry * .74, cell = H.rx * 1.76 / cols;
  for (let r = 0; r < rows; r++){
    const y = top + (bot - top) * (r + .5) / rows, hw = H.rx * Math.sqrt(1 - ((y - H.cy) / H.ry) ** 2) * .9;
    const n = Math.max(1, Math.round(hw * 2 / cell)), off = r % 2 ? .5 : 0;
    for (let c = 0; c < n; c++){
      const u = n === 1 ? .5 : (c + .5 + (off - .25) * .5) / n;
      out.push({x: H.cx - hw + hw * 2 * u, y, row: r});
    }
  }
  return {roots: out, top, bot, rows};
}

// ---- the painter ------------------------------------------------------------------------
function BraidArt(canvas, opts = {}){
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, fit = 1, cache = new Map(), curl = null, S = 1;
  function resize(){
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    fit = Math.min(W / 470, H / 620); cache.clear(); curl = null;
  }
  const sprite = (key, make) => { let s = cache.get(key); if (!s){ s = make(); cache.set(key, s); } return s; };
  // place a sprite (design-space size w x h) centred at x,y rotated by a
  function stamp(img, x, y, a, w, h, ox, oy){
    const c = Math.cos(a) * S, s = Math.sin(a) * S;
    ctx.setTransform(c, s, -s, c, ox + x * S, oy + y * S);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  }

  function body(view){
    const P = new Path2D('M168 200L164 262C150 284 116 292 92 302C70 309 58 326 56 350C54 380 52 420 50 470L46 640H354L350 470C348 420 346 380 344 350C342 326 330 309 308 302C284 292 250 284 236 262L232 200Z');
    ctx.setTransform(S, 0, 0, S, view.ox, view.oy);
    let g = ctx.createLinearGradient(46, 0, 354, 0);
    g.addColorStop(0, SKIN.mid); g.addColorStop(.28, SKIN.hi); g.addColorStop(.6, SKIN.mid); g.addColorStop(1, SKIN.lo);
    ctx.fillStyle = g; ctx.fill(P);
    ctx.save(); ctx.clip(P);
    const soft = (f) => { ctx.filter = `blur(${Math.max(1, f * S)}px)`; };
    // muscle and bone: shoulder blades, spine, the head's shadow on the neck
    soft(5);
    ctx.strokeStyle = 'rgba(25,12,6,.13)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(110, 404); ctx.quadraticCurveTo(142, 432, 178, 410); ctx.moveTo(290, 404); ctx.quadraticCurveTo(258, 432, 222, 410); ctx.stroke();
    ctx.strokeStyle = 'rgba(25,12,6,.2)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(200, 282); ctx.lineTo(200, 480); ctx.stroke();
    ctx.strokeStyle = 'rgba(25,12,6,.45)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(86, 372); ctx.bezierCurveTo(92, 430, 90, 540, 86, 640); ctx.moveTo(314, 372); ctx.bezierCurveTo(308, 430, 310, 540, 314, 640); ctx.stroke();
    soft(16);
    ctx.fillStyle = 'rgba(255,204,165,.09)';
    ctx.beginPath(); ctx.ellipse(104, 322, 46, 22, -.4, 0, TAU); ctx.fill();
    soft(14);
    ctx.fillStyle = 'rgba(18,8,4,.55)';
    ctx.beginPath(); ctx.ellipse(200, 236, 62, 30, 0, 0, TAU); ctx.fill();
    ctx.filter = 'none';
    // rim darkening keeps the silhouette round
    ctx.strokeStyle = 'rgba(16,8,4,.35)'; ctx.lineWidth = 14; soft(6); ctx.stroke(P); ctx.filter = 'none';
    ctx.restore();
    // ears peek out on both sides
    ctx.fillStyle = SKIN.mid;
    for (const s of [-1, 1]){ ctx.beginPath(); ctx.ellipse(HEAD.cx + s * (HEAD.rx - 6), HEAD.cy + 16, 9, 19, s * .15, 0, TAU); ctx.fill(); }
  }

  function head(view, style, part, grid){
    ctx.setTransform(S, 0, 0, S, view.ox, view.oy);
    const H0 = HEAD, hp = new Path2D(); hp.ellipse(H0.cx, H0.cy, H0.rx, H0.ry, 0, 0, TAU);
    ctx.save(); ctx.clip(hp);
    if (style === 'stitch'){
      ctx.fillStyle = SKIN.scalp; ctx.fill(hp);
    } else {
      if (!curl) curl = curlTexture(Math.round(120 * dpr));
      const pat = ctx.createPattern(curl, 'repeat'); pat.setTransform(new DOMMatrix().scale(1 / S));
      ctx.fillStyle = pat; ctx.fill(hp);
      // partings: scalp shows through in clean lines (they draw in from the centre)
      if (part > 0){
        ctx.strokeStyle = 'rgba(122,78,54,.75)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
        const {top, bot, rows, roots} = grid, rh = (bot - top) / rows;
        for (let r = 1; r < rows; r++){
          const y = top + rh * r, hw = H0.rx * Math.sqrt(Math.max(0, 1 - ((y - H0.cy) / H0.ry) ** 2)) * part;
          ctx.beginPath(); ctx.moveTo(H0.cx - hw, y + 3); ctx.quadraticCurveTo(H0.cx, y - 3, H0.cx + hw, y + 3); ctx.stroke();
        }
        ctx.globalAlpha = clamp01(part * 2 - 1);
        for (let i = 0; i < roots.length - 1; i++){
          const a = roots[i], b = roots[i + 1]; if (a.row !== b.row) continue;
          const x = (a.x + b.x) / 2; ctx.beginPath(); ctx.moveTo(x, a.y - rh / 2 + 1); ctx.lineTo(x, a.y + rh / 2 - 1); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    // roundness of the skull
    const g = ctx.createRadialGradient(H0.cx - 30, H0.cy - 40, 10, H0.cx, H0.cy, H0.ry * 1.05);
    g.addColorStop(0, 'rgba(255,220,190,.10)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.fill(hp);
    ctx.restore();
  }

  function draw(o){
    if (!W) resize();
    const style = o.style || 'knotless', size = o.size, len = o.len || 450, grow = o.grow == null ? 1 : o.grow, fin = o.finish || 0;
    const cam = o.cam || {s: 1, x: 235, y: 310}, part = o.part == null ? 1 : o.part, sway = o.sway || 0;
    S = fit * cam.s * dpr;
    const view = {ox: canvas.width / 2 - cam.x * S, oy: canvas.height / 2 - cam.y * S};
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    body(view);
    const H0 = HEAD, stitch = style === 'stitch';
    const cols = size.g + 1, grid = boxRoots(cols, cols), cell = HEAD.rx * 1.76 / cols;
    head(view, style, part, grid);
    if (grow <= 0) return finish(view);

    // build every braid path first: over the skull, out at the nape, then hanging down the back
    const w = stitch ? H0.rx * 1.56 / (size.g + 2) * .8 : cell * (style === 'locs' ? .86 : .8);
    const braids = [];
    if (stitch){
      const n = size.g + 3;
      for (let j = 0; j < n; j++){
        const x = H0.cx - H0.rx * .78 + H0.rx * 1.56 * j / (n - 1), y0 = H0.cy - H0.ry * Math.sqrt(Math.max(0, 1 - ((x - H0.cx) / H0.rx) ** 2)) * .97;
        braids.push({x, y: y0, i: j, onHead: true});
      }
    } else grid.roots.forEach((r, i) => braids.push({x: r.x, y: r.y, i, row: r.row}));
    const shadow = new Path2D();
    for (const b of braids){
      const k = (b.x - H0.cx) / H0.rx, ye = H0.cy + H0.ry * .93, xe = H0.cx + (b.x - H0.cx) * (stitch ? .62 : 1.1);
      const L = len + ((b.i * 37) % 7 - 3) * 2.4, drop = Math.max(0, L - ye);
      const xe2 = xe + (b.x - H0.cx) * (.3 + .4 * drop / 330) + sway * drop / 330 * 7;
      const pts = [];
      quad(pts, b.x, b.y, b.x + (b.x - H0.cx) * .14, (b.y + ye) / 2, xe, ye, 10);
      quad(pts, xe, ye, xe + (xe2 - xe) * .15, ye + drop * .42, xe2, L, Math.max(4, Math.round(drop / 12)));
      b.P = measure(pts); b.headLen = 0;
      for (let q = 1; q <= 10; q++) b.headLen = b.P.d[q];
      b.tone = HAIR[Math.floor(rnd(b.i * 5.3) * 3)];
      b.k = k;
      const show = b.P.len * grow;
      if (show > 4){ const at = walker(b.P); shadow.moveTo(b.x + 3, b.y + 4); for (let s = 6; s < show; s += 6){ const p = at(s); shadow.lineTo(p[0] + 3, p[1] + 4); } }
    }
    // soft contact shadow of all braids on skin and scalp
    ctx.setTransform(S, 0, 0, S, view.ox, view.oy);
    ctx.filter = `blur(${Math.max(1, 3 * S)}px)`; ctx.strokeStyle = 'rgba(14,6,3,.42)'; ctx.lineWidth = w * 1.15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(shadow); ctx.filter = 'none';

    // lower rows first so the crown's braids lie over them
    braids.sort((a, b) => (b.row || 0) - (a.row || 0));
    const px = w * S, tilt = style === 'twists' ? .95 : .9;
    const lobeL = w * (style === 'twists' ? .86 : .98), lobeW = w * (style === 'twists' ? .52 : .6), per = w * (style === 'twists' ? .36 : .44);
    for (const b of braids){
      const show = b.P.len * grow; if (show < 2) continue;
      const at = walker(b.P), tKey = HAIR.indexOf(b.tone);
      if (style === 'locs'){
        const spr = sprite('loc' + tKey, () => locSprite(px, b.i));
        const step = w * .2, n = Math.floor(show / step);
        for (let q = 0; q <= n; q++){
          const s = q * step, p = at(s), end = n - q, sc = (q < 3 ? .75 + q * .08 : 1) * (end < 4 ? .7 + end * .075 : 1) * (.93 + .14 * rnd(b.i * 31 + q));
          stamp(spr, p[0], p[1], p[2] + (rnd(q + b.i) - .5) * .5, w * .7 * sc, w * sc, view.ox, view.oy);
        }
        continue;
      }
      const spr = sprite(`lobe${tKey}${style === 'twists' ? 't' : ''}`, () => lobeSprite(lobeL * S, lobeW * S, b.tone, b.i));
      // spacing follows the lobe size so thin roots and tapered tips stay linked
      for (let q = 0, s = 0; s <= show; q++){
        const p = at(s), sg = style === 'twists' ? 1 : (q % 2 ? 1 : -1), end = (show - s) / per;
        let sc = 1;
        if (style !== 'stitch' && q < 5) sc = .5 + q * .1;          // knotless: starts small at the root
        if (end < 6) sc *= .55 + end * .075;                          // tapered, sealed end
        s += per * sc;
        const nx = -Math.sin(p[2]), ny = Math.cos(p[2]), off = style === 'twists' ? 0 : sg * w * .18 * sc;
        stamp(spr, p[0] + nx * off, p[1] + ny * off, p[2] + sg * tilt, lobeL * sc, lobeW * sc, view.ox, view.oy);
      }
      // stitch cornrows: the little ladder parts along each row on the scalp
      if (stitch){
        ctx.setTransform(S, 0, 0, S, view.ox, view.oy); ctx.strokeStyle = 'rgba(122,76,52,.9)'; ctx.lineWidth = .9;
        for (let s = per * 3; s < Math.min(show, b.headLen); s += per * 2.5){
          const p = at(s), nx = -Math.sin(p[2]), ny = Math.cos(p[2]);
          for (const sd of [-1, 1]){ ctx.beginPath(); ctx.moveTo(p[0] + nx * sd * w * .62, p[1] + ny * sd * w * .62); ctx.lineTo(p[0] + nx * sd * w * .28, p[1] + ny * sd * w * .28); ctx.stroke(); }
        }
      }
      // boho: loose curls coming out of the braid
      if (style === 'boho' && show > b.headLen + 20){
        ctx.setTransform(S, 0, 0, S, view.ox, view.oy); ctx.lineCap = 'round';
        for (let c = 0; c < 3; c++){
          const s = b.headLen + (show - b.headLen) * (.25 + c * .25 + rnd(b.i + c) * .1); if (s > show - 10) break;
          const p = at(s), dir = (c + b.i) % 2 ? 1 : -1, ln = 34 + rnd(b.i * 3 + c) * 18, r = 4.2;
          const path = new Path2D(); path.moveTo(p[0], p[1]);
          for (let t = 0; t <= 1.0001; t += .04){ const a = t * TAU * 3.2; path.lineTo(p[0] + dir * (6 + r * Math.sin(a) + t * 5), p[1] + t * ln + r * .7 * Math.cos(a)); }
          ctx.strokeStyle = '#120c09'; ctx.lineWidth = 2; ctx.stroke(path);
          ctx.strokeStyle = 'rgba(205,165,130,.4)'; ctx.lineWidth = .6; ctx.stroke(path);
        }
      }
      // cuffs on the ends
      const cuffs = fin > 0 && (style === 'stitch' || (style === 'knotless' && b.i % 3 === 1) || o.allCuffs && b.i % 2 === 0);
      if (cuffs && grow > .98){
        const p = at(show - w * .5), cs = sprite('cuff', () => cuffSprite(w * 1.1 * S, w * .9 * S)), e = fin;
        stamp(cs, p[0], p[1], p[2], w * 1.1 * e, w * .9 * e, view.ox, view.oy);
      }
    }
    finish(view);
  }
  function finish(view){
    ctx.setTransform(S, 0, 0, S, view.ox, view.oy);
    const g = ctx.createLinearGradient(0, 560, 0, 622);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(-400, 560, 1400, 400);
    ctx.globalCompositeOperation = 'destination-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (opts.backdrop){
      const b = ctx.createRadialGradient(canvas.width * .42, canvas.height * .3, 0, canvas.width * .5, canvas.height * .45, canvas.width * .9);
      b.addColorStop(0, '#e9dfd2'); b.addColorStop(.6, '#d3c4b2'); b.addColorStop(1, '#b7a38e');
      ctx.fillStyle = b; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  return {draw, resize};
}
window.BraidArt = BraidArt;
})();
