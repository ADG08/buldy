// Encodeur GIF minimal : palette globale (median cut), tramage ordonné, LZW, boucle infinie.
(function () {
  class Bytes {
    constructor(n = 1 << 20) { this.b = new Uint8Array(n); this.n = 0; }
    grow(k) { if (this.n + k > this.b.length) { const nb = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); nb.set(this.b); this.b = nb; } }
    u8(v) { this.grow(1); this.b[this.n++] = v; }
    u16(v) { this.u8(v & 255); this.u8((v >> 8) & 255); }
    str(s) { for (const c of s) this.u8(c.charCodeAt(0)); }
    arr(a) { this.grow(a.length); this.b.set(a, this.n); this.n += a.length; }
    out() { return this.b.subarray(0, this.n); }
  }

  function medianCut(frames, maxC) {
    const hist = new Uint32Array(32768);
    for (const f of frames)
      for (let i = 0; i < f.length; i += 12) {
        if (f[i + 3] < 128) continue;
        hist[((f[i] >> 3) << 10) | ((f[i + 1] >> 3) << 5) | (f[i + 2] >> 3)]++;
      }
    const cols = [];
    for (let k = 0; k < 32768; k++) if (hist[k]) cols.push([((k >> 10) & 31) * 8 + 4, ((k >> 5) & 31) * 8 + 4, (k & 31) * 8 + 4, hist[k]]);
    if (!cols.length) cols.push([0, 0, 0, 1]);
    const boxes = [cols];
    while (boxes.length < maxC) {
      let bi = -1, best = 0, bch = 0;
      boxes.forEach((b, i) => {
        if (b.length < 2) return;
        let n = 0;
        for (let c = 0; c < 3; c++) {
          let lo = 255, hi = 0;
          for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; }
          if (c === 0) for (const p of b) n += p[3];
          const s = (hi - lo) * Math.sqrt(n);
          if (s > best) { best = s; bi = i; bch = c; }
        }
      });
      if (bi < 0) break;
      const b = boxes[bi];
      b.sort((p, q) => p[bch] - q[bch]);
      let tot = 0; for (const p of b) tot += p[3];
      let acc = 0, m = 1;
      for (let i = 0; i < b.length - 1; i++) { acc += b[i][3]; if (acc >= tot / 2) { m = i + 1; break; } }
      boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
    }
    return boxes.map(b => {
      let r = 0, g = 0, bl = 0, n = 0;
      for (const p of b) { r += p[0] * p[3]; g += p[1] * p[3]; bl += p[2] * p[3]; n += p[3]; }
      return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)];
    });
  }

  function lzw(idx, out) {
    const min = 8, clear = 256, eoi = 257;
    let size = 9, next = 258, cur = 0, bits = 0;
    let dict = new Map();
    const blk = new Uint8Array(255); let bn = 0;
    const byte = v => { blk[bn++] = v; if (bn === 255) { out.u8(255); out.arr(blk); bn = 0; } };
    const emit = c => { cur |= c << bits; bits += size; while (bits >= 8) { byte(cur & 255); cur >>>= 8; bits -= 8; } };
    out.u8(min);
    emit(clear);
    let prefix = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const k = idx[i], key = (prefix << 8) | k;
      const v = dict.get(key);
      if (v !== undefined) { prefix = v; continue; }
      emit(prefix);
      if (next === 4096) { emit(clear); dict = new Map(); size = 9; next = 258; }
      else { if (next >= (1 << size)) size++; dict.set(key, next++); }
      prefix = k;
    }
    emit(prefix); emit(eoi);
    if (bits > 0) byte(cur & 255);
    if (bn) { out.u8(bn); out.arr(blk.subarray(0, bn)); }
    out.u8(0);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // frames : tableaux RGBA (Uint8ClampedArray) de w*h, delayCs en centièmes de seconde
  window.encodeGIF = function (frames, w, h, delayCs) {
    let alpha = false;
    for (const f of frames) { for (let i = 3; i < f.length; i += 4) if (f[i] < 128) { alpha = true; break; } if (alpha) break; }
    const off = alpha ? 1 : 0;
    const pal = medianCut(frames, 256 - off);
    const full = alpha ? [[0, 0, 0], ...pal] : pal.slice();
    while (full.length < 256) full.push([0, 0, 0]);
    const lut = new Int16Array(32768).fill(-1);
    const near = key => {
      const r = ((key >> 10) & 31) * 8 + 4, g = ((key >> 5) & 31) * 8 + 4, b = (key & 31) * 8 + 4;
      let bi = 0, bd = 1e9;
      for (let i = 0; i < pal.length; i++) {
        const p = pal[i], d = (p[0] - r) ** 2 * 2 + (p[1] - g) ** 2 * 4 + (p[2] - b) ** 2 * 3;
        if (d < bd) { bd = d; bi = i; }
      }
      return (lut[key] = bi + off);
    };

    const o = new Bytes();
    o.str('GIF89a'); o.u16(w); o.u16(h); o.u8(0xf7); o.u8(0); o.u8(0);
    for (const p of full) { o.u8(p[0]); o.u8(p[1]); o.u8(p[2]); }
    o.u8(0x21); o.u8(0xff); o.u8(11); o.str('NETSCAPE2.0'); o.u8(3); o.u8(1); o.u16(0); o.u8(0);

    const idx = new Uint8Array(w * h);
    for (const f of frames) {
      for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i++) {
          const j = i * 4;
          if (alpha && f[j + 3] < 128) { idx[i] = 0; continue; }
          const d = (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) * 1.1;
          const r = Math.min(255, Math.max(0, f[j] + d)), g = Math.min(255, Math.max(0, f[j + 1] + d)), b = Math.min(255, Math.max(0, f[j + 2] + d));
          const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          const v = lut[key];
          idx[i] = v >= 0 ? v : near(key);
        }
      o.u8(0x21); o.u8(0xf9); o.u8(4); o.u8(alpha ? (2 << 2) | 1 : 0); o.u16(delayCs); o.u8(0); o.u8(0);
      o.u8(0x2c); o.u16(0); o.u16(0); o.u16(w); o.u16(h); o.u8(0);
      lzw(idx, o);
    }
    o.u8(0x3b);
    return new Blob([o.out()], { type: 'image/gif' });
  };
})();
