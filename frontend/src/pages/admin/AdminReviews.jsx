import { useEffect, useState } from "react";
import { getAllReviews, deleteReview } from "../../api/reviews";
import Card from "../../components/ui/Card";
import StarRating from "../../components/ui/StarRating";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllReviews();
      setReviews(res.data.reviews);
    } catch {
      setError("Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteReview(deleteTarget);
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Reviews</h1>
          <p>All ratings and reviews left by travelers</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading reviews..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="Reviews left on packages will show up here." />
      ) : (
        <Card className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review._id}>
                    <td>
                      <div>{review.user?.name || "Deleted user"}</div>
                      <div className="text-muted" style={{ fontSize: "0.8125rem" }}>
                        {review.user?.email}
                      </div>
                    </td>
                    <td>{review.package?.title || "Deleted package"}</td>
                    <td>
                      <StarRating value={review.rating} size={14} />
                    </td>
                    <td style={{ maxWidth: 320 }}>{review.comment}</td>
                    <td>{new Date(review.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(review._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this review?"
        message="This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminReviews;
