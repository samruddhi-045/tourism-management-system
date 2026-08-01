import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyWishlist, removeFromWishlist } from "../api/wishlist";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import "./Wishlist.css";

function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyWishlist();
        setItems(res.data.wishlist);
      } catch {
        setError("Failed to load your wishlist.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRemove = async (itemId) => {
    setRemovingId(itemId);
    try {
      await removeFromWishlist(itemId);
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>Wishlist</h1>
          <p>Packages you're keeping an eye on</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your wishlist..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : items.length === 0 ? (
        <EmptyState
          icon="♡"
          title="Your wishlist is empty"
          message="Save packages you're interested in to find them here later."
          action={
            <Button as={Link} to="/packages">
              Browse Packages
            </Button>
          }
        />
      ) : (
        <div className="grid-cards">
          {items.map((item) => (
            <Card key={item._id} className="package-card wishlist-card">
              <Link to={`/packages/${item.package?._id}`}>
                <Thumb src={item.package?.imageUrl} alt={item.package?.title} />
              </Link>
              <div className="package-card-body">
                <Link to={`/packages/${item.package?._id}`}>
                  <h3>{item.package?.title || "Package no longer available"}</h3>
                </Link>
                {item.package && (
                  <div className="package-card-footer">
                    <span className="package-price">${item.package.price}</span>
                    <span className="text-muted">{item.package.duration} days</span>
                  </div>
                )}
                <Button
                  variant="danger-outline"
                  size="sm"
                  className="btn-block wishlist-remove"
                  loading={removingId === item._id}
                  onClick={() => handleRemove(item._id)}
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
