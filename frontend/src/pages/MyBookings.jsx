import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyBookings, cancelBooking } from "../api/bookings";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyBookings();
      setBookings(res.data.bookings);
    } catch {
      setError("Failed to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, []);

  const handleCancel = async () => {
    setCancelLoading(true);
    try {
      await cancelBooking(cancelTarget);
      setCancelTarget(null);
      await load();
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1>My Bookings</h1>
          <p>Track and manage your upcoming trips</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your bookings..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon="🧳"
          title="No bookings yet"
          message="Once you book a package, it will show up here."
          action={
            <Button as={Link} to="/packages">
              Browse Packages
            </Button>
          }
        />
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <Card key={booking._id} className="booking-item">
              <Thumb
                src={booking.package?.imageUrl}
                alt={booking.package?.title}
                className="booking-item-thumb"
              />
              <div className="booking-item-body">
                <div className="flex-between">
                  <h3>{booking.package?.title || "Package no longer available"}</h3>
                  <Badge status={booking.status} />
                </div>
                <div className="booking-item-meta">
                  <span>📅 {new Date(booking.travelDate).toLocaleDateString()}</span>
                  <span>👥 {booking.numberOfPeople} people</span>
                  <span>💵 ${booking.totalPrice}</span>
                </div>
              </div>
              <div className="booking-item-actions">
                {booking.package && (
                  <Button as={Link} to={`/packages/${booking.package._id}`} variant="outline" size="sm">
                    View Package
                  </Button>
                )}
                {booking.status !== "cancelled" && (
                  <Button
                    variant="danger-outline"
                    size="sm"
                    onClick={() => setCancelTarget(booking._id)}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        title="Cancel this booking?"
        message="This action cannot be undone."
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
        loading={cancelLoading}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

export default MyBookings;
