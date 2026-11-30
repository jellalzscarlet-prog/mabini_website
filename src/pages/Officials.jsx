
import { Link } from "react-router-dom";

const groups = [
  ["Municipal Mayor", "Mayor.jpg", "/mayor"],
  ["Municipal Vice Mayor", "ViceMayor.jpg", "/vice-mayor"],
  ["Municipal Employees", "mabini-seal.jpg"],
  ["Barangay Officials", "barangay.png"],
  ["SK Officials (Sangguniang Kabataan)", "SK.jpg"],
  ["Department of Education (DepEd) Officials", "deped.png"],
  ["Philippine National Police (PNP) Officials", "pnp.png"],
  ["MFS (Mabini Fire Station) Officials", "mbp.png"],
  ["Job Order (JO) Officials", "jo.jpg"],
];

export default function Officials() {
  return (
    <section className="section officials-page">
      <div className="section-heading">
        <p className="eyebrow green">LOCAL GOVERNMENT</p>
        <h2>Municipal Officials</h2>
        <p>
          Meet the officials serving the Municipality of Mabini, Pangasinan.
        </p>
      </div>

      {/* Mayor and Vice Mayor */}
      <div className="officials-leadership">
        {groups.slice(0, 2).map(([title, img, to]) => (
          <Link to={to} className="leadership-card" key={title}>
            <div className="leadership-image">
              <img src={`/images/${img}`} alt={title} />
            </div>

            <div className="leadership-info">
              <span>LOCAL GOVERNMENT</span>
              <h3>{title}</h3>
              <p>View official profile →</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Other government groups */}
      <div className="cards officials-grid">
        {groups.slice(2).map(([title, img]) => (
          <Link
            to={`/members?group=${encodeURIComponent(title)}`}
            className="card member-card officials-card"
            key={title}
          >
            <div className="officials-image-wrapper officials-logo-wrapper">
              <img
                className="officials-logo"
                src={`/images/${img}`}
                alt={title}
                loading="lazy"
              />
            </div>

            <div className="card-body officials-card-body">
              <h3>{title}</h3>
              <p>View members →</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
