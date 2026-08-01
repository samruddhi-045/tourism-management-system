import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { getAllPackages } from "../api/packages";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import "./Packages.css";

function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllPackages();
        setPackages(res.data.packages);
      } catch {
        setError("Failed to load packages. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    let list = packages.filter((pkg) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        pkg.title.toLowerCase().includes(q) || pkg.destination?.name?.toLowerCase().includes(q)
      );
    });

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "duration") list = [...list].sort((a, b) => a.duration - b.duration);

    return list;
  }, [packages, search, sort]);

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Packages</h1>
          <p>Complete travel packages, ready to book</p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="filters-search"
          placeholder="Search by package or destination..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="duration">Duration: Shortest first</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading packages..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : filtered.length === 0 ? (
        <EmptyState title="No packages found" message="Try a different search term." />
      ) : (
        <div className="grid-cards">
          {filtered.map((pkg) => (
            <Link key={pkg._id} to={`/packages/${pkg._id}`}>
              <Card className="card-hover package-card">
                <Thumb src={pkg.imageUrl} alt={pkg.title} />
                <div className="package-card-body">
                  <h3>{pkg.title}</h3>
                  <p className="text-muted">{pkg.destination?.name}</p>
                  <p className="text-muted package-meta">
                    {pkg.duration} days · up to {pkg.maxGroupSize} people
                  </p>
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
  );
}

export default Packages;
