import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function NewsCarousel() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchNews() {
      const { data, error } = await supabase
        .from("news")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(2);

      if (!active) return;

      if (error) {
        console.error("Error loading news:", error.message);
        setError("Unable to load news and events.");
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
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  function formatDate(dateValue) {
    if (!dateValue) {
      return { month: "NEWS", day: "--" };
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return { month: "NEWS", day: "--" };
    }

    return {
      month: date.toLocaleDateString("en-US", {
        month: "short",
      }),
      day: date.toLocaleDateString("en-US", {
        day: "2-digit",
      }),
    };
  }

  function shortenTitle(title) {
    if (!title) return "";

    return title.length > 20
      ? `${title.slice(0, 20)}...`
      : title;
  }

  return (
    <section className="mabini-news-section" id="news">
      <div className="mabini-news-heading">
        <span className="mabini-news-heading-line" />
      </div>

      <div className="mabini-news-cards">
        {loading ? (
          <p className="mabini-news-message">
            Loading news and events...
          </p>
        ) : error ? (
          <p className="mabini-news-message">{error}</p>
        ) : slides.length === 0 ? (
          <p className="mabini-news-message">
            No news and events available at the moment.
          </p>
        ) : (
          slides.map((slide) => {
            const date = formatDate(slide.created_at);

            return (
              <article className="mabini-news-card" key={slide.id}>
                <Link
                  to={`/news/${slide.id}`}
                  className="mabini-news-image-link"
                  aria-label={`Read ${slide.title}`}
                >
                  <img
                    className="mabini-news-card-image"
                    src={slide.image_url || "/images/mabini-seal.jpg"}
                    alt={slide.title || "News image"}
                  />
                </Link>

                <div className="mabini-news-card-body">
                  <div className="mabini-news-date">
                    <span>{date.month}</span>
                    <strong>{date.day}</strong>
                  </div>

                  <div className="mabini-news-card-details">
                    <Link
                      to={`/news/${slide.id}`}
                      className="mabini-news-card-title"
                      title={slide.title}
                    >
                      {shortenTitle(slide.title)}
                    </Link>

                    <p className="mabini-news-card-description">
                      {slide.description || ""}
                    </p>

                    <Link
                      to={`/news/${slide.id}`}
                      className="mabini-news-read-more"
                    >
                      Read More
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}