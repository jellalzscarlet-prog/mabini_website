import { useEffect, useState } from "react";
import NewsCarousel from "../components/NewsCarousel.jsx";
import PlaceModal from "../components/PlaceModal.jsx";
import HeroVideo from "../components/HeroVideo.jsx";
import { supabase } from "../lib/supabaseClient";

const serviceIcons = {
  employment: "M3 7h18v12H3z M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2 M3 13h18",
  engineering:
    "M3 21h18 M5 21V7l7-4 7 4v14 M9 9h2 M13 9h2 M9 13h2 M13 13h2 M10 21v-4h4v4",
  registrar: "M7 3h8l4 4v14H7z M15 3v4h4 M10 12h6 M10 16h6",
  health: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  welfare:
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1 M17 11a2.5 2.5 0 1 0 0-5 M21 19v-.5a4 4 0 0 0-3-3.9",
  business:
    "M4 9l1-5h14l1 5 M4 9v11h16V9 M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 6 0 2.5 2.5 0 0 0 5 0 M10 20v-5h4v5",
  agriculture:
    "M12 21v-8 M12 13c0-4 3-7 8-7 0 5-3 8-8 8 M12 15c0-3-2-5-6-5 0 4 2 5 6 5",
  others: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
};

const services = [
  [
    "Public Employment Service",
    "Information about job placement, referrals, and employment assistance.",
    "employment",
  ],
  [
    "Engineering",
    "Information about building permits, infrastructure, and public works.",
    "engineering",
  ],
  [
    "Civil Registrar",
    "Information about civil registration services and requirements.",
    "registrar",
  ],
  ["Health Services", "Updates about local health programs and services.", "health"],
  [
    "Social Welfare",
    "Information about social assistance and community welfare programs.",
    "welfare",
  ],
  [
    "Business Permits and Licensing",
    "Information about business permit applications and renewals.",
    "business",
  ],
  [
    "Agriculture",
    "Information about farming programs, assistance, and agricultural services.",
    "agriculture",
  ],
  [
    "Others",
    "Information about other municipal offices and services.",
    "others",
  ],
];

const hotlines = [
  {
    title: "MDRRMO",
    phones: [
      ["0939 247 0261", "Smart"],
      ["0927 510 1734", "Globe"],
    ],
    email: "mabinimdrrmo20@gmail.com",
  },
  {
    title: "LGU Info",
    phones: [["0961 197 0149"]],
  },
  {
    title: "Mabini BFP",
    phones: [["0917 189 2611"]],
  },
  {
    title: "Mabini Police Station",
    phones: [["0998 598 5102"]],
  },
];

// Supports Supabase URLs and older local image filenames.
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

export default function Home() {
  const [places, setPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(true);
  const [placesError, setPlacesError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);

  async function fetchPlaces() {
    setPlacesLoading(true);
    setPlacesError("");

    try {
      const { data, error } = await supabase
        .from("places")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      const formattedPlaces = (data || []).map((item) => ({
        ...item,
        image_url: getPlaceImageUrl(item.image_url || item.img),

        gallery: Array.isArray(item.gallery)
          ? item.gallery.map(getPlaceImageUrl).filter(Boolean)
          : [],

        bestTime: item.best_time || item.bestTime || "",
        activities: item.activities || "",
        accessibility: item.accessibility || "",
        visitor_reminders: item.visitor_reminders || "",
      }));

      setPlaces(formattedPlaces);
    } catch (error) {
      console.error("Error fetching featured places:", error);

      setPlacesError("Unable to load featured places. Please try again later.");

      setPlaces([]);
    } finally {
      setPlacesLoading(false);
    }
  }

  useEffect(() => {
    fetchPlaces();
  }, []);

  return (
    <main>
      {/* OFFICIAL GOVERNMENT-STYLE HERO */}
      <section id="home" className="mabini-official-hero">
        <HeroVideo />
        <div className="mabini-official-hero__overlay" />

        <div className="mabini-official-hero__content">
          <p className="mabini-official-hero__eyebrow">
            REPUBLIC OF THE PHILIPPINES
          </p>

          <div className="mabini-official-hero__divider" />

          <h1>
            WELCOME TO
            <span>MABINI</span>
          </h1>

          <p className="mabini-official-hero__location">
            MUNICIPALITY OF MABINI, PANGASINAN
          </p>

          <p className="mabini-official-hero__description">
            Discover our municipality, explore our communities, and learn more
            about the programs, services, and opportunities we offer to our
            people.
          </p>

          <div className="mabini-official-hero__buttons">
            <a href="#about" className="mabini-hero-btn mabini-hero-btn--gold">
              Explore Mabini <span>→</span>
            </a>

            <a
              href="#services"
              className="mabini-hero-btn mabini-hero-btn--outline"
            >
              Our Services
            </a>
          </div>
        </div>

        <div className="mabini-official-hero__bottom" />
      </section>

      {/* ABOUT MABINI */}
      <section id="about" className="section about">
        <div className="about-photo">
          <img
            src="/images/municipal-hall.jpg"
            alt="Mabini Municipal Town Hall"
          />
        </div>

        <div className="about-copy">
          <p className="eyebrow green">GET TO KNOW OUR TOWN</p>
          <h2>About Mabini</h2>

          <p>
            Once known as “Balincaguing” or “Home of Bats”, Mabini was
            originally a part of Zambales, existing as a town as early as 1800
            under the leadership of Don Isidro Puzon. The first site of the town
            was known as Conventa until the locals had to evacuate because of
            the great flood in 1832.
          </p>
        </div>
      </section>

      {/* NEWS & EVENTS */}
      <section id="news" className="section pale">
        <div className="section-heading">
          <p className="eyebrow green">FROM OUR COMMUNITY</p>
          <h2>News &amp; Community Events</h2>
        </div>

        <NewsCarousel />
      </section>

      {/* FEATURED PLACES */}
      <section id="places" className="section pale">
        <div className="section-heading">
          <p className="eyebrow green">EXPLORE THE COMMUNITY</p>
          <h2>Featured Places</h2>
        </div>

        {placesLoading ? (
          <p className="centered">Loading featured places...</p>
        ) : placesError ? (
          <div className="centered">
            <p>{placesError}</p>

            <button type="button" onClick={fetchPlaces}>
              Try Again
            </button>
          </div>
        ) : places.length === 0 ? (
          <p className="centered">
            No featured places available at the moment.
          </p>
        ) : (
          <div className="cards">
            {places.map((place) => (
              <article
                className="card"
                key={place.id}
                onClick={() => setSelectedPlace(place)}
                role="button"
                tabIndex={0}
                aria-label={`View details about ${place.title}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedPlace(place);
                  }
                }}
              >
                {place.image_url ? (
                  <img src={place.image_url} alt={place.title} loading="lazy" />
                ) : (
                  <div className="place-no-image">No Image Available</div>
                )}

                <div className="card-body">
                  <h3>{place.title}</h3>

                  <p>
                    {place.description ||
                      "Discover this destination in Mabini."}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PLACE DETAILS MODAL */}
      {selectedPlace && (
        <PlaceModal
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
        />
      )}

      {/* MUNICIPAL SERVICES */}
      <section id="services" className="section">
        <div className="section-heading">
          <p className="eyebrow green">PUBLIC INFORMATION</p>
          <h2>Municipal Services</h2>
        </div>

        <div className="service-grid">
          {services.map(([title, desc, icon], i) => (
            <div className="service" key={title}>
              <div className="service-top">
                <div className="service-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="26"
                    height="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={serviceIcons[icon]} />
                  </svg>
                </div>
                <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        <p className="note centered">
          Online services are soon to be available. For more information, please visit the Municipal Hall or contact the respective offices.
        </p>
      </section>
    </main>
  );
}
