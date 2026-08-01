import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getDestinationById } from "../api/destinations";
import { getAllPackages } from "../api/packages";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import "./DestinationDetail.css";

function DestinationDetail() {
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [destRes, pkgRes] = await Promise.all([getDestinationById(id), getAllPackages()]);
        setDestination(destRes.data.destination);
        setPackages(pkgRes.data.packages);
      } catch {
        setError("Destination not found.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const relatedPackages = useMemo(
    () => packages.filter((pkg) => pkg.destination?._id === id),
    [packages, id]
  );

  if (loading) return <Spinner label="Loading destination..." />;
  if (error || !destination) {
    return (
      <div className="container section">
        <Alert>{error || "Destination not found."}</Alert>
      </div>
    );
  }

  return (
    <div>
      <div className="container">
        <Link to="/destinations" className="page-back-link dest-back-link">
          ← Back to Destinations
        </Link>
      </div>
      <div className="dest-hero">
        <Thumb
          src={destination.imageUrl}
          category={destination.category}
          alt={destination.name}
          className="dest-hero-thumb"
        />
        <div className="dest-hero-overlay">
          <div className="container">
            <span className="destination-card-category dest-hero-category">
              {destination.category}
            </span>
            <h1>{destination.name}</h1>
            <p>{destination.location}</p>
          </div>
        </div>
      </div>

      <div className="container section">
        <p className="dest-description">{destination.description}</p>

        <div className="section-header" style={{ marginTop: "40px" }}>
          <div>
            <h2>Packages for {destination.name}</h2>
            <p>Ready-made trips to this destination</p>
          </div>
        </div>

        {relatedPackages.length === 0 ? (
          <EmptyState
            icon="🧳"
            title="No packages yet"
            message="Check back soon, or browse all available packages."
            action={
              <Link to="/packages" className="btn btn-outline btn-sm">
                Browse all packages
              </Link>
            }
          />
        ) : (
          <div className="grid-cards">
            {relatedPackages.map((pkg) => (
              <Link key={pkg._id} to={`/packages/${pkg._id}`}>
                <Card className="card-hover package-card">
                  <Thumb src={pkg.imageUrl} alt={pkg.title} />
                  <div className="package-card-body">
                    <h3>{pkg.title}</h3>
                    <p className="text-muted">{pkg.duration} days · up to {pkg.maxGroupSize} people</p>
                    <div className="package-card-footer">
                      <span className="package-price">${pkg.price}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DestinationDetail;
