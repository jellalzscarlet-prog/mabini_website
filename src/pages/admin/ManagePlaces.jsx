
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

const BUCKET = "place-images";

export default function ManagePlaces() {
  const [places, setPlaces] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [bestTime, setBestTime] = useState("");
  const [activities, setActivities] = useState("");

  const [imageMethod, setImageMethod] = useState("upload");
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPlaces();
  }, []);

  async function fetchPlaces() {
    setLoading(true);

    const { data, error } = await supabase
      .from("places")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setPlaces(data || []);
    }

    setLoading(false);
  }

  const filteredPlaces = places.filter((item) =>
    (item.title || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  function resetForm() {
    setTitle("");
    setDescription("");
    setLocation("");
    setBestTime("");
    setActivities("");

    setImageMethod("upload");
    setImageFile(null);
    setImageUrl("");

    setEditingId(null);

    const input = document.getElementById("place-image");

    if (input) input.value = "";
  }

  function editPlace(item) {
    setEditingId(item.id);

    setTitle(item.title || "");
    setDescription(item.description || "");
    setLocation(item.location || "");
    setBestTime(item.best_time || "");
    setActivities(item.activities || "");

    setImageMethod("url");
    setImageFile(null);
    setImageUrl(item.image_url || "");

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function uploadImage(file) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");

    const path = `${Date.now()}-${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    return {
      image_url: data.publicUrl,
      storage_path: path,
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setMessage("Please enter a place name.");
      return;
    }

    if (imageMethod === "upload" && !imageFile && !imageUrl) {
      setMessage("Please select a photo or enter an image URL.");
      return;
    }

    if (imageMethod === "url" && !imageUrl.trim()) {
      setMessage("Please enter the image URL.");
      return;
    }

    setSaving(true);
    setMessage("");

    let uploadedPath = null;

    try {
      let finalImageUrl = imageUrl || null;
      let finalStoragePath = null;

      if (imageMethod === "upload" && imageFile) {
        const uploaded = await uploadImage(imageFile);

        finalImageUrl = uploaded.image_url;
        finalStoragePath = uploaded.storage_path;
        uploadedPath = uploaded.storage_path;
      } else if (imageMethod === "url") {
        let parsed;

        try {
          parsed = new URL(imageUrl.trim());
        } catch {
          throw new Error("Please enter a valid image URL.");
        }

        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Only HTTP and HTTPS image URLs are allowed.");
        }

        finalImageUrl = imageUrl.trim();
      } else if (editingId !== null) {
        const existing = places.find((item) => item.id === editingId);

        finalImageUrl = existing?.image_url || null;
        finalStoragePath = existing?.storage_path || null;
      }

      const placeData = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        best_time: bestTime.trim(),
        activities: activities.trim(),
        image_url: finalImageUrl,
        storage_path: finalStoragePath,
      };

      let oldStoragePath = null;

      if (editingId !== null) {
        const existing = places.find((item) => item.id === editingId);

        oldStoragePath = existing?.storage_path || null;

        const { error } = await supabase
          .from("places")
          .update(placeData)
          .eq("id", editingId);

        if (error) throw error;

      } else {
        const { error } = await supabase
          .from("places")
          .insert([placeData]);

        if (error) throw error;
      }

      // Remove the old uploaded image only after a successful update.
      if (
        editingId !== null &&
        oldStoragePath &&
        oldStoragePath !== finalStoragePath
      ) {
        const { error } = await supabase.storage
          .from(BUCKET)
          .remove([oldStoragePath]);

        if (error) {
          console.error("Old image cleanup failed:", error.message);
        }
      }

      setMessage(
        editingId !== null
          ? "Featured place updated successfully!"
          : "Featured place added successfully!"
      );

      resetForm();
      await fetchPlaces();

    } catch (error) {
      // Clean up a newly uploaded image if the database save failed.
      if (uploadedPath) {
        await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);
      }

      setMessage("Error: " + error.message);

    } finally {
      setSaving(false);
    }
  }

  async function deletePlace(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this featured place?"
    );

    if (!confirmed) return;

    const item = places.find((place) => place.id === id);

    const { error } = await supabase
      .from("places")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Error deleting place: " + error.message);
      return;
    }

    if (item?.storage_path) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([item.storage_path]);

      if (storageError) {
        console.error("Image cleanup failed:", storageError.message);
      }
    }

    if (editingId === id) {
      resetForm();
    }

    setMessage("Featured place deleted successfully!");

    await fetchPlaces();
  }

  return (
    <main className="manage-page">

      {/* HEADER */}
      <header className="manage-header">
        <div>
          <h1>Featured Places</h1>
          <p>Manage tourist destinations and featured places in Mabini.</p>
        </div>

        <Link to="/admin/dashboard" className="back-button">
          Back to Dashboard
        </Link>
      </header>

      {/* ADD / EDIT FORM */}
      <section className="manage-form-section">
        <h2>
          {editingId !== null ? "Edit Featured Place" : "Add New Featured Place"}
        </h2>

        <form onSubmit={handleSubmit} className="manage-form">

          <label>Place Name</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter destination name"
            required
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a description about this destination"
            rows="5"
          />

          <label>Barangay / Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter barangay or location"
          />

          <label>Best Time to Visit</label>
          <input
            type="text"
            value={bestTime}
            onChange={(e) => setBestTime(e.target.value)}
            placeholder="Example: December to May"
          />

          <label>Activities</label>
          <textarea
            value={activities}
            onChange={(e) => setActivities(e.target.value)}
            placeholder="Example: Sightseeing, swimming, hiking..."
            rows="4"
          />

          <hr />

          <h3>Destination Cover Photo</h3>

          <p className="form-hint">
            This photo will appear on the Featured Places section of your homepage.
          </p>

          <div className="form-actions">
            <button
              type="button"
              className={imageMethod === "upload" ? "" : "cancel-button"}
              onClick={() => setImageMethod("upload")}
            >
              Upload Local Photo
            </button>

            <button
              type="button"
              className={imageMethod === "url" ? "" : "cancel-button"}
              onClick={() => setImageMethod("url")}
            >
              Use Image URL
            </button>
          </div>

          {imageMethod === "upload" ? (
            <>
              <label>Select Destination Photo</label>

              <input
                id="place-image"
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImageFile(e.target.files?.[0] || null)
                }
              />

              {imageFile && (
                <>
                  <p>{imageFile.name}</p>

                  <img
                    src={URL.createObjectURL(imageFile)}
                    alt="Place preview"
                    className="news-preview"
                  />
                </>
              )}
            </>
          ) : (
            <>
              <label>Image URL</label>

              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Place preview"
                  className="news-preview"
                />
              )}
            </>
          )}

          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Place"
                  : "Add Place"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className="manage-message">{message}</p>
        )}
      </section>

      {/* EXISTING PLACES */}
      <section className="officials-admin-list">

        <div className="officials-table-header">
          <div>
            <h2>Existing Featured Places</h2>
            <p>
              Showing {filteredPlaces.length} of {places.length} places
            </p>
          </div>
        </div>

        <div className="officials-table-filters">
          <input
            type="text"
            placeholder="Search destination name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading places...</p>
        ) : filteredPlaces.length === 0 ? (
          <p className="officials-empty">
            No featured places found.
          </p>
        ) : (
          <div className="officials-table-wrapper">
            <table className="officials-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Photo</th>
                  <th>Place Name</th>
                  <th>Location</th>
                  <th>Best Time</th>
                  <th>Activities</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPlaces.map((item) => (
                  <tr key={item.id}>

                    <td>{item.id}</td>

                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="official-table-image"
                        />
                      ) : (
                        <span className="no-official-image">
                          No Image
                        </span>
                      )}
                    </td>

                    <td className="official-table-name">
                      {item.title}
                    </td>

                    <td>{item.location || "—"}</td>

                    <td>{item.best_time || "—"}</td>

                    <td>{item.activities || "—"}</td>

                    <td>
                      <div className="official-table-actions">
                        <button
                          type="button"
                          onClick={() => editPlace(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deletePlace(item.id)}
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
