import test from "node:test";
import assert from "node:assert/strict";
import {
  BAND,
  FLAVOURS,
  addOrIncrementCartItem,
  computeBowlFrame,
  computeCartSummary,
  computeFlavourLabelFrame,
  computeLayout,
  computePropCrop,
  computeRingGeometry,
  computeSnapTarget,
  easeInOut,
  evaluateGelatoTemperature,
  lerpHexColor,
  shortestAngleDelta,
  summarizeBoxFlavours,
  updateCartQuantity,
} from "./gelato";

test("BAND constant matches spec annulus midpoint", () => {
  assert.ok(Math.abs(BAND - 0.8827) < 0.0001);
});

test("FLAVOURS has 5 flavours in exact loop order and colours", () => {
  assert.equal(FLAVOURS.length, 5);
  assert.deepEqual(
    FLAVOURS.map((f) => [f.bg, f.ink]),
    [
      ["#9C8FD0", "#34284A"],
      ["#E8A0B4", "#4A1F33"],
      ["#F5D4BA", "#5A3216"],
      ["#C49A9A", "#3B2222"],
      ["#EBD98A", "#2D2F63"],
    ]
  );
});

test("easeInOut solves cubic-bezier(0.42, 0, 0.58, 1) accurately", () => {
  assert.equal(easeInOut(0), 0);
  assert.equal(easeInOut(1), 1);
  assert.ok(Math.abs(easeInOut(0.5) - 0.5) < 1e-5);
  assert.ok(easeInOut(0.25) < 0.25);
  assert.ok(easeInOut(0.75) > 0.75);
  assert.ok(Math.abs(easeInOut(0.2) + easeInOut(0.8) - 1) < 1e-5);
});

test("lerpHexColor interpolates linearly in RGB", () => {
  assert.equal(lerpHexColor("#9C8FD0", "#E8A0B4", 0), "rgb(156, 143, 208)");
  assert.equal(lerpHexColor("#9C8FD0", "#E8A0B4", 1), "rgb(232, 160, 180)");
  assert.equal(lerpHexColor("#000000", "#FFFFFF", 0.5), "rgb(128, 128, 128)");
});

test("computeLayout handles desktop, 16:9, short landscape, and portrait", () => {
  const desktop = computeLayout(1440, 900);
  assert.equal(desktop.portrait, false);
  assert.equal(desktop.u, 1);
  assert.equal(desktop.cx, 720);
  assert.equal(desktop.cy, -12);
  assert.equal(desktop.titleTargetWidth, 1062);

  const hd169 = computeLayout(1440, 810);
  assert.equal(hd169.portrait, false);
  assert.ok(Math.abs(hd169.u - 0.9) < 1e-6);

  const shortLandscape = computeLayout(844, 390);
  assert.equal(shortLandscape.portrait, false);
  assert.ok(Math.abs(shortLandscape.u - Math.min(844 / 1440, 390 / 770)) < 1e-6);

  const phonePortrait = computeLayout(390, 844);
  assert.equal(phonePortrait.portrait, true);
  assert.equal(phonePortrait.u, 1);
  assert.equal(phonePortrait.stageHeight, 844);
  assert.equal(phonePortrait.titleTargetWidth, 350);
  assert.ok(phonePortrait.copyTop !== null && phonePortrait.titleTop !== null);
  assert.equal(phonePortrait.titleTop - phonePortrait.copyTop, 158);
});

test("computeBowlFrame places front bowl at bottom-centre and side bowls symmetrically", () => {
  const layout = computeLayout(1440, 900);
  const front = computeBowlFrame(0, 0, layout);
  assert.ok(Math.abs(front.x - 720) < 1e-6);
  assert.ok(Math.abs(front.y - 418) < 1e-6);
  assert.equal(front.scale, 1);
  assert.equal(front.rotationDeg, 0);
  assert.equal(front.zIndex, 104);
  assert.equal(front.shadowZIndex, 103);

  const next = computeBowlFrame(1, 0, layout);
  assert.ok(next.x > layout.cx);
  assert.ok(Math.abs(next.scale - 292 / 470) < 1e-6);
  assert.equal(next.rotationDeg, -72);

  const prev = computeBowlFrame(4, 0, layout);
  assert.ok(prev.x < layout.cx);
  assert.ok(Math.abs(prev.y - next.y) < 1e-6);
  assert.ok(Math.abs(prev.scale - next.scale) < 1e-6);
});

test("computeRingGeometry yields expected desktop diameter and mask radii", () => {
  const layout = computeLayout(1440, 900);
  const ring = computeRingGeometry(layout.R, layout.u);
  assert.ok(Math.abs(ring.diameter - 974.28) < 0.2);
  assert.ok(ring.innerRadiusPx < ring.outerRadiusPx);
  assert.ok(Math.abs(ring.outerRadiusPx - ring.diameter / 2) < 1e-6);
});

test("computeFlavourLabelFrame swaps flavour at t=0.5 with fade-up/fade-in", () => {
  const start = computeFlavourLabelFrame(0, 0, 1);
  assert.equal(start.flavourIndex, 0);
  assert.equal(start.opacity, 1);
  assert.equal(start.translateYPx, 0);

  const midBefore = computeFlavourLabelFrame(0, 0.49, 1);
  assert.equal(midBefore.flavourIndex, 0);
  assert.ok(midBefore.opacity < 0.05);
  assert.ok(midBefore.translateYPx < -7);

  const midAt = computeFlavourLabelFrame(0, 0.5, 1);
  assert.equal(midAt.flavourIndex, 1);
  assert.equal(midAt.opacity, 0);
  assert.equal(midAt.translateYPx, 8);

  const end = computeFlavourLabelFrame(4, 1, 1);
  assert.equal(end.flavourIndex, 0);
  assert.equal(end.opacity, 1);
  assert.equal(end.translateYPx, 0);
});

test("computePropCrop calculates background-size and negative offset from sheet pixels", () => {
  const layout = computeLayout(1440, 900);
  const cone = computePropCrop(layout.props[0], layout.u);
  const s = 190 / 249;
  assert.ok(Math.abs(cone.widthPx - 190) < 1e-6);
  assert.ok(Math.abs(cone.heightPx - 276 * s) < 1e-6);
  assert.ok(Math.abs(cone.bgWidthPx - 1024 * s) < 1e-6);
  assert.ok(Math.abs(cone.bgPosXPx - -100 * s) < 1e-6);
  assert.ok(Math.abs(cone.bgPosYPx - -63 * s) < 1e-6);
  assert.equal(cone.rotationDeg, -14);
});

test("cart helpers add, increment, decrement, remove, and summarize totals", () => {
  const berry = FLAVOURS[0];
  let cart = addOrIncrementCartItem([], {
    key: `pint:${berry.id}`,
    kind: "pint",
    title: berry.plainName,
    subtitle: "500 ml Pint",
    unitPrice: berry.pintPrice,
    bowlUrl: berry.bowlUrl,
    accentBg: berry.bg,
  });
  cart = addOrIncrementCartItem(cart, {
    key: `pint:${berry.id}`,
    kind: "pint",
    title: berry.plainName,
    subtitle: "500 ml Pint",
    unitPrice: berry.pintPrice,
    bowlUrl: berry.bowlUrl,
    accentBg: berry.bg,
  });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.deepEqual(computeCartSummary(cart), { totalCount: 2, subtotal: 36 });

  cart = updateCartQuantity(cart, `pint:${berry.id}`, -2);
  assert.equal(cart.length, 0);
  assert.deepEqual(computeCartSummary(cart), { totalCount: 0, subtotal: 0 });
});

test("summarizeBoxFlavours groups repeated flavours cleanly", () => {
  const summary = summarizeBoxFlavours([
    "berry-rose",
    "pistachio-cream",
    "berry-rose",
    "mango-passion",
  ]);
  assert.equal(summary, "2× Berry / Rose · Pistachio / Cream · Mango / Passion");
});

test("shortestAngleDelta wraps cleanly across PI boundary", () => {
  const d = shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1);
  assert.ok(Math.abs(d - 0.2) < 1e-6);
  const dNeg = shortestAngleDelta(-Math.PI + 0.1, Math.PI - 0.1);
  assert.ok(Math.abs(dNeg - -0.2) < 1e-6);
});

test("computeSnapTarget snaps to nearest step and wraps negative values cleanly", () => {
  assert.deepEqual(computeSnapTarget(0.3, 0), { snapP: 0, targetStep: 0 });
  assert.deepEqual(computeSnapTarget(0.6, 0), { snapP: 1, targetStep: 1 });
  assert.deepEqual(computeSnapTarget(-0.7, 0), { snapP: -1, targetStep: 4 });
  assert.deepEqual(computeSnapTarget(0.25, 2.5), { snapP: 1, targetStep: 1 });
});

test("evaluateGelatoTemperature identifies frozen, sweet spot, and melting zones", () => {
  const frozen = evaluateGelatoTemperature(-20);
  assert.equal(frozen.zone, "FROZEN_LOCK");
  assert.ok(frozen.aromaPct < 50);

  const sweet = evaluateGelatoTemperature(-14);
  assert.equal(sweet.zone, "LAB_SWEET_SPOT");
  assert.equal(sweet.badge, "LAB SWEET SPOT");
  assert.equal(sweet.aromaPct, 100);

  const warm = evaluateGelatoTemperature(-9);
  assert.equal(warm.zone, "MELTING_RIBBON");
  assert.ok(warm.scoopYieldPct < sweet.scoopYieldPct);
});
