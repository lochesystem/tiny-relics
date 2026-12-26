// Independent pixel layers in the original 941 × 1672 illustration coordinates.
const { sin, cos, round, PI } = Math;
const tau = PI * 2;
export function camp(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let last = -1;
  const raster = document.createElement("canvas");
  raster.width = 235;
  raster.height = 134;
  const c = raster.getContext("2d")!;
  // Continue the distant ridge and the masonry through the baked-in flame.
  // Feather only the outer pixels. Keep the original coals and stone rim.
  const hearth = document.createElement("canvas");
  hearth.width = 42;
  hearth.height = 54;
  const h = hearth.getContext("2d")!;
  for (let row = 0; row < 54; row++) {
    const y = 1004 + row * 4;
    for (let col = 0; col < 42; col++) {
      const x = 392 + col * 4;
      const left =
        y < 1044 ? 475 : y < 1080 ? 424 : y < 1120 ? 416 : y < 1160 ? 402 : 396;
      const right = y < 1044 ? 532 : y < 1080 ? 504 : y < 1120 ? 548 : 560;
      const rim = y >= 1212 && (x < 432 || x >= 516);
      if (rim) continue;
      h.globalAlpha = Math.max(
        0,
        Math.min(1, (x - left) / 16, (right - x) / 16, (y - 1004) / 12),
      );
      const stone = y >= 1092 - Math.floor((x - 480) / 38) * 14;
      const ridge = y > 1040 + Math.floor((x - 506) / 15) * 7 || x < 508;
      const tone = stone
        ? (row + 2) % 8 === 0
          ? -9
          : ((col + row * 3) % 5) - 2
        : 0;
      const heat = Math.max(0, (y - 1080) / 140);
      const [r, g, b] = stone
        ? [65, 39, 79]
        : ridge
          ? [53, 40, 106]
          : [77, 61, 147];
      h.fillStyle = `rgb(${r + tone + heat * 85},${g + tone + heat * 23},${b + tone - heat * 14})`;
      h.fillRect(col, row, 1, 1);
    }
  }
  function glow(x: number, y: number, r: number, alpha: number, color: string) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "transparent");
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = alpha;
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  function shape(fill: string, d: string, edge = "", w = 4) {
    const path = new Path2D(d);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.lineJoin = "round";
      c.stroke(path);
    }
    c.fillStyle = fill;
    c.fill(path);
  }
  function spark(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(round(x / 4) * 4, round(y / 4) * 4, w, h);
  }
  function hair(t: number) {
    // The roots stay fixed. The ends of the crest and side locks follow the gust in sequence.
    const gust =
      sin(t * 2.1) * 0.62 + sin(t * 3.8) * 0.24 + cos(t * 0.86) * 0.32;
    const x = round(-8 * gust),
      y = round(7 * sin(2.1 * t + 0.3) + 3 * sin(4.3 * t));
    const dark = "#130e26",
      ink = "#20163e";
    const crest =
      "M316 947 Q310 926 " +
      (264 + x) +
      " " +
      (925 + y) +
      " C" +
      (289 + x) +
      " " +
      (901 + y) +
      " 364 912 342 956 L329 965Z";
    shape(ink, crest, dark, 6);
    shape(
      "#372552",
      `M${274 + x} ${922 + y} Q${308 + x} ${908 + y} 330 929 L331 943 Q316 922 ${274 + x} ${922 + y}`,
    );
    shape(
      "#ff9d53",
      `M${301 + x} ${912 + y} Q354 914 341 956 Q346 921 ${301 + x} ${912 + y}`,
    );
    const z = round(6 * sin(2.1 * t - 0.6));
    shape(
      "#291a49",
      `M350 959 Q368 958 384 969 L${403 + x} ${958 + z} Q397 ${995 + z} 352 969Z`,
      dark,
      4,
    );
    shape(
      "#ffab68",
      `M359 959 Q389 975 ${403 + x} ${958 + z} Q392 ${983 + z} 359 959`,
    );
    shape(
      "#241943",
      `M245 959 Q215 959 ${215 + x} ${929 + z} Q196 960 226 970Z`,
      dark,
      5,
    );
    shape(
      "#30204d",
      `M202 997 Q177 997 ${173 + x} ${968 + z} Q183 984 222 969Z`,
      dark,
      5,
    );
    shape(
      "#291c49",
      `M199 1006 Q164 1022 ${154 + x} ${1004 + y} Q163 1045 198 1031Z`,
      dark,
      5,
    );
    // Separate tapered fringe with a warm rim from the fire.
    shape(
      "#2c1e4e",
      `M377 983 Q${420 + x} 996 ${414 + x} ${1039 + y} Q401 1015 384 1011Z`,
      dark,
      4,
    );
    shape(
      "#ffb063",
      `M385 986 Q${421 + x} 1004 ${414 + x} ${1039 + y} Q403 1002 385 986`,
    );
  }
  function slime(t: number) {
    const pulse = sin(2.27 * t) + 0.28 * sin(4.54 * t + 0.6),
      sway = sin(2.27 * t - 0.65);
    const crown = 1111 + 5 * pulse,
      mid = 657 + 4 * sway,
      side = 3 * pulse;
    const dome = `M574 1229 C${545 - side} 1181 ${595 + 4 * sway} ${crown} ${mid} ${crown} Q734 ${crown - 2} ${754 + side} 1176 Q${795 + side} 1246 729 1246 Q595 1256 574 1229Z`;
    const path = new Path2D(dome);
    c.save();
    c.lineWidth = 6;
    c.strokeStyle = "#e2ffff";
    c.stroke(path);
    c.clip(path);
    const grad = c.createLinearGradient(0, crown, 0, 1246);
    ["#389ed2", "#2263b6", "#198bcc", "#21bdd8", "#81fff2"].forEach((v, i) =>
      grad.addColorStop([0, 0.48, 0.77, 0.92, 1][i], v),
    );
    c.fillStyle = grad;
    c.fillRect(544, 1096, 248, 164);
    c.lineWidth = 14;
    c.strokeStyle = "#61e4ed";
    c.stroke(path);
    c.lineWidth = 5;
    c.strokeStyle = "#d2fffa";
    c.stroke(path);
    shape(
      "#68e6eb",
      `M585 1211 Q600 ${1238 + pulse * 3} 622 1219 Q624 1238 682 1227 Q712 1226 699 1206 Q738 ${1217 + pulse * 4} 705 1241 L596 1243Z`,
    );
    shape(
      "#26cbdf",
      `M723 1195 Q754 1220 747 1226 L723 1231 Q737 1218 723 1195`,
    );
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.38 + i * 0.17) % 1;
      c.globalAlpha = 0.7 * sin(PI * u);
      spark(
        601 + 26 * i + 4 * sin(i + u * 6),
        1230 - u * (i % 2 ? 28 : 45),
        5,
        6,
        "#a4ffff",
      );
    }
    c.globalAlpha = 1;
    c.translate(round(sway * 3), round(pulse * 3));
    shape(
      "#ecffff",
      "M609 1145 Q609 1134 632 1126 Q649 1125 629 1143 Q614 1155 609 1145",
    );
    shape("#62ddea", "M702 1136 Q716 1137 723 1161 Q711 1160 702 1136");
    spark(646, 1121, 8, 4, "#e9ffff");
    for (const x of [607, 668]) {
      c.strokeStyle = "#121532";
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x - 10, 1172);
      c.quadraticCurveTo(x, 1153, x + 10, 1172);
      c.stroke();
      for (let i = 0; i < 3; i++) spark(x - 13 + i * 6, 1179, 5, 7, "#dc84a6");
    }
    const smile = 1197 + round(pulse * 2);
    shape(
      "#291434",
      `M621 1176 L648 1176 Q645 ${smile} 635 ${smile} Q624 ${smile} 621 1176`,
    );
    shape(
      "#fa829b",
      `M627 ${smile - 3} Q635 ${smile - 16} 642 ${smile - 4} Q637 ${smile + 6} 627 ${smile - 3}`,
    );
    c.restore();
  }
  function fire(t: number) {
    // Three tongues with upward travelling curls. Quantize the contour at each height.
    const flames = [
      [449, 1221, 28, 74, 2.2],
      [505, 1219, 28, 64, 4.5],
      [476, 1229, 50, 140, 0],
    ];
    for (const [base, bottom, width, height, phase] of flames) {
      const h = height * (1 + 0.085 * sin(t * 6 + phase) + 0.05 * cos(t * 9.7));
      for (let j = 0; j < h; j += 4) {
        const u = j / h,
          wind =
            sin(4.3 * t - u * 7 + phase) * 0.66 + sin(7.2 * t - u * 13) * 0.34;
        const x = base + wind * (4 + 19 * u) + u * 6;
        const w =
          width *
          (1 - u) ** 0.72 *
          (0.9 + 0.12 * sin(9 * t - j * 0.14 + phase)) *
          (j < 18 ? 0.54 + j / 42 : 1);
        for (const [i, col] of [
          "#f0642a",
          "#ff9e26",
          "#ffdf56",
          "#fff599",
          "#fffde6",
        ].entries()) {
          const span = round((w - i * (6 + u * 3)) / 4);
          if (span > 0) spark(x - span * 4, bottom - j, span * 8, 5, col);
        }
      }
    }
    for (let i = 0; i < 14; i++) {
      const a = (t * (0.37 + (i % 4) * 0.09) + i * 0.618) % 1;
      const x = 473 + sin(i * 41) * 50 + 13 * sin(a * 6 + i);
      c.globalAlpha = sin(a * PI);
      spark(
        x,
        1200 - a * (123 + (i % 5) * 19),
        i % 2 ? 4 : 7,
        i % 2 ? 8 : 6,
        i % 3 ? "#ffae36" : "#ffed88",
      );
    }
    c.globalAlpha = 1;
  }
  return (time: number) => {
    const frame = reduced.matches ? 0 : Math.floor(time * 12);
    if (last === frame) return;
    last = frame;
    const t = frame / 12;
    c.setTransform(0.25, 0, 0, 0.25, 0, -210);
    c.clearRect(0, 840, 940, 536);
    hair(t);
    slime(t);
    fire(t);
    g.clearRect(0, 0, 940, 536);
    g.imageSmoothingEnabled = false;
    g.drawImage(hearth, 392, 164, 168, 216);
    g.drawImage(raster, 0, 0, 940, 536);
    const flicker = 0.74 + 0.16 * sin(6 * t) + 0.09 * sin(13 * t);
    glow(475, 354, 151, 0.42 * flicker, "#ff6f20");
    glow(372, 284, 84, 0.14 * flicker, "#ff990f");
    glow(568, 356, 88, 0.44 * flicker, "#ff982b");
    glow(653, 410, 118, 0.18 + 0.04 * sin(2 * t), "#35e9fa");
  };
}
