import { useEffect, useState } from "react";
import NewsCarousel from "../components/NewsCarousel.jsx";
import PlaceModal from "../components/PlaceModal.jsx";
import HeroVideo from "../components/HeroVideo.jsx";
import { supabase } from "../lib/supabaseClient";

const services = [
  [
    "Business Permits",
    "Information about business permit applications and renewals.",
  ],
  [
    "Civil Registry",
    "Information about civil registration services and requirements.",
  ],
  ["Health Services", "Updates about local health programs and services."],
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
  { title: "LGU Info", phones: [["0961 197 0149"]] },
  { title: "Mabini BFP", phones: [["0917 189 2611"]] },
  { title: "Mabini Police Station", phones: [["0998 598 5102"]] },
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
        bestTime: item.best_time || item.bestTime || "",
        activities: item.activities || "",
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
          {services.map(([title, desc], i) => (
            <div className="service" key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        <p className="note centered">
          Sample service descriptions only. Add verified requirements, office
          details, and official contact information before publishing.
        </p>
      </section>

      {/* EMERGENCY HOTLINES */}
      <section id="contact" className="section contact">
        <div className="section-heading">
          <p className="eyebrow green">LOCAL GOVERNMENT UNIT OF MABINI</p>
          <h2>Emergency Hotline Numbers</h2>

          <p>
            For emergencies and immediate assistance, contact the following
            offices.
          </p>
        </div>

        <div className="hotline-grid">
          {hotlines.map(({ title, phones, email }, i) => (
            <div
              className={`hotline-card${i === 0 ? " hotline-card--primary" : ""}`}
              key={title}
            >
              <h3>{title}</h3>

              {phones.map(([num, network]) => (
                <a key={num} href={`tel:${num.replaceAll(" ", "")}`}>
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    aria-hidden="true"
                  >
                    <path
                      d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {num}
                  {network && <span className="hotline-net">{network}</span>}
                </a>
              ))}

              {email && (
                <a className="hotline-email" href={`mailto:${email}`}>
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 6h18v12H3z M3 7l9 6 9-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {email}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
