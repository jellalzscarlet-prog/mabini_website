import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "./Procurement.css";

// `category` must match the "category" value saved in the procurement table
const TABS = [
  {
    key: "bid-opening",
    label: "Bid Opening",
    category: "Bid Opening",
    description: "Schedules and results of bid openings.",
  },
  {
    key: "notice-of-award",
    label: "Notice of Award",
    category: "Notice of Award",
    description: "Projects awarded to winning bidders.",
  },
  {
    key: "notice-to-proceed",
    label: "Notice to Proceed",
    category: "Notice to Proceed",
    description: "Projects cleared to start work.",
  },
];

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Procurement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");

  // The open tab lives in the URL (?tab=notice-of-award) so it can be shared
  const activeTab =
    TABS.find((tab) => tab.key === searchParams.get("tab")) || TABS[0];

  useEffect(() => {
    let active = true;

    async function fetchRecords() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("procurement")
        .select("*")
        .in(
          "category",
          TABS.map((tab) => tab.category)
        )
        .order("project_date", { ascending: false });

      if (!active) return;

      if (error) {
        setError(error.message);
        setRecords([]);
      } else {
        setRecords(data || []);
      }

      setLoading(false);
    }

    fetchRecords();

    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const result = {};
    TABS.forEach((tab) => {
      result[tab.key] = records.filter(
        (record) => record.category === tab.category
      ).length;
    });
    return result;
  }, [records]);

  const tabRecords = useMemo(
    () => records.filter((record) => record.category === activeTab.category),
    [records, activeTab]
  );

  const years = useMemo(() => {
    const set = new Set(
      tabRecords
        .map((record) => record.project_date?.slice(0, 4))
        .filter(Boolean)
    );
    return [...set].sort((a, b) => b - a);
  }, [tabRecords]);

  const visible = tabRecords.filter((record) => {
    const matchesText = (record.title || "")
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesYear =
      year === "all" || record.project_date?.startsWith(year);
    return matchesText && matchesYear;
  });

  function selectTab(key) {
    setSearchParams({ tab: key }, { replace: true });
    setQuery("");
    setYear("all");
  }

  return (
    <section className="section procurement-page">
      <div className="section-heading">
        <p className="eyebrow green">TRANSPARENCY &amp; ACCOUNTABILITY</p>
        <h2>Procurement and Bids</h2>
        <p>
          Public procurement records of the Municipality of Mabini, Pangasinan.
        </p>
      </div>

      <div className="procurement-card">
        <div className="procurement-tabs" role="tablist" aria-label="Procurement records">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`tab-${tab.key}`}
              aria-selected={tab.key === activeTab.key}
              aria-controls="procurement-panel"
              className={tab.key === activeTab.key ? "is-active" : ""}
              onClick={() => selectTab(tab.key)}
            >
              {tab.label}
              <span className="procurement-tabs__count">
                {loading ? "…" : counts[tab.key]}
              </span>
            </button>
          ))}
        </div>

        <div
          id="procurement-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab.key}`}
          className="procurement-panel"
        >
          <p className="procurement-panel__description">
            {activeTab.description}
          </p>

          <div className="procurement-filters">
            <label className="procurement-search">
              <span className="sr-only">Search project name</span>
              <input
                type="search"
                placeholder="Search project name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <label className="procurement-year">
              <span className="sr-only">Filter by year</span>
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="all">All years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            {!loading && !error && (
              <p className="procurement-result-count">
                Showing {visible.length} of {tabRecords.length}
              </p>
            )}
          </div>

          <div className="procurement-table-wrapper">
            {loading ? (
              <p className="procurement-message">Loading records...</p>
            ) : error ? (
              <p className="procurement-message">
                Unable to load records: {error}
              </p>
            ) : tabRecords.length === 0 ? (
              <p className="procurement-message">
                No records available yet.
              </p>
            ) : visible.length === 0 ? (
              <p className="procurement-message">
                No records match your search.
              </p>
            ) : (
              <table className="procurement-table">
                <thead>
                  <tr>
                    <th>Name of Project</th>
                    <th>PDF File</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {visible.map((record) => (
                    <tr key={record.id}>
                      <td data-label="Project">{record.title}</td>

                      <td data-label="PDF File">
                        {record.document_url ? (
                          <a
                            href={record.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="procurement-pdf-link"
                          >
                            View PDF
                          </a>
                        ) : (
                          "No PDF available"
                        )}
                      </td>

                      <td data-label="Date">
                        {formatDate(record.project_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
