import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import {
  ServiceIcon,
  defaultServices,
  normalizeService,
} from "./servicesData.jsx";
import "./ServicePage.css";

function phoneHref(value) {
  return `tel:${String(value).replace(/[^+\d]/g, "")}`;
}

export default function ServicePage() {
  const { slug } = useParams();

  const [service, setService] = useState(null);
  const [allServices, setAllServices] = useState(defaultServices);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);

      let list = defaultServices;

      try {
        const { data, error } = await supabase
          .from("services")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true });

        // Use the database when it has services, otherwise the built-in defaults.
        if (!error && data && data.length > 0) {
          list = data.map(normalizeService);
        }
      } catch (err) {
        console.error("Unable to load services:", err);
      }

      if (!active) return;

      setAllServices(list);
      setService(list.find((item) => item.slug === slug) || null);
      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="service-page">
        <p className="service-message">Loading service information...</p>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="service-page">
        <div className="service-message">
          <h2>Service not found</h2>
          <p>This service page is not available.</p>
          <Link to="/#services" className="article-more-news">
            ← Back to Municipal Services
          </Link>
        </div>
      </main>
    );
  }

  const otherServices = allServices.filter((item) => item.slug !== slug);

  return (
    <main className="service-page">
      {/* HERO */}
      <section className="service-hero">
        <div className="service-hero__inner">
          <div className="service-hero__icon">
            <ServiceIcon name={service.icon} size={42} />
          </div>

          <div>
            <p className="service-hero__eyebrow">MUNICIPAL SERVICES</p>
            <h1>{service.title}</h1>
            {service.office_name && (
              <p className="service-hero__office">{service.office_name}</p>
            )}
          </div>
        </div>
      </section>

      <div className="service-content">
        <div className="article-breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/#services">Municipal Services</Link>
          <span>›</span>
          <span>{service.title}</span>
        </div>

        <div className="service-layout">
          {/* MAIN CONTENT */}
          <div className="service-main">
            {service.about && (
              <section className="service-block">
                <h2>About This Service</h2>
                {service.about
                  .split(/\n+/)
                  .filter((paragraph) => paragraph.trim())
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </section>
            )}

            {service.services_offered.length > 0 && (
              <section className="service-block">
                <h2>Services Offered</h2>
                <ul className="service-check-list">
                  {service.services_offered.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {service.requirements.length > 0 && (
              <section className="service-block">
                <h2>Requirements</h2>
                <ul className="service-check-list">
                  {service.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="service-note">
                  Requirements may change depending on your request. Please
                  confirm with the office before you go.
                </p>
              </section>
            )}

            {service.steps.length > 0 && (
              <section className="service-block">
                <h2>How to Avail</h2>
                <ol className="service-steps">
                  {service.steps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </section>
            )}

            <Link to="/#services" className="article-more-news service-back">
              ← Back to Municipal Services
            </Link>
          </div>

          {/* OFFICE NAME CARD */}
          <aside>
            <div className="service-office-card">
              <div className="service-office-card__top">
                <div className="service-office-card__logo">
                  <ServiceIcon name={service.icon} size={28} />
                </div>

                <div>
                  {service.acronym && (
                    <p className="service-office-card__acronym">
                      {service.acronym}
                    </p>
                  )}
                  <h3>{service.office_name || service.title}</h3>
                </div>
              </div>

              <dl>
                {service.head_name && (
                  <div>
                    <dt>{service.head_title || "Office Head"}</dt>
                    <dd>{service.head_name}</dd>
                  </div>
                )}

                {service.hours && (
                  <div>
                    <dt>Office Hours</dt>
                    <dd>{service.hours}</dd>
                  </div>
                )}

                {service.phone && (
                  <div>
                    <dt>Contact Number</dt>
                    <dd>
                      <a href={phoneHref(service.phone)}>{service.phone}</a>
                    </dd>
                  </div>
                )}

                {service.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${service.email}`}>{service.email}</a>
                    </dd>
                  </div>
                )}

                {service.location && (
                  <div>
                    <dt>Location</dt>
                    <dd>{service.location}</dd>
                  </div>
                )}
              </dl>
            </div>

            {otherServices.length > 0 && (
              <div className="service-other-links">
                <h3>Other Services</h3>
                <ul>
                  {otherServices.map((item) => (
                    <li key={item.slug}>
                      <Link to={`/services/${item.slug}`}>
                        <ServiceIcon name={item.icon} size={18} />
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
