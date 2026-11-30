import { useEffect } from "react";
import { createPortal } from "react-dom";
import "./PlaceModal.css";

export default function PlaceModal({ place, onClose }) {
  useEffect(() => {
    if (!place) return;

    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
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

  const details = [
    ["Location", place.location],
    ["Best time to visit", place.bestTime],
    ["Things to do", place.activities],
  ].filter(([, value]) => value);

  return createPortal(
    <div className="place-modal__backdrop" onClick={onClose}>
      <article
        className="place-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="place-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <img
          className="place-modal__image"
          src={`/images/${place.img}`}
          alt={place.title}
        />

        <div className="place-modal__body">
          <p className="place-modal__eyebrow">FEATURED PLACE</p>
          <h3 id="place-modal-title">{place.title}</h3>
          <p className="place-modal__description">{place.description}</p>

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
