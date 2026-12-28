// The photographs capture two disconnected views. These units give the sketches
// a consistent scale on screen, they do not represent survey measurements.
export function drawCabinet(ctx, width, height, turn = 0) {
  drawCutaway(ctx, width, height, turn, false);
}

export function drawCorridor(ctx, width, height, turn = 0) {
  drawCutaway(ctx, width, height, turn, true);
}

function drawCutaway(ctx, width, height, turn, passage) {
  if (!(height > 0 && width > 0)) return;
  const u = Math.max(-1, Math.min(1, turn));
  const yaw = passage ? -0.76 + u * 0.64 : -0.4 + u * 0.68;
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  const tilt = passage ? 0.54 : 0.45;
  const t = Math.sin(tilt),
    v = Math.cos(tilt);
  const x = passage ? 1.18 : 1.9,
    y = passage ? 3.5 : 1.55,
    h = 2.86;
  const pr = (a, b, z = 0) => [a * c - b * s, (a * s + b * c) * t - z * v];

  // Ease the change of scale at straight-on views. Account for the stepped
  // cutaways, plinth and ambient shadow rather than framing the walls only.
  const projectedX = (x + 0.27) * c + (y + 0.27) * Math.hypot(s, 0.09);
  const projectedY = (x + 0.27) * Math.hypot(s, 0.09) + (y + 0.27) * c;
  const fit = Math.min(
    (width * 0.89) / (2 * projectedX),
    (height * 0.92) / ((h + 0.4) * v + 2 * t * projectedY),
  );
  ctx.save();
  ctx.translate(width / 2, height * 0.5 + (fit * v * (h - 0.4)) / 2);
  ctx.scale(fit, fit);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  function poly(P, f, stroke, th = 0.009) {
    ctx.beginPath();
    for (const p of P) ctx.lineTo(...pr(...p));
    if (f) {
      ctx.closePath();
      ctx.fillStyle = f;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = th;
      ctx.stroke();
    }
  }
  const line = (p, q, k, d = 0.008) => poly([p, q], null, k, d);
  function paint(p, q, ...cols) {
    const g = ctx.createLinearGradient(...pr(...p), ...pr(...q));
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  // Apply a gradient in a face's own coordinates. Normal projection alone
  // would skew the shading of vertical blinds as the camera turns.
  function across(p, q, axis, ...cols) {
    const [a, b] = pr(...p),
      [m, n] = pr(...q),
      [dx, dy] = pr(...axis);
    const k = ((m - a) * dy - (n - b) * dx) / (dx * dx + dy * dy);
    if (Math.abs(k) < 1e-5) return cols[0];
    const g = ctx.createLinearGradient(a, b, a + k * dy, b - k * dx);
    cols.forEach((value, i) => g.addColorStop(i / (cols.length - 1), value));
    return g;
  }
  const alongY = (start, end, ...colors) => across([0, start], [0, end], [1, 0, 0], ...colors);
  const alongX = (start, end, ...colors) => across([start, 0], [end, 0], [0, 1, 0], ...colors);
  const vertically = (b, start, end, ...colors) => across([0, b, start], [0, b, end], [1, 0, 0], ...colors);
  const rect = (l, r, b, f, z, k) =>
    poly(
      [
        [l, b, z],
        [r, b, z],
        [r, f, z],
        [l, f, z],
      ],
      k,
    );
  const front = (l, r, b, z, Z, k) =>
    poly(
      [
        [l, b, z],
        [r, b, z],
        [r, b, Z],
        [l, b, Z],
      ],
      k,
    );
  const side = (l, b, f, z, Z, k) =>
    poly(
      [
        [l, b, z],
        [l, f, z],
        [l, f, Z],
        [l, b, Z],
      ],
      k,
    );
  function box(l, r, b, f, z, Z, P) {
    side(s > 0 ? r : l, b, f, z, Z, P[2]);
    front(l, r, f, z, Z, P[1]);
    rect(l, r, b, f, Z, P[0]);
  }
  const ivory = ['#fffef7', '#e8e8db', '#96a6a4'],
    ash = ['#7b8e91', '#354b50', '#263c42'],
    maple = ['#dcae7e', '#a26943', '#724532'];
  function shade(l, r, b, f, z = 0.005) {
    for (let i = 1; i <= 9; i++) {
      let p = i * 0.021;
      rect(l - p, r + p, b - p, f + p, z, '#263b4111');
    }
  }
  for (let i = 1; i <= 23; i++) {
    let p = i * 0.012;
    rect(-x - 0.15 - p, x + 0.15 + p, -y - 0.15 - p, y + 0.12 + p, -0.32, '#25404207');
  }
  box(-x - 0.17, x + 0.17, -y - 0.17, y + 0.12, -0.27, -0.14, ['#587475', '#496468', '#344b50']);
  box(-x - 0.17, x + 0.17, -y - 0.17, y + 0.12, -0.14, 0, ['#fdfaf0', '#ddd9cb', '#b4c3bc']);
  rect(-x, x, -y, y, 0, '#90775b');
  const oak = ['#c9ac87', '#d8bc98', '#d0b38b', '#dabf9a', '#d2b88e', '#c7aa83'];
  for (let i = 0; i < 20; i++) {
    const L = x * (i / 10 - 1),
      R = L + x * 0.1 - 0.005;
    for (let j = 0; j < 5; j++) {
      const b = -y - 0.5 + 0.13 * (i % 4) + 1.55 * j;
      if (b < y) rect(L, R, Math.max(-y, b), Math.min(y, b + 1.543), 0.001, oak[(7 * i + j * 5) % 6]);
    }
    for (let j = 1; j <= 4; j++)
      line([L + 0.02 * j, -y, 0.003], [L + 0.02 * j, y, 0.003], '#90542c1a', 0.003);
  }
  rect(-x, x, -y, y, 0.003, alongY(-y, y, '#5e534a66', '#fff1d62a', '#5a433208'));
  rect(-x, x, -y, y, 0.004, alongX(-x, x, '#19363e5a', '#50413500', '#34322700', '#24353070'));
  if (!passage) {
    const pale = vertically(-y, 0, h, '#69968c', '#acd4c6', '#c9e6d9');
    const rim = ['#edf7eb', pale, '#729f97'];
    function wall(dir, near) {
      const X = dir * x,
        U = X + dir * 0.17;
      const shape = [
        [-y, 0],
        [-y, h],
        [-y + 0.57, h],
        [-y + 0.57, 1.96],
        [-0.44, 1.96],
        [-0.44, 0.36],
        [y, 0.36],
        [y, 0],
      ];
      const p = shape.map(([b, z]) => [near ? U : X, b, z]);
      poly(
        p,
        near
          ? paint([U, -y, h], [U, y, 0.1], '#7da9a0', '#6c9e97', '#527f7b')
          : paint([X, -y, 0], [X, -0.3, h], '#648d82', '#bddfd5'),
      );
      for (let i = 1; i < shape.length - 1; i++) {
        const [b, z] = shape[i],
          [f, Z] = shape[i + 1];
        poly(
          [
            [X, b, z],
            [U, b, z],
            [U, f, Z],
            [X, f, Z],
          ],
          b === f ? '#c5ded1' : '#f6fff7',
        );
      }
      if (!near) side(X, -y, y, 0, 0.09, '#385857');
    }
    const sign = s > 0 ? 1 : -1;
    box(-x - 0.17, x + 0.17, -y - 0.17, -y, 0, h, rim);
    wall(-sign, false);
    // Muted bands of window light cross the floor. Soften their edges
    // and ground the furniture before drawing anything above floor level.
    for (let i = 0; i < 2; i++) {
      const l = -1.34 + i * 1.41;
      for (let j = 0; j < 7; j++) {
        const d = 0.013 * j;
        poly(
          [
            [l - d, -0.82],
            [l + 1.29 + d, -0.82],
            [Math.min(x, l + 1.78 + d), 1.48],
            [l + 0.49 - d, 1.48],
          ],
          alongY(-0.83, 1.45, '#fefffa00', '#fff5d90c', '#fff0d006', '#fff0d000'),
        );
      }
    }
    shade(-1.56, -0.92, -0.98, -0.28);
    shade(-1.23, 0.99, 0.42, 1.21);
    shade(0.9, 1.59, -0.94, 1.21);
    shade(-1.12, -1.07, 0.59, 1.13);
    shade(1.48, 1.55, -0.84, 1.15);
    front(-1.65, 1.65, -y, 0.4, 2.4, '#25404018');
    front(-x, x, -y, 2.49, h, vertically(-y, 2.49, h, '#42615300', '#40524e70'));
    for (let d of [-1, 1]) {
      const P = d * x,
        Q = P - d * 0.41;
      front(P, Q, -y, 0, 2.78, across([P, -y], [Q, -y], [0, 0, 1], '#25413f66', '#50645700'));
    }
    // Window recess and ivory sash with two upper casements.
    front(-1.55, 1.55, -y, 0.8, 2.52, '#415955');
    front(-1.51, 1.51, -y, 0.84, 2.49, '#97afa7');
    front(-1.42, 1.42, -y, 0.9, 2.43, '#eff0e5');
    for (let [L, R, B, T] of [
      [-1.355, -0.03, 0.96, 2.36],
      [0.05, 1.35, 0.96, 1.92],
      [0.05, 0.74, 1.99, 2.36],
      [0.79, 1.35, 1.99, 2.36],
    ]) {
      front(L - 0.015, R + 0.015, -y, B - 0.015, T + 0.015, '#607b80');
      front(L, R, -y, B, T, vertically(-y, B, T, '#f4fcfe', '#d8f1f6', '#b1d5e5', '#91bacc'));
      poly(
        [
          [L, -y, B],
          [L, -y, T],
          [L + (R - L) * 0.69, -y, T],
        ],
        '#ffffff35',
      );
      // The reference has diffuse winter light and frost on the two lower panes.
      if (B < 1) {
        const left = L < 0;
        const z = left ? 1.77 : 1.55;
        const outline = [
          [L, -y, B],
          [R, -y, B],
        ];
        for (let i = 0; i <= 55; i++) {
          const q = 1 - i / 55;
          const fuzz =
            0.022 * Math.sin(i * 23.47) + 0.014 * Math.cos(i * 0.79) + 0.035 * Math.sin(i * 0.25);
          const canopy = left
            ? z + 0.19 * Math.cos(q * 5)
            : z + 0.27 * Math.sin(q * 2.7) + 0.035 * Math.sin(q * 15);
          outline.push([L + (R - L) * q, -y, canopy + fuzz]);
        }
        poly(outline, vertically(-y, B, z + 0.4, '#f9fcffdf', '#eef5f8bf', '#e3edf8a3', '#eefcff52'));
        for (let i = 0; i < 65; i++) {
          const q = i / 65,
            X = L + (R - L) * q;
          const Z = B + 0.37 + 0.27 * Math.cos(23.4 * i) + 0.1 * Math.sin(i * 3.2);
          line([X, -y, Z], [X + 0.006, -y, Z + 0.016], '#f7fdffaf', 0.012);
        }
      }
      line([L, -y, B + 0.025], [R, -y, B + 0.025], '#ffffff', 0.018);
    }
    box(0.053, 0.081, -y, -y + 0.066, 1.39, 1.53, ivory);

    front(-1.57, 1.57, -y, 0, 0.77, vertically(-y, 0, 0.77, '#202e30', '#3a4745', '#172b2c'));
    for (let i = 0; i < 34; i++) front(-1.53 + i * 0.091, -1.49 + i * 0.091, -y, 0.12, 0.65, '#17272766');
    box(-1.61, 1.61, -y, -y + 0.29, 0.77, 0.84, ash);
    rect(
      -1.605,
      1.605,
      -y,
      -y + 0.29,
      0.841,
      alongX(-1.61, 1.61, '#354949', '#90a7a5', '#82989b', '#375254'),
    );
    front(-1.64, 1.64, -y, 2.36, 2.58, vertically(-y, 2.36, 2.58, '#31403c00', '#1d373d5a'));
    box(-1.64, 1.64, -y, -y + 0.19, 2.52, 2.57, ivory);
    for (const dir of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const X = dir * (1.585 - 0.042 * i);
        const b = -y + 0.194 + 0.005 * i;
        poly(
          [
            [X, b, 0.875],
            [X + dir * 0.053, b - 0.04, 0.89],
            [X + dir * 0.053, b - 0.04, 2.52],
            [X, b, 2.52],
          ],
          across([X, b, 1], [X + dir * 0.053, b - 0.04, 1], [0, 0, 1], '#9da8a0', '#fffbed', '#dddcd1'),
        );
      }
    box(-1.51, -0.97, -0.93, -0.33, 0, 0.06, ['#886650', '#6c5441', '#473c32']);
    box(-1.56, -0.92, -0.98, -0.28, 0.05, 0.62, maple);
    for (let i = 0; i < 3; i++) {
      box(-1.545, -0.935, -0.282, -0.254, 0.067 + i * 0.18, 0.235 + i * 0.18, [
        '#efc68f',
        '#bd845e',
        '#925737',
      ]);
      line([-1.32, -0.24, 0.19 + i * 0.18], [-1.17, -0.24, 0.19 + i * 0.18], '#504841', 0.023);
    }
    box(-1.59, -0.89, -1, -0.24, 0.61, 0.654, maple);

    box(0.96, 1.54, -0.84, -0.79, 0.02, 0.765, maple);
    box(1.48, 1.55, -0.84, 1.16, 0.02, 0.765, maple);

    box(-1.07, 1.51, 1.05, 1.12, 0.17, 0.765, [
      '#cc925f',
      vertically(1.12, 0.17, 0.765, '#936247', '#ab7650', '#784d35'),
      '#724934',
    ]);
    for (let i = 0; i < 64; i++) {
      const X = -1.06 + (2.55 * i) / 64;
      line([X, 1.12, 0.19], [X, 1.12, 0.73], '#52281012', 0.012);
    }
    box(-1.12, -1.07, 0.59, 1.13, 0.02, 0.765, [
      '#cc8750',
      '#8c583d',
      paint([-1.12, 0.59, 0.22], [-1.12, 1.13, 0.71], '#a46b46', '#714533'),
    ]);
    // Rounded outer end and recessed quarter-circle on the desk return.
    const top = [
      [1.63, -0.99],
      [1.63, 1.26],
      [-1, 1.26],
    ];
    for (let i = 0; i <= 24; i++)
      top.push([-1 - 0.39 * Math.sin((i * Math.PI) / 24), 0.87 + 0.39 * Math.cos((i * Math.PI) / 24)]);
    top.push([-0.7, 0.48]);
    for (let i = 0; i <= 24; i++) {
      let g = Math.PI / 2 - (i * Math.PI) / 48;
      top.push([0.33 + 0.53 * Math.cos(g), -0.05 + 0.53 * Math.sin(g)]);
    }
    top.push([0.86, -0.99]);
    const edge = (z) => top.map(([X, Y]) => [X, Y, z]);
    for (let i = 0; i <= 8; i++) poly(edge(0.749 + 0.007 * i), '#78472d');
    poly(
      edge(0.81),
      paint([-1.2, 0.7, 0.81], [1.5, 0.4, 0.81], '#f0c89b', '#d3a372', '#ebb988', '#c48758'),
      '#f6d5aa',
      0.009,
    );
    ctx.save();
    ctx.clip();
    for (let j = 0; j < 48; j++) {
      const Z = 0.478 + 0.01655 * j,
        A = 0.009 * Math.sin(j * 1.53);
      line([-1.49, Z, 0.811], [1.65, Z + A, 0.811], j % 4 ? '#8f481312' : '#fbecc91f', 0.004);
    }
    for (let j = 0; j < 48; j++) {
      const X = 0.842 + 0.01655 * j,
        A = 0.03 * Math.sin(j * 2.7);
      line([X, -0.99, 0.811], [X + A, 0.477, 0.811], j % 3 ? '#8f481312' : '#fbecc91f', 0.004);
    }
    poly(
      [
        [0.82, -0.99, 0.811],
        [1.42, -0.99, 0.811],
        [1.72, 0.35, 0.811],
        [1.15, 0.35, 0.811],
      ],
      across([1, -0.99, 0.811], [1, 0.35, 0.811], [1, 0, 0], '#ecf8ff66', '#fffcee00'),
    );
    ctx.restore();
    wall(sign, true);
    // A cut strip of suspended ceiling, leaving the room open to view.
    box(-x - 0.17, x + 0.17, -y - 0.17, -y + 0.29, 2.77, h, ['#9faeaa', '#d2d7cd', '#899693']);
    for (let j = 0; j < 7; j++) {
      const X = -x - 0.17 + ((x + 0.17) * j) / 3.5;
      rect(
        X + 0.009,
        X + (x + 0.17) / 3.5 - 0.009,
        -y - 0.159,
        -y + 0.279,
        h + 0.002,
        j % 2 ? '#eeefe6' : '#f6f7ee',
      );
    }
  }
  if (passage) {
    // The camera remains on the left side of this longitudinal section.
    // Lower the near wall so both rows of openings remain visible.
    const edge = ['#faf7f1', '#f5edde', '#b8a993'];
    const cream = ['#ebe6d9', '#c6bdab', '#b7ab96'];
    const wood = ['#907c67', '#79644e', '#4e453c'];
    rect(-x, x, -y, y, 0.01, alongY(-y, y, '#2d241d7d', '#f1e3cc55', '#65534036'));
    rect(-x, x, -y, y, 0.01, alongX(-x, x, '#40240d3a', '#fff2c200', '#f5e5bb1a', '#2e1e0870'));
    rect(-x, x, -y, -y + 0.6, 0.01, alongY(-y, -y + 0.6, '#28190977', '#20150400'));
    box(-x - 0.17, x + 0.17, -y - 0.17, -y, 0, h, cream);
    front(-x, x, -y, 0, h, vertically(-y, 0, h, '#988671', '#bfaf98', '#cfc0aa', '#9f8c7d'));
    front(-x, x, -y, 0.01, 0.101, wood[1]);
    front(-0.61, 0.61, -y, 0.01, 2.2, '#ada08e');
    front(-0.55, 0.55, -y, 0.02, 2.15, vertically(-y, 0, 2.15, '#8a775f', '#766651', '#504332'));
    front(
      -0.45,
      0.45,
      -y,
      0.12,
      2.03,
      vertically(-y, 0.1, 2.03, '#c7ae93', '#f4e5cf', '#e7d6bf', '#c4b399'),
    );
    front(
      -0.37,
      0.37,
      -y,
      0.27,
      1.92,
      vertically(-y, 0.27, 1.92, '#c9b89d', '#ebdec6', '#ebdfc9', '#cdbfa9'),
    );
    front(-0.39, 0.39, -y, 0.24, 0.286, '#786954');
    for (let d of [-1, 1]) {
      const P = d * 0.44,
        Q = d * 0.37;
      poly(
        [
          [P, -y, 0.12],
          [Q, -y, 0.27],
          [Q, -y, 1.92],
          [P, -y, 2.03],
        ],
        d === 1 ? '#83755f' : '#a9947d',
      );
    }
    rect(-0.55, 0.55, -y, -y + 0.035, 0.018, '#ded3be');
    box(-0.63, 0.63, -y, -y + 0.066, 2.2, 2.28, edge);
    for (let d of [-1, 1]) box(d * 0.58 - 0.04, d * 0.58 + 0.04, -y, -y + 0.066, 0, 2.21, edge);
    const openings = [
      [-1.85, -0.83],
      [1.69, 2.71],
    ];
    for (const [B, F] of openings) {
      for (let j = 0; j < 7; j++) {
        const d = 0.016 * j;
        poly(
          [
            [-x, B, 0.02],
            [-x, F, 0.02],
            [x, F + 0.08 + d, 0.02],
            [x, B + 0.08 - d, 0.02],
          ],
          alongX(-x, x, '#fffaea20', '#fffcf41f', '#ffefd808'),
        );
        poly(
          [
            [x, B + 0.08, 0.02],
            [x, F + 0.08, 0.02],
            [-0.56, F + 0.02 + d, 0.02],
            [-0.56, B + 0.02 - d, 0.02],
          ],
          alongX(-0.56, x, '#ffe7bb00', '#fffff71b', '#fffff726'),
        );
      }
    }
    function wing(dir, low) {
      const U = x * dir,
        V = (x + 0.17) * dir,
        L = Math.min(U, V),
        R = Math.max(U, V);
      const H = low ? 0.44 : h,
        delta = low ? 0 : 0.08;
      const runs = [
        [-y, openings[0][0] + delta],
        [openings[0][1] + delta, openings[1][0] + delta],
        [openings[1][1] + delta, y],
      ];
      const inside = across(
        [U, -y, 0],
        [U, y, 0],
        [0, 0, 1],
        '#827262',
        '#d9cdb6',
        '#e4d8c3',
        '#b7a792',
        '#d9cbb4',
        '#c7baa3',
      );
      const outside = across([V, -y, 0], [V, y, 0], [0, 0, 1], '#9c8d7a', '#bcb09d', '#a99c87');
      function jamb(B) {
        box(L - 0.024, R + 0.024, B - 0.046, B + 0.046, 0, low ? H : 2.1, edge);
        if (!low) {
          line([U - 0.024, B - 0.04, 0.028], [U - 0.024, B - 0.04, 2.07], '#fffbef', 0.022);
          line([U - 0.024, B + 0.021, 0.028], [U - 0.024, B + 0.021, 2.07], '#c1baa9', 0.011);
        }
      }
      for (let i = 0; i < runs.length; i++) {
        const [B, F] = runs[i];
        box(L, R, B, F, 0, H, ['#fcfaf3', '#b8a994', low ? outside : inside]);
        side(low ? V : U, B, F, 0.005, 0.112, low ? '#665b4f' : '#847563');
        if (!low) {
          side(
            U,
            B,
            F,
            0.112,
            0.44,
            across([U, B, 0.112], [U, B, 0.44], [0, 1, 0], '#53443733', '#62524100'),
          );
          side(U, B, F, 2.04, H, across([U, B, 2.04], [U, B, H], [0, 1, 0], '#69441700', '#64452624'));
          side(U, B, F, 0.106, 0.12, '#b99973');
        }
        if (i === 2) break;
        const end = runs[i + 1][0];
        if (!low) {
          // A shallow reveal captures the light from the adjacent room without
          // claiming to know its dimensions, fit-out or window position.
          side(
            V,
            F,
            end,
            0.01,
            2.17,
            across([V, F, 0], [V, F, 2.15], [0, 1, 0], '#f4e6d1', '#fffdf7', '#e7ecec', '#c7d0cf'),
          );
          side(V, F, F + 0.12, 0.01, 2.17, '#bfc4bd');
          side(V, end - 0.07, end, 0.01, 2.17, '#dcd5c6');
          box(L, R, F, end, 2.18, h, ['#faf6ec', '#b5a895', inside]);
          box(L - 0.024, R + 0.024, F - 0.055, end + 0.055, 2.1, 2.19, edge);
          side(U, F, end, 2.04, 2.1, '#e1decc');
        }
        rect(L, R, F, end, 0.023, '#f9f1dd');
        jamb(F);
        jamb(end);
      }
      // Continuous top rail conceals plane seams.
      if (!low) rect(L, R, -y, y, H + 0.001, '#fbf8ef');
      if (!low) {
        const W = U - 0.066;
        for (const z of [2.26, 2.36]) {
          line([U, -y, z - 0.052], [U, y, z - 0.052], '#39291137', 0.055);
          line([W, -y, z], [W, y, z], '#736855', 0.055);
          line([W, -y, z + 0.015], [W, y, z + 0.015], '#fff4db', 0.034);
          for (let k = 0; k < 8; k++)
            line([U, -y + k * 0.97, z + 0.056], [W, -y + k * 0.97, z - 0.024], '#867d6a', 0.017);
        }
      }
    }
    wing(1, false);
    // Retain a short ceiling fragment over the back threshold.
    box(-x - 0.17, x + 0.17, -y - 0.17, -y + 0.74, 2.7, h, ['#b1aa9b', '#a6967f', '#bcae94']);
    for (let k = 0; k < 4; k++) {
      const left = -x - 0.17 + ((x + 0.17) * k) / 2;
      rect(left + 0.012, left + (x + 0.17) / 2 - 0.012, -y - 0.156, -y + 0.73, h + 0.003, '#fffdf4');
    }
    wing(-1, true);
  }
  ctx.restore();
}
