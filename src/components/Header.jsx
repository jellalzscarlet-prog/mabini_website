
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Header.css";

const CONTACT_EMAIL = "lgumabini117@gmail.com";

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

  // Philippine live clock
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

  // Detect active homepage section and footer Contact area
  useEffect(() => {
    if (pathname !== "/") return;

    const sections = links
      .filter((item) => item.section && item.section !== "contact")
      .map((item) => document.getElementById(item.section))
      .filter(Boolean);

    const isAtPageBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 80;

    const checkContact = () => {
      if (isAtPageBottom()) {
        setActiveSection("contact");
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (isAtPageBottom()) {
          setActiveSection("contact");
          return;
        }

        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -55% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));

    window.addEventListener("scroll", checkContact, { passive: true });
    checkContact();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkContact);
    };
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

    if (pathname === "/") {
      document
        .getElementById(item.section)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

      if (item.section === "contact") {
        setActiveSection("contact");
      }

      return;
    }

    navigate(`/#${item.section}`);
  };

  const home = { section: "home" };

  return (
    <header className="mabini-header">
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
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">
              {open ? "Close menu" : "Open menu"}
            </span>

            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              aria-hidden="true"
            >
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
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

            <div
              className="mabini-header__clock"
              role="timer"
              aria-label="Current time and date in the Philippines"
            >
              <span className="mabini-header__time">{time}</span>
              <span className="mabini-header__date">{date}</span>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
