
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

const BUCKET = "place-images";

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function isValidGoogleMapsUrl(value) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      (
        url.hostname === "google.com" ||
        url.hostname.endsWith(".google.com") ||
        url.hostname === "maps.app.goo.gl" ||
        url.hostname === "goo.gl"
      )
    );
  } catch {
    return false;
  }
}

function getStoragePathFromUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      url.pathname.slice(index + marker.length),
    );
  } catch {
    return null;
  }
}

function normalizeGallery(gallery) {
  if (Array.isArray(gallery)) return gallery.filter(Boolean);

  if (typeof gallery === "string" && gallery.trim()) {
    try {
      const parsed = JSON.parse(gallery);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return gallery.split(",").map((item) => item.trim()).filter(Boolean);
    }
  }

  return [];
}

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

  const [galleryFiles, setGalleryFiles] = useState([]);
  const [existingGallery, setExistingGallery] = useState([]);

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  const [accessibility, setAccessibility] = useState("");
  const [visitorReminders, setVisitorReminders] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPlaces();
  }, []);

  async function getAuthenticatedUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      throw new Error("Unable to verify login: " + error.message);
    }

    if (!user) {
      throw new Error("Please log in before managing featured places.");
    }

    return user;
  }

  async function fetchPlaces() {
    setLoading(true);

    const { data, error } = await supabase
      .from("places")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch places error:", error);
      setMessage("Unable to load places: " + error.message);
    } else {
      setPlaces(data || []);
    }

    setLoading(false);
  }

  const filteredPlaces = places.filter((item) =>
    (item.title || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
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

    setGalleryFiles([]);
    setExistingGallery([]);

    setLatitude("");
    setLongitude("");
    setGoogleMapsUrl("");

    setAccessibility("");
    setVisitorReminders("");

    setEditingId(null);
    setMessage("");

    const coverInput = document.getElementById("place-image");
    const galleryInput = document.getElementById("place-gallery");

    if (coverInput) coverInput.value = "";
    if (galleryInput) galleryInput.value = "";
  }

  function editPlace(item) {
    setEditingId(item.id);

    setTitle(item.title || "");
    setDescription(item.description || "");
    setLocation(item.location || "");
    setBestTime(item.best_time || "");
    setActivities(item.activities || "");

    // Preserve the existing cover image when editing.
    setImageMethod("url");
    setImageFile(null);
    setImageUrl(item.image_url || "");

    setExistingGallery(normalizeGallery(item.gallery));
    setGalleryFiles([]);

    setLatitude(
      item.latitude !== null && item.latitude !== undefined
        ? String(item.latitude)
        : "",
    );

    setLongitude(
      item.longitude !== null && item.longitude !== undefined
        ? String(item.longitude)
        : "",
    );

    setGoogleMapsUrl(item.google_maps_url || "");
    setAccessibility(item.accessibility || "");
    setVisitorReminders(item.visitor_reminders || "");

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function uploadImage(file) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");

    const uniqueId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const path = `${Date.now()}-${uniqueId}-${safeName}`;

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

  async function uploadGallery(files, uploadedPaths) {
    const urls = [];

    for (const file of files) {
      const uploaded = await uploadImage(file);

      uploadedPaths.push(uploaded.storage_path);
      urls.push(uploaded.image_url);
    }

    return urls;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setMessage("");

    try {
      await getAuthenticatedUser();
    } catch (error) {
      setMessage(error.message);
      return;
    }

    if (!title.trim()) {
      setMessage("Please enter a place name.");
      return;
    }

    const existing = places.find((item) => item.id === editingId);

    if (
      imageMethod === "upload" &&
      !imageFile &&
      !existing?.image_url
    ) {
      setMessage("Please select a cover photo.");
      return;
    }

    if (imageMethod === "url" && !imageUrl.trim()) {
      setMessage("Please enter the cover photo URL.");
      return;
    }

    if (
      imageMethod === "url" &&
      !isValidHttpUrl(imageUrl.trim())
    ) {
      setMessage("Please enter a valid HTTP or HTTPS image URL.");
      return;
    }

    if (!isValidGoogleMapsUrl(googleMapsUrl)) {
      setMessage("Please enter a valid Google Maps URL.");
      return;
    }

    const lat = latitude.trim() === "" ? null : Number(latitude);
    const lng = longitude.trim() === "" ? null : Number(longitude);

    if (
      (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
      (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))
    ) {
      setMessage("Please enter valid latitude and longitude values.");
      return;
    }

    if ((lat === null) !== (lng === null)) {
      setMessage(
        "Please enter both latitude and longitude, or leave both empty.",
      );
      return;
    }

    setSaving(true);

    const newlyUploadedPaths = [];

    try {
      let finalImageUrl = existing?.image_url || null;
      let finalStoragePath = existing?.storage_path || null;

      // COVER PHOTO
      if (imageMethod === "upload" && imageFile) {
        const uploaded = await uploadImage(imageFile);

        newlyUploadedPaths.push(uploaded.storage_path);

        finalImageUrl = uploaded.image_url;
        finalStoragePath = uploaded.storage_path;
      } else if (imageMethod === "url") {
        const nextUrl = imageUrl.trim();

        if (nextUrl !== existing?.image_url) {
          finalStoragePath = null;
        }

        finalImageUrl = nextUrl;
      }

      // GALLERY PHOTOS
      const uploadedGalleryUrls = await uploadGallery(
        galleryFiles,
        newlyUploadedPaths,
      );

      const finalGallery = [
        ...existingGallery,
        ...uploadedGalleryUrls,
      ];

      // DATABASE DATA
      const placeData = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        best_time: bestTime.trim(),
        activities: activities.trim(),
        image_url: finalImageUrl,
        storage_path: finalStoragePath,
        gallery: finalGallery,
        latitude: lat,
        longitude: lng,
        google_maps_url: googleMapsUrl.trim() || null,
        accessibility: accessibility.trim(),
        visitor_reminders: visitorReminders.trim(),
      };

      // UPDATE OR INSERT
      if (editingId !== null) {
        console.log("Updating place ID:", editingId);

        const { data, error } = await supabase
          .from("places")
          .update(placeData)
          .eq("id", editingId)
          .select();

        console.log("Database update result:", data);
        console.log("Database update error:", error);

        if (error) {
          throw new Error("DATABASE UPDATE: " + error.message);
        }

        if (!data || data.length === 0) {
          throw new Error(
            "No place was updated. Check your SELECT and UPDATE policies.",
          );
        }
      } else {
        const { error } = await supabase
          .from("places")
          .insert([placeData]);

        if (error) {
          throw new Error("DATABASE INSERT: " + error.message);
        }
      }

      // REMOVE REPLACED COVER PHOTO
      if (
        editingId !== null &&
        existing?.storage_path &&
        existing.storage_path !== finalStoragePath
      ) {
        const { error } = await supabase.storage
          .from(BUCKET)
          .remove([existing.storage_path]);

        if (error) {
          console.error("Old cover cleanup:", error.message);
        }
      }

      // REMOVE GALLERY PHOTOS REMOVED FROM THE FORM
      if (editingId !== null) {
        const oldGallery = normalizeGallery(existing?.gallery);

        const removedPaths = oldGallery
          .filter((url) => !finalGallery.includes(url))
          .map(getStoragePathFromUrl)
          .filter(Boolean);

        if (removedPaths.length > 0) {
          const { error } = await supabase.storage
            .from(BUCKET)
            .remove([...new Set(removedPaths)]);

          if (error) {
            console.error("Gallery cleanup:", error.message);
          }
        }
      }

      setMessage(
        editingId !== null
          ? "Featured place updated successfully!"
          : "Featured place added successfully!",
      );

      resetForm();
      await fetchPlaces();
    } catch (error) {
      console.error("SAVE PLACE ERROR:", error);

      // Remove newly uploaded files if saving failed.
      if (newlyUploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([...new Set(newlyUploadedPaths)]);

        if (cleanupError) {
          console.error("Upload cleanup:", cleanupError.message);
        }
      }

      setMessage("Error: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePlace(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this featured place?",
    );

    if (!confirmed) return;

    try {
      await getAuthenticatedUser();

      const item = places.find((place) => place.id === id);

      const { error } = await supabase
        .from("places")
        .delete()
        .eq("id", id);

      if (error) throw error;

      // Clean up cover and gallery files after successful deletion.
      const paths = [
        item?.storage_path,
        ...normalizeGallery(item?.gallery).map(getStoragePathFromUrl),
      ].filter(Boolean);

      if (paths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([...new Set(paths)]);

        if (storageError) {
          console.error("Image cleanup:", storageError.message);
        }
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Featured place deleted successfully!");

      await fetchPlaces();
    } catch (error) {
      console.error("DELETE PLACE ERROR:", error);
      setMessage("Error deleting place: " + error.message);
    }
  }

  function removeGalleryImage(index) {
    setExistingGallery((previous) =>
      previous.filter((_, i) => i !== index),
    );
  }

  function removeNewGalleryImage(index) {
    setGalleryFiles((previous) =>
      previous.filter((_, i) => i !== index),
    );

    const input = document.getElementById("place-gallery");
    if (input) input.value = "";
  }

  return (
    <main className="manage-page">
      {/* HEADER */}
      <header className="manage-header">
        <div>
          <h1>Featured Places</h1>
          <p>
            Manage tourist destinations and featured places in Mabini.
          </p>
        </div>

        <Link to="/admin/dashboard" className="back-button">
          Back to Dashboard
        </Link>
      </header>

      {/* ADD / EDIT FORM */}
      <section className="manage-form-section">
        <h2>
          {editingId !== null
            ? "Edit Featured Place"
            : "Add New Featured Place"}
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
                    alt="Cover preview"
                    className="news-preview"
                  />
                </>
              )}

              {!imageFile && editingId !== null && imageUrl && (
                <div>
                  <p className="form-hint">
                    Existing cover photo will be kept if you do not select another.
                  </p>
                  <img
                    src={imageUrl}
                    alt="Current cover"
                    className="news-preview"
                  />
                </div>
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
                  alt="Cover preview"
                  className="news-preview"
                />
              )}
            </>
          )}

          <hr />

          {/* GALLERY */}
          <h3>Destination Photo Gallery</h3>

          <p className="form-hint">
            Add multiple photos to display in the destination details.
          </p>

          {existingGallery.length > 0 && (
            <>
              <label>Existing Gallery Photos</label>

              <div className="place-gallery-admin">
                {existingGallery.map((url, index) => (
                  <div className="place-gallery-admin-item" key={url}>
                    <img src={url} alt={`Gallery ${index + 1}`} />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <label>Add Gallery Photos</label>

          <input
            id="place-gallery"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) =>
              setGalleryFiles(Array.from(e.target.files || []))
            }
          />

          {galleryFiles.length > 0 && (
            <div className="place-gallery-admin">
              {galleryFiles.map((file, index) => (
                <div className="place-gallery-admin-item" key={`${file.name}-${index}`}>
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                  />
                  <button
                    type="button"
                    onClick={() => removeNewGalleryImage(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <hr />

          {/* MAP DETAILS */}
          <h3>Location & Google Maps</h3>

          <label>Latitude</label>
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="Example: 16.069"
          />

          <label>Longitude</label>
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="Example: 119.858"
          />

          <label>Google Maps Link</label>
          <input
            type="url"
            value={googleMapsUrl}
            onChange={(e) => setGoogleMapsUrl(e.target.value)}
            placeholder="https://maps.google.com/..."
          />

          <p className="form-hint">
            Enter both coordinates if you want to display an embedded map.
          </p>

          <hr />

          {/* VISITOR INFORMATION */}
          <h3>Visitor Information</h3>

          <label>Accessibility</label>
          <textarea
            value={accessibility}
            onChange={(e) => setAccessibility(e.target.value)}
            placeholder="Describe road access, transportation, or available facilities."
            rows="3"
          />

          <label>Visitor Reminders</label>
          <textarea
            value={visitorReminders}
            onChange={(e) => setVisitorReminders(e.target.value)}
            placeholder="Enter reminders, safety guidelines, or things visitors should bring."
            rows="3"
          />

          {/* FORM ACTIONS */}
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
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className="manage-message" role="status">
            {message}
          </p>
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
