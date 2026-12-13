"use client";

import { useState } from "react";
import {
  FLAVOURS,
  TASTING_BOX_CAPACITY,
  TASTING_BOX_PRICE,
  type Flavour,
} from "@/lib/gelato";
import { useCart } from "./CartContext";

const PRESETS: readonly { label: string; ids: readonly string[] }[] = [
  {
    label: "CURATOR'S FOUR",
    ids: ["berry-rose", "pistachio-cream", "mango-passion", "dark-choc-hazelnut"],
  },
  {
    label: "FRUIT & FLORAL",
    ids: ["berry-rose", "mango-passion", "blueberry-lavender", "berry-rose"],
  },
  {
    label: "ROASTED & RICH",
    ids: ["pistachio-cream", "dark-choc-hazelnut", "pistachio-cream", "dark-choc-hazelnut"],
  },
];

export default function TastingBoxBuilder() {
  const { addTastingBox } = useCart();
  const [slots, setSlots] = useState<string[]>([
    "berry-rose",
    "pistachio-cream",
  ]);
  const [addedBanner, setAddedBanner] = useState(false);

  const isFull = slots.length >= TASTING_BOX_CAPACITY;

  const handleAddFlavour = (id: string) => {
    if (slots.length >= TASTING_BOX_CAPACITY) return;
    setSlots((prev) => [...prev, id]);
    setAddedBanner(false);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setSlots((prev) => prev.filter((_, idx) => idx !== slotIdx));
    setAddedBanner(false);
  };

  const handlePreset = (ids: readonly string[]) => {
    setSlots([...ids]);
    setAddedBanner(false);
  };

  const handleClear = () => {
    setSlots([]);
    setAddedBanner(false);
  };

  const handleSubmitBox = () => {
    if (!isFull) return;
    addTastingBox(slots);
    setAddedBanner(true);
  };

  const resolveFlavour = (id: string): Flavour | undefined =>
    FLAVOURS.find((f) => f.id === id);

  return (
    <section
      id="tasting-box"
      className="section-box"
      aria-labelledby="box-heading"
    >
      <div className="section-waves" aria-hidden="true" />

      <div className="gl-wrap box-inner">
        <div className="box-header-row">
          <div>
            <div className="gl-eyebrow">PACKED ON DRY ICE</div>
            <h2 id="box-heading" className="gl-h2">
              BUILD YOUR TASTING BOX
            </h2>
          </div>

          <div className="box-presets" aria-label="Quick fill presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="box-preset-btn"
                onClick={() => handlePreset(preset.ids)}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className="box-preset-btn box-preset-clear"
              onClick={handleClear}
              disabled={slots.length === 0}
            >
              CLEAR
            </button>
          </div>
        </div>

        <div className="box-grid">
          {/* Left: 4-Well Marble Box Tray */}
          <div className="box-tray-panel">
            <div className="box-tray-head">
              <span>MARBLE COOLER TRAY</span>
              <span className={isFull ? "box-sealed-stamp" : undefined}>
                {isFull
                  ? "BOX SEALED · 4 / 4"
                  : `${slots.length} / ${TASTING_BOX_CAPACITY} PINTS`}
              </span>
            </div>

            <div className="box-wells" aria-label="Selected tasting box slots">
              {Array.from({ length: TASTING_BOX_CAPACITY }).map((_, idx) => {
                const flavourId = slots[idx];
                const flavour = flavourId ? resolveFlavour(flavourId) : undefined;

                if (!flavour) {
                  return (
                    <div key={`empty-${idx}`} className="box-well is-empty">
                      <span className="box-well-num">0{idx + 1}</span>
                      <span className="box-well-hint">PICK A PINT</span>
                    </div>
                  );
                }

                return (
                  <button
                    key={`${flavour.id}-${idx}`}
                    type="button"
                    className="box-well is-filled"
                    style={{ background: flavour.bg, color: flavour.ink }}
                    onClick={() => handleRemoveSlot(idx)}
                    aria-label={`Remove ${flavour.plainName} from slot ${idx + 1}`}
                  >
                    <img
                      src={flavour.bowlUrl}
                      alt=""
                      crossOrigin="anonymous"
                      width={136}
                      height={136}
                      className="box-well-bowl"
                    />
                    <span className="box-well-name">{flavour.plainName}</span>
                    <span className="box-well-remove">TAP TO REMOVE</span>
                  </button>
                );
              })}
            </div>

            <div className="box-tray-foot">
              <p className="box-tray-copy">
                {isFull
                  ? "Four 500 ml pints sealed with insulated dry ice and two tasting spoons."
                  : `Choose ${TASTING_BOX_CAPACITY - slots.length} more pint${
                      TASTING_BOX_CAPACITY - slots.length === 1 ? "" : "s"
                    } to seal your box for $${TASTING_BOX_PRICE}.`}
              </p>
              <button
                type="button"
                className="gl-btn gl-btn-indigo-solid box-add-btn"
                disabled={!isFull}
                onClick={handleSubmitBox}
              >
                {addedBanner
                  ? "BOX ADDED TO CART"
                  : isFull
                    ? `ADD 4-PINT BOX · $${TASTING_BOX_PRICE}`
                    : `SELECT ${TASTING_BOX_CAPACITY - slots.length} MORE`}
              </button>
            </div>
          </div>

          {/* Right: 5 Flavour Selectors */}
          <div className="box-picker-list" aria-label="Available pints">
            {FLAVOURS.map((flavour) => {
              const countInBox = slots.filter((id) => id === flavour.id).length;
              return (
                <div key={flavour.id} className="box-picker-row">
                  <div
                    className="box-picker-thumb"
                    style={{ background: flavour.bg }}
                  >
                    <img
                      src={flavour.bowlUrl}
                      alt=""
                      crossOrigin="anonymous"
                      width={72}
                      height={72}
                    />
                  </div>
                  <div className="box-picker-info">
                    <p className="box-picker-name">{flavour.plainName}</p>
                    <p className="box-picker-origin">{flavour.origin}</p>
                  </div>
                  <div className="box-picker-right">
                    {countInBox > 0 && (
                      <span className="box-picker-count">×{countInBox}</span>
                    )}
                    <button
                      type="button"
                      className="box-picker-add"
                      disabled={isFull}
                      onClick={() => handleAddFlavour(flavour.id)}
                    >
                      + ADD
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
