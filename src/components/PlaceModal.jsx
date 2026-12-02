
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import "./PlaceModal.css";

function getPlaceImageUrl(image) {
  if (!image || typeof image !== "string") return "";

  const value = image.trim();

  if (!value) return "";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (value.startsWith("/")) {
    return value;
  }

  return `/images/${value}`;
}

function getGoogleMapsUrl(value) {
  if (!value || typeof value !== "string") return "";

  try {
    const url = new URL(value);

    const isGoogleMaps =
      url.protocol === "https:" &&
      (
        url.hostname === "google.com" ||
        url.hostname.endsWith(".google.com") ||
        url.hostname === "maps.app.goo.gl" ||
        url.hostname === "goo.gl"
      );

    return isGoogleMaps ? url.href : "";
  } catch {
    return "";
  }
}

export default function PlaceModal({ place, onClose }) {
  const [activeImage, setActiveImage] = useState(0);

  const images = useMemo(() => {
    if (!place) return [];

    const gallery = Array.isArray(place.gallery)
      ? place.gallery
      : typeof place.gallery === "string"
        ? place.gallery.split(",").map((item) => item.trim())
        : [];

    const allImages = [
      place.image_url || place.img,
      ...gallery,
    ]
      .map(getPlaceImageUrl)
      .filter(Boolean);

    return [...new Set(allImages)];
  }, [place]);

  useEffect(() => {
    setActiveImage(0);
  }, [place]);

  useEffect(() => {
    if (!place) return;

    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key === "ArrowRight" && images.length > 1) {
        setActiveImage((current) => (current + 1) % images.length);
      }

      if (event.key === "ArrowLeft" && images.length > 1) {
        setActiveImage(
          (current) => (current - 1 + images.length) % images.length,
        );
      }
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [place, onClose, images.length]);

  if (!place) return null;

  const latitude =
    place.latitude !== null && place.latitude !== undefined
      ? Number(place.latitude)
      : NaN;

  const longitude =
    place.longitude !== null && place.longitude !== undefined
      ? Number(place.longitude)
      : NaN;

  const hasCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const mapsQuery = hasCoordinates
    ? `${latitude},${longitude}`
    : place.location || place.title;

  const embedUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${encodeURIComponent(
        mapsQuery,
      )}&output=embed`
    : "";

  const savedMapsUrl = getGoogleMapsUrl(place.google_maps_url);

  const directionsUrl =
    savedMapsUrl ||
    (hasCoordinates
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          mapsQuery,
        )}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          mapsQuery,
        )}`);

  const details = [
    ["Location", place.location],
    ["Best time to visit", place.best_time || place.bestTime],
    ["Things to do", place.activities],
    ["How to get there", place.accessibility],
    ["Visitor reminders", place.visitor_reminders],
  ].filter(([, value]) => value);

  function showPreviousImage() {
    setActiveImage((current) =>
      images.length ? (current - 1 + images.length) % images.length : 0,
    );
  }

  function showNextImage() {
    setActiveImage((current) =>
      images.length ? (current + 1) % images.length : 0,
    );
  }

  return createPortal(
    <div
      className="place-modal__backdrop"
      onClick={onClose}
    >
      <article
        className="place-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="place-modal__close"
          onClick={onClose}
          aria-label="Close place details"
        >
          ×
        </button>

        {/* PHOTO GALLERY COLUMN */}
        <div className="place-modal__media">

          {/* MAIN PHOTO */}
          <div className="place-modal__gallery">
            {images.length > 0 ? (
              <>
                <img
                  className="place-modal__image"
                  src={images[activeImage]}
                  alt={`${place.title} - photo ${activeImage + 1}`}
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="place-modal__gallery-arrow is-prev"
                      onClick={showPreviousImage}
                      aria-label="Previous photo"
                    >
                      ‹
                    </button>

                    <button
                      type="button"
                      className="place-modal__gallery-arrow is-next"
                      onClick={showNextImage}
                      aria-label="Next photo"
                    >
                      ›
                    </button>

                    <span className="place-modal__image-count">
                      {activeImage + 1} / {images.length}
                    </span>
                  </>
                )}
              </>
            ) : (
              <div className="place-modal__image place-no-image">
                No Image Available
              </div>
            )}
          </div>

          {/* PHOTO THUMBNAILS */}
          {images.length > 1 && (
            <div className="place-modal__thumbnail-section">
              <div className="place-modal__thumbnail-heading">
                <span>PHOTO GALLERY</span>
                <small>{images.length} photos</small>
              </div>

              <div className="place-modal__thumbnails">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={`place-modal__thumbnail ${
                      activeImage === index ? "is-active" : ""
                    }`}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-pressed={activeImage === index}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* PLACE INFORMATION */}
        <div className="place-modal__body">
          <p className="place-modal__eyebrow">
            MABINI TOURISM GUIDE
          </p>

          <h3 id="place-modal-title">{place.title}</h3>

          {place.location && (
            <p className="place-modal__location">
              <span aria-hidden="true">⌖</span>
              {place.location}
            </p>
          )}

          <p className="place-modal__description">
            {place.description ||
              "Discover this beautiful destination in the Municipality of Mabini, Pangasinan."}
          </p>

          {/* VISITOR DETAILS */}
          {details.length > 0 && (
            <dl className="place-modal__details">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* GOOGLE MAPS */}
          <section className="place-modal__map-section">
            <div className="place-modal__map-heading">
              <div>
                <p className="place-modal__eyebrow">
                  EXPLORE THE LOCATION
                </p>

                <h4>Find This Place</h4>
              </div>

              <span aria-hidden="true">📍</span>
            </div>

            {embedUrl ? (
              <iframe
                className="place-modal__map"
                src={embedUrl}
                title={`Map showing ${place.title}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="place-modal__map-placeholder">
                <span>📍</span>
                <p>Map preview is not available yet.</p>
                <small>
                  Add verified latitude and longitude in Manage Places.
                </small>
              </div>
            )}

            <a
              className="place-modal__directions"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get Directions on Google Maps
              <span aria-hidden="true">↗</span>
            </a>
          </section>

          <button
            type="button"
            className="place-modal__done"
            onClick={onClose}
          >
            Close Details
          </button>
        </div>
      </article>
    </div>,
    document.body,
  );
}
