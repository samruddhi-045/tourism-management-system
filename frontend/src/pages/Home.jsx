import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllDestinations } from "../api/destinations";
import { getAllPackages } from "../api/packages";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Thumb from "../components/ui/Thumb";
import Spinner from "../components/ui/Spinner";
import "./Home.css";

function Home() {
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [destRes, pkgRes] = await Promise.all([getAllDestinations(), getAllPackages()]);
        setDestinations(destRes.data.destinations.slice(0, 4));
        setPackages(pkgRes.data.packages.slice(0, 3));
      } catch {
        // homepage degrades gracefully if the API is unreachable
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <span className="hero-eyebrow">Plan your next journey</span>
          <h1>Discover the world, one trip at a time</h1>
          <p className="hero-subtitle">
            Hand-picked destinations and travel packages, with simple booking and honest reviews
            from real travelers.
          </p>
          <div className="hero-actions">
            <Button as={Link} to="/destinations" size="lg">
              Explore Destinations
            </Button>
            <Button as={Link} to="/packages" size="lg" variant="outline-light">
              Browse Packages
            </Button>
          </div>
        </div>
      </section>

      {loading ? (
        <Spinner label="Loading highlights..." />
      ) : (
        <>
          {destinations.length > 0 && (
            <section className="section">
              <div className="container">
                <div className="section-header">
                  <div>
                    <h2>Popular Destinations</h2>
                    <p>Top-rated places our travelers love</p>
                  </div>
                  <Link to="/destinations" className="section-link">
                    View all →
                  </Link>
                </div>
                <div className="grid-cards">
                  {destinations.map((dest) => (
                    <Link key={dest._id} to={`/destinations/${dest._id}`}>
                      <Card className="card-hover destination-card">
                        <Thumb src={dest.imageUrl} category={dest.category} alt={dest.name} />
                        <div className="destination-card-body">
                          <span className="destination-card-category">{dest.category}</span>
                          <h3>{dest.name}</h3>
                          <p className="text-muted">{dest.location}</p>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {packages.length > 0 && (
            <section className="section section-alt">
              <div className="container">
                <div className="section-header">
                  <div>
                    <h2>Featured Packages</h2>
                    <p>Complete trips, ready to book</p>
                  </div>
                  <Link to="/packages" className="section-link">
                    View all →
                  </Link>
                </div>
                <div className="grid-cards">
                  {packages.map((pkg) => (
                    <Link key={pkg._id} to={`/packages/${pkg._id}`}>
                      <Card className="card-hover package-card">
                        <Thumb src={pkg.imageUrl} alt={pkg.title} />
                        <div className="package-card-body">
                          <h3>{pkg.title}</h3>
                          <p className="text-muted">{pkg.destination?.name}</p>
                          <div className="package-card-footer">
                            <span className="package-price">${pkg.price}</span>
                            <span className="text-muted">{pkg.duration} days</span>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <section className="section how-it-works">
        <div className="container">
          <div className="section-header text-center" style={{ justifyContent: "center", flexDirection: "column" }}>
            <h2>How it works</h2>
            <p>Three simple steps to your next trip</p>
          </div>
          <div className="how-grid">
            <div className="how-step">
              <div className="how-step-icon">🔍</div>
              <h3>Browse</h3>
              <p className="text-muted">Explore destinations and curated travel packages.</p>
            </div>
            <div className="how-step">
              <div className="how-step-icon">📅</div>
              <h3>Book</h3>
              <p className="text-muted">Pick your travel date and group size, then confirm.</p>
            </div>
            <div className="how-step">
              <div className="how-step-icon">🧳</div>
              <h3>Travel</h3>
              <p className="text-muted">Track your booking and leave a review afterward.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="container cta-banner-inner">
          <div>
            <h2>Ready to plan your trip?</h2>
            <p>Create a free account and start booking in minutes.</p>
          </div>
          <Button as={Link} to="/register" size="lg" variant="accent">
            Get Started
          </Button>
        </div>
      </section>
    </div>
  );
}

export default Home;
