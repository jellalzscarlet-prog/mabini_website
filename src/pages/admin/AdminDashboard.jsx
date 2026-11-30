
import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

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

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [period, setPeriod] = useState("day");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [statistics, setStatistics] = useState({
    newsTotal: 0,
    procurementTotal: 0,
    officialsTotal: 0,
    newsPeriod: 0,
    procurementPeriod: 0,
    officialsPeriod: 0,
  });

  const [latestNews, setLatestNews] = useState([]);
  const [latestProcurement, setLatestProcurement] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      setLoading(true);
      setError("");

      const { start, end } = getPeriodRange(period);

      try {
        const countRecords = async (table, usePeriod = false) => {
          let query = supabase
            .from(table)
            .select("id", { count: "exact", head: true });

          if (usePeriod) {
            query = query
              .gte("created_at", start)
              .lt("created_at", end);
          }

          return query;
        };

        const [
          newsTotal,
          procurementTotal,
          officialsTotal,
          newsPeriod,
          procurementPeriod,
          officialsPeriod,
          newsResult,
          procurementResult,
        ] = await Promise.all([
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

        const results = [
          newsTotal,
          procurementTotal,
          officialsTotal,
          newsPeriod,
          procurementPeriod,
          officialsPeriod,
          newsResult,
          procurementResult,
        ];

        const failedResult = results.find((result) => result.error);

        if (failedResult) throw failedResult.error;

        if (!active) return;

        setStatistics({
          newsTotal: newsTotal.count || 0,
          procurementTotal: procurementTotal.count || 0,
          officialsTotal: officialsTotal.count || 0,
          newsPeriod: newsPeriod.count || 0,
          procurementPeriod: procurementPeriod.count || 0,
          officialsPeriod: officialsPeriod.count || 0,
        });

        setLatestNews(newsResult.data || []);
        setLatestProcurement(procurementResult.data || []);
      } catch (err) {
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
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: "▦",
    },
    {
      label: "News & Events",
      path: "/admin/news",
      icon: "▤",
    },
    {
      label: "Municipal Officials",
      path: "/admin/officials",
      icon: "♙",
    },
    {
      label: "Procurement & Bids",
      path: "/admin/procurement",
      icon: "▣",
    },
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
            type="button"
            className="dashboard-refresh"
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
                Monitor your website content and manage municipal
                information from one place.
              </p>
            </div>
          </div>

          {error && (
            <div className="dashboard-error">
              <strong>Dashboard Error:</strong> {error}
            </div>
          )}

          {/* OVERALL STATISTICS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">WEBSITE CONTENT</p>
                <h2>Overall Statistics</h2>
              </div>
            </div>

            <div className="dashboard-stats-grid">
              <div className="dashboard-stat-card">
                <div className="stat-icon news-icon">N</div>
                <div>
                  <p>Total News & Events</p>
                  <h3>{loading ? "..." : statistics.newsTotal}</h3>
                </div>
                <NavLink to="/admin/news">Manage →</NavLink>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-icon procurement-icon">P</div>
                <div>
                  <p>Total Procurement & Bids</p>
                  <h3>
                    {loading ? "..." : statistics.procurementTotal}
                  </h3>
                </div>
                <NavLink to="/admin/procurement">Manage →</NavLink>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-icon officials-icon">O</div>
                <div>
                  <p>Total Municipal Officials</p>
                  <h3>
                    {loading ? "..." : statistics.officialsTotal}
                  </h3>
                </div>
                <NavLink to="/admin/officials">Manage →</NavLink>
              </div>
            </div>
          </section>

          {/* ANALYTICS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading analytics-heading">
              <div>
                <p className="dashboard-eyebrow">CONTENT ACTIVITY</p>
                <h2>Analytics Overview</h2>
                <p>
                  Track how many records were added during a period.
                </p>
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
              <div className="analytics-card">
                <p>News & Events</p>
                <h3>{loading ? "..." : statistics.newsPeriod}</h3>
                <span>New records</span>
              </div>

              <div className="analytics-card">
                <p>Procurement & Bids</p>
                <h3>
                  {loading ? "..." : statistics.procurementPeriod}
                </h3>
                <span>New records</span>
              </div>

              <div className="analytics-card">
                <p>Municipal Officials</p>
                <h3>
                  {loading ? "..." : statistics.officialsPeriod}
                </h3>
                <span>New records</span>
              </div>
            </div>

            <p className="analytics-note">
              Statistics are based on records' created_at dates.
              They do not represent website visitors or page views.
            </p>
          </section>

          {/* LATEST CONTENT */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">RECENT UPDATES</p>
                <h2>Latest Website Content</h2>
              </div>
            </div>

            <div className="dashboard-latest-grid">
              <div className="dashboard-list-card">
                <div className="dashboard-list-heading">
                  <div>
                    <h3>Latest News & Events</h3>
                    <p>Recently added announcements and events</p>
                  </div>
                  <NavLink to="/admin/news">View All →</NavLink>
                </div>

                {loading ? (
                  <p className="dashboard-empty">Loading news...</p>
                ) : latestNews.length === 0 ? (
                  <p className="dashboard-empty">
                    No news and events available yet.
                  </p>
                ) : (
                  <div className="dashboard-recent-list">
                    {latestNews.map((item) => (
                      <div className="dashboard-recent-item" key={item.id}>
                        <div className="recent-item-icon">N</div>
                        <div className="recent-item-info">
                          <h4>{item.title || "Untitled News"}</h4>
                          <p>{formatDate(item.created_at)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="dashboard-list-card">
                <div className="dashboard-list-heading">
                  <div>
                    <h3>Latest Procurement & Bids</h3>
                    <p>Recently added procurement records</p>
                  </div>
                  <NavLink to="/admin/procurement">View All →</NavLink>
                </div>

                {loading ? (
                  <p className="dashboard-empty">
                    Loading procurement...
                  </p>
                ) : latestProcurement.length === 0 ? (
                  <p className="dashboard-empty">
                    No procurement records available yet.
                  </p>
                ) : (
                  <div className="dashboard-recent-list">
                    {latestProcurement.map((item) => (
                      <div
                        className="dashboard-recent-item"
                        key={item.id}
                      >
                        <div className="recent-item-icon procurement-recent-icon">
                          P
                        </div>
                        <div className="recent-item-info">
                          <h4>{item.title || "Untitled Procurement"}</h4>
                          <p>
                            {item.category || "Procurement"} ·{" "}
                            {formatDate(item.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">CMS MANAGEMENT</p>
                <h2>Quick Access</h2>
                <p>Choose a section to manage your website.</p>
              </div>
            </div>

            <div className="admin-grid">
              <NavLink to="/admin/news" className="admin-card">
                <h3>News & Events</h3>
                <p>Publish announcements, events, and photo galleries.</p>
                <span>Manage News →</span>
              </NavLink>

              <NavLink to="/admin/officials" className="admin-card">
                <h3>Municipal Officials</h3>
                <p>Update profiles, positions, and member records.</p>
                <span>Manage Officials →</span>
              </NavLink>

              <NavLink to="/admin/procurement" className="admin-card">
                <h3>Procurement & Bids</h3>
                <p>Manage procurement plans, awards, and bid records.</p>
                <span>Manage Procurement →</span>
              </NavLink>
            </div>
          </section>
        </main>

        <footer className="admin-dashboard-footer">
          <p>
            Municipality of Mabini, Pangasinan | Mabini CMS
          </p>
          <p>Administrative Management System</p>
        </footer>
      </div>
    </div>
  );
}
