"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { RING_IMAGE_URL } from "@/lib/gelato";
import PropCutout from "./PropCutout";
import { useCart } from "./CartContext";

const SCHEDULE = [
  { time: "12:00", title: "FIRST CHURN", detail: "Five ceramic bowls pulled fresh from the batch freezer." },
  { time: "16:30", title: "AFTERNOON FLIGHT", detail: "Three mini coupes served on chilled marble with gold spoons." },
  { time: "20:00", title: "ESPRESSO AFFOGATO", detail: "Dark Choc & Hazelnut drowned in single-origin ristretto." },
] as const;

export default function ParlourFooter() {
  const { openCart } = useCart();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "subscribed">("idle");
  const footerTopRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const containerEl = footerTopRef.current;
    const wordmarkEl = wordmarkRef.current;
    if (!containerEl || !wordmarkEl) return;

    const fitWordmark = () => {
      const targetWidth = containerEl.getBoundingClientRect().width;
      if (targetWidth <= 0) return;
      wordmarkEl.style.fontSize = "100px";
      const measured = wordmarkEl.getBoundingClientRect().width;
      if (measured > 0) {
        const fitted = (100 * targetWidth) / measured;
        wordmarkEl.style.fontSize = `${fitted}px`;
      }
    };

    const observer = new ResizeObserver(fitWordmark);
    observer.observe(containerEl);

    document.fonts?.ready.then(fitWordmark);
    document.fonts?.addEventListener?.("loadingdone", fitWordmark);
    fitWordmark();

    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", fitWordmark);
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      setStatus("error");
      return;
    }
    setStatus("subscribed");
    setEmail("");
  };

  return (
    <>
      <section
        id="parlour"
        className="section-parlour"
        aria-labelledby="parlour-heading"
      >
        <div className="section-waves" aria-hidden="true" />

        <div className="gl-wrap parlour-inner">
          <div className="parlour-grid">
            <div className="parlour-info">
              <div className="gl-eyebrow">BRERA DISTRICT</div>
              <h2 id="parlour-heading" className="gl-h2">
                THE PARLOUR
              </h2>

              <div className="parlour-facts">
                <div className="parlour-fact">
                  <span className="parlour-fact-label">ADDRESS</span>
                  <p className="parlour-fact-value">
                    Via Solferino, Brera District
                  </p>
                </div>

                <div className="parlour-fact">
                  <span className="parlour-fact-label">HOURS</span>
                  <p className="parlour-fact-value">
                    Tue – Thu 13:00 – 22:00
                    <br />
                    Fri – Sun 12:00 – 23:30
                    <br />
                    Mon Closed for Maturation
                  </p>
                </div>

                <div className="parlour-fact">
                  <span className="parlour-fact-label">DIRECT DESK</span>
                  <p className="parlour-fact-value">hello@gelatolab.example</p>
                </div>
              </div>

              <form
                className="parlour-form"
                onSubmit={handleSubmit}
                noValidate
                aria-label="Seasonal flavour drops newsletter"
              >
                <label htmlFor="drop-email" className="parlour-form-label">
                  SEASONAL HARVEST DROPS
                </label>
                <div className="parlour-form-row">
                  <input
                    id="drop-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    placeholder="email@example.com"
                    className="parlour-input"
                    autoComplete="email"
                  />
                  <button type="submit" className="gl-btn gl-btn-espresso">
                    JOIN LIST
                  </button>
                </div>
                {status === "error" && (
                  <p className="parlour-form-msg" role="alert">
                    Enter a valid email address to receive batch alerts.
                  </p>
                )}
                {status === "subscribed" && (
                  <p className="parlour-form-msg" role="status">
                    You are on the list for the next five-flavour rotation.
                  </p>
                )}
              </form>
            </div>

            <div className="parlour-counter">
              <div className="parlour-counter-art" aria-hidden="true">
                <div
                  className="parlour-marble-arc"
                  style={{ backgroundImage: `url("${RING_IMAGE_URL}")` }}
                />
                <div className="parlour-spoon-left">
                  <PropCutout propKey="spoonL" width={150} rotation={-8} />
                </div>
                <div className="parlour-spoon-right">
                  <PropCutout propKey="spoonR" width={150} rotation={8} />
                </div>
              </div>

              <div className="parlour-schedule">
                <p className="parlour-schedule-title">DAILY COUNTER RHYTHM</p>
                <ul className="parlour-schedule-list">
                  {SCHEDULE.map((slot) => (
                    <li key={slot.time} className="parlour-schedule-item">
                      <span className="parlour-time">{slot.time}</span>
                      <div>
                        <p className="parlour-slot-title">{slot.title}</p>
                        <p className="parlour-slot-detail">{slot.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer" aria-label="Gelato Lab footer">
        <div className="gl-wrap footer-inner">
          <div className="footer-top" ref={footerTopRef}>
            <div className="footer-links">
              <a href="#hero">TOP</a>
              <a href="#flavours">FLAVOURS</a>
              <a href="#craft">THE CRAFT</a>
              <a href="#tasting-box">TASTING BOX</a>
              <a href="#parlour">PARLOUR</a>
              <button type="button" onClick={openCart}>
                OPEN CART
              </button>
            </div>
            <p className="footer-colophon">
              Small-batch artisan gelato · Brera District · hello@gelatolab.example
            </p>
          </div>

          <div className="footer-wordmark-wrap" aria-hidden="true">
            <div className="footer-wordmark" ref={wordmarkRef}>
              GELATO LAB
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
