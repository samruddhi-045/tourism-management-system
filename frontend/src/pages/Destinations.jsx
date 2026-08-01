import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { getAllDestinations } from "../api/destinations";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import "./Destinations.css";

const CATEGORIES = ["beach", "mountain", "historical", "adventure", "wildlife", "city"];

function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await getAllDestinations();
        setDestinations(res.data.destinations);
      } catch {
        setError("Failed to load destinations. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, []);

  const filtered = useMemo(() => {
    return destinations.filter((dest) => {
      const matchesCategory = category === "all" || dest.category === category;
      const matchesSearch =
        !search ||
        dest.name.toLowerCase().includes(search.toLowerCase()) ||
        dest.location.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [destinations, search, category]);

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Destinations</h1>
          <p>Find the place you'll fall in love with next</p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="filters-search"
          placeholder="Search by name or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters-chips">
          <button
            className={`chip ${category === "all" ? "chip-active" : ""}`}
            onClick={() => setCategory("all")}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`chip ${category === cat ? "chip-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading destinations..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No destinations found"
          message="Try a different search term or category."
        />
      ) : (
        <div className="grid-cards">
          {filtered.map((dest) => (
            <Link key={dest._id} to={`/destinations/${dest._id}`}>
              <Card className="card-hover destination-card">
                <Thumb src={dest.imageUrl} category={dest.category} alt={dest.name} />
                <div className="destination-card-body">
                  <span className="destination-card-category">{dest.category}</span>
                  <h3>{dest.name}</h3>
                  <p className="text-muted">{dest.location}</p>
                  <p className="destination-card-desc">{dest.description}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Destinations;
