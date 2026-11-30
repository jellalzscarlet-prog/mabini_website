
import { useEffect } from "react";
import { createPortal } from "react-dom";
import "./PlaceModal.css";

function getPlaceImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  if (image.startsWith("/")) {
    return image;
  }

  return `/images/${image}`;
}

export default function PlaceModal({ place, onClose }) {
  useEffect(() => {
    if (!place) return;

    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [place, onClose]);

  if (!place) return null;

  const imageUrl = getPlaceImageUrl(place.image_url || place.img);

  const details = [
    ["Location", place.location],
    ["Best time to visit", place.best_time || place.bestTime],
    ["Things to do", place.activities],
  ].filter(([, value]) => value);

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

        {imageUrl ? (
          <img
            className="place-modal__image"
            src={imageUrl}
            alt={place.title}
          />
        ) : (
          <div className="place-modal__image place-no-image">
            No Image Available
          </div>
        )}

        <div className="place-modal__body">
          <p className="place-modal__eyebrow">FEATURED PLACE</p>

          <h3 id="place-modal-title">{place.title}</h3>

          <p className="place-modal__description">
            {place.description ||
              "Discover this beautiful destination in the Municipality of Mabini, Pangasinan."}
          </p>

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

          <button
            type="button"
            className="place-modal__done"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </article>
    </div>,
    document.body
  );
}
