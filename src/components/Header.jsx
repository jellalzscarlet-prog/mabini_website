import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Header.css";

// `section` = a block on the home page, `path` = a separate page
const links = [
  { label: "Home", section: "home" },
  { label: "About", section: "about" },
  { label: "News", section: "news" },
  { label: "Places", section: "places" },
  { label: "Procurement", path: "/procurement" },
  { label: "Officials", path: "/officials" },
  { label: "Services", section: "services" },
  { label: "Contact", section: "contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [now, setNow] = useState(() => new Date());
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Live clock (Philippine time, so every visitor sees Mabini's time)
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  });

  const date = now.toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Highlight the home-page section currently on screen
  useEffect(() => {
    if (pathname !== "/") return;

    const sections = links
      .filter((l) => l.section)
      .map((l) => document.getElementById(l.section))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  const hrefFor = (item) => item.path ?? `/#${item.section}`;

  const isActive = (item) =>
    item.path
      ? pathname.startsWith(item.path)
      : pathname === "/" && activeSection === item.section;

  const goTo = (e, item) => {
    e.preventDefault();
    setOpen(false);

    if (item.path) {
      navigate(item.path);
      return;
    }

    // Already on the home page: scroll straight to the section
    if (pathname === "/") {
      document
        .getElementById(item.section)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Other page: go home; App.jsx scrolls to the hash after navigating
    navigate(`/#${item.section}`);
  };

  const contact = { section: "contact" };
  const home = { section: "home" };

  return (
    <header className="mabini-header">
      <div className="mabini-header__utility">
        <div className="mabini-header__utility-inner">
          <p>Official Website of the Municipality of Mabini · Pangasinan</p>
          <div className="mabini-header__utility-links">
            <a href="tel:09124106665">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path
                  d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              0912 410 6665
            </a>
            <a href="/#contact" onClick={(e) => goTo(e, contact)}>
              Contact
            </a>
          </div>
        </div>
      </div>

      <div className="mabini-header__main">
        <div className="mabini-header__main-inner">
          <a
            href="/#home"
            className="mabini-header__brand"
            aria-label="Mabini, Pangasinan – home"
            onClick={(e) => goTo(e, home)}
          >
            <img src="/images/mabini-seal.jpg" alt="" />
            <span>
              Mabini
              <small>Pangasinan</small>
            </span>
          </a>

          <button
            type="button"
            className="mabini-header__toggle"
            aria-expanded={open}
            aria-controls="mabini-header-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>

          <nav
            id="mabini-header-nav"
            className={`mabini-header__nav${open ? " is-open" : ""}`}
            aria-label="Main"
          >
            <ul>
              {links.map((item) => (
                <li key={item.label}>
                  <a
                    href={hrefFor(item)}
                    className={isActive(item) ? "is-active" : undefined}
                    aria-current={isActive(item) ? "page" : undefined}
                    onClick={(e) => goTo(e, item)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mabini-header__clock" role="timer" aria-label="Current time and date in the Philippines">
              <span className="mabini-header__time">{time}</span>
              <span className="mabini-header__date">{date}</span>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
