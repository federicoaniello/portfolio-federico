import * as THREE from 'three';

/** Small helpers that draw procedural textures on a canvas (client only). */

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ---------------------------- carbon fibre -------------------------------- */

export function carbonTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0b0b0c';
    ctx.fillRect(0, 0, w, h);
    const cell = 16;
    for (let y = 0; y < h / cell; y++) {
      for (let x = 0; x < w / cell; x++) {
        const phase = (x + y) % 4 < 2;
        const g = ctx.createLinearGradient(x * cell, y * cell, phase ? (x + 1) * cell : x * cell, phase ? y * cell : (y + 1) * cell);
        g.addColorStop(0, '#2b2c2f');
        g.addColorStop(0.5, '#131315');
        g.addColorStop(1, '#202124');
        ctx.fillStyle = g;
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(26, 26);
  return tex;
}

/* ------------------------------- decals ----------------------------------- */

/** Air intake with horizontal slats. */
export function intakeTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRect(ctx, 6, 6, w - 12, h - 12, 56);
    ctx.fillStyle = '#060607';
    ctx.fill();
    ctx.save();
    roundRect(ctx, 6, 6, w - 12, h - 12, 56);
    ctx.clip();
    const slats = 6;
    for (let i = 1; i < slats; i++) {
      const y = 6 + ((h - 12) * i) / slats;
      ctx.fillStyle = '#1b1c1f';
      ctx.fillRect(0, y - 3, w, 6);
    }
    ctx.restore();
    roundRect(ctx, 6, 6, w - 12, h - 12, 56);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#111214';
    ctx.stroke();
  });
}

/** Side-blade / door intake: tapered dark scoop with vertical fins. */
export function sideIntakeTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(10, h * 0.5);
    ctx.quadraticCurveTo(w * 0.35, 8, w - 14, h * 0.14);
    ctx.lineTo(w - 14, h * 0.86);
    ctx.quadraticCurveTo(w * 0.35, h - 8, 10, h * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#050506';
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 1; i < 9; i++) {
      ctx.fillStyle = '#1c1d20';
      ctx.fillRect(w * 0.18 + i * 34, 0, 5, h);
    }
    ctx.restore();
  });
}

/** Headlight: dark swept lens with an LED signature. */
export function headlightTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(10, h * 0.62);
    ctx.bezierCurveTo(w * 0.2, h * 0.08, w * 0.62, 6, w - 12, h * 0.3);
    ctx.bezierCurveTo(w * 0.78, h * 0.52, w * 0.5, h * 0.92, 10, h * 0.62);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0e1116');
    g.addColorStop(1, '#05070a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1c2027';
    ctx.stroke();
    // LED line
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.6);
    ctx.bezierCurveTo(w * 0.24, h * 0.22, w * 0.55, h * 0.16, w * 0.9, h * 0.32);
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#f4f8ff';
    ctx.stroke();
    // projector
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.62, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#7f94b8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.62, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#e8f0ff';
    ctx.fill();
  });
}

/** Tail lamp: dark bezel with a red LED ring and bar. */
export function tailLightTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRect(ctx, 8, 8, w - 16, h - 16, 70);
    ctx.fillStyle = '#0a0506';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1a0e10';
    ctx.stroke();
    // ring
    ctx.beginPath();
    ctx.arc(w * 0.25, h / 2, h * 0.29, 0, Math.PI * 2);
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#ff2a1c';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.25, h / 2, h * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#7d130c';
    ctx.fill();
    // bar
    roundRect(ctx, w * 0.45, h * 0.4, w * 0.45, h * 0.2, 12);
    ctx.fillStyle = '#ff3a26';
    ctx.fill();
  });
}

/** Engine cover louvres. */
export function louvreTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 320, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    roundRect(ctx, 6, 6, w - 12, h - 12, 22);
    ctx.fillStyle = '#050506';
    ctx.fill();
    ctx.save();
    roundRect(ctx, 6, 6, w - 12, h - 12, 22);
    ctx.clip();
    const n = 11;
    for (let i = 0; i < n; i++) {
      const y = 24 + (i * (h - 48)) / (n - 1);
      ctx.fillStyle = '#26282c';
      ctx.fillRect(0, y - 4, w, 8);
      ctx.fillStyle = '#0b0b0d';
      ctx.fillRect(0, y + 4, w, 6);
    }
    ctx.restore();
    roundRect(ctx, 6, 6, w - 12, h - 12, 22);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#17181b';
    ctx.stroke();
  });
}

/** Rear diffuser / bumper opening. */
export function rearGrilleTexture(): THREE.CanvasTexture {
  return canvasTexture(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(w - 16, 16);
    ctx.lineTo(w - 60, h - 10);
    ctx.lineTo(60, h - 10);
    ctx.closePath();
    ctx.fillStyle = '#040405';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const n = 26;
    for (let i = 1; i < n; i++) {
      ctx.fillStyle = '#17181b';
      ctx.fillRect((w * i) / n - 2, 0, 4, h);
    }
    ctx.restore();
  });
}

/** Door shut line. */
export function doorLineTexture(): THREE.CanvasTexture {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.98);
    ctx.lineTo(w * 0.04, h * 0.16);
    ctx.bezierCurveTo(w * 0.04, h * 0.08, w * 0.1, h * 0.04, w * 0.2, h * 0.04);
    ctx.lineTo(w * 0.78, h * 0.04);
    ctx.bezierCurveTo(w * 0.92, h * 0.04, w * 0.97, h * 0.12, w * 0.96, h * 0.3);
    ctx.lineTo(w * 0.94, h * 0.98);
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.78)';
    ctx.stroke();
    // handle
    roundRect(ctx, w * 0.66, h * 0.17, w * 0.14, h * 0.035, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fill();
  });
}

/* ------------------------------ turntable --------------------------------- */

/** Drawing-board style turntable: concentric rings and degree ticks. Colour follows the page ink. */
export function turntableTexture(ink: string): THREE.CanvasTexture {
  const size = 1024;
  const tex = canvasTexture(size, size, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const c = w / 2;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    const ringAt = (r: number, lw: number, a: number) => {
      ctx.globalAlpha = a;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(c, c, r * c, 0, Math.PI * 2);
      ctx.stroke();
    };
    ringAt(0.985, 2, 0.9);
    ringAt(0.93, 1, 0.5);
    ringAt(0.62, 1, 0.22);
    ringAt(0.31, 1, 0.18);

    // degree ticks
    for (let d = 0; d < 360; d += 2) {
      const major = d % 30 === 0;
      const mid = d % 10 === 0;
      const r0 = 0.93;
      const r1 = major ? 0.86 : mid ? 0.895 : 0.915;
      const a = (d * Math.PI) / 180;
      ctx.globalAlpha = major ? 0.85 : 0.45;
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * r0 * c, c + Math.sin(a) * r0 * c);
      ctx.lineTo(c + Math.cos(a) * r1 * c, c + Math.sin(a) * r1 * c);
      ctx.stroke();
    }

    // axis cross
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(c, c * 0.07);
    ctx.lineTo(c, c * 1.93);
    ctx.moveTo(c * 0.07, c);
    ctx.lineTo(c * 1.93, c);
    ctx.stroke();

  });
  tex.anisotropy = 8;
  return tex;
}
