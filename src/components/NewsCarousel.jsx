
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

const AUTOPLAY_MS = 7000;

export default function NewsCarousel() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animating, setAnimating] = useState("");

  const touchStartX = useRef(null);

  useEffect(() => {
    let activeRequest = true;

    async function fetchNews() {
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .order("created_at", { ascending: false });

      if (!activeRequest) return;

      if (error) {
        console.error("Error loading news:", error.message);
        setError("Unable to load news and events.");
        setSlides([]);
      } else {
        setSlides(data || []);
        setError("");
      }

      setLoading(false);
    }

    fetchNews();

    const channel = supabase
      .channel("news-section-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "news",
        },
        fetchNews
      )
      .subscribe();

    return () => {
      activeRequest = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (slides.length && active >= slides.length) {
      setActive(0);
    }
  }, [slides, active]);

  function goTo(index) {
    if (index === active || animating || slides.length < 2) return;

    setAnimating("carousel-exit");

    window.setTimeout(() => {
      setActive((index + slides.length) % slides.length);
      setAnimating("carousel-enter");

      window.setTimeout(() => {
        setAnimating("");
      }, 500);
    }, 250);
  }

  const prev = () => goTo(active - 1);
  const next = () => goTo(active + 1);

  useEffect(() => {
    if (loading || error || slides.length < 2 || paused) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [loading, error, slides.length, paused]);

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;

    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(diff) < 50 || slides.length < 2) return;

    if (diff > 0) {
      prev();
    } else {
      next();
    }
  }

  const slide = slides[active];

  return (
    <section className="community-news" id="news">

      {/* NEWS CAROUSEL */}
      <div
        className="community-news__carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="News and community events"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {loading ? (
          <p className="community-news__message">
            Loading news and events...
          </p>
        ) : error ? (
          <p className="community-news__message">{error}</p>
        ) : slides.length === 0 ? (
          <p className="community-news__message">
            No news and events available at the moment.
          </p>
        ) : (
          <>
            <article
              className={`community-news__slide ${animating}`}
              aria-live="polite"
              aria-label={`${active + 1} of ${slides.length}`}
            >
              <Link
                to={`/news/${slide.id}`}
                className="community-news__image-link"
                aria-label={`Read ${slide.title}`}
                tabIndex={-1}
              >
                <img
                  src={slide.image_url || "/images/mabini-seal.jpg"}
                  alt={slide.title}
                  className="community-news__image"
                />
              </Link>

              <div className="community-news__shade" aria-hidden="true" />

              <div className="community-news__content">
                <p className="community-news__eyebrow">
                  MUNICIPALITY OF MABINI, PANGASINAN
                </p>

                <span className="community-news__tag">
                  NEWS &amp; COMMUNITY EVENTS
                </span>

                <h3 className="community-news__headline">
                  {slide.title}
                </h3>

                <p className="community-news__excerpt">
                  {slide.description || ""}
                </p>

                <Link
                  to={`/news/${slide.id}`}
                  className="community-news__cta"
                >
                  View More <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  className="community-news__arrow community-news__arrow--prev"
                  onClick={prev}
                  aria-label="Previous news"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className="community-news__arrow community-news__arrow--next"
                  onClick={next}
                  aria-label="Next news"
                >
                  ›
                </button>

                <div className="community-news__counter">
                  {String(active + 1).padStart(2, "0")} /{" "}
                  {String(slides.length).padStart(2, "0")}
                </div>

                <div
                  className="community-news__dots"
                  role="tablist"
                  aria-label="Choose news"
                >
                  {slides.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={i === active}
                      aria-label={`Go to news ${i + 1}`}
                      className={`community-news__dot ${
                        i === active ? "is-active" : ""
                      }`}
                      onClick={() => goTo(i)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* OFFICIAL FACEBOOK BANNER */}
      <div className="community-news__facebook">

        <div className="community-news__facebook-card">

          {/* FACEBOOK BRAND */}
          <div className="community-news__facebook-brand">

            <div className="community-news__facebook-logo-wrap">
              <img
                src="/images/mabini-seal.jpg"
                alt="Municipality of Mabini Logo"
                className="community-news__facebook-logo"
              />
            </div>

            <div className="community-news__facebook-info">
              <span>OFFICIAL FACEBOOK PAGE</span>
              <strong>Municipality of Mabini Pangasinan</strong>
            </div>

            <span className="community-news__facebook-status">
              OFFICIAL
            </span>

          </div>

          {/* DESCRIPTION */}
          <div className="community-news__facebook-details">
            <h3>Stay Updated with Mabini</h3>

            <p>
              Get the latest announcements, community activities,
              public advisories, and updates directly from our
              official Facebook page.
            </p>
          </div>

          {/* FACEBOOK LINK */}
          <a
            href="https://www.facebook.com/LGU.Mabini.Pangasinan"
            target="_blank"
            rel="noopener noreferrer"
            className="community-news__facebook-button"
          >
            <span>Visit Facebook Page</span>
            <span aria-hidden="true">↗</span>
          </a>

        </div>
      </div>

    </section>
  );
}
