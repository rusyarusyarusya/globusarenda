// Adapted from the projected elevations. Local x=0 corresponds to x=30 on the
// design grid. The two states share their camera and jambs, not measured heights.
export function drawCorner(ctx, width, height, turn = 0, finished = false) {
  if (!width || !height) return;
  ctx.save();
  const angle = ((38 + 21 * Math.max(-1, Math.min(1, turn))) * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle),
    a = Math.sin(0.285),
    b = Math.cos(0.285);
  function P(x, y, z = 0) {
    x -= 14;
    y -= 3;
    z -= 3.5;
    const d = x * s - y * c,
      k = 71 / (71 - d * b - z * a);
    return [(x * c + y * s) * k, (d * a - z * b) * k];
  }
  const corners = [];
  for (const x of [-1, 30.5]) for (const y of [-5, 11.7]) corners.push(P(x, y, -0.55));
  for (const x of [0, 27.3]) for (const y of [-0.5, 11]) corners.push(P(x, y, 8.05));
  const range = (i) => [Math.min(...corners.map((p) => p[i])), Math.max(...corners.map((p) => p[i]))];
  const [L, R] = range(0),
    [T, B] = range(1);
  const sc = Math.min((width * 0.925) / (R - L), (height * 0.9) / (B - T));
  ctx.translate(width / 2, height / 2);
  ctx.scale(sc, sc);
  ctx.translate(-(L + R) / 2, -(T + B) / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function shape(points, color, line = 0) {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    if (line) {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function gradient(p, q, ...stops) {
    const g = ctx.createLinearGradient(...p, ...q);
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }
  function plane(x, y, w, d, z, color) {
    shape([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], color);
  }
  const cube = (x, y, w, d, z, h, top, face, side) => {
    shape([P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)], face);
    shape([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], side);
    plane(x, y, w, d, z + h, top);
  };
  // Plinth. Keep shadows clipped to the pavement so the overlaid views line up.
  ctx.save();
  ctx.shadowBlur = sc * 0.94;
  ctx.shadowOffsetY = sc * 0.56;
  ctx.shadowColor = "#12446056";
  plane(-1, -5, 31.5, 16.7, -0.43, "#708da1");
  ctx.restore();
  cube(-1, -5, 31.5, 16.7, -0.43, 0.43, gradient(P(0, 0), P(30, 0), "#e9edf0", "#b8c5cb"), "#a3b2bb", "#8598a5");
  ctx.save();
  ctx.clip();
  const pitch = finished ? 1.72 : 3.64;
  for (let i = 0; i < 30; i += pitch) plane(i, -5, 0.018, 16.65, 0.002, "#233c522e");
  for (let i = -4.5; i < 11.6; i += pitch) plane(-1, i, 31.5, 0.018, 0.002, "#233c522e");
  // Use offset translucent silhouettes instead of a new blurred bitmap per frame.
  for (let i = 0; i < 8; i++) {
    const offset = i * 0.11;
    shape(
      [
        [-0.1, -0.38 - offset],
        [27, -0.38 - offset],
        [29.24 + offset, 0.9],
        [29.24 + offset, 11.44],
        [1, 11.44],
      ].map((p) => P(...p, 0.003)),
      "#1a37520a",
    );
    plane(-0.04, -0.1 - offset * 0.85, 27.15 + offset * 0.53, 0.86 + offset * 0.85, 0.005, "#0619320b");
    plane(27, 0.01, 0.23 + offset, 11, 0.005, "#09162d0c");
    const pad = finished ? 3.07 : 1.04;
    plane(2.0, -pad - offset * 0.65, 7.99 + offset, 1.3 + offset * 0.65, 0.006, "#09162d0a");
  }
  if (finished) plane(9.74, -2.39, 5.8, 1.18, 0.007, "#12243e44");
  ctx.restore();
  // Folded sheet roof. Soft upstand and an independent cap at the entry.
  plane(0, 0, 27, 11, 7.27, gradient(P(0, 0, 7.27), P(27, 3, 7.27), "#b6c4cd", "#e3e8ec", "#bac7cf"));
  for (let i = 0.1; i < 27; i += 1.08) {
    plane(i, 0, 0.032, 11, 7.28, "#687b8f89");
    plane(i + 0.04, 0, 0.038, 11, 7.28, "#ffffff8a");
  }
  for (const i of [0, 10.84]) plane(0, i, 27, 0.16, 7.3, "#ecf2f4");
  for (const i of [0, 26.84]) plane(i, 0, 0.16, 11, 7.3, "#eef5f8");
  function wall(side) {
    const pos = (u, h, d = 0) => (side ? P(27 + d, u, h) : P(u, -d, h));
    const panel = (u, h, w, v, d, color) => {
      shape([pos(u, h, d), pos(u + w, h, d), pos(u + w, h + v, d), pos(u, h + v, d)], color);
    };
    const beam = (p, q, stroke, weight = 0.027) => shape([pos(...p), pos(...q)], stroke, weight);
    const len = side ? 11 : 27;
    // Shade perpendicular to the horizontal courses, including under perspective.
    function shade(u, z, t, d, ...colors) {
      const mid = (t + z) / 2,
        p = pos(u, mid, d),
        q = pos(u + 1, mid, d),
        lo = pos(u, z, d),
        hi = pos(u, t, d);
      const dx = q[0] - p[0],
        dy = q[1] - p[1];
      const k = ((hi[0] - lo[0]) * dy - (hi[1] - lo[1]) * dx) / (dx * dx + dy * dy);
      return gradient(lo, [lo[0] + k * dy, lo[1] - k * dx], ...colors);
    }
    // Anthracite cladding. Fine seams have a light lower lip.
    panel(
      0,
      0,
      len,
      7.28,
      0,
      shade(len * 0.5, 0, 7.3, 0, ...(side ? ["#282f36", "#363f49", "#49525b"] : ["#323942", "#47515b", "#59636f"])),
    );
    if (sc > 16) for (let row = 0.1; row < 7.27; row += 0.123) panel(0, row, len, 0.009, 0, "#ffffff11");
    for (let row = 0.85; row < 7.27; row += 1.07) {
      panel(0, row, len, 0.022, 0, "#0713234f");
      panel(0, row + 0.022, len, 0.018, 0, "#e1e9f323");
    }
    for (let col = side ? 0 : 1.32; col < len; col += 5.85) {
      panel(col, 0, 0.028, 7.28, 0, "#16263d70");
      panel(col + 0.028, 0, 0.02, 7.28, 0, "#ffffff44");
      if (sc > 16) for (let row = 0.29; row < 7.27; row += 0.55) panel(col + 0.064, row, 0.029, 0.03, 0, "#d7e7eb99");
    }
    panel(0, 7.22, len, 0.07, 0.02, "#a4aeb9");
    // Corner glazing aligns with both 3D elevations. The exposed panel below
    // the rough opening is higher in the photograph than the finished sill.
    function aperture(u, w, z, h, count, corner = false) {
      const top = z + h;
      panel(u, z, w, h, 0.015, shade(u + w * 0.5, z, top, 0.015, "#242c35", "#0c121c", "#090d15"));
      ctx.save();
      ctx.clip();
      if (!finished) {
        // Recessed bracing, a dark soffit and the bare edges of the insulation.
        beam([u - 0.2, z - 0.1, -0.55], [u + w - 0.18, top - 0.69, -0.55], "#5f738245", 0.084);
        beam([u - 0.2, top - 0.73, -0.55], [u + w - 0.18, z - 0.06, -0.55], "#5f73823d", 0.084);
        beam([u - 0.4, top - 0.86, -0.4], [u + w + 0.4, top - 0.76, -0.4], "#50616e83", 0.061);
        beam([u - 0.4, top - 0.9, -0.4], [u + w + 0.4, top - 0.8, -0.4], "#000000ad", 0.04);
        panel(u, top - 0.45, w, 0.45, 0.02, shade(u + w * 0.5, top - 0.45, top, 0.02, "#070e1a00", "#060914ce"));
        panel(u, z, w, 0.09, 0.028, "#85929c69");
        if (!side) {
          panel(u, z, 0.114, h, 0.025, "#9b7952");
          panel(u + 0.114, z, 0.067, h, 0.026, "#584838");
        }
        if (!corner || side) panel(u + w - 0.12, z, 0.12, h, 0.02, "#786755");
        if (side) {
          panel(u + w * 0.78, z, 0.15, h, 0.022, "#89959c");
          panel(u + w * 0.78, z, 0.055, h, 0.024, "#bfc9cf");
        }
        panel(u, top - 0.135, w, 0.135, 0.03, "#71402e");
        panel(u, top - 0.09, w, 0.032, 0.031, "#ad7050");
        panel(u, top - 0.162, w, 0.026, 0.031, "#371d11");
      } else {
        const middle = u + w * 0.5;
        panel(
          u,
          z,
          w,
          h,
          0.02,
          shade(
            middle,
            z,
            top,
            0.02,
            ...(side ? ["#142831", "#254052", "#7195a8", "#3c5a70"] : ["#1d3340", "#375467", "#739cb0", "#b3d2e0"]),
          ),
        );
        // Stylised reflections in the same rhythm as the main building view.
        for (let i = 0; i < w * 2.7; i++) {
          const x = u + i * 0.38,
            v = 1.1 + 0.92 * (0.5 + 0.5 * Math.sin(i * 12.98 + u));
          shape([pos(x - 0.44, z), pos(x, z + v), pos(x + 0.49, z)], "#092f39ad");
        }
        for (let i = 0; i < count; i++) {
          const start = u + (w * i) / count,
            v = w / count;
          shape(
            [pos(start - 0.12, z), pos(start + v * 0.33, z), pos(start + v * 1.31, top), pos(start + v, top)],
            "#caebf637",
          );
          panel(start, z, 0.082, h, 0.025, "#dfe9eb");
          panel(start + 0.082, z, 0.04, h, 0.025, "#152d3c8a");
          if (sc > 16) for (let j = 1; j <= 6; j++) panel(start + (j * v) / 7, z, 0.014, h, 0.025, "#c7e9f345");
        }
        panel(u, top - h * 0.26, w, 0.089, 0.028, "#dce6e9");
        panel(u, z, w, 0.105, 0.028, "#627e89");
        panel(u + w - 0.085, z, 0.085, h, 0.028, "#c1d7de");
        panel(u, top - 0.8, w, 0.8, 0.03, shade(middle, top - 0.8, top, 0.03, "#09182600", "#091826c9"));
      }
      ctx.restore();
    }
    const sill = finished ? 0.42 : 1.03,
      head = finished ? 4.62 : 4.83;
    if (side) aperture(0, 6.4, sill, head - sill, 4, true);
    else {
      const base = finished ? 0.45 : 1.05,
        top = finished ? 6.18 : 4.77;
      aperture(0, 2.35, base, top - base, 2);
      aperture(9.65, 4.01, base, top - base, 3);
      aperture(22, 5, sill, head - sill, 3, true);
    }
    panel(0, 0, len, 0.16, 0.005, "#273543");
    if (finished) {
      panel(0, 0, len, 0.41, 0.026, shade(0, 0, 0.41, 0.026, "#394855", "#65717c"));
      panel(0, 0.39, len, 0.041, 0.027, "#b4c6cf");
    }
    // The grey corner post has two faces. A thin return bevel catches light.
    const metalWidth = finished ? 0.15 : 0.205;
    const u = side ? 0 : len - metalWidth;
    panel(u, sill, metalWidth, head - sill, 0.03, side ? "#6c7984" : "#c6cdd0");
    panel(u, sill, 0.035, head - sill, 0.032, side ? "#56626a" : "#949faa");
    panel(u + metalWidth - 0.038, sill, 0.038, head - sill, 0.034, side ? "#455365" : "#e2e8ea");
    if (!finished) panel(side ? 0 : 26.955, head, 0.045, 7.28 - head, 0.012, side ? "#987e56" : "#bfa17a");
    // The white panels follow the 1.24 m illustrative courses in river-model.js.
    function cover(u, w, z, h, d, raised = false) {
      const v = u + w,
        t = z + h,
        j = side ? u : v;
      if (!side && z === 0)
        panel(
          v,
          0,
          d * 0.95,
          Math.min(t, 7.28),
          0.04,
          gradient(pos(v, t * 0.5), pos(v + d * 0.95, t * 0.5), "#0c203580", "#15293800"),
        );
      shape([pos(j, z), pos(j, t), pos(j, t, d), pos(j, z, d)], finished ? "#aab8c5" : "#303b44");
      shape([pos(u, t), pos(v, t), pos(v, t, d), pos(u, t, d)], finished ? "#fff" : "#85939c");
      const tones = finished
        ? side
          ? ["#b0c1cb", "#d2dee6", "#c1ced5"]
          : ["#e1e6e9", "#fffef9", "#f4f4ef"]
        : ["#363f48", "#444c57", "#5c656e"];
      panel(u, z, w, h, d, gradient(pos(u, z, d), pos(u + w * 0.15, t, d), ...tones));
      const seam = finished ? "#72879588" : "#18232b7e";
      const n = raised ? 2 : Math.max(1, Math.round(w / 4.5));
      for (let i = 0; i < n; i++) panel(u + (w * i) / n, z, 0.022, h, d, seam);
      const spacing = finished ? 1.24 : 1.07;
      for (let v = t - spacing; v > z; v -= spacing) {
        panel(u, v, w, 0.02, d, seam);
        panel(u, v + 0.022, w, 0.017, d, "#ffffff61");
      }
      if (!finished && sc > 16) for (let v = z; v < t; v += 0.123) panel(u, v, w, 0.008, d, "#ffffff11");
      if (raised) panel(u, z, 0.06, h, d, finished ? "#ced6de" : "#8c745e");
    }
    if (finished) {
      if (side) {
        cover(6.4, 2.3, 0, 4.62, 0.24);
        cover(-0.39, 9.09, 4.62, 2.96, 0.24);
      } else {
        cover(17.65, 4.35, 0, 4.62, 0.39);
        cover(17.65, 9.59, 4.62, 2.96, 0.39);
        cover(13.66, 3.04, 0, 7.78, 0.63);
      }
    }

    if (!side) {
      cover(2.35, 7.3, 0, finished ? 8.04 : 7.56, 1.04, true);
      const d = 1.055;
      const door = (x, z, w, h, col) => panel(x, z, w, h, d, col);
      door(4.84, 0, 2.32, 3.02, finished ? "#cad4da" : "#1f262c");
      door(
        4.95,
        0.05,
        2.1,
        2.86,
        finished ? gradient(pos(5, 0), pos(5, 3), "#17242b", "#536e80", "#162739") : "#0a1015",
      );
      if (finished) {
        door(5.96, 0.42, 0.075, 2.4, "#c3d6e0");
        door(4.95, 2.46, 2.1, 0.056, "#8eacbb");
        for (const x of [5.82, 6.13]) door(x, 1, 0.04, 0.68, "#f3d9aa");
        const p = pos(6, 5.76, d),
          q = pos(7, 5.76, d),
          r = pos(6, 4.76, d);
        ctx.save();
        ctx.transform((q[0] - p[0]) / 100, (q[1] - p[1]) / 100, (r[0] - p[0]) / 100, (r[1] - p[1]) / 100, ...p);
        ctx.font = "900 169px Manrope,Arial,sans-serif";
        ctx.textAlign = "center";
        ctx.scale(610 / ctx.measureText("Globus").width, 1);
        ctx.fillStyle = "#143772";
        ctx.fillText("Globus", 5, 8);
        ctx.fillStyle = gradient([0, -132], [0, 0], "#548ef3", "#0040a6");
        ctx.fillText("Globus", 0, 0);
        ctx.restore();

        for (let i = 0; i < 3; i++) {
          const depth = 1.9 - i * 0.31;
          cube(1.95, -1.04 - depth, 8.1, depth, i * 0.14, 0.14, "#bdc9ce", "#818f9b", "#667788");
          beam([1.95, 0.14 + i * 0.14, depth + 1.04], [10.05, 0.14 + i * 0.14, depth + 1.04], "#dae1e3", 0.024);
        }
        const x = 10.05,
          y = 16.05;
        shape([P(x, -2.25, 0.42), P(y, -2.25, 0.025), P(x, -2.25, 0.01)], "#8296a3");
        shape([P(x, -2.25, 0.42), P(y, -2.25, 0.025), P(y, -1, 0.025), P(x, -1, 0.42)], "#c0ccd2");
        for (const depth of [1, 2.25]) {
          for (let q = 0; q < 4; q++) {
            const m = x + ((y - x) * q) / 3,
              z = 0.42 - 0.13 * q;
            beam([m, z, depth], [m, z + 0.99, depth], "#2d4252", 0.053);
          }
          for (const z of [0.72, 0.98]) beam([x, z + 0.42, depth], [y, z + 0.03, depth], "#233745", 0.063);
        }
      } else {
        // Scaffold beside the recessed door.
        for (let i = 0; i < 4; i++) beam([4.95, 1.7 + i * 0.4, d], [7, 1.7 + i * 0.4, d], "#52606d40", 0.047);
        for (const d of [1.32, 2.06]) {
          for (const x of [6.8, 9.35]) {
            cube(x - 0.115, -d - 0.1, 0.23, 0.2, 0, 0.077, "#707e87", "#56616b", "#404e58");
            beam([x, 0.05, d], [x, 4.4, d], "#8c9ca6", 0.062);
          }
          for (const z of [0.26, 2.43, 4.37]) beam([6.8, z, d], [9.35, z, d], "#626f7b", 0.066);
          beam([6.8, 2.43, d], [9.35, 4.37, d], "#afbcc5", 0.045);
          beam([6.8, 4.37, d], [9.35, 2.43, d], "#b4c1c6", 0.045);
        }
        for (const x of [6.8, 9.35]) {
          for (const z of [0.26, 2.43, 4.37]) beam([x, z, 1.32], [x, z, 2.06], "#62727c", 0.06);
        }
        cube(6.78, -2.1, 2.61, 0.84, 2.34, 0.09, "#938b7b", "#8b795f", "#5b554d");
      }
    }
  }
  wall(true);
  wall(false);
  ctx.restore();
}
