
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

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

      const { data, error } = await supabase
        .from("officials")
        .select("*")
        .eq("group_name", group)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });

      if (!active) return;

      if (error) {
        setError(error.message);
        setRows([]);
      } else {
        setRows(data || []);
      }

      setLoading(false);
    }

    fetchMembers();

    return () => {
      active = false;
    };
  }, [group]);

  // Get unique organizational units from the database records.
  const organizationalUnits = [
    ...new Set(
      rows
        .map((member) => member.organizational_unit?.trim())
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Filter records based on the selected organizational unit.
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
                    filteredRows.length === 1 ? "Member" : "Members"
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
              onChange={(event) => setSelectedUnit(event.target.value)}
              disabled={loading || !!error || rows.length === 0}
            >
              <option value="All">All Organizational Units</option>

              {organizationalUnits.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Organizational Unit</th>
                <th>Position Title</th>
                <th>Name</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3">Loading members...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="3">
                    Unable to load members: {error}
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan="3">
                    No member records available yet.
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan="3">
                    No members found in this organizational unit.
                  </td>
                </tr>
              ) : (
                filteredRows.map((member) => (
                  <tr key={member.id}>
                    <td>
                      {member.organizational_unit || "—"}
                    </td>
                    <td>{member.position || "—"}</td>
                    <td>{member.name || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
