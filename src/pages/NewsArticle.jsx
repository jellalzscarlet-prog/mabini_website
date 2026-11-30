
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function NewsArticle() {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchArticle() {
      setLoading(true);
      setError("");

      const { data: newsData, error: newsError } = await supabase
        .from("news")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!active) return;

      if (newsError || !newsData) {
        setError(newsError?.message || "This article could not be found.");
        setLoading(false);
        return;
      }

      const { data: imageData, error: imageError } = await supabase
        .from("news_images")
        .select("*")
        .eq("news_id", id)
        .order("created_at", { ascending: true });

      if (!active) return;

      if (imageError) {
        setError(imageError.message);
        setLoading(false);
        return;
      }

      const allPhotos = [
        ...(newsData.image_url
          ? [{ id: "cover", image_url: newsData.image_url }]
          : []),
        ...(imageData || []).filter(
          (photo) => photo.image_url !== newsData.image_url
        ),
      ];

      setArticle(newsData);
      setPhotos(allPhotos);
      setActiveSlide(0);
      setLoading(false);
    }

    fetchArticle();

    return () => {
      active = false;
    };
  }, [id]);

  // Auto-slide every 6 seconds
  useEffect(() => {
    if (photos.length <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % photos.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [photos.length]);

  function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function previousSlide() {
    setActiveSlide((current) =>
      current === 0 ? photos.length - 1 : current - 1
    );
  }

  function nextSlide() {
    setActiveSlide((current) => (current + 1) % photos.length);
  }

  if (loading) {
    return (
      <main className="news-article-page">
        <div className="news-loading">Loading article...</div>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="news-article-page">
        <div className="news-error">
          <h2>Article unavailable</h2>
          <p>{error || "This article could not be found."}</p>
          <Link to="/#news" className="news-back-link">
            ← Back to News & Events
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="news-article-page">

      {/* HERO SECTION */}
      <section className="article-hero">

        {photos.length > 0 ? (
          <div className="article-hero-slides">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className={`article-hero-slide ${
                  index === activeSlide ? "active" : ""
                }`}
              >
                <img
                  src={photo.image_url}
                  alt={`${article.title} photo ${index + 1}`}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="article-hero-placeholder" />
        )}

        <div className="article-hero-shade" />

        <div className="article-hero-inner">

          <Link to="/#news" className="article-back-link">
            <span>←</span> Back to News & Events
          </Link>

          <div className="article-hero-information">

            <div className="article-category">
              <span>✦</span> NEWS & EVENTS
            </div>

            <h1>{article.title}</h1>

            <div className="article-meta">
              <span>▦</span>
              <span>Published {formatDate(article.created_at)}</span>
              <span className="article-meta-divider">|</span>
              <span>Municipality of Mabini</span>
            </div>

            <p className="article-hero-description">
              {article.description?.length > 200
                ? `${article.description.slice(0, 200)}...`
                : article.description}
            </p>

            <a href="#article-content" className="article-read-button">
              Read Full Article <span>→</span>
            </a>
          </div>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                className="article-arrow article-arrow-left"
                onClick={previousSlide}
                aria-label="Previous photo"
              >
                ‹
              </button>

              <button
                type="button"
                className="article-arrow article-arrow-right"
                onClick={nextSlide}
                aria-label="Next photo"
              >
                ›
              </button>

              <div className="article-slide-indicators">
                {photos.map((photo, index) => (
                  <button
                    type="button"
                    key={photo.id}
                    className={index === activeSlide ? "active" : ""}
                    onClick={() => setActiveSlide(index)}
                    aria-label={`View photo ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="article-hero-gold-line" />
      </section>

      {/* PHOTO THUMBNAILS */}
      {photos.length > 1 && (
        <section className="article-thumbnails">
          <div className="article-thumbnails-inner">
            {photos.map((photo, index) => (
              <button
                type="button"
                key={photo.id}
                className={`article-thumbnail ${
                  index === activeSlide ? "selected" : ""
                }`}
                onClick={() => setActiveSlide(index)}
                aria-label={`Select photo ${index + 1}`}
              >
                <img
                  src={photo.image_url}
                  alt={`Article thumbnail ${index + 1}`}
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ARTICLE CONTENT */}
      <section className="article-content-section" id="article-content">

        <div className="article-breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/#news">News & Events</Link>
          <span>›</span>
          <span>{article.title}</span>
        </div>

        <div className="article-content-layout">

          <article className="article-main-content">
            <div className="article-section-label">
              MUNICIPALITY OF MABINI, PANGASINAN
            </div>

            <h2>{article.title}</h2>

            <div className="article-content-date">
              Published on {formatDate(article.created_at)}
            </div>

            <div className="article-body">
              {article.description
                ?.split(/\n+/)
                .filter((paragraph) => paragraph.trim())
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            <div className="article-content-bottom">
              <Link to="/#news" className="article-bottom-back">
                ← Back to News & Events
              </Link>
            </div>
          </article>

          <aside className="article-information-card">
            <div className="article-information-heading">
              <span>▦</span>
              <h3>Article Details</h3>
            </div>

            <div className="article-information-item">
              <span className="article-info-icon">📅</span>
              <div>
                <strong>Publication Date</strong>
                <p>{formatDate(article.created_at)}</p>
              </div>
            </div>

            <div className="article-information-item">
              <span className="article-info-icon">🏛️</span>
              <div>
                <strong>Organization</strong>
                <p>Municipality of Mabini</p>
              </div>
            </div>

            <div className="article-information-note">
              Official news and announcements from the Municipality of
              Mabini, Pangasinan.
            </div>

            <Link to="/#news" className="article-more-news">
              View More News <span>→</span>
            </Link>
          </aside>

        </div>
      </section>

    </main>
  );
}
