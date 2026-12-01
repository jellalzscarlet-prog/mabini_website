import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import "./ManageHero.css";

const BUCKET = "hero-media";
const MAX_VIDEO_MB = 20;
const MAX_IMAGE_MB = 5;
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Shows a preview of a chosen file without leaking object URLs
function useObjectUrl(file) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
}

function MediaField({
  id,
  title,
  hint,
  kind,
  accept,
  currentUrl,
  method,
  setMethod,
  file,
  setFile,
  url,
  setUrl,
}) {
  const filePreview = useObjectUrl(file);

  const previewSrc =
    method === "upload" ? filePreview || currentUrl : url || currentUrl;

  return (
    <>
      <h3>{title}</h3>
      <p className="form-hint">{hint}</p>

      <div className="form-actions">
        <button
          type="button"
          className={method === "upload" ? "" : "cancel-button"}
          onClick={() => setMethod("upload")}
        >
          Upload File
        </button>

        <button
          type="button"
          className={method === "url" ? "" : "cancel-button"}
          onClick={() => setMethod("url")}
        >
          Use Link
        </button>
      </div>

      {method === "upload" ? (
        <>
          <label htmlFor={id}>
            {kind === "video" ? "Select video" : "Select image"}
          </label>

          <input
            id={id}
            type="file"
            accept={accept}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          {file && (
            <p>
              {file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)
            </p>
          )}
        </>
      ) : (
        <>
          <label>Direct link</label>

          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={
              kind === "video"
                ? "https://example.com/video.mp4"
                : "https://example.com/image.jpg"
            }
          />
        </>
      )}

      {previewSrc &&
        (kind === "video" ? (
          <video
            src={previewSrc}
            className="news-preview"
            controls
            muted
            loop
            playsInline
          />
        ) : (
          <img src={previewSrc} alt="Preview" className="news-preview" />
        ))}
    </>
  );
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export default function ManageHero() {
  const [settings, setSettings] = useState(null);
  const [enabled, setEnabled] = useState(true);

  const [videoMethod, setVideoMethod] = useState("upload");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");

  const [posterMethod, setPosterMethod] = useState("upload");
  const [posterFile, setPosterFile] = useState(null);
  const [posterUrl, setPosterUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setLoading(true);

    const { data, error } = await supabase
      .from("hero_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      setMessage("Error: " + error.message);
    } else {
      const row = data || {};

      setSettings(row);
      setEnabled(row.video_enabled ?? true);
      setVideoUrl(row.video_url || "");
      setPosterUrl(row.poster_url || "");
      setVideoFile(null);
      setPosterFile(null);
    }

    setLoading(false);
  }

  async function uploadFile(file, folder) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${folder}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
    });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return { url: data.publicUrl, path };
  }

  async function removeFiles(paths) {
    const list = paths.filter(Boolean);
    if (list.length === 0) return;

    const { error } = await supabase.storage.from(BUCKET).remove(list);

    if (error) console.error("Old file cleanup failed:", error.message);
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    const newPaths = [];

    try {
      let finalVideoUrl = settings?.video_url || null;
      let finalVideoPath = settings?.video_path || null;
      let finalPosterUrl = settings?.poster_url || null;
      let finalPosterPath = settings?.poster_path || null;

      // ----- video -----
      if (videoMethod === "upload" && videoFile) {
        if (!VIDEO_TYPES.includes(videoFile.type)) {
          throw new Error("The video must be an MP4 or WebM file.");
        }

        if (videoFile.size > MAX_VIDEO_MB * 1024 * 1024) {
          throw new Error(
            `The video must be smaller than ${MAX_VIDEO_MB} MB. Compress it first.`,
          );
        }

        const uploaded = await uploadFile(videoFile, "videos");
        newPaths.push(uploaded.path);

        finalVideoUrl = uploaded.url;
        finalVideoPath = uploaded.path;
      } else if (
        videoMethod === "url" &&
        videoUrl.trim() &&
        videoUrl.trim() !== (settings?.video_url || "")
      ) {
        if (!isValidHttpUrl(videoUrl.trim())) {
          throw new Error("Please enter a valid video link (https://...).");
        }

        finalVideoUrl = videoUrl.trim();
        finalVideoPath = null;
      }

      // ----- poster image -----
      if (posterMethod === "upload" && posterFile) {
        if (!IMAGE_TYPES.includes(posterFile.type)) {
          throw new Error("The poster must be a JPG, PNG, or WebP image.");
        }

        if (posterFile.size > MAX_IMAGE_MB * 1024 * 1024) {
          throw new Error(
            `The poster image must be smaller than ${MAX_IMAGE_MB} MB.`,
          );
        }

        const uploaded = await uploadFile(posterFile, "posters");
        newPaths.push(uploaded.path);

        finalPosterUrl = uploaded.url;
        finalPosterPath = uploaded.path;
      } else if (
        posterMethod === "url" &&
        posterUrl.trim() &&
        posterUrl.trim() !== (settings?.poster_url || "")
      ) {
        if (!isValidHttpUrl(posterUrl.trim())) {
          throw new Error("Please enter a valid image link (https://...).");
        }

        finalPosterUrl = posterUrl.trim();
        finalPosterPath = null;
      }

      if (enabled && !finalVideoUrl) {
        throw new Error(
          "Upload a video first, or turn off “Show the video on the homepage”.",
        );
      }

      const { error } = await supabase.from("hero_settings").upsert({
        id: 1,
        video_url: finalVideoUrl,
        video_path: finalVideoPath,
        poster_url: finalPosterUrl,
        poster_path: finalPosterPath,
        video_enabled: enabled,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      // Delete replaced files only after the save worked
      const oldPaths = [];

      if (settings?.video_path && settings.video_path !== finalVideoPath) {
        oldPaths.push(settings.video_path);
      }

      if (settings?.poster_path && settings.poster_path !== finalPosterPath) {
        oldPaths.push(settings.poster_path);
      }

      await removeFiles(oldPaths);

      setMessage("Hero settings saved. The homepage is updated.");
      await loadSettings();
    } catch (error) {
      // Remove anything we just uploaded if the save did not finish
      await removeFiles(newPaths);

      setMessage("Error: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeVideo() {
    const confirmed = window.confirm(
      "Remove the hero video? The homepage will go back to the still image.",
    );

    if (!confirmed) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("hero_settings").upsert({
      id: 1,
      video_url: null,
      video_path: null,
      poster_url: settings?.poster_url || null,
      poster_path: settings?.poster_path || null,
      video_enabled: false,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setMessage("Error: " + error.message);
    } else {
      await removeFiles([settings?.video_path]);
      setMessage("Hero video removed.");
      await loadSettings();
    }

    setSaving(false);
  }

  const videoIsLive = Boolean(settings?.video_enabled && settings?.video_url);

  return (
    <main className="manage-page">
      <header className="manage-header">
        <div>
          <h1>Hero Video</h1>
          <p>Manage the background video on the homepage hero section.</p>
        </div>

        <Link to="/admin/dashboard" className="back-button">
          Back to Dashboard
        </Link>
      </header>

      <section className="manage-form-section">
        <h2>Homepage Hero</h2>

        {loading ? (
          <p>Loading settings...</p>
        ) : (
          <>
            <p
              className={`hero-admin-status ${
                videoIsLive ? "is-on" : "is-off"
              }`}
            >
              {videoIsLive
                ? "● Video is live on the homepage"
                : "○ Homepage is showing the still image"}
            </p>

            <form className="manage-form" onSubmit={handleSave}>
              <label className="hero-toggle">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                {enabled ? "Hero Video Enabled" : "Hero Video Disabled"}
              </label>

              <hr />

              <MediaField
                id="hero-video-file"
                title="Hero Video"
                hint={`MP4 or WebM, no sound needed, about 15–20 seconds, 1080p. Maximum ${MAX_VIDEO_MB} MB (under 8 MB loads fastest).`}
                kind="video"
                accept="video/mp4,video/webm"
                currentUrl={settings?.video_url || ""}
                method={videoMethod}
                setMethod={setVideoMethod}
                file={videoFile}
                setFile={setVideoFile}
                url={videoUrl}
                setUrl={setVideoUrl}
              />

              {settings?.video_url && (
                <button
                  type="button"
                  className="hero-remove-button"
                  onClick={removeVideo}
                  disabled={saving}
                >
                  Remove Video
                </button>
              )}

              <hr />

              <MediaField
                id="hero-poster-file"
                title="Still Image (optional)"
                hint={`Shown while the video loads and on devices that cannot play it. Leave empty to use the default hero image. Maximum ${MAX_IMAGE_MB} MB.`}
                kind="image"
                accept="image/jpeg,image/png,image/webp"
                currentUrl={settings?.poster_url || ""}
                method={posterMethod}
                setMethod={setPosterMethod}
                file={posterFile}
                setFile={setPosterFile}
                url={posterUrl}
                setUrl={setPosterUrl}
              />

              <div className="form-actions">
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </>
        )}

        {message && <p className="manage-message">{message}</p>}
      </section>
    </main>
  );
}
