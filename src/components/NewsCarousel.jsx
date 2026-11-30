
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function NewsCarousel() {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const touchStartX = useRef(0);

  useEffect(() => {
    let active = true;

    async function fetchNews() {
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        console.error("Error loading news:", error.message);
        setError("Unable to load news and events.");
      } else {
        setSlides(data || []);
        setIndex(0);
        setError("");
      }

      setLoading(false);
    }

    fetchNews();

    const channel = supabase
      .channel("news-carousel-updates")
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
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Automatically change slide every 6 seconds.
  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [slides.length]);

  function previousSlide() {
    setIndex((current) =>
      current === 0 ? slides.length - 1 : current - 1
    );
  }

  function nextSlide() {
    setIndex((current) => (current + 1) % slides.length);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (slides.length <= 1) return;

    const difference =
      touchStartX.current - e.changedTouches[0].clientX;

    if (Math.abs(difference) < 50) return;

    if (difference > 0) {
      nextSlide();
    } else {
      previousSlide();
    }
  }

  if (loading) {
    return (
      <div className="mabini-news-loading">
        Loading news and events...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mabini-news-loading">
        {error}
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="mabini-news-loading">
        No news and events available at the moment.
      </div>
    );
  }

  const currentSlide = slides[index];

  return (
    <section
      className="mabini-news-hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((slide, slideIndex) => (
        <div
          key={slide.id}
          className={`mabini-news-background ${
            slideIndex === index ? "active" : ""
          }`}
        >
          <img
            src={slide.image_url || "/images/mabini-seal.jpg"}
            alt={slide.title}
          />
        </div>
      ))}

      <div className="mabini-news-overlay" />

      <div className="mabini-news-content">
        <div className="mabini-news-label">
          <span className="mabini-news-label-line" />
          MUNICIPALITY OF MABINI, PANGASINAN
        </div>

        <p className="mabini-news-category">
          NEWS & COMMUNITY EVENTS
        </p>

        <h2 key={`title-${currentSlide.id}`}>
          {currentSlide.title}
        </h2>

        <p className="mabini-news-description">
          {currentSlide.description
            ? `${currentSlide.description.slice(0, 250)}${
                currentSlide.description.length > 250 ? "..." : ""
              }`
            : "Discover the latest news, activities, and announcements from our community."}
        </p>

        <Link
          to={`/news/${currentSlide.id}`}
          className="mabini-news-button"
        >
          Read Full Story <span>→</span>
        </Link>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="mabini-news-arrow mabini-news-prev"
            onClick={previousSlide}
            aria-label="Previous news"
          >
            ‹
          </button>

          <button
            type="button"
            className="mabini-news-arrow mabini-news-next"
            onClick={nextSlide}
            aria-label="Next news"
          >
            ›
          </button>

          <div className="mabini-news-navigation">
            <span className="mabini-news-counter">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>

            <div className="mabini-news-dots">
              {slides.map((slide, n) => (
                <button
                  type="button"
                  key={slide.id}
                  className={index === n ? "active" : ""}
                  onClick={() => setIndex(n)}
                  aria-label={`Show news ${n + 1}`}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <div className="mabini-news-gold-edge" />
    </section>
  );
}
