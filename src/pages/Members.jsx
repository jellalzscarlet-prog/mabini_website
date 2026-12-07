import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

const PAGE_SIZE = 1000;

export default function Members() {
  const [params] = useSearchParams();
  const group = params.get("group") || "Member List";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("All");

  useEffect(() => {
    let active = true;

    async function fetchMembers() {
      setLoading(true);
      setError("");
      setSelectedUnit("All");

      try {
        let allRows = [];
        let from = 0;

        while (true) {
          const { data, error: fetchError } = await supabase
            .from("officials")
            .select("*")
            .eq("group_name", group)
            .order("sort_order", { ascending: true })
            .order("id", { ascending: true })
            .range(from, from + PAGE_SIZE - 1);

          if (fetchError) throw fetchError;

          allRows = allRows.concat(data || []);

          if (!data || data.length < PAGE_SIZE) break;

          from += PAGE_SIZE;
        }

        if (active) setRows(allRows);
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || "Unable to load members.");
          setRows([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMembers();

    return () => {
      active = false;
    };
  }, [group]);

  const organizationalUnits = [
    ...new Set(
      rows
        .map((member) => member.organizational_unit?.trim())
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));

  const filteredRows =
    selectedUnit === "All"
      ? rows
      : rows.filter(
          (member) =>
            member.organizational_unit?.trim() === selectedUnit
        );

  return (
    <div className="members-page">
      <header className="members-header">
        <Link to="/officials" className="back-button">
          ← Back to Officials
        </Link>

        <h1>{group}</h1>
        <p>Municipality of Mabini, Pangasinan</p>
      </header>

      <main className="members-container">
        <div className="department-header">
          <h2>{group}</h2>
        </div>

        <div className="member-toolbar">
          <div className="member-toolbar__title">
            <h3>Member Records</h3>

            <span className="member-count">
              {loading
                ? "Loading..."
                : `${filteredRows.length} ${
                    filteredRows.length === 1
                      ? "Member"
                      : "Members"
                  }`}
            </span>
          </div>

          <div className="member-filter">
            <label htmlFor="organizational-unit">
              Organizational Unit
            </label>

            <select
              id="organizational-unit"
              value={selectedUnit}
              onChange={(event) =>
                setSelectedUnit(event.target.value)
              }
              disabled={loading || !!error || rows.length === 0}
            >
              <option value="All">
                All Organizational Units
              </option>

              {organizationalUnits.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="members-message">
            Loading members...
          </div>
        ) : error ? (
          <div className="members-message members-message--error">
            Unable to load members: {error}
          </div>
        ) : rows.length === 0 ? (
          <div className="members-message">
            No member records available yet.
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="members-message">
            No members found in this organizational unit.
          </div>
        ) : (
          <div className="members-card-grid">
            {filteredRows.map((member) => (
              <article
                className="member-profile-card"
                key={member.id}
              >
                <div className="member-profile-card__photo">
                  {member.image_url ? (
                    <img
                      src={member.image_url}
                      alt={member.name || "Official profile"}
                      loading="lazy"
                    />
                  ) : (
                    <div className="member-profile-card__placeholder">
                      No photo available
                    </div>
                  )}
                </div>

                <div className="member-profile-card__body">
                  {member.organizational_unit && (
                    <p className="member-profile-card__unit">
                      {member.organizational_unit}
                    </p>
                  )}

                  <h3>
                    {member.name || "Unnamed official"}
                  </h3>

                  <p className="member-profile-card__position">
                    {member.position || "Position not specified"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}