/**
 * Figma-style, draggable canvas for the warehouse LLD (system architecture + tables).
 * Pure Tailwind classes + a little TypeScript. No dependencies.
 *
 *   import { lldCanvasSection, initLldCanvas } from './lldCanvas'
 *   html = `... ${lldCanvasSection()} ...`
 *   initLldCanvas()   // call after the HTML is in the DOM
 *
 * Interactions
 *   - Drag a box to move it (connectors follow)
 *   - Drag the background, middle-mouse, or hold Space + drag to pan
 *   - Ctrl/⌘ + scroll (or pinch on a trackpad) to zoom at the cursor
 *   - Click to select · Esc to deselect · arrow keys nudge · + / − / 0 for zoom, fit
 */

const WORLD = { w: 1500, h: 1000 };

type Field = [key: "PK" | "FK" | "", name: string, note?: string];
type Table = {
  name: string;
  subtitle: string;
  x: number;
  y: number;
  fields: Field[];
};

/* ---------------- Data (from the LLD sketch) ---------------- */
const tables: Table[] = [
  {
    name: "users",
    subtitle: "Application accounts",
    x: 60,
    y: 480,
    fields: [
      ["PK", "user_id"],
      ["", "user_name"],
      ["", "password_hash", "SHA-256"],
      ["FK", "role_id"],
      ["", "access_status"],
    ],
  },
  {
    name: "roles",
    subtitle: "Role definitions",
    x: 390,
    y: 480,
    fields: [
      ["PK", "role_id"],
      ["", "role_type"],
      ["", "role_name"],
    ],
  },
  {
    name: "pallets",
    subtitle: "Inventory records",
    x: 760,
    y: 480,
    fields: [
      ["PK", "pallet_number"],
      ["", "barcode"],
      ["", "product_name"],
      ["", "quantity"],
      ["FK", "destination_location"],
    ],
  },
  {
    name: "audit_logs",
    subtitle: "Pallet movement history",
    x: 300,
    y: 780,
    fields: [
      ["PK", "sr_no"],
      ["FK", "pallet_number"],
      ["FK", "storage_location"],
      ["", "timestamp_in"],
      ["", "timestamp_out"],
    ],
  },
  {
    name: "locations",
    subtitle: "Warehouse slots",
    x: 760,
    y: 800,
    fields: [
      ["PK", "location"],
      ["", "status"],
    ],
  },
];

type Edge = { from: string; to: string; labels?: string[]; bend?: number };
const edges: Edge[] = [
  { from: "frontend", to: "services" },
  { from: "technician", to: "database", labels: ["/get", "/post, /put"] },
  { from: "users.role_id", to: "roles.role_id" },
  { from: "pallets.destination_location", to: "locations.location" },
  { from: "audit_logs.pallet_number", to: "pallets.pallet_number", bend: -34 },
  { from: "audit_logs.storage_location", to: "locations.location" },
];

/* ---------------- Markup ---------------- */
const handles = `
  <span class="pointer-events-none absolute -left-1 -top-1 hidden h-2 w-2 border border-blue-500 bg-white group-data-[selected=true]:block"></span>
  <span class="pointer-events-none absolute -right-1 -top-1 hidden h-2 w-2 border border-blue-500 bg-white group-data-[selected=true]:block"></span>
  <span class="pointer-events-none absolute -bottom-1 -left-1 hidden h-2 w-2 border border-blue-500 bg-white group-data-[selected=true]:block"></span>
  <span class="pointer-events-none absolute -bottom-1 -right-1 hidden h-2 w-2 border border-blue-500 bg-white group-data-[selected=true]:block"></span>`;

const node = (
  name: string,
  x: number,
  y: number,
  width: number | null,
  inner: string,
  label = name,
) => `
  <div data-node="${name}" data-ref="${name}" data-x="${x}" data-y="${y}"
       style="left:${x}px;top:${y}px;${width ? `width:${width}px;` : ""}"
       class="group absolute cursor-grab touch-none select-none rounded-xl outline-offset-[3px] active:cursor-grabbing data-[selected=true]:outline data-[selected=true]:outline-2 data-[selected=true]:outline-blue-500">
    <span class="pointer-events-none absolute -top-7 left-0 hidden whitespace-nowrap rounded bg-blue-500 px-1.5 py-0.5 text-[11px] font-medium text-white group-data-[selected=true]:block">${label}</span>
    ${inner}${handles}
  </div>`;

const shadow =
  "shadow-[0_1px_2px_rgba(15,23,42,.06),0_10px_28px_-10px_rgba(15,23,42,.22)]";

const tableNode = (t: Table) =>
  node(
    t.name,
    t.x,
    t.y,
    270,
    `<div class="overflow-hidden rounded-xl border border-slate-200 bg-white ${shadow}">
      <div class="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <span class="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-sm text-white">▤</span>
        <div class="min-w-0"><h3 class="text-sm font-semibold leading-tight text-slate-900">${t.name}</h3><p class="text-xs text-slate-500">${t.subtitle}</p></div>
      </div>
      <ul>${t.fields
        .map(
          ([key, field, note]) => `
        <li data-ref="${t.name}.${field}" class="flex items-center gap-2.5 border-t border-slate-100 px-4 py-2 text-sm first:border-t-0">
          <span class="w-6 text-center text-[10px] font-bold ${key === "PK" ? "text-amber-600" : key === "FK" ? "text-blue-600" : "text-slate-300"}">${key || "·"}</span>
          <code class="font-mono text-[13px] text-slate-800">${field}</code>
          ${note ? `<span class="ml-auto rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">${note}</span>` : ""}
          ${key === "FK" ? '<span class="ml-auto rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-600">relation</span>' : ""}
        </li>`,
        )
        .join("")}
      </ul>
    </div>`,
  );

const textNode = (
  name: string,
  x: number,
  y: number,
  title: string,
  sub: string,
) =>
  node(
    name,
    x,
    y,
    null,
    `<div class="px-1"><h3 class="text-2xl font-semibold tracking-tight text-slate-900">${title}</h3><p class="text-sm text-slate-500">${sub}</p></div>`,
    title,
  );

const box =
  "rounded-lg border-2 border-slate-400 bg-white text-center text-sm font-medium text-slate-800";

const architectureNodes = () =>
  [
    textNode(
      "arch-title",
      60,
      20,
      "System architecture",
      "Frontend → role services → database",
    ),
    node(
      "frontend",
      60,
      172,
      null,
      `<div class="${box} ${shadow} px-9 py-3.5">Frontend</div>`,
      "Frontend",
    ),
    node(
      "services",
      330,
      90,
      250,
      `<div class="space-y-5 rounded-2xl border-2 border-slate-300 bg-white p-6 ${shadow}">
      <div data-ref="admin" class="${box} px-4 py-2.5">Admin Service</div>
      <div data-ref="auditor" class="${box} px-4 py-2.5">Auditor Service</div>
      <div data-ref="technician" class="${box} px-4 py-2.5">Technician Service</div>
    </div>`,
      "Services",
    ),
    node(
      "database",
      780,
      190,
      170,
      `<svg viewBox="0 0 170 150" class="block h-[150px] w-[170px] drop-shadow-[0_10px_18px_rgba(15,23,42,.18)]" aria-label="Database">
      <path d="M4 26C4 4 166 4 166 26V124C166 146 4 146 4 124Z" fill="#fff" stroke="#64748b" stroke-width="3"/>
      <path d="M4 26C4 48 166 48 166 26" fill="none" stroke="#64748b" stroke-width="3"/>
      <text x="85" y="94" text-anchor="middle" font-size="15" font-weight="500" fill="#1e293b">Database</text>
    </svg>`,
      "Database",
    ),
    node(
      "db-note",
      1040,
      170,
      250,
      `<div class="rounded-xl border border-slate-200 bg-white p-5 ${shadow}">
      <p class="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Stored per pallet</p>
      <ul class="space-y-1.5 text-sm text-slate-700">
        ${["Pallet number", "Barcode", "Item / product name", "Quantity", "Destination storage location"].map((i) => `<li class="flex gap-2"><span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-900"></span>${i}</li>`).join("")}
      </ul>
    </div>`,
      "Pallet fields",
    ),
    textNode(
      "tables-title",
      60,
      400,
      "Tables",
      "Low-level design · PostgreSQL",
    ),
  ].join("");

const arrow = (id: string, color: string) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0L10 5L0 10z" fill="${color}"/></marker>`;
const dot = (id: string, color: string) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9"><circle cx="5" cy="5" r="3.5" fill="${color}"/></marker>`;

const edgeMarkup = () => `
  <svg class="pointer-events-none absolute left-0 top-0 overflow-visible" width="${WORLD.w}" height="${WORLD.h}" aria-hidden="true">
    <defs>${arrow("lld-arrow", "#64748b")}${arrow("lld-arrow-on", "#3b82f6")}${dot("lld-dot", "#64748b")}${dot("lld-dot-on", "#3b82f6")}</defs>
    ${edges
      .map(
        (e, i) => `
      <path data-edge="${i}" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" marker-start="url(#lld-dot)" marker-end="url(#lld-arrow)"/>
      ${(e.labels ?? []).map((text, j) => `<text data-edge-label="${i}-${j}" text-anchor="middle" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="#475569" style="paint-order:stroke;stroke:#f8fafc;stroke-width:6px">${text}</text>`).join("")}`,
      )
      .join("")}
  </svg>`;

const btn =
  "grid h-8 min-w-8 place-items-center rounded-md px-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 active:bg-slate-200";

export function lldCanvasSection(): string {
  return `
  <section class="border-t border-slate-200 py-16 md:py-24">
    <div class="mx-auto w-full max-w-[1200px] px-5 md:px-8">
      <div class="mb-10 grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <div class="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500"><span class="h-px w-8 bg-neutral-900"></span>DATABASE &amp; SYSTEM DESIGN</div>
          <h2 class="text-3xl font-semibold leading-tight tracking-tight text-neutral-900 md:text-5xl">Explore the low-level design.</h2>
        </div>
        <p class="text-base leading-relaxed text-neutral-600 md:text-lg">The request flow and the five database tables, laid out on a canvas. Drag any box, pan the background, and zoom with Ctrl / ⌘ + scroll to read the relationships.</p>
      </div>

      <div data-lld>
        <div data-lld-viewport tabindex="0" aria-label="Interactive low-level design canvas"
             class="relative h-[560px] cursor-default touch-none overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:h-[700px]"
             style="background-image:radial-gradient(circle,#cbd5e1 1.2px,transparent 1.3px);background-size:24px 24px">

          <div data-lld-board class="absolute left-0 top-0 origin-top-left will-change-transform" style="width:${WORLD.w}px;height:${WORLD.h}px">
            ${edgeMarkup()}
            ${architectureNodes()}
            ${tables.map(tableNode).join("")}
          </div>

          <div data-lld-ui class="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm backdrop-blur">
            <span class="h-2 w-2 rounded-full bg-emerald-500"></span>warehouse_assessment <span class="text-slate-400">·</span> 5 tables
          </div>
          <div class="pointer-events-none absolute right-4 top-4 hidden rounded-xl bg-slate-900/85 px-3 py-2 text-xs text-slate-100 md:block">Drag boxes · drag background to pan · Ctrl/⌘ + scroll to zoom</div>

          <div data-lld-ui class="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-md backdrop-blur">
            <button type="button" data-lld-action="zoom-out" aria-label="Zoom out" class="${btn}">−</button>
            <span data-lld-zoom class="w-12 text-center text-xs font-medium tabular-nums text-slate-700">100%</span>
            <button type="button" data-lld-action="zoom-in" aria-label="Zoom in" class="${btn}">+</button>
            <span class="mx-1 h-5 w-px bg-slate-200"></span>
            <button type="button" data-lld-action="fit" class="${btn}">Fit</button>
            <button type="button" data-lld-action="reset" class="${btn}">Reset layout</button>
          </div>
        </div>
        <p class="mt-4 text-sm text-neutral-500">PK = primary key, FK = foreign key. Passwords are stored as hashes. Logical model based on the supplied design sketch.</p>
      </div>
    </div>
  </section>`;
}

/* ---------------- Behaviour ---------------- */
type Pt = { x: number; y: number };
type Drag =
  | { kind: "pan"; id: number; sx: number; sy: number; bx: number; by: number }
  | {
      kind: "node";
      id: number;
      el: HTMLElement;
      sx: number;
      sy: number;
      bx: number;
      by: number;
    };

export function initLldCanvas(): void {
  const root = document.querySelector<HTMLElement>("[data-lld]");
  if (!root || root.dataset.ready === "1") return;
  const viewport = root.querySelector<HTMLElement>("[data-lld-viewport]");
  const board = root.querySelector<HTMLElement>("[data-lld-board]");
  const zoomLabel = root.querySelector<HTMLElement>("[data-lld-zoom]");
  if (!viewport || !board || !zoomLabel) return;
  const canvasBoard: HTMLElement = board;
  root.dataset.ready = "1";

  const MIN = 0.2;
  const MAX = 3;
  let zoom = 1;
  let x = 0;
  let y = 0;
  let touched = false;
  let spaceDown = false;
  let topZ = 10;
  let selected: HTMLElement | null = null;
  let drag: Drag | null = null;
  let frame = 0;

  const nodes = Array.from(canvasBoard.querySelectorAll<HTMLElement>("[data-node]"));

  /* --- view --- */
  const draw = () => {
    canvasBoard.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    const g = 24 * zoom;
    viewport.style.backgroundSize = `${g}px ${g}px`;
    viewport.style.backgroundPosition = `${x}px ${y}px`;
    scheduleEdges();
  };
  const zoomAt = (next: number, cx: number, cy: number) => {
    const r = viewport.getBoundingClientRect();
    const px = cx - r.left;
    const py = cy - r.top;
    const wx = (px - x) / zoom;
    const wy = (py - y) / zoom;
    zoom = Math.min(MAX, Math.max(MIN, next));
    x = px - wx * zoom;
    y = py - wy * zoom;
    touched = true;
    draw();
  };
  const viewportCenter = (): Pt => {
    const r = viewport.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const fit = () => {
    let l = Infinity,
      t = Infinity,
      r = -Infinity,
      b = -Infinity;
    for (const n of nodes) {
      l = Math.min(l, n.offsetLeft);
      t = Math.min(t, n.offsetTop);
      r = Math.max(r, n.offsetLeft + n.offsetWidth);
      b = Math.max(b, n.offsetTop + n.offsetHeight);
    }
    const pad = 48;
    const w = Math.max(1, r - l);
    const h = Math.max(1, b - t);
    zoom = Math.min(
      1.2,
      Math.max(
        MIN,
        Math.min(
          (viewport.clientWidth - pad * 2) / w,
          (viewport.clientHeight - pad * 2) / h,
        ),
      ),
    );
    x = (viewport.clientWidth - w * zoom) / 2 - l * zoom;
    y = (viewport.clientHeight - h * zoom) / 2 - t * zoom;
    draw();
  };

  /* --- selection --- */
  const select = (el: HTMLElement | null) => {
    if (selected) selected.removeAttribute("data-selected");
    selected = el;
    if (el) el.setAttribute("data-selected", "true");
    scheduleEdges();
  };

  /* --- connectors --- */
  const scheduleEdges = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateEdges();
    });
  };

  const rectOf = (el: HTMLElement, origin: DOMRect) => {
    const r = el.getBoundingClientRect();
    return {
      l: (r.left - origin.left) / zoom,
      r: (r.right - origin.left) / zoom,
      t: (r.top - origin.top) / zoom,
      b: (r.bottom - origin.top) / zoom,
    };
  };

  const rounded = (input: Pt[], radius = 10): string => {
    const pts = input.filter(
      (p, i) => i === 0 || p.x !== input[i - 1].x || p.y !== input[i - 1].y,
    );
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i - 1],
        p1 = pts[i],
        p2 = pts[i + 1];
      const d1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      const d2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const rr = Math.min(radius, d1 / 2, d2 / 2);
      const a = {
        x: p1.x + ((p0.x - p1.x) / d1) * rr,
        y: p1.y + ((p0.y - p1.y) / d1) * rr,
      };
      const c = {
        x: p1.x + ((p2.x - p1.x) / d2) * rr,
        y: p1.y + ((p2.y - p1.y) / d2) * rr,
      };
      d += ` L ${a.x} ${a.y} Q ${p1.x} ${p1.y} ${c.x} ${c.y}`;
    }
    const last = pts[pts.length - 1];
    return `${d} L ${last.x} ${last.y}`;
  };

  const refEl = (ref: string) =>
    canvasBoard.querySelector<HTMLElement>(`[data-ref="${ref}"]`);

  function updateEdges(): void {
    const origin = canvasBoard.getBoundingClientRect();
    edges.forEach((edge, i) => {
      const path = canvasBoard.querySelector<SVGPathElement>(`[data-edge="${i}"]`);
      const aEl = refEl(edge.from);
      const bEl = refEl(edge.to);
      const aNodeEl = aEl?.closest<HTMLElement>("[data-node]");
      const bNodeEl = bEl?.closest<HTMLElement>("[data-node]");
      if (!path || !aEl || !bEl || !aNodeEl || !bNodeEl) return;

      const a = rectOf(aEl, origin),
        b = rectOf(bEl, origin);
      const an = rectOf(aNodeEl, origin),
        bn = rectOf(bNodeEl, origin);
      const ay = (a.t + a.b) / 2,
        by = (b.t + b.b) / 2;
      const ax = (a.l + a.r) / 2,
        bx = (b.l + b.r) / 2;
      const bend = edge.bend ?? 0;
      let pts: Pt[];

      if (bn.l >= an.r - 2) {
        const mid = (an.r + bn.l) / 2 + bend;
        pts = [
          { x: an.r, y: ay },
          { x: mid, y: ay },
          { x: mid, y: by },
          { x: bn.l, y: by },
        ];
      } else if (an.l >= bn.r - 2) {
        const mid = (an.l + bn.r) / 2 + bend;
        pts = [
          { x: an.l, y: ay },
          { x: mid, y: ay },
          { x: mid, y: by },
          { x: bn.r, y: by },
        ];
      } else if (bn.t >= an.b - 2) {
        const mid = (an.b + bn.t) / 2 + bend;
        pts = [
          { x: ax, y: an.b },
          { x: ax, y: mid },
          { x: bx, y: mid },
          { x: bx, y: bn.t },
        ];
      } else if (an.t >= bn.b - 2) {
        const mid = (an.t + bn.b) / 2 + bend;
        pts = [
          { x: ax, y: an.t },
          { x: ax, y: mid },
          { x: bx, y: mid },
          { x: bx, y: bn.b },
        ];
      } else {
        const out = Math.max(an.r, bn.r) + 40;
        pts = [
          { x: an.r, y: ay },
          { x: out, y: ay },
          { x: out, y: by },
          { x: bn.r, y: by },
        ];
      }

      path.setAttribute("d", rounded(pts));
      const active =
        !!selected && (selected === aNodeEl || selected === bNodeEl);
      path.setAttribute("stroke", active ? "#3b82f6" : "#64748b");
      path.setAttribute("stroke-width", active ? "2.5" : "2");
      path.setAttribute(
        "marker-start",
        `url(#${active ? "lld-dot-on" : "lld-dot"})`,
      );
      path.setAttribute(
        "marker-end",
        `url(#${active ? "lld-arrow-on" : "lld-arrow"})`,
      );

      /* labels sit on the longest horizontal segment */
      let best = { len: -1, mx: 0, my: 0 };
      for (let k = 1; k < pts.length; k++) {
        const len = Math.abs(pts[k].x - pts[k - 1].x);
        if (len > best.len && pts[k].y === pts[k - 1].y)
          best = { len, mx: (pts[k].x + pts[k - 1].x) / 2, my: pts[k].y };
      }
      (edge.labels ?? []).forEach((_, j) => {
        const label = canvasBoard.querySelector<SVGTextElement>(
          `[data-edge-label="${i}-${j}"]`,
        );
        if (!label || best.len < 0) return;
        label.setAttribute("x", String(best.mx));
        label.setAttribute("y", String(best.my + (j === 0 ? -10 : 22)));
      });
    });
  }

  /* --- pointer: move nodes / pan --- */
  const isUi = (t: EventTarget | null) =>
    !!(t as HTMLElement | null)?.closest?.("[data-lld-ui]");

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button === 2 || isUi(e.target)) return;
    const nodeEl = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-node]",
    );
    const pan = e.button === 1 || spaceDown || !nodeEl;
    viewport.focus({ preventScroll: true });
    if (pan || !nodeEl) {
      if (!nodeEl && e.button === 0) select(null);
      drag = {
        kind: "pan",
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        bx: x,
        by: y,
      };
      viewport.classList.replace("cursor-default", "cursor-grabbing");
    } else {
      select(nodeEl);
      nodeEl.style.zIndex = String(++topZ);
      drag = {
        kind: "node",
        id: e.pointerId,
        el: nodeEl,
        sx: e.clientX,
        sy: e.clientY,
        bx: nodeEl.offsetLeft,
        by: nodeEl.offsetTop,
      };
    }
    touched = true;
    viewport.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (drag.kind === "pan") {
      x = drag.bx + dx;
      y = drag.by + dy;
      draw();
    } else {
      drag.el.style.left = `${drag.bx + dx / zoom}px`;
      drag.el.style.top = `${drag.by + dy / zoom}px`;
      scheduleEdges();
    }
  });

  const endDrag = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    viewport.classList.replace("cursor-grabbing", "cursor-default");
    if (viewport.hasPointerCapture(e.pointerId))
      viewport.releasePointerCapture(e.pointerId);
  };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  /* Ctrl/⌘ + wheel zooms; plain wheel scrolls the page as usual */
  viewport.addEventListener(
    "wheel",
    (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoomAt(zoom * Math.exp(-e.deltaY * 0.0025), e.clientX, e.clientY);
    },
    { passive: false },
  );

  /* --- keyboard --- */
  viewport.addEventListener("keydown", (e) => {
    if (e.key === " ") {
      spaceDown = true;
      viewport.classList.add("cursor-grab");
      e.preventDefault();
      return;
    }
    const c = viewportCenter();
    if (e.key === "+" || e.key === "=") {
      zoomAt(zoom * 1.2, c.x, c.y);
      e.preventDefault();
    } else if (e.key === "-" || e.key === "_") {
      zoomAt(zoom / 1.2, c.x, c.y);
      e.preventDefault();
    } else if (e.key === "0" || (e.shiftKey && e.key === "!")) {
      fit();
      e.preventDefault();
    } else if (e.key === "Escape") select(null);
    else if (selected && e.key.startsWith("Arrow")) {
      const step = e.shiftKey ? 20 : 4;
      if (e.key === "ArrowLeft")
        selected.style.left = `${selected.offsetLeft - step}px`;
      if (e.key === "ArrowRight")
        selected.style.left = `${selected.offsetLeft + step}px`;
      if (e.key === "ArrowUp")
        selected.style.top = `${selected.offsetTop - step}px`;
      if (e.key === "ArrowDown")
        selected.style.top = `${selected.offsetTop + step}px`;
      scheduleEdges();
      e.preventDefault();
    }
  });
  viewport.addEventListener("keyup", (e) => {
    if (e.key === " ") {
      spaceDown = false;
      viewport.classList.remove("cursor-grab");
    }
  });
  viewport.addEventListener("blur", () => {
    spaceDown = false;
    viewport.classList.remove("cursor-grab");
  });

  /* --- toolbar --- */
  root
    .querySelectorAll<HTMLButtonElement>("[data-lld-action]")
    .forEach((button) =>
      button.addEventListener("click", () => {
        const c = viewportCenter();
        const action = button.dataset.lldAction;
        if (action === "zoom-in") zoomAt(zoom * 1.2, c.x, c.y);
        if (action === "zoom-out") zoomAt(zoom / 1.2, c.x, c.y);
        if (action === "fit") fit();
        if (action === "reset") {
          for (const n of nodes) {
            n.style.left = `${n.dataset.x}px`;
            n.style.top = `${n.dataset.y}px`;
          }
          select(null);
          fit();
        }
      }),
    );

  window.addEventListener("resize", () => {
    if (!touched) fit();
  });

  requestAnimationFrame(fit);
}
