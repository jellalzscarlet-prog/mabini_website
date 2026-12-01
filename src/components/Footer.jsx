import "./Footer.css";

const legalLinks = [
  ["Privacy Policy", "#"],
  ["Terms of Use", "#"],
  ["Accessibility Statement", "#"],
  ["Governance", "#"],
  ["Helpful Guides", "#"],
  ["Sitemap", "#"],
];

const hotlines = [
  ["MDRRMO (Smart)", "0939 247 0261"],
  ["MDRRMO (Globe)", "0927 510 1734"],
  ["LGU Info", "0961 197 0149"],
  ["Mabini BFP", "0917 189 2611"],
  ["Mabini Police Station", "0998 598 5102"],
];

const contacts = [
  ["📍", "Mabini Municipal Hall, Mabini, Pangasinan"],
  ["📞", "+63 (075) 600-0000"],
  ["✉️", "lgumabini117@gmail.com"],
];

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-col footer-brand">
          <div className="footer-brand__row">
            <img
              src="/images/mabini-seal.jpg"
              alt="Mabini seal"
              className="footer-brand__logo"
            />
            <div>
              <p className="footer-brand__name">Mabini</p>
              <p className="footer-brand__sub">Government Portal</p>
            </div>
          </div>
          <p className="footer-brand__desc">
            Official website of the Municipal Government of Mabini, providing
            transparent access to government services, information, and
            resources for all citizens.
          </p>
        </div>
        
        {/* Emergency Hotlines */}
        <div className="footer-col">
          <h4>Emergency Hotlines</h4>
          <ul className="footer-hotlines">
            {hotlines.map(([label, num]) => (
              <li key={num}>
                <a href={`tel:${num.replaceAll(" ", "")}`}>
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <path
                      d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {label}: {num}
                </a>
              </li>
            ))}
            <li>
              <a href="mailto:mabinimdrrmo20@gmail.com">
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path
                    d="M3 6h18v12H3z M3 7l9 6 9-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
                MDRRMO: mabinimdrrmo20@gmail.com
              </a>
            </li>
          </ul>
        </div>


{/* Contact Us */}
<div className="footer-col">
  <h4>Contact Us</h4>
  <ul className="footer-contact">
    {contacts.map(([icon, text]) => (
      <li key={text}>
        <span>{icon}</span>

        {icon === "📞" ? (
          <a href={`tel:${text.replace(/[^+\d]/g, "")}`}>
            {text}
          </a>
        ) : icon === "✉️" ? (
          <a href={`mailto:${text}`}>
            {text}
          </a>
        ) : (
          <span>{text}</span>
        )}
      </li>
    ))}
  </ul>
</div>
      </div>

      <div className="footer-bottom">
        <div>
          <p>© 2026 Municipality of Mabini, Pangasinan. All rights reserved.</p>
          <p className="footer-wcag">
            This website is committed to accessibility and complies with WCAG
            2.1 Level AA standards.
          </p>
        </div>
      </div>
    </footer>
  );
}