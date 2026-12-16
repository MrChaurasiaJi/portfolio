import { useState, useEffect, useRef, useCallback } from "react";
import {
  SunIcon,
  MoonIcon,
  MenuIcon,
  CloseIcon,
  ArrowRightIcon,
} from "./Icons";

const NAV_LINKS = ["About", "Work", "Skills", "Certificates", "Contact"];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function NavBar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [capsule, setCapsule] = useState({ visible: false, x: 0, width: 0 });

  const toggleBtnRef = useRef(null);
  const drawerRef = useRef(null);
  const closeDrawerBtnRef = useRef(null);
  const navListRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 120) setActiveSection("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["top", "about", "work", "skills", "certificates", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id === "top" ? "" : entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;

    const drawerEl = drawerRef.current;
    const focusTimer = requestAnimationFrame(() => {
      closeDrawerBtnRef.current?.focus();
    });

    const closeAndRestore = () => {
      setOpen(false);
      requestAnimationFrame(() => toggleBtnRef.current?.focus());
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAndRestore();
        return;
      }

      if (e.key === "Tab" && drawerEl) {
        const focusables = Array.from(
          drawerEl.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!drawerEl.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const onResize = () => {
      if (window.innerWidth > 768) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const handleCloseDrawer = () => {
    setOpen(false);
    requestAnimationFrame(() => toggleBtnRef.current?.focus());
  };

  const moveCapsuleTo = useCallback((el) => {
    const listEl = navListRef.current;
    if (!listEl || !el) return;
    const listRect = listEl.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setCapsule({
      visible: true,
      x: elRect.left - listRect.left,
      width: elRect.width,
    });
  }, []);

  const hideCapsule = useCallback(() => {
    setCapsule((prev) => ({ ...prev, visible: false }));
  }, []);

  return (
    <header
      className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}
    >
      <div className="site-header-inner">
        <nav className="nav-pill" aria-label="Primary navigation">
          <a
            href="#top"
            className="nav-brand"
            aria-label="KC — Krashnkant Chaurasia home"
          >
            <span className="nav-brand-bracket">&lt;</span>
            <span>KC</span>
            <span className="nav-brand-bracket">/&gt;</span>
          </a>

          <ul
            ref={navListRef}
            className="nav-links"
            onMouseLeave={hideCapsule}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                hideCapsule();
              }
            }}
          >
            <li className="nav-capsule-item" aria-hidden="true">
              <span
                className={`nav-capsule ${capsule.visible ? "is-visible" : ""}`}
                style={{
                  width: `${capsule.width}px`,
                  transform: `translate3d(${capsule.x}px, -50%, 0)`,
                }}
              />
            </li>
            {NAV_LINKS.map((label) => {
              const id = label.toLowerCase();
              const isActive = activeSection === id;
              return (
                <li key={label}>
                  <a
                    href={`#${id}`}
                    onMouseEnter={(e) => moveCapsuleTo(e.currentTarget)}
                    onFocus={(e) => moveCapsuleTo(e.currentTarget)}
                    className={`nav-link ${isActive ? "nav-link-active" : ""}`}
                  >
                    <span className="nav-link-dot" aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label="Switch between dark and light theme"
              title={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
            >
              <span className="theme-toggle-icons" aria-hidden="true">
                <span
                  className={`theme-icon theme-icon--sun ${
                    theme === "dark" ? "is-active" : ""
                  }`}
                >
                  <SunIcon size={18} />
                </span>
                <span
                  className={`theme-icon theme-icon--moon ${
                    theme === "light" ? "is-active" : ""
                  }`}
                >
                  <MoonIcon size={18} />
                </span>
              </span>
            </button>

            <a href="#contact" className="nav-cta">
              <span className="nav-cta-arrow" aria-hidden="true">
                <ArrowRightIcon size={14} />
              </span>
              <span className="nav-cta-label">Let&apos;s talk</span>
            </a>

            <button
              ref={toggleBtnRef}
              type="button"
              className="nav-toggle"
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </nav>

        {open && (
          <>
            <div
              className="nav-drawer-backdrop"
              aria-hidden="true"
              onClick={handleCloseDrawer}
            />
            <div
              ref={drawerRef}
              id="mobile-nav-drawer"
              className="nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
              <div className="nav-drawer-head">
                <span className="nav-drawer-label">Navigation</span>
                <button
                  ref={closeDrawerBtnRef}
                  type="button"
                  className="nav-drawer-close"
                  aria-label="Close navigation menu"
                  onClick={handleCloseDrawer}
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className="nav-drawer-links">
                {NAV_LINKS.map((label) => {
                  const id = label.toLowerCase();
                  return (
                    <a
                      key={label}
                      href={`#${id}`}
                      className={`nav-drawer-link ${
                        activeSection === id ? "nav-drawer-link-active" : ""
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      {label}
                    </a>
                  );
                })}
              </div>
              <a
                href="#contact"
                className="nav-drawer-cta"
                onClick={() => setOpen(false)}
              >
                Let&apos;s talk
              </a>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
