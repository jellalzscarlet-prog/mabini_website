import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import {
  defaultServices,
  iconOptions,
  normalizeService,
} from "../servicesData.jsx";
import "./ManageServices.css";

const emptyForm = {
  title: "",
  slug: "",
  short_description: "",
  icon: "others",
  office_name: "",
  acronym: "",
  about: "",
  services_offered: "",
  requirements: "",
  steps: "",
  head_name: "",
  head_title: "",
  hours: "Monday to Friday, 8:00 AM to 5:00 PM",
  phone: "",
  email: "",
  location: "",
  sort_order: 0,
  is_published: true,
};

const toLines = (list) => (Array.isArray(list) ? list.join("\n") : "");

const fromLines = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function makeSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ManageServices() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRecords();
  }, []);

  async function fetchRecords() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      setError(
        error.message +
          " (Run services.sql in the Supabase SQL editor if the table does not exist yet.)"
      );
    } else {
      setRecords((data || []).map(normalizeService));
    }

    setLoading(false);
  }

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleTitleChange(value) {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugEdited || editingId ? current.slug : makeSlug(value),
    }));
  }

  function resetForm() {
    setForm({
      ...emptyForm,
      sort_order: records.length + 1,
    });
    setEditingId(null);
    setSlugEdited(false);
    setMessage("");
    setError("");
  }

  function editRecord(record) {
    setEditingId(record.id);
    setSlugEdited(true);
    setForm({
      title: record.title || "",
      slug: record.slug || "",
      short_description: record.short_description || "",
      icon: record.icon || "others",
      office_name: record.office_name || "",
      acronym: record.acronym || "",
      about: record.about || "",
      services_offered: toLines(record.services_offered),
      requirements: toLines(record.requirements),
      steps: toLines(record.steps),
      head_name: record.head_name || "",
      head_title: record.head_title || "",
      hours: record.hours || "",
      phone: record.phone || "",
      email: record.email || "",
      location: record.location || "",
      sort_order: record.sort_order ?? 0,
      is_published: record.is_published !== false,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const title = form.title.trim();
      const slug = makeSlug(form.slug || title);

      if (!title) throw new Error("Please enter the service name.");
      if (!slug) throw new Error("Please enter a page address (slug).");

      if (
        form.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ) {
        throw new Error("Please enter a valid email address.");
      }

      const recordData = {
        title,
        slug,
        short_description: form.short_description.trim(),
        icon: form.icon,
        office_name: form.office_name.trim(),
        acronym: form.acronym.trim(),
        about: form.about.trim(),
        services_offered: fromLines(form.services_offered),
        requirements: fromLines(form.requirements),
        steps: fromLines(form.steps),
        head_name: form.head_name.trim(),
        head_title: form.head_title.trim(),
        hours: form.hours.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        location: form.location.trim(),
        sort_order: Number(form.sort_order) || 0,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      };

      const result = editingId
        ? await supabase.from("services").update(recordData).eq("id", editingId)
        : await supabase.from("services").insert([recordData]);

      if (result.error) {
        throw new Error(
          result.error.code === "23505"
            ? "That page address (slug) is already used. Please choose another."
            : result.error.message
        );
      }

      const wasEditing = Boolean(editingId);

      await fetchRecords();
      resetForm();
      setMessage(
        wasEditing
          ? "Service updated successfully."
          : "Service added successfully."
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }

    setLoading(false);
  }

  async function togglePublished(record) {
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("services")
      .update({ is_published: !record.is_published })
      .eq("id", record.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      record.is_published
        ? `"${record.title}" is now hidden from the website.`
        : `"${record.title}" is now visible on the website.`
    );
    await fetchRecords();
  }

  async function deleteRecord(record) {
    const confirmed = window.confirm(
      `Delete "${record.title}"? Its page will be removed from the website.`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("services")
      .delete()
      .eq("id", record.id);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Service deleted successfully.");

      if (editingId === record.id) resetForm();

      await fetchRecords();
    }

    setLoading(false);
  }

  async function addDefaults() {
    const confirmed = window.confirm(
      "Add the 8 default municipal services? Services that already exist will be kept."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("services")
      .upsert(defaultServices, { onConflict: "slug", ignoreDuplicates: true });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Default services added.");
      await fetchRecords();
    }

    setLoading(false);
  }

  const filteredRecords = records.filter((record) => {
    const search = searchTerm.toLowerCase();

    return (
      (record.title || "").toLowerCase().includes(search) ||
      (record.office_name || "").toLowerCase().includes(search)
    );
  });

  return (
    <main className="manage-page services-admin">
      <header className="manage-header">
        <div>
          <h1>Manage Municipal Services</h1>
          <p>
            Edit the service cards, service pages, and office information shown
            on the website.
          </p>
        </div>

        <Link to="/admin/dashboard" className="back-button">
          Back to Dashboard
        </Link>
      </header>

      <section className="manage-form-section">
        <h2>{editingId ? "Edit Service" : "Add New Service"}</h2>

        {message && <p className="admin-success">{message}</p>}
        {error && <p className="admin-error">{error}</p>}

        <form className="manage-form" onSubmit={handleSubmit}>
          <h3>Service Card</h3>

          <div className="services-form-row">
            <div className="services-field">
              <label htmlFor="svc-title">Service Name</label>
              <input
                id="svc-title"
                type="text"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Example: Health Services"
                required
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-slug">Page Address (slug)</label>
              <input
                id="svc-slug"
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setField("slug", e.target.value);
                }}
                placeholder="health-services"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-icon">Icon</label>
              <select
                id="svc-icon"
                value={form.icon}
                onChange={(e) => setField("icon", e.target.value)}
              >
                {iconOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="services-field">
              <label htmlFor="svc-order">Display Order</label>
              <input
                id="svc-order"
                type="number"
                min="0"
                value={form.sort_order}
                onChange={(e) => setField("sort_order", e.target.value)}
              />
            </div>
          </div>

          <label htmlFor="svc-short">Short Description (shown on the card)</label>
          <input
            id="svc-short"
            type="text"
            value={form.short_description}
            onChange={(e) => setField("short_description", e.target.value)}
            placeholder="One sentence about this service"
          />

          <hr />
          <h3>Office Name Card</h3>

          <div className="services-form-row">
            <div className="services-field">
              <label htmlFor="svc-office">Office Name</label>
              <input
                id="svc-office"
                type="text"
                value={form.office_name}
                onChange={(e) => setField("office_name", e.target.value)}
                placeholder="Municipal Health Office"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-acronym">Short Name (acronym)</label>
              <input
                id="svc-acronym"
                type="text"
                value={form.acronym}
                onChange={(e) => setField("acronym", e.target.value)}
                placeholder="MHO"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-head">Office Head</label>
              <input
                id="svc-head"
                type="text"
                value={form.head_name}
                onChange={(e) => setField("head_name", e.target.value)}
                placeholder="Full name"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-head-title">Head Position</label>
              <input
                id="svc-head-title"
                type="text"
                value={form.head_title}
                onChange={(e) => setField("head_title", e.target.value)}
                placeholder="Municipal Health Officer"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-hours">Office Hours</label>
              <input
                id="svc-hours"
                type="text"
                value={form.hours}
                onChange={(e) => setField("hours", e.target.value)}
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-phone">Contact Number</label>
              <input
                id="svc-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="09XX XXX XXXX"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-email">Email</label>
              <input
                id="svc-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="office@example.com"
              />
            </div>

            <div className="services-field">
              <label htmlFor="svc-location">Location</label>
              <input
                id="svc-location"
                type="text"
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                placeholder="Mabini Municipal Hall, Mabini, Pangasinan"
              />
            </div>
          </div>

          <hr />
          <h3>Page Content</h3>

          <label htmlFor="svc-about">About This Service</label>
          <textarea
            id="svc-about"
            value={form.about}
            onChange={(e) => setField("about", e.target.value)}
            placeholder="Describe what this office does."
          />

          <label htmlFor="svc-offered">Services Offered</label>
          <textarea
            id="svc-offered"
            value={form.services_offered}
            onChange={(e) => setField("services_offered", e.target.value)}
            placeholder="One service per line"
          />

          <label htmlFor="svc-req">Requirements</label>
          <textarea
            id="svc-req"
            value={form.requirements}
            onChange={(e) => setField("requirements", e.target.value)}
            placeholder="One requirement per line"
          />

          <label htmlFor="svc-steps">How to Avail (steps)</label>
          <textarea
            id="svc-steps"
            value={form.steps}
            onChange={(e) => setField("steps", e.target.value)}
            placeholder="One step per line, in order"
          />

          <p className="form-note">
            For the three lists above, type one item per line.
          </p>

          <label className="services-check">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setField("is_published", e.target.checked)}
            />
            Show this service on the website
          </label>

          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : editingId
                  ? "Update Service"
                  : "Add Service"}
            </button>

            {editingId && (
              <button type="button" className="cancel-button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="officials-admin-list">
        <div className="officials-table-header">
          <div>
            <h2>Existing Services</h2>
            <p>
              Showing {filteredRecords.length} of {records.length} services
            </p>
          </div>

          {records.length === 0 && !loading && (
            <button
              type="button"
              className="services-defaults-button"
              onClick={addDefaults}
            >
              Add Default Services
            </button>
          )}
        </div>

        <div className="officials-table-filters">
          <input
            type="text"
            placeholder="Search service or office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading && records.length === 0 ? (
          <p>Loading services...</p>
        ) : filteredRecords.length === 0 ? (
          <p className="officials-empty">
            No services found. Use “Add Default Services” to start with the 8
            municipal services.
          </p>
        ) : (
          <div className="officials-table-wrapper">
            <table className="officials-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Service</th>
                  <th>Office</th>
                  <th>Page</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.sort_order}</td>

                    <td className="official-table-name">{record.title}</td>

                    <td>
                      {record.office_name || "—"}
                      {record.acronym ? ` (${record.acronym})` : ""}
                    </td>

                    <td>
                      <a
                        href={`/services/${record.slug}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        /services/{record.slug}
                      </a>
                    </td>

                    <td>
                      <span
                        className={`services-badge ${
                          record.is_published ? "is-on" : "is-off"
                        }`}
                      >
                        {record.is_published ? "Visible" : "Hidden"}
                      </span>
                    </td>

                    <td>
                      <div className="official-table-actions">
                        <button type="button" onClick={() => editRecord(record)}>
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => togglePublished(record)}
                        >
                          {record.is_published ? "Hide" : "Show"}
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deleteRecord(record)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
