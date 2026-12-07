const sans = "DejaVu Sans";
const mono = "DejaVu Sans Mono";

function rect(x: number, y: number, w: number, h: number, fill: string, radius = 0) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`;
}

function label(x: number, y: number, size: number, text: string, color: string, family = sans) {
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" fill="${color}">${text}</text>`;
}

function dashboard(is_Dark: boolean) {
  const height = is_Dark ? 4598 : 832;
  const background = is_Dark ? "#10151e" : "#f2f5f8";
  const panel = is_Dark ? "#1a2433" : "#ffffff";
  const text = is_Dark ? "#e4ecfc" : "#233148";
  const muted = is_Dark ? "#8ba6c8" : "#506584";
  const link = is_Dark ? "#8bc5ff" : "#0a61aa";
  const row = is_Dark ? "#152131" : "#edf4fb";
  const events = ["Build finished", "Image variants queued", "Edge cache warmed", "Published release", "Audit passed"];
  const panels = Array.from({ length: Math.floor((height - 145) / 315) }, (_, index) => {
    const top = 140 + 315 * index;
    const header = index === 0 ? "Recent activity" : `Worker ${String(index + 1).padStart(2, "0")}`;
    const rows = events.map((event, item) => {
      const y = top + 64 + item * 37;
      const counter = String(24 + (index * 17 + item * 13) % 70);
      return rect(268, y - 17, 968, 32, item % 2 === 0 ? row : panel, 4)
        + label(282, y + 3, 14, `09:${counter}:${String((index * 11 + item * 7) % 60).padStart(2, "0")}`, muted, mono)
        + label(430, y + 3, 16, event, text)
        + label(910, y + 3, 14, `${100 + index * 19 + item * 24} ms`, muted, mono)
        + label(1125, y + 3, 14, item === 1 ? "Pending" : "Complete", link);
    }).join("");
    return rect(250, top, 1002, 274, panel, 9)
      + label(272, top + 34, 20, header, text)
      + rect(268, top + 254, 964, 1, muted) + rows;
  }).join("");
  return {
    height,
    art: rect(0, 0, 1280, height, background)
      + rect(0, 0, 224, height, panel)
      + label(27, 46, 22, "Deployments", text)
      + ["Overview", "Releases", "Assets", "Performance", "Settings"].map((item, index) =>
        label(27, 102 + 44 * index, 17, item, index === 0 ? link : muted)).join("")
      + label(251, 60, 33, is_Dark ? "Release activity" : "Release overview", text)
      + label(253, 97, 16, "Production · All services", muted)
      + rect(1123, 55, 126, 35, link, 6)
      + label(1135, 78, 14, "View releases", is_Dark ? background : panel)
      + panels,
  };
}

function text_Page() {
  const titles = ["Deliver at the intended size", "Watch the colored edges", "Keep a lossless reference"];
  const sentences = [
    "The browser chooses one candidate from the sizes it receives.",
    "Fine colored text exposes small errors across high-contrast edges.",
    "Open both files at their native pixel size to check the details.",
    "The exact byte counts and settings are in the tables for this run.",
  ];
  const art = titles.map((title, block) => {
    const top = 118 + block * 215;
    return label(172, top, 28, title, "#1c2b42")
      + sentences.map((line, index) => label(172, top + 38 + 29 * index, 17 - index, line,
        ["#364963", "#a41c40", "#0f577d", "#224c43"][index])).join("")
      + rect(173, top + 151, 880, 1, "#e97036")
      + label(881, top + 31, 12, "diagnostics 0123456789", "#1a65a7", mono);
  }).join("");
  return { height: 760, art: rect(0, 0, 1280, 760, "#fcfaf4") + art };
}

function flat_Art() {
  const coast = "M0 611 154 552 291 614 399 486 469 474 518 390 563 423 642 302 785 397 915 328 1033 436 1280 344V760H0Z";
  return { height: 760, art: rect(0, 0, 1280, 760, "#1c3861")
    + `<circle cx="912" cy="252" r="151" fill="#ffca69"/>
       <path d="${coast}" fill="#f37454"/>
       <path d="M0 663 250 610 360 667 560 485 628 523 771 469 927 557 1053 479 1280 559V760H0Z" fill="#534285"/>
       <path d="M0 697 240 666 474 694 688 628 919 683 1100 624 1280 646V760H0Z" fill="#252444"/>
       <path d="M401 429h126m-89 7h68m546-211h103m-60 12h74" stroke="#fff1d2" fill="none" stroke-width="2"/>`
    + label(94, 144, 52, "Late light", "#fdf4d7")
    + label(99, 194, 19, "FIELD NOTES / 27", "#efa081", mono) };
}

function gradient() {
  return { height: 720, art:
    `<defs>
       <linearGradient id="sky" x2="0.8" y2="1">
         <stop stop-color="#0e1834"/><stop offset=".46" stop-color="#37466d"/>
         <stop offset=".72" stop-color="#c78082"/><stop offset="1" stop-color="#f8cc9a"/>
       </linearGradient>
       <radialGradient id="glow">
         <stop stop-color="#ffeeaa" stop-opacity=".85"/><stop offset="1" stop-color="#ffeeaa" stop-opacity="0"/>
       </radialGradient>
     </defs>`
    + rect(0, 0, 1280, 720, "url(#sky)")
    + '<ellipse cx="835" cy="460" rx="445" ry="296" fill="url(#glow)"/>' };
}

function transparency() {
  return { height: 800, art:
    `<defs><radialGradient id="halo">
       <stop stop-color="#83d7f0" stop-opacity=".74"/><stop offset="1" stop-color="#83d7f0" stop-opacity="0"/>
     </radialGradient></defs>
     <ellipse cx="647" cy="407" rx="523" ry="369" fill="url(#halo)"/>
     <circle cx="627" cy="389" r="260" fill="#164073" fill-opacity=".72"/>
     <path d="M290 510Q537 100 870 329T1020 514Q724 733 290 510Z" fill="#f6784e" fill-opacity=".88"/>
     <path d="M258 505Q505 115 844 327T1029 521" stroke="#fff9f3" stroke-opacity=".8" fill="none" stroke-width="3"/>`
    + label(397, 489, 59, "Glass and light", "#fff8ec")
    + label(400, 526, 20, "Transparency test 0123456789", "#ffffff", mono) };
}

const Drawings = {
  ui_Light: () => dashboard(false),
  ui_Dark: () => dashboard(true),
  text_Page,
  flat_Art,
  gradient,
  transparency,
};

export type Drawing = keyof typeof Drawings;

export function draw_Graphic(id: Drawing, width: number) {
  const { art, height } = Drawings[id]();
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(height * width / 1280)}"
    viewBox="0 0 1280 ${height}">${art}</svg>`);
}
