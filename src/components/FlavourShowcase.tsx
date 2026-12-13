"use client";

import { useState } from "react";
import { FLAVOURS, type Flavour } from "@/lib/gelato";
import { useCart } from "./CartContext";

const SCOOP_HOTSPOTS = [
  { id: 0, label: "01", left: "33%", top: "33%" },
  { id: 1, label: "02", left: "67%", top: "35%" },
  { id: 2, label: "03", left: "49%", top: "67%" },
] as const;

function ProfileBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="profile-row">
      <span className="profile-label">{label}</span>
      <div className="profile-bars" aria-label={`${label}: ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`profile-pip${n <= value ? " is-filled" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function FlavourShowcase() {
  const { addPint } = useCart();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeScoop, setActiveScoop] = useState<number>(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const active: Flavour = FLAVOURS[selectedIndex];

  const handleSelectFlavour = (idx: number) => {
    setSelectedIndex(idx);
    setActiveScoop(0);
  };

  const handleAddPint = (flavour: Flavour) => {
    addPint(flavour, true);
    setJustAddedId(flavour.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === flavour.id ? null : curr));
    }, 1400);
  };

  return (
    <section
      id="flavours"
      className="section-flavours"
      style={
        {
          "--section-bg": active.bg,
          "--section-ink": active.ink,
        } as React.CSSProperties
      }
      aria-labelledby="flavours-heading"
    >
      <div className="section-waves" aria-hidden="true" />

      <div className="gl-wrap flavours-inner">
        <header className="section-header flavours-header-bar">
          <div>
            <div className="gl-eyebrow">SMALL-BATCH ROTATION</div>
            <h2 id="flavours-heading" className="gl-h2">
              THE FIVE COUPES
            </h2>
          </div>
          <div className="lab-spec-stamp">
            <span>SPECIMEN {active.number} / 05</span>
            <span>−14°C · 22% OVERRUN</span>
          </div>
        </header>

        <div className="flavours-split">
          {/* Left: Interactive Tasting Index */}
          <div className="flavour-index" role="tablist" aria-label="Gelato flavours">
            {FLAVOURS.map((flavour, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={flavour.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`flavour-row${isSelected ? " is-active" : ""}`}
                  onClick={() => handleSelectFlavour(idx)}
                  onMouseEnter={() => handleSelectFlavour(idx)}
                >
                  <span className="flavour-row-num">{flavour.number}</span>
                  <span className="flavour-row-main">
                    <span className="flavour-row-name">{flavour.plainName}</span>
                    <span className="flavour-row-vessel">{flavour.vessel}</span>
                  </span>
                  <span className="flavour-row-price">${flavour.pintPrice}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Flat-lay Tasting Plate + Interactive 3-Scoop Dissector */}
          <div className="flavour-plate" role="tabpanel" aria-label={active.plainName}>
            <div className="flavour-plate-visual">
              <div className="flavour-plate-shadow" aria-hidden="true" />
              <div className="flavour-bowl-stage">
                <img
                  key={active.id}
                  src={active.bowlUrl}
                  alt={`${active.plainName} ceramic bowl seen from above`}
                  crossOrigin="anonymous"
                  width={420}
                  height={420}
                  className="flavour-plate-bowl"
                />

                {SCOOP_HOTSPOTS.map((spot) => {
                  const isPinActive = activeScoop === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      className={`scoop-pin${isPinActive ? " is-active" : ""}`}
                      style={{ left: spot.left, top: spot.top }}
                      onClick={() => setActiveScoop(spot.id)}
                      onMouseEnter={() => setActiveScoop(spot.id)}
                      aria-label={`Inspect scoop ${spot.label}: ${active.scoops[spot.id]}`}
                      aria-pressed={isPinActive}
                    >
                      <span className="scoop-pin-ring" aria-hidden="true" />
                      <span className="scoop-pin-tag">{spot.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flavour-plate-details">
              <div className="flavour-plate-meta">
                <span>{active.origin}</span>
                <span>{active.allergens}</span>
              </div>

              <p className="flavour-plate-note">{active.note}</p>

              <div className="flavour-scoops">
                <p className="flavour-sublabel">
                  INSPECT SCOOP · CLICK OR HOVER PINS 01–03
                </p>
                <ol className="flavour-scoop-list">
                  {active.scoops.map((scoop, i) => {
                    const isActive = activeScoop === i;
                    return (
                      <li
                        key={scoop}
                        className={`flavour-scoop-item${isActive ? " is-active" : ""}`}
                        onMouseEnter={() => setActiveScoop(i)}
                        onClick={() => setActiveScoop(i)}
                      >
                        <span className="scoop-idx">0{i + 1}</span>
                        <span>{scoop}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="flavour-profiles">
                <ProfileBar label="CREAMINESS" value={active.profile.creaminess} />
                <ProfileBar label="BRIGHTNESS" value={active.profile.brightness} />
                <ProfileBar label="RICHNESS" value={active.profile.richness} />
              </div>

              <div className="flavour-actions">
                <button
                  type="button"
                  className="gl-btn gl-btn-ink-solid"
                  onClick={() => handleAddPint(active)}
                >
                  {justAddedId === active.id
                    ? "ADDED TO BOX"
                    : `ADD 500 ML PINT · $${active.pintPrice}`}
                </button>
                <a href="#tasting-box" className="gl-btn gl-btn-ink-outline">
                  MIX IN 4-PINT BOX
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
