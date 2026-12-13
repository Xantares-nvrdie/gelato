"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartContext";

const NAV_LINKS = [
  { href: "#hero", index: "01", label: "Lazy-Susan Carousel" },
  { href: "#flavours", index: "02", label: "The Five Coupes" },
  { href: "#craft", index: "03", label: "Inside the Lab" },
  { href: "#tasting-box", index: "04", label: "Build a Tasting Box" },
  { href: "#parlour", index: "05", label: "Visit the Parlour" },
] as const;

export default function SiteChrome() {
  const {
    items,
    totalCount,
    subtotal,
    cartOpen,
    menuOpen,
    openCart,
    closeCart,
    openMenu,
    closeMenu,
    changeQuantity,
    clearCart,
  } = useCart();

  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("#hero");
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { threshold: [0.25, 0.55] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        closeCart();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMenu, closeCart]);

  const handleCheckout = () => {
    setOrderPlaced(true);
    clearCart();
  };

  const handleCloseCart = () => {
    setOrderPlaced(false);
    closeCart();
  };

  return (
    <>
      <button
        className={`nav-btn nav-menu${scrolledPastHero ? " nav-btn-solid" : ""}`}
        type="button"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        onClick={openMenu}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <button
        className={`nav-btn nav-cart${scrolledPastHero ? " nav-btn-solid" : ""}`}
        type="button"
        aria-label={`Cart (${totalCount} items)`}
        aria-expanded={cartOpen}
        onClick={openCart}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2" />
          <circle cx="9.5" cy="19.5" r="1.3" />
          <circle cx="17" cy="19.5" r="1.3" />
        </svg>
        {totalCount > 0 && <span className="nav-cart-badge">{totalCount}</span>}
      </button>

      {/* Subtle right-edge chapter rail (desktop) */}
      <nav
        className={`chapter-rail${scrolledPastHero ? " is-visible" : ""}`}
        aria-label="Page sections"
      >
        {NAV_LINKS.map((link) => {
          const isCurrent = activeSection === link.href;
          return (
            <a
              key={link.href}
              href={link.href}
              className={`chapter-rail-item${isCurrent ? " is-active" : ""}`}
              aria-label={`Jump to ${link.label}`}
              aria-current={isCurrent ? "location" : undefined}
            >
              <span className="chapter-rail-tick" aria-hidden="true" />
              <span className="chapter-rail-label">{link.index}</span>
            </a>
          );
        })}
      </nav>

      {/* Navigation Drawer */}
      <div
        className={`drawer-backdrop${menuOpen ? " is-open" : ""}`}
        onClick={closeMenu}
        aria-hidden={!menuOpen}
      />
      <aside
        className={`drawer drawer-left${menuOpen ? " is-open" : ""}`}
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
      >
        <div className="drawer-head">
          <span className="drawer-eyebrow">GELATO LAB · INDEX</span>
          <button
            type="button"
            className="drawer-close"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            CLOSE
          </button>
        </div>

        <nav className="drawer-nav">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="drawer-link"
              onClick={closeMenu}
            >
              <span className="drawer-link-num">{link.index}</span>
              <span className="drawer-link-title">{link.label}</span>
            </a>
          ))}
        </nav>

        <div className="drawer-foot">
          <p className="drawer-note">
            Small-batch artisan gelato churned daily at −14°C in Brera District,
            Via Solferino.
          </p>
        </div>
      </aside>

      {/* Cart Drawer */}
      <div
        className={`drawer-backdrop${cartOpen ? " is-open" : ""}`}
        onClick={handleCloseCart}
        aria-hidden={!cartOpen}
      />
      <aside
        className={`drawer drawer-right${cartOpen ? " is-open" : ""}`}
        aria-label="Shopping cart"
        aria-hidden={!cartOpen}
      >
        <div className="drawer-head">
          <span className="drawer-eyebrow">YOUR BOX · {totalCount}</span>
          <button
            type="button"
            className="drawer-close"
            onClick={handleCloseCart}
            aria-label="Close cart"
          >
            CLOSE
          </button>
        </div>

        <div className="cart-body">
          {orderPlaced ? (
            <div className="cart-state">
              <p className="cart-state-title">BOX RESERVED</p>
              <p className="cart-state-copy">
                Your insulated dry-ice parcel is queued for packing. This is a
                demo storefront, so no payment was charged.
              </p>
              <button
                type="button"
                className="gl-btn gl-btn-solid"
                onClick={handleCloseCart}
              >
                BACK TO GELATO LAB
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-state">
              <p className="cart-state-title">EMPTY COOLER</p>
              <p className="cart-state-copy">
                Pick a single 500 ml pint from the five coupes or assemble a
                custom 4-pint Marble Tasting Box.
              </p>
              <a
                href="#tasting-box"
                className="gl-btn gl-btn-outline"
                onClick={handleCloseCart}
              >
                BUILD A TASTING BOX
              </a>
            </div>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.key} className="cart-item">
                  <div
                    className="cart-thumb"
                    style={{ background: item.accentBg }}
                  >
                    <img
                      src={item.bowlUrl}
                      alt=""
                      crossOrigin="anonymous"
                      width={64}
                      height={64}
                    />
                  </div>
                  <div className="cart-item-info">
                    <p className="cart-item-title">{item.title}</p>
                    <p className="cart-item-sub">{item.subtitle}</p>
                    <div className="cart-item-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.key, -1)}
                          aria-label={`Remove one ${item.title}`}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.key, 1)}
                          aria-label={`Add one ${item.title}`}
                        >
                          +
                        </button>
                      </div>
                      <span className="cart-item-price">
                        ${item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div className="cart-foot">
            <div className="cart-summary-row">
              <span>INSULATED DRY-ICE PACKING</span>
              <span>INCLUDED</span>
            </div>
            <div className="cart-summary-total">
              <span>SUBTOTAL</span>
              <span>${subtotal}</span>
            </div>
            <button
              type="button"
              className="gl-btn gl-btn-solid cart-checkout-btn"
              onClick={handleCheckout}
            >
              RESERVE PARCEL · ${subtotal}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
