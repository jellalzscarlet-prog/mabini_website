import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import "./AdminDashboard.css";

const periods = [
  { value: "day", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
];

function getPeriodRange(period) {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  start.setHours(0, 0, 0, 0);

  if (period === "day") {
    end.setDate(start.getDate() + 1);
  } else if (period === "week") {
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    end.setTime(start.getTime());
    end.setDate(start.getDate() + 7);
  } else if (period === "month") {
    start.setDate(1);
    end.setFullYear(start.getFullYear(), start.getMonth() + 1, 1);
  } else if (period === "year") {
    start.setMonth(0, 1);
    end.setFullYear(start.getFullYear() + 1, 0, 1);
  }

  return { start: start.toISOString(), end: end.toISOString() };
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getErrorMessage(error) {
  if (!error) return "";

  return [
    error.message || "Unknown Supabase error",
    error.code ? `Code: ${error.code}` : "",
    error.details || "",
    error.hint ? `Hint: ${error.hint}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [period, setPeriod] = useState("day");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [statistics, setStatistics] = useState({
    newsTotal: 0,
    procurementTotal: 0,
    officialsTotal: 0,
    placesTotal: 0,
    newsPeriod: 0,
    procurementPeriod: 0,
    officialsPeriod: 0,
    placesPeriod: 0,
  });

  const [latestNews, setLatestNews] = useState([]);
  const [latestProcurement, setLatestProcurement] = useState([]);
  const [latestPlaces, setLatestPlaces] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [placesError, setPlacesError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      setLoading(true);
      setError("");
      setPlacesError("");

      const { start, end } = getPeriodRange(period);

      async function countRecords(table, usePeriod = false) {
        let query = supabase
          .from(table)
          .select("id", { count: "exact", head: true });

        if (usePeriod) {
          query = query.gte("created_at", start).lt("created_at", end);
        }

        return query;
      }

      try {
        // Core dashboard: News, Procurement, Officials
        const coreResults = await Promise.all([
          countRecords("news"),
          countRecords("procurement"),
          countRecords("officials"),
          countRecords("news", true),
          countRecords("procurement", true),
          countRecords("officials", true),
          supabase
            .from("news")
            .select("id, title, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("procurement")
            .select("id, title, category, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        const coreNames = [
          "News total",
          "Procurement total",
          "Officials total",
          "News analytics",
          "Procurement analytics",
          "Officials analytics",
          "Latest news",
          "Latest procurement",
        ];

        const coreFailure = coreResults.findIndex((result) => result.error);

        if (coreFailure !== -1) {
          throw new Error(
            `${coreNames[coreFailure]}: ${getErrorMessage(
              coreResults[coreFailure].error,
            )}`,
          );
        }

        const [
          newsTotal,
          procurementTotal,
          officialsTotal,
          newsPeriod,
          procurementPeriod,
          officialsPeriod,
          newsResult,
          procurementResult,
        ] = coreResults;

        if (!active) return;

        setStatistics((previous) => ({
          ...previous,
          newsTotal: newsTotal.count || 0,
          procurementTotal: procurementTotal.count || 0,
          officialsTotal: officialsTotal.count || 0,
          newsPeriod: newsPeriod.count || 0,
          procurementPeriod: procurementPeriod.count || 0,
          officialsPeriod: officialsPeriod.count || 0,
        }));

        setLatestNews(newsResult.data || []);
        setLatestProcurement(procurementResult.data || []);

        // Places are independent so their errors do not break the dashboard.
        const placeResults = await Promise.all([
          countRecords("places"),
          countRecords("places", true),
          supabase
            .from("places")
            .select("id, title, location, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);
        console.log("PLACES QUERY RESULTS:", placeResults);

        const placeNames = [
          "Places total",
          "Places analytics",
          "Latest places",
        ];

        const placeFailure = placeResults.findIndex((result) => result.error);

        if (placeFailure !== -1) {
          const message = `${placeNames[placeFailure]}: ${getErrorMessage(
            placeResults[placeFailure].error,
          )}`;

          console.error(
            "Places Supabase Error:",
            placeResults[placeFailure].error,
          );

          if (active) {
            setPlacesError(message);
            setStatistics((previous) => ({
              ...previous,
              placesTotal: 0,
              placesPeriod: 0,
            }));
            setLatestPlaces([]);
          }
        } else if (active) {
          const [placesTotal, placesPeriod, placesResult] = placeResults;

          setStatistics((previous) => ({
            ...previous,
            placesTotal: placesTotal.count || 0,
            placesPeriod: placesPeriod.count || 0,
          }));

          setLatestPlaces(placesResult.data || []);
        }
      } catch (err) {
        console.error("Dashboard Error:", err);

        if (active) {
          setError(err.message || "Unable to load dashboard information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [period, refreshKey]);

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      setLoggingOut(false);
      return;
    }

    navigate("/admin");
  }

  const selectedPeriod =
    periods.find((item) => item.value === period)?.label || "Today";

  const navigation = [
    { label: "Dashboard", path: "/admin/dashboard", icon: "▦" },
    { label: "News & Events", path: "/admin/news", icon: "▤" },
    { label: "Featured Places", path: "/admin/places", icon: "⌖" },
    { label: "Municipal Services", path: "/admin/services", icon: "✚" },
    { label: "Municipal Officials", path: "/admin/officials", icon: "♙" },
    { label: "Procurement & Bids", path: "/admin/procurement", icon: "▣" },
    { label: "Hero Video", path: "/admin/hero", icon: "▶" },
  ];

  return (
    <div className="cms-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="cms-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`cms-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="cms-sidebar-brand">
          <img
            src="/images/mabini-seal.jpg"
            alt="Municipality of Mabini Seal"
          />
          <div>
            <h2>Mabini CMS</h2>
            <p>Administration</p>
          </div>
          <button
            type="button"
            className="cms-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="cms-sidebar-label">MAIN MENU</div>

        <nav className="cms-sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                `cms-nav-link ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <span className="cms-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="cms-sidebar-bottom">
          <div className="cms-admin-profile">
            <div className="cms-admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Website Manager</span>
            </div>
          </div>

          <button
            type="button"
            className="cms-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span>↪</span>
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <button
            type="button"
            className="cms-menu-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            ☰
          </button>

          <div className="cms-topbar-title">
            <h1>Dashboard</h1>
            <p>Municipality of Mabini, Pangasinan</p>
          </div>

          <button
            className="dashboard-refresh"
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <main className="admin-content">
          <div className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">ADMINISTRATION PANEL</p>
              <h2>Welcome, Administrator!</h2>
              <p>
                Monitor your website content and manage municipal information
                from one place.
              </p>
            </div>
          </div>

          {error && (
            <div className="dashboard-error">
              <strong>Dashboard Error:</strong> {error}
            </div>
          )}

          {placesError && (
            <div className="dashboard-error">
              <strong>Featured Places Error:</strong> {placesError}
            </div>
          )}

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">WEBSITE CONTENT</p>
                <h2>Overall Statistics</h2>
              </div>
            </div>

            <div className="dashboard-stats-grid">
              {[
                [
                  "N",
                  "Total News & Events",
                  statistics.newsTotal,
                  "/admin/news",
                  "news-icon",
                ],
                [
                  "P",
                  "Total Procurement & Bids",
                  statistics.procurementTotal,
                  "/admin/procurement",
                  "procurement-icon",
                ],
                [
                  "O",
                  "Total Municipal Officials",
                  statistics.officialsTotal,
                  "/admin/officials",
                  "officials-icon",
                ],
                [
                  "⌖",
                  "Total Featured Places",
                  statistics.placesTotal,
                  "/admin/places",
                  "places-icon",
                ],
              ].map(([icon, label, total, path, style]) => (
                <div className="dashboard-stat-card" key={label}>
                  <div className={`stat-icon ${style}`}>{icon}</div>
                  <div>
                    <p>{label}</p>
                    <h3>{loading ? "..." : total}</h3>
                  </div>
                  <NavLink to={path}>Manage →</NavLink>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading analytics-heading">
              <div>
                <p className="dashboard-eyebrow">CONTENT ACTIVITY</p>
                <h2>Analytics Overview</h2>
                <p>Track how many records were added during a period.</p>
              </div>

              <div className="analytics-periods">
                {periods.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={period === item.value ? "active" : ""}
                    onClick={() => setPeriod(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="analytics-summary">
              New records added: <strong>{selectedPeriod}</strong>
            </div>

            <div className="analytics-grid">
              {[
                ["News & Events", statistics.newsPeriod],
                ["Procurement & Bids", statistics.procurementPeriod],
                ["Municipal Officials", statistics.officialsPeriod],
                ["Featured Places", statistics.placesPeriod],
              ].map(([label, total]) => (
                <div className="analytics-card" key={label}>
                  <p>{label}</p>
                  <h3>{loading ? "..." : total}</h3>
                  <span>New records</span>
                </div>
              ))}
            </div>

            <p className="analytics-note">
              Statistics are based on records' created_at dates. They do not
              represent website visitors or page views.
            </p>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">RECENT UPDATES</p>
                <h2>Latest Website Content</h2>
              </div>
            </div>

            <div className="dashboard-latest-grid">
              {[
                {
                  title: "Latest News & Events",
                  description: "Recently added announcements and events",
                  path: "/admin/news",
                  data: latestNews,
                  empty: "No news and events available yet.",
                  loading: "Loading news...",
                  icon: "N",
                  render: (item) => item.title || "Untitled News",
                  date: (item) => formatDate(item.created_at),
                },
                {
                  title: "Latest Procurement & Bids",
                  description: "Recently added procurement records",
                  path: "/admin/procurement",
                  data: latestProcurement,
                  empty: "No procurement records available yet.",
                  loading: "Loading procurement...",
                  icon: "P",
                  render: (item) => item.title || "Untitled Procurement",
                  date: (item) =>
                    `${item.category || "Procurement"} · ${formatDate(item.created_at)}`,
                },
                {
                  title: "Latest Featured Places",
                  description: "Recently added tourist destinations",
                  path: "/admin/places",
                  data: latestPlaces,
                  empty: "No featured places available yet.",
                  loading: "Loading featured places...",
                  icon: "⌖",
                  render: (item) => item.title || "Untitled Place",
                  date: (item) =>
                    `${item.location || "Location not specified"} · ${formatDate(item.created_at)}`,
                },
              ].map((section) => (
                <div className="dashboard-list-card" key={section.title}>
                  <div className="dashboard-list-heading">
                    <div>
                      <h3>{section.title}</h3>
                      <p>{section.description}</p>
                    </div>
                    <NavLink to={section.path}>View All →</NavLink>
                  </div>

                  {loading ? (
                    <p className="dashboard-empty">{section.loading}</p>
                  ) : section.data.length === 0 ? (
                    <p className="dashboard-empty">{section.empty}</p>
                  ) : (
                    <div className="dashboard-recent-list">
                      {section.data.map((item) => (
                        <div className="dashboard-recent-item" key={item.id}>
                          <div className="recent-item-icon">{section.icon}</div>
                          <div className="recent-item-info">
                            <h4>{section.render(item)}</h4>
                            <p>{section.date(item)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">CMS MANAGEMENT</p>
                <h2>Quick Access</h2>
                <p>Choose a section to manage your website.</p>
              </div>
            </div>

            <div className="admin-grid">
              {[
                [
                  "News & Events",
                  "Publish announcements, events, and photo galleries.",
                  "/admin/news",
                  "Manage News",
                ],
                [
                  "Featured Places",
                  "Manage tourist destinations, photos, locations, and activities.",
                  "/admin/places",
                  "Manage Places",
                ],
                [
                  "Municipal Services",
                  "Edit service pages, requirements, and office name cards.",
                  "/admin/services",
                  "Manage Services",
                ],
                [
                  "Municipal Officials",
                  "Update profiles, positions, and member records.",
                  "/admin/officials",
                  "Manage Officials",
                ],
                [
                  "Procurement & Bids",
                  "Manage bid openings, notices of award, and notices to proceed.",
                  "/admin/procurement",
                  "Manage Procurement",
                ],
                [
                  "Hero Video",
                  "Change the homepage hero video and still image.",
                  "/admin/hero",
                  "Manage Hero Video",
                ],
              ].map(([title, description, path, action]) => (
                <NavLink to={path} className="admin-card" key={path}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span>{action} →</span>
                </NavLink>
              ))}
            </div>
          </section>
        </main>

        <footer className="admin-dashboard-footer">
          <p>Municipality of Mabini, Pangasinan | Mabini CMS</p>
          <p>Administrative Management System</p>
        </footer>
      </div>
    </div>
  );
}
