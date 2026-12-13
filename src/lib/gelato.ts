export interface FlavourProfile {
  readonly creaminess: number; // 1-5
  readonly brightness: number; // 1-5
  readonly richness: number; // 1-5
}

export interface Flavour {
  readonly id: string;
  readonly number: string;
  readonly nameHtml: string;
  readonly plainName: string;
  readonly lines: readonly [string, string];
  readonly bg: string;
  readonly ink: string;
  readonly bowlUrl: string;
  readonly vessel: string;
  readonly scoops: readonly [string, string, string];
  readonly note: string;
  readonly origin: string;
  readonly allergens: string;
  readonly coupePrice: number;
  readonly pintPrice: number;
  readonly profile: FlavourProfile;
}

export type PropKey = "cone" | "rasp" | "blue" | "spoonL" | "spoonR";

export interface PropBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface PropPlacement {
  readonly key: PropKey;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly rotation: number;
}

export interface LayoutMetrics {
  readonly portrait: boolean;
  readonly u: number;
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly R: number;
  readonly big: number;
  readonly small: number;
  readonly bowlY: number;
  readonly cx: number;
  readonly cy: number;
  readonly copyTop: number | null;
  readonly titleTop: number | null;
  readonly titleTargetWidth: number;
  readonly props: readonly PropPlacement[];
}

export interface BowlFrame {
  readonly index: number;
  readonly diff: number;
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rotationDeg: number;
  readonly zIndex: number;
  readonly shadowZIndex: number;
}

export interface RingGeometry {
  readonly diameter: number;
  readonly bgSizePx: number;
  readonly bgPosXPx: number;
  readonly bgPosYPx: number;
  readonly innerRadiusPx: number;
  readonly outerRadiusPx: number;
}

export interface FlavourLabelFrame {
  readonly flavourIndex: number;
  readonly opacity: number;
  readonly translateYPx: number;
}

export interface CartItem {
  readonly key: string;
  readonly kind: "pint" | "box";
  readonly title: string;
  readonly subtitle: string;
  readonly unitPrice: number;
  readonly quantity: number;
  readonly bowlUrl: string;
  readonly accentBg: string;
}

export const TASTING_BOX_CAPACITY = 4;
export const TASTING_BOX_PRICE = 64;

export const COUPE_FILL = 0.985;
export const BOWL_COUNT = 5;
export const STEP_DEG = 360 / BOWL_COUNT; // 72°

export const RING_IMG_SIZE = 1024;
export const RING_CENTER_X = 507.5;
export const RING_CENTER_Y = 502.5;
export const RING_OUTER_R = 462.5;
export const RING_INNER_R = 354;
export const BAND = (RING_OUTER_R + RING_INNER_R) / 2 / RING_OUTER_R; // 0.8827027...

export const PROPS_SHEET_W = 1024;
export const PROPS_SHEET_H = 688;

export const PROPS_SHEET_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061331_a11a52ac-d35b-4489-afdc-0e3d97464d02.png&w=1024&q=90";

export const RING_IMAGE_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061250_28696685-24a2-408e-8365-47c9b892d5cc.png&w=1024&q=90";

export const FLAVOURS: readonly Flavour[] = [
  {
    id: "berry-rose",
    number: "01",
    nameHtml: "BERRY /<br>ROSE",
    plainName: "Berry / Rose",
    lines: ["BERRY /", "ROSE"],
    bg: "#9C8FD0",
    ink: "#34284A",
    bowlUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062631_ec34a231-9141-457a-afd9-637effe7ec03.png&w=1400&q=90",
    vessel: "Glossy Ivory Porcelain · Gold Rim",
    scoops: [
      "Raspberry pink finished with crushed freeze-dried raspberry",
      "Dusty rose steeped overnight with Damascus rose petals",
      "Blackcurrant purple crowned with fresh raspberry and blueberries",
    ],
    note: "Bright orchard acidity softened by cold-steeped floral cream and crisp freeze-dried berry dust.",
    origin: "Trentino berries & Isparta rosewater",
    allergens: "Dairy · Traces of tree nuts",
    coupePrice: 12,
    pintPrice: 18,
    profile: { creaminess: 3, brightness: 5, richness: 3 },
  },
  {
    id: "pistachio-cream",
    number: "02",
    nameHtml: "PISTACHIO /<br>CREAM",
    plainName: "Pistachio / Cream",
    lines: ["PISTACHIO /", "CREAM"],
    bg: "#E8A0B4",
    ink: "#4A1F33",
    bowlUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062744_ac87ceec-2040-4078-80fd-6b6bf016f675.png&w=1400&q=90",
    vessel: "Deep Burgundy Glaze · Gold Rim",
    scoops: [
      "Stone-ground green pistachio with toasted chopped kernels",
      "Madagascar vanilla bean fior di latte",
      "Velvet sweet cream folded with white chocolate shavings",
    ],
    note: "Savory slow-roasted nut paste balanced against cool Alpine milk and snap-thin ivory cocoa curls.",
    origin: "Bronte DOP pistachios & Alpine cream",
    allergens: "Dairy · Tree nuts (pistachio)",
    coupePrice: 13,
    pintPrice: 19,
    profile: { creaminess: 5, brightness: 2, richness: 4 },
  },
  {
    id: "mango-passion",
    number: "03",
    nameHtml: "MANGO /<br>PASSION",
    plainName: "Mango / Passion",
    lines: ["MANGO /", "PASSION"],
    bg: "#F5D4BA",
    ink: "#5A3216",
    bowlUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062753_b99d867d-9f15-4cde-a4b0-08e68fe96931.png&w=1400&q=90",
    vessel: "Glossy Cobalt Blue Glaze · Gold Rim",
    scoops: [
      "Alphonso mango sorbetto with chilled diced mango",
      "White peach crema garnished with a crisp peach crescent",
      "Sharp passion fruit curd speckled with crunchy seeds",
    ],
    note: "Sun-ripened tropical pulp churned dense without dairy heaviness, snapping clean with passion seed tartness.",
    origin: "Ratnagiri mango & Sicilian summer peach",
    allergens: "Plant-based sorbetto · Dairy-free",
    coupePrice: 12,
    pintPrice: 18,
    profile: { creaminess: 2, brightness: 5, richness: 2 },
  },
  {
    id: "dark-choc-hazelnut",
    number: "04",
    nameHtml: "DARK CHOC /<br>HAZELNUT",
    plainName: "Dark Choc / Hazelnut",
    lines: ["DARK CHOC /", "HAZELNUT"],
    bg: "#C49A9A",
    ink: "#3B2222",
    bowlUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062803_7758f16c-7b82-4eb3-9c3e-aca45f2feda3.png&w=1400&q=90",
    vessel: "Matte Sage Stoneware · Gold Rim",
    scoops: [
      "72% single-origin dark chocolate with bitter cocoa shavings",
      "Roasted Piedmont hazelnut gianduja with crushed nuts",
      "Cold-brew espresso gelato finished with three whole beans",
    ],
    note: "Deep roasted gianduja warmth cutting into bittersweet Ecuadorian cacao and a dry espresso finish.",
    origin: "Piedmont IGP hazelnuts & 72% Arriba cacao",
    allergens: "Dairy · Tree nuts (hazelnut) · Caffeine",
    coupePrice: 13,
    pintPrice: 19,
    profile: { creaminess: 5, brightness: 1, richness: 5 },
  },
  {
    id: "blueberry-lavender",
    number: "05",
    nameHtml: "BLUEBERRY /<br>LAVENDER",
    plainName: "Blueberry / Lavender",
    lines: ["BLUEBERRY /", "LAVENDER"],
    bg: "#EBD98A",
    ink: "#2D2F63",
    bowlUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062812_b00d1221-9fcc-425e-9c6e-a51ed94ea059.png&w=1400&q=90",
    vessel: "Glossy Terracotta Glaze · Gold Rim",
    scoops: [
      "Wild mountain blueberry compote with whole fresh berries",
      "Culinary honey-lavender cream dusted with dried buds",
      "Pale lilac sweet-milk gelati with soft meadow aromatics",
    ],
    note: "Jammy high-altitude blueberry meets whisper-light lavender blossom and raw wildflower honey.",
    origin: "Apennine bilberries & Provence lavender",
    allergens: "Dairy · Honey",
    coupePrice: 12,
    pintPrice: 18,
    profile: { creaminess: 4, brightness: 4, richness: 3 },
  },
];

export const PROP_BOXES: Readonly<Record<PropKey, PropBox>> = {
  cone: { x: 100, y: 63, w: 249, h: 276 },
  rasp: { x: 405, y: 214, w: 137, h: 132 },
  blue: { x: 691, y: 130, w: 186, h: 160 },
  spoonL: { x: 127, y: 381, w: 234, h: 211 },
  spoonR: { x: 658, y: 380, w: 233, h: 218 },
};

export const HOLD_MS = 1400;
export const TURN_MS = 500;
export const REDUCED_HOLD_MS = 3000;
export const REDUCED_TURN_MS = 1;
export const MAX_FRAME_GAP_MS = 250;

/**
 * Numerical cubic-bezier(x1, y1, x2, y2) solver using Newton-Raphson iterations
 * with bisection fallback. Default control points match Figma Smart Animate
 * ease-in-out: cubic-bezier(0.42, 0, 0.58, 1).
 */
export function cubicBezier(
  x: number,
  x1 = 0.42,
  y1 = 0,
  x2 = 0.58,
  y2 = 1
): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = sampleX(t) - x;
    if (Math.abs(err) < 1e-6) {
      return sampleY(t);
    }
    const d = sampleDerivX(t);
    if (Math.abs(d) < 1e-6) break;
    t -= err / d;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }

  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 20; i++) {
    const val = sampleX(t);
    if (Math.abs(val - x) < 1e-6) break;
    if (val < x) lo = t;
    else hi = t;
    t = 0.5 * (lo + hi);
  }
  return sampleY(t);
}

export function easeInOut(t: number): number {
  return cubicBezier(t, 0.42, 0, 0.58, 1);
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function lerpHexColor(fromHex: string, toHex: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(fromHex);
  const [r2, g2, b2] = hexToRgb(toHex);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

export function computeLayout(viewportW: number, viewportH: number): LayoutMetrics {
  const W = Math.max(1, viewportW);
  const H = Math.max(1, viewportH);
  const portrait = W / H < 0.9;

  if (!portrait) {
    const u = H < 560 ? Math.min(W / 1440, H / 770) : Math.min(W / 1440, H / 900);
    const stageWidth = 1440;
    const stageHeight = 900;
    const R = 430;
    const big = 470;
    const small = 292;
    const bowlY = 418;
    const cx = stageWidth / 2;
    const cy = bowlY - R;

    return {
      portrait: false,
      u,
      stageWidth,
      stageHeight,
      R,
      big,
      small,
      bowlY,
      cx,
      cy,
      copyTop: null,
      titleTop: null,
      titleTargetWidth: 1062,
      props: [
        { key: "cone", x: -34, y: 168, width: 190, rotation: -14 },
        { key: "rasp", x: 34, y: 340, width: 118, rotation: 0 },
        { key: "blue", x: 1238, y: 360, width: 168, rotation: 0 },
        { key: "spoonL", x: 86, y: 760, width: 210, rotation: 0 },
        { key: "spoonR", x: 1146, y: 760, width: 210, rotation: 0 },
      ],
    };
  }

  const u = Math.min(W / 390, H / 760);
  const stageWidth = 390;
  const stageHeight = H / u;
  const R = 222;
  const big = 262;
  const small = 158;
  const stackH = big + 22 + 138 + 20 + 50;
  const top = 82;
  const avail = stageHeight - 70 - top;
  const bowlY = top + Math.max(0, (avail - stackH) * 0.45) + big / 2;
  const copyTop = bowlY + big / 2 + 22;
  const titleTop = copyTop + 158;
  const cx = stageWidth / 2;
  const cy = bowlY - R;
  const t = Math.max(titleTop, stageHeight - 170);

  return {
    portrait: true,
    u,
    stageWidth,
    stageHeight,
    R,
    big,
    small,
    bowlY,
    cx,
    cy,
    copyTop,
    titleTop,
    titleTargetWidth: 350,
    props: [
      { key: "cone", x: -50, y: bowlY + 150, width: 104, rotation: -14 },
      { key: "rasp", x: -26, y: bowlY + 250, width: 70, rotation: 0 },
      { key: "blue", x: 312, y: bowlY + 170, width: 96, rotation: 0 },
      { key: "spoonL", x: -44, y: t + 62, width: 150, rotation: 0 },
      { key: "spoonR", x: 284, y: t + 62, width: 150, rotation: 0 },
    ],
  };
}

export function computeRingGeometry(R: number, u: number): RingGeometry {
  const diameter = (2 * R) / BAND;
  const k = diameter / (2 * RING_OUTER_R);
  return {
    diameter,
    bgSizePx: RING_IMG_SIZE * k * u,
    bgPosXPx: (diameter / 2 - RING_CENTER_X * k) * u,
    bgPosYPx: (diameter / 2 - RING_CENTER_Y * k) * u,
    innerRadiusPx: (diameter / 2) * (RING_INNER_R / RING_OUTER_R) * u,
    outerRadiusPx: (diameter / 2) * u,
  };
}

export function computeBowlFrame(
  index: number,
  p: number,
  layout: Pick<LayoutMetrics, "cx" | "cy" | "R" | "big" | "small">
): BowlFrame {
  let diff = (((index - p) % BOWL_COUNT) + BOWL_COUNT) % BOWL_COUNT;
  if (diff >= 2.5) diff -= BOWL_COUNT;

  const angleDeg = 90 - diff * STEP_DEG;
  const angleRad = (angleDeg * Math.PI) / 180;
  const x = layout.cx + layout.R * Math.cos(angleRad);
  const y = layout.cy + layout.R * Math.sin(angleRad);

  const ad = Math.abs(diff);
  const ratio = layout.small / layout.big;
  const scale = ad <= 1 ? 1 + (ratio - 1) * ad : ratio - (ad - 1) * 0.08;
  const rotationDeg = (p - index) * STEP_DEG;
  const zIndex = 4 + Math.round(100 - ad * 20);

  return {
    index,
    diff,
    x,
    y,
    scale,
    rotationDeg,
    zIndex,
    shadowZIndex: zIndex - 1,
  };
}

export function computeFlavourLabelFrame(
  currentStep: number,
  t: number,
  u: number
): FlavourLabelFrame {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.5) {
    return {
      flavourIndex: currentStep % BOWL_COUNT,
      opacity: 1 - 2 * clamped,
      translateYPx: clamped === 0 ? 0 : -2 * clamped * 8 * u,
    };
  }
  const next = (currentStep + 1) % BOWL_COUNT;
  return {
    flavourIndex: next,
    opacity: 1 - 2 * (1 - clamped),
    translateYPx: 2 * (1 - clamped) * 8 * u,
  };
}

export function computePropCrop(
  placement: PropPlacement,
  u: number
): {
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  bgWidthPx: number;
  bgHeightPx: number;
  bgPosXPx: number;
  bgPosYPx: number;
  rotationDeg: number;
} {
  const box = PROP_BOXES[placement.key];
  const s = placement.width / box.w;
  return {
    leftPx: placement.x * u,
    topPx: placement.y * u,
    widthPx: placement.width * u,
    heightPx: box.h * s * u,
    bgWidthPx: PROPS_SHEET_W * s * u,
    bgHeightPx: PROPS_SHEET_H * s * u,
    bgPosXPx: -box.x * s * u,
    bgPosYPx: -box.y * s * u,
    rotationDeg: placement.rotation,
  };
}

export function addOrIncrementCartItem(
  items: readonly CartItem[],
  incoming: Omit<CartItem, "quantity">
): CartItem[] {
  const existingIndex = items.findIndex((item) => item.key === incoming.key);
  if (existingIndex === -1) {
    return [...items, { ...incoming, quantity: 1 }];
  }
  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
  );
}

export function updateCartQuantity(
  items: readonly CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function computeCartSummary(items: readonly CartItem[]): {
  totalCount: number;
  subtotal: number;
} {
  let totalCount = 0;
  let subtotal = 0;
  for (const item of items) {
    totalCount += item.quantity;
    subtotal += item.unitPrice * item.quantity;
  }
  return { totalCount, subtotal };
}

export function summarizeBoxFlavours(flavourIds: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const id of flavourIds) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const parts: string[] = [];
  for (const [id, count] of counts.entries()) {
    const flavour = FLAVOURS.find((f) => f.id === id);
    if (!flavour) continue;
    parts.push(count > 1 ? `${count}× ${flavour.plainName}` : flavour.plainName);
  }
  return parts.join(" · ");
}

/**
 * Shortest signed angular delta (in radians, -PI..PI) from prevAngle to nextAngle.
 */
export function shortestAngleDelta(prevRad: number, nextRad: number): number {
  let delta = nextRad - prevRad;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Given a continuous ring position p and angular velocity (steps/sec),
 * returns the nearest integer snap target (continuous value + normalized 0..4 index).
 */
export function computeSnapTarget(
  p: number,
  velocityStepsPerSec = 0
): { snapP: number; targetStep: number } {
  const projected = p + Math.max(-0.65, Math.min(0.65, velocityStepsPerSec * 0.16));
  const snapP = Math.round(projected);
  const targetStep = ((snapP % BOWL_COUNT) + BOWL_COUNT) % BOWL_COUNT;
  return { snapP, targetStep };
}

export interface ThermalReading {
  readonly tempC: number;
  readonly zone: "FROZEN_LOCK" | "LAB_SWEET_SPOT" | "MELTING_RIBBON";
  readonly badge: string;
  readonly headline: string;
  readonly detail: string;
  readonly aromaPct: number;
  readonly scoopYieldPct: number;
  readonly crystalLabel: string;
}

/**
 * Computes sensory and structural metrics for gelato temperature between -22°C and -9°C.
 */
export function evaluateGelatoTemperature(tempC: number): ThermalReading {
  const clamped = Math.max(-22, Math.min(-9, Math.round(tempC)));

  if (clamped <= -17) {
    const progress = (clamped + 22) / 5; // 0 at -22, 1 at -17
    return {
      tempC: clamped,
      zone: "FROZEN_LOCK",
      badge: "INDUSTRIAL FREEZER",
      headline: "Cold-locked crystals mute volatile aromatics.",
      detail:
        "Too firm for a flat paddle. Sub-zero ice crystals numb taste buds before pistachio oils or rose petals can release.",
      aromaPct: Math.round(24 + progress * 22),
      scoopYieldPct: Math.round(18 + progress * 24),
      crystalLabel: "RIGID · BRITTLE",
    };
  }

  if (clamped <= -12) {
    const distFromIdeal = Math.abs(clamped - -14);
    return {
      tempC: clamped,
      zone: "LAB_SWEET_SPOT",
      badge: clamped === -14 ? "LAB SWEET SPOT" : "OPTIMAL SERVING BAND",
      headline: "Satin ribbon pull with full aromatic bloom.",
      detail:
        "Micro-crystals stay suspended in liquid milk fat so every spoonful bends cleanly and opens immediately on the palate.",
      aromaPct: Math.round(100 - distFromIdeal * 4),
      scoopYieldPct: Math.round(98 - distFromIdeal * 5),
      crystalLabel: "VELVET · DENSE",
    };
  }

  const meltProgress = (clamped + 11) / 2; // 0 at -11, 1 at -9
  return {
    tempC: clamped,
    zone: "MELTING_RIBBON",
    badge: "SOFT MELT THRESHOLD",
    headline: "Glossy emulsion softens past peak structure.",
    detail:
      "Aromatics peak rapidly, but free water separates and the slow-churned 22% overrun begins collapsing in the ceramic coupe.",
    aromaPct: Math.round(92 - meltProgress * 8),
    scoopYieldPct: Math.round(72 - meltProgress * 20),
    crystalLabel: "GLOSSY · SLUMPING",
  };
}

