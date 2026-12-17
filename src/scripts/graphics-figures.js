import "../styles/graphics-figures.css";

const ink = "var(--foreground)";
const green = "var(--positive)";
const orange = "var(--compare)";
const grid = "var(--border)";
const number = (x, digits = 4) => String(+x.toFixed(digits)).replace("-", "−");
const pair = (x, y) => "(" + number(x) + ", " + number(y) + ")";
const line = (x, y, x2, y2, color = grid, width = 1) =>
  `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x, y, color, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const label = (x, y, value, color = ink) =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${value}</text>`;

const diagrams = {
  normal: {
    title: "非等比缩放后的法线",
    controls: [["X 方向缩放", 0.5, 3, 0.1, 2]],
    plot([k]) {
      const x = a => 160 + 45 * a;
      const y = b => 160 - 45 * b;
      let svg = "";
      for (let n = -3; n <= 3; n++) {
        svg += line(x(n), y(-2), x(n), y(3), n ? grid : ink);
        if (n >= -2) svg += line(x(-3), y(n), x(3), y(n), n ? grid : ink);
      }
      function arrow(a, name, color) {
        const angle = Math.atan2(-1, a);
        let arrow = line(160, 160, x(a), y(1), color, 2.4);
        for (const delta of [-0.45, 0.45]) {
          arrow += line(
            x(a),
            y(1),
            x(a) - 10 * Math.cos(angle + delta),
            y(1) - 10 * Math.sin(angle + delta),
            color,
            2.4
          );
        }
        return arrow + label(x(a), y(1) - 11, name, color);
      }
      svg += line(x(-k), y(-1), x(k), y(1), ink) + arrow(k, "t′", ink);
      svg +=
        arrow(-k, Math.abs(k - 1) < 0.3 ? "" : "An", orange) +
        arrow(-1 / k, "n′", green);
      return [
        svg,
        "切向量　" + pair(k, 1),
        "直接变换　" + pair(-k, 1) + "　点乘 = " + number(1 - k * k),
        "逆转置　" + pair(-1 / k, 1) + "　点乘 = 0",
      ];
    },
  },
  projection: {
    title: "正交投影和透视投影",
    controls: [["观察轴深度 d", 1, 9, 0.1, 2]],
    plot([d]) {
      const x = 400 + 400 / d;
      const depth = (9 / 8) * (1 - 1 / d);
      const ortho = (d - 1) / 8;
      function ruler(y, title, last, a, b) {
        const coord = t => 30 + (260 * t) / last;
        let svg = label(55, y - 43, title) + line(30, y, 290, y, ink);
        for (let i = 0; i <= 4; i++) {
          const t = (i * last) / 4;
          svg +=
            line(coord(t), y - 4, coord(t), y + 4, ink) +
            label(coord(t), y + 35, t);
        }
        return (
          svg +
          line(coord(a), y, coord(a), y - 15, orange, 2) +
          dot(coord(a), y - 15, orange) +
          line(coord(b), y, coord(b), y + 10, green, 2) +
          dot(coord(b), y + 10, green)
        );
      }
      const svg =
        ruler(62, "窗口 x", 800, 600, x) +
        ruler(196, "深度 D", 1, ortho, depth);
      return [
        svg,
        "视图坐标　(1, 0, −" + number(d) + ")",
        "正交投影　x = 600　D = " + number(ortho, 5),
        "透视投影　x = " + number(x, 2) + "　D = " + number(depth, 5),
      ];
    },
  },
  triangle: {
    title: "重心坐标和透视校正插值",
    controls: [
      ["像素列 i", 0, 7, 1, 2],
      ["像素行 j", 0, 7, 1, 2],
    ],
    plot([i, j]) {
      const u = (i - 0.5) / 6,
        v = (j - 0.5) / 6,
        a = (7 - i - j) / 6;
      const inside = Math.min(a, u, v) >= 0;
      const x = n => 56 + n * 26,
        y = n => 228 - n * 26;
      const px = x(i + 0.5),
        py = y(j + 0.5);
      let svg = "";
      for (let n = 0; n <= 8; n++) {
        svg += line(x(n), y(0), x(n), y(8)) + line(x(0), y(n), x(8), y(n));
        svg += label(x(n), 245, n) + label(40, y(n) + 4, n);
      }
      svg += `<polygon points="82,202 238,202 82,46" stroke="${green}" stroke-width="2" fill="${green}" fill-opacity="0.07"/>`;
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 8; col++) {
          svg += dot(
            x(col + 0.5),
            y(row + 0.5),
            col > 0 && row > 0 && row + col <= 7 ? green : grid,
            2
          );
        }
      if (inside) {
        for (const [xx, yy] of [
          [1, 1],
          [7, 1],
          [1, 7],
        ])
          svg += line(x(xx), y(yy), px, py, green);
      }
      svg += label(82, 224, "A") + label(254, 202, "B") + label(82, 33, "C");
      svg += dot(px, py, orange);
      const status = inside
        ? a === 0
          ? "位于 BC 边上"
          : "三角形内"
        : "三角形外";
      const q = a + u / 2 + v / 4;
      const weights = [a, u, v].map(n => number(n, 3)).join(", ");
      return [
        svg,
        "P " + pair(i + 0.5, j + 0.5) + "　" + status,
        "λ = (" + weights + ")",
        inside
          ? "UV = " +
            pair(u / 2 / q, v / 4 / q) +
            "　D = " +
            number(u * 0.5625 + v * 0.84375, 7) +
            "　d = " +
            number(1 / q, 5)
          : "当前采样点不参与插值",
      ];
    },
  },
  bezier: {
    title: "二次 Bézier 曲线",
    controls: [
      ["参数 t", 0, 1, 0.01, 0.5],
      ["控制点 P₁ 的高度", 0, 6, 0.25, 4],
    ],
    plot([t, h]) {
      const x = n => 48 + 56 * n,
        y = n => 228 - 32 * n;
      let svg = "";
      for (let n = 0; n <= 6; n++) {
        svg += line(48, y(n), 272, y(n)) + label(30, y(n) + 4, n);
        if (n <= 4) svg += line(x(n), 228, x(n), 36) + label(x(n), 246, n);
      }
      svg += line(48, 228, 160, y(h), ink) + line(160, y(h), 272, 228, ink);
      svg += `<path d="M48 228 Q160 ${y(h)} 272 228" stroke="${green}" stroke-width="2.5" fill="none"/>`;
      svg +=
        label(48, 213, "P₀") +
        label(160, y(h) - 13, "P₁") +
        label(272, 213, "P₂");
      const a = 2 * t,
        b = h * t,
        c = 2 + 2 * t,
        e = h * (1 - t);
      const bx = 4 * t,
        by = 2 * h * t * (1 - t);
      svg +=
        line(x(a), y(b), x(c), y(e), orange, 1.8) +
        dot(x(a), y(b), orange) +
        dot(x(c), y(e), orange) +
        dot(x(bx), y(by), green, 6);
      return [
        svg,
        "P₀ (0, 0)　P₁ " + pair(2, h) + "　P₂ (4, 0)",
        "Q₀ " + pair(a, b) + "　Q₁ " + pair(c, e),
        "B(" + number(t) + ") = " + pair(bx, by),
      ];
    },
  },
};

class GraphicsFigure extends HTMLElement {
  connectedCallback() {
    if (this.childElementCount) return;
    const key = this.getAttribute("diagram");
    if (!Object.hasOwn(diagrams, key)) return;
    const { title, controls, plot } = diagrams[key];
    this.classList.add("not-prose");
    const inputs = controls.map(
      ([name, min, max, step, value]) =>
        `<label>${name}<span></span>
        <input aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
      </label>`
    );
    this.innerHTML = `<div class="plot-title">${title}<button type="button">复位</button></div>
      <div class="plot-content">
        <svg viewBox="0 0 320 260" role="img" aria-label="${title}"></svg>
        <div>${inputs.join("")}
        <div class="plot-values" aria-live="polite"></div></div>
      </div>`;
    const svg = this.querySelector("svg");
    const sliders = [...this.querySelectorAll("input")];
    const readings = this.querySelectorAll("label span");
    const result = this.querySelector(".plot-values");
    const render = () => {
      const values = sliders.map(input => input.valueAsNumber);
      values.forEach((n, i) => (readings[i].textContent = number(n)));
      const [picture, ...lines] = plot(values);
      svg.innerHTML = picture;
      result.replaceChildren(
        ...lines.map(text => {
          const row = document.createElement("div");
          row.textContent = text;
          return row;
        })
      );
    };
    this.addEventListener("input", render);
    this.querySelector("button").onclick = () => {
      sliders.forEach(input => (input.value = input.defaultValue));
      render();
    };
    if (key === "triangle") {
      svg.onclick = ev => {
        const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
          svg.getScreenCTM().inverse()
        );
        const i = Math.floor((p.x - 56) / 26),
          j = Math.floor((228 - p.y) / 26);
        if (i < 0 || i > 7 || j < 0 || j > 7) return;
        sliders[0].value = i;
        sliders[1].value = j;
        render();
      };
    }
    render();
  }
}
customElements.define("graphics-figure", GraphicsFigure);
