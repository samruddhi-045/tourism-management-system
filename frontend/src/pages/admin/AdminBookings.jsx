import { useEffect, useState } from "react";
import { getAllBookings, updateBookingStatus } from "../../api/bookings";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const STATUSES = ["pending", "confirmed", "cancelled"];

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllBookings();
      setBookings(res.data.bookings);
    } catch {
      setError("Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, []);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      await updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status } : b)));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Bookings</h1>
          <p>All customer bookings across the platform</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading bookings..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" message="Bookings will appear here once customers start booking." />
      ) : (
        <Card className="table-card">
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
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <div>{b.user?.name}</div>
                      <div className="text-muted" style={{ fontSize: "0.8125rem" }}>
                        {b.user?.email}
                      </div>
                    </td>
                    <td>{b.package?.title || "—"}</td>
                    <td>{new Date(b.travelDate).toLocaleDateString()}</td>
                    <td>{b.numberOfPeople}</td>
                    <td>${b.totalPrice}</td>
                    <td>
                      <div className="flex gap-sm">
                        <Badge status={b.status} />
                        <select
                          className="status-select"
                          value={b.status}
                          disabled={updatingId === b._id}
                          onChange={(e) => handleStatusChange(b._id, e.target.value)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default AdminBookings;
