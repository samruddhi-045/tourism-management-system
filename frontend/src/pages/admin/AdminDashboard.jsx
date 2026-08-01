import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllDestinations } from "../../api/destinations";
import { getAllPackages } from "../../api/packages";
import { getAllBookings } from "../../api/bookings";
import { getAllReviews } from "../../api/reviews";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import StarRating from "../../components/ui/StarRating";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [destRes, pkgRes, bookingRes, reviewRes] = await Promise.all([
          getAllDestinations(),
          getAllPackages(),
          getAllBookings(),
          getAllReviews(),
        ]);
        const bookings = bookingRes.data.bookings;
        const reviews = reviewRes.data.reviews;
        const avgRating = reviews.length
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          : 0;
        setStats({
          destinations: destRes.data.count,
          packages: pkgRes.data.count,
          bookings: bookings.length,
          pending: bookings.filter((b) => b.status === "pending").length,
          reviews: reviews.length,
          avgRating,
        });
        setRecentBookings(bookings.slice(0, 6));
        setRecentReviews(reviews.slice(0, 5));
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) return <Alert>{error}</Alert>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your tourism platform</p>
        </div>
      </div>

      <div className="stat-grid">
        <Card className="stat-card">
          <span className="stat-card-label">Destinations</span>
          <span className="stat-card-value">{stats.destinations}</span>
        </Card>
        <Card className="stat-card">
          <span className="stat-card-label">Packages</span>
          <span className="stat-card-value">{stats.packages}</span>
        </Card>
        <Card className="stat-card">
          <span className="stat-card-label">Total Bookings</span>
          <span className="stat-card-value">{stats.bookings}</span>
        </Card>
        <Card className="stat-card">
          <span className="stat-card-label">Pending Bookings</span>
          <span className="stat-card-value">{stats.pending}</span>
        </Card>
        <Card className="stat-card">
          <span className="stat-card-label">Reviews</span>
          <span className="stat-card-value">{stats.reviews}</span>
          {stats.reviews > 0 && <StarRating value={stats.avgRating} size={14} showValue />}
        </Card>
      </div>

      <Card className="table-card">
        <div style={{ padding: "20px 20px 0" }}>
          <h3>Recent Bookings</h3>
        </div>
        {recentBookings.length === 0 ? (
          <div style={{ padding: 20 }}>
            <EmptyState title="No bookings yet" message="Bookings will appear here once customers start booking." />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Travel Date</th>
                  <th>People</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.user?.name}</td>
                    <td>{b.package?.title}</td>
                    <td>{new Date(b.travelDate).toLocaleDateString()}</td>
                    <td>{b.numberOfPeople}</td>
                    <td>${b.totalPrice}</td>
                    <td>
                      <Badge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ padding: 16, textAlign: "right" }}>
          <Link to="/admin/bookings" className="section-link">
            View all bookings →
          </Link>
        </div>
      </Card>

      <Card className="table-card" style={{ marginTop: 24 }}>
        <div style={{ padding: "20px 20px 0" }}>
          <h3>Recent Reviews</h3>
        </div>
        {recentReviews.length === 0 ? (
          <div style={{ padding: 20 }}>
            <EmptyState title="No reviews yet" message="Ratings customers leave on packages will appear here." />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Rating</th>
                  <th>Comment</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map((r) => (
                  <tr key={r._id}>
                    <td>{r.user?.name}</td>
                    <td>{r.package?.title}</td>
                    <td>
                      <StarRating value={r.rating} size={14} />
                    </td>
                    <td style={{ maxWidth: 320 }}>{r.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ padding: 16, textAlign: "right" }}>
          <Link to="/admin/reviews" className="section-link">
            View all reviews →
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default AdminDashboard;
