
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
    <section className="section">
      <div className="section-heading">
        <p className="eyebrow green">LOCAL GOVERNMENT</p>
        <h2>Municipal Officials</h2>
        <p>
          Meet the officials serving the Municipality of Mabini, Pangasinan.
        </p>
      </div>

      <div className="cards officials-grid">
        {groups.map(([title, img, customLink]) => {
          const to =
            customLink ||
            `/members?group=${encodeURIComponent(title)}`;

          return (
            <Link
              to={to}
              className="card member-card officials-card"
              key={title}
            >
              <div className="officials-image-wrapper">
                <img
                  className={
                    title.includes("Mayor") ? "" : "logo"
                  }
                  src={`/images/${img}`}
                  alt={title}
                />
              </div>

              <div className="card-body">
                <h3>{title}</h3>
                <p>
                  {title.includes("Mayor")
                    ? "View official profile →"
                    : "View members →"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
