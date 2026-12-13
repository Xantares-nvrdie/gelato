"use client";

import { useState } from "react";
import { evaluateGelatoTemperature } from "@/lib/gelato";
import PropCutout from "./PropCutout";

const CRAFT_CHAPTERS = [
  {
    code: "01",
    metric: "22%",
    label: "SLOW OVERRUN",
    body: "Churned at low paddle speed so less than a quarter of the volume is air. Every spoonful pulls dense, satin-heavy, and holds its ribbon.",
  },
  {
    code: "02",
    metric: "48H",
    label: "COLD MATURATION",
    body: "Milk, roasted nut pastes, and whole-petal infusions rest two full nights at 4°C before touching the batch freezer so aromatics settle deep.",
  },
  {
    code: "03",
    metric: "−14°C",
    label: "SERVING TEMPERATURE",
    body: "Served four degrees warmer than supermarket ice cream so cold never numbs the palate and pistachio, rose, and dark cacao open immediately.",
  },
  {
    code: "04",
    metric: "0%",
    label: "SYNTHETIC GUMS",
    body: "Bound strictly with carob seed flour, farm yolk, and cold-pressed fruit pectin. No artificial dyes—the pastel colour comes solely from harvest.",
  },
] as const;

const TEMP_STOPS = [
  { value: -22, label: "−22°C DEEP FREEZE" },
  { value: -18, label: "−18°C GROCERY" },
  { value: -14, label: "−14°C GELATO LAB" },
  { value: -9, label: "−9°C SOFT MELT" },
] as const;

export default function CraftLedger() {
  const [tempC, setTempC] = useState(-14);
  const reading = evaluateGelatoTemperature(tempC);

  return (
    <section
      id="craft"
      className="section-craft"
      aria-labelledby="craft-heading"
    >
      <div className="gl-wrap craft-inner">
        <div className="craft-top">
          <div className="craft-manifesto">
            <div className="gl-eyebrow">INSIDE THE LAB</div>
            <h2 id="craft-heading" className="craft-display">
              SLOW-CHURNED AT −14°C. SERVED IN HAND-GLAZED CERAMIC.
            </h2>
            <p className="craft-lead">
              Every batch starts with whole Piedmont hazelnuts, Bronte
              pistachios, and seasonal orchard fruit weighed to the gram. No
              premades, no shortcuts, five rotating vessels on the counter at a
              time.
            </p>
          </div>

          <div className="craft-flatlay" aria-hidden="true">
            <div className="craft-flatlay-cone">
              <PropCutout propKey="cone" width={196} rotation={-12} />
            </div>
            <div className="craft-flatlay-rasp">
              <PropCutout propKey="rasp" width={118} rotation={8} />
            </div>
            <div className="craft-flatlay-blue">
              <PropCutout propKey="blue" width={154} rotation={-6} />
            </div>
          </div>
        </div>

        <div className="craft-ledger">
          {CRAFT_CHAPTERS.map((item) => (
            <article key={item.code} className="craft-item">
              <div className="craft-item-head">
                <span className="craft-code">{item.code}</span>
                <span className="craft-label">{item.label}</span>
              </div>
              <p className="craft-metric">{item.metric}</p>
              <p className="craft-body">{item.body}</p>
            </article>
          ))}
        </div>

        {/* Interactive Thermal Calibration Bench */}
        <div
          className={`thermal-lab thermal-zone-${reading.zone.toLowerCase()}`}
          aria-label="Interactive gelato serving temperature simulator"
        >
          <div className="thermal-head">
            <span className="thermal-kicker">
              THERMAL CALIBRATION · SCRUB TO COMPARE SERVING TEMPERATURE
            </span>
            <span className="thermal-badge">{reading.badge}</span>
          </div>

          <div className="thermal-body">
            <div className="thermal-dial-col">
              <div className="thermal-readout">
                <span className="thermal-temp">
                  {reading.tempC < 0 ? `−${Math.abs(reading.tempC)}°C` : `${reading.tempC}°C`}
                </span>
                <span className="thermal-crystal">{reading.crystalLabel}</span>
              </div>

              <label htmlFor="gelato-temp-range" className="sr-only">
                Gelato serving temperature in Celsius
              </label>
              <input
                id="gelato-temp-range"
                type="range"
                min={-22}
                max={-9}
                step={1}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="thermal-slider"
              />

              <div className="thermal-stops">
                {TEMP_STOPS.map((stop) => (
                  <button
                    key={stop.value}
                    type="button"
                    className={`thermal-stop-btn${tempC === stop.value ? " is-active" : ""}`}
                    onClick={() => setTempC(stop.value)}
                  >
                    {stop.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="thermal-metrics-col">
              <p className="thermal-headline">{reading.headline}</p>
              <p className="thermal-detail">{reading.detail}</p>

              <div className="thermal-bars">
                <div className="thermal-bar-row">
                  <div className="thermal-bar-meta">
                    <span>AROMATIC RELEASE</span>
                    <span>{reading.aromaPct}%</span>
                  </div>
                  <div className="thermal-track">
                    <div
                      className="thermal-fill"
                      style={{ width: `${reading.aromaPct}%` }}
                    />
                  </div>
                </div>

                <div className="thermal-bar-row">
                  <div className="thermal-bar-meta">
                    <span>SPOON RIBBON YIELD</span>
                    <span>{reading.scoopYieldPct}%</span>
                  </div>
                  <div className="thermal-track">
                    <div
                      className="thermal-fill"
                      style={{ width: `${reading.scoopYieldPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
