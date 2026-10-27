import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPackageById } from "../api/packages";
import { getPackageReviews, createReview, deleteReview } from "../api/reviews";
import { createBooking, getAvailability } from "../api/bookings";
import { getMyWishlist, addToWishlist, removeFromWishlist } from "../api/wishlist";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Thumb from "../components/ui/Thumb";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";
import StarRating from "../components/ui/StarRating";
import EmptyState from "../components/ui/EmptyState";
import "./PackageDetail.css";

function PackageDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [wishlistItemId, setWishlistItemId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [booking, setBooking] = useState({ numberOfPeople: 1, travelDate: "" });
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [seatsLeft, setSeatsLeft] = useState(null); // null = unknown / no date picked

  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewError, setReviewError] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const loadReviews = useCallback(async () => {
    const res = await getPackageReviews(id);
    setReviews(res.data.reviews);
  }, [id]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const pkgRes = await getPackageById(id);
        setPkg(pkgRes.data.package);
        await loadReviews();

        if (user) {
          const wishRes = await getMyWishlist();
          const match = wishRes.data.wishlist.find((w) => w.package?._id === id);
          setWishlistItemId(match ? match._id : null);
        }
      } catch {
        setError("Package not found.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user, loadReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const myReview = useMemo(() => reviews.find((r) => r.user?._id === user?.id), [reviews, user]);

   const loadAvailability = useCallback(
    async (date) => {
      if (!date) {
        setSeatsLeft(null);
        return;
      }
      try {
        const res = await getAvailability(id, date);
        setSeatsLeft(res.data.seatsLeft);
      } catch {
        setSeatsLeft(null); // the server still checks on submit
      }
    },
    [id]
  );

  useEffect(() => {
    loadAvailability(booking.travelDate);
  }, [booking.travelDate, loadAvailability]);

  const handleBookingChange = (e) => {
    setBookingSuccess("");
    setBooking({ ...booking, [e.target.name]: e.target.value });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError("");
    setBookingSuccess("");

    if (!user) {
      navigate("/login", { state: { from: { pathname: `/packages/${id}` } } });
      return;
    }

    const people = Number(booking.numberOfPeople);
    if (people > pkg.maxGroupSize) {
      setBookingError(`Number of people exceeds max group size of ${pkg.maxGroupSize}`);
      return;
    }
       if (!booking.travelDate) {
      setBookingError("Please select a travel date");
      return;
    }
    if (seatsLeft !== null && people > seatsLeft) {
      setBookingError(
        seatsLeft === 0 ? "Sold out for this date" : `Only ${seatsLeft} seats left for this date`
      );
      return;
    }

    setBookingLoading(true);
    try {
      await createBooking({
        packageId: id,
        numberOfPeople: people,
        travelDate: booking.travelDate,
      });
      setBookingSuccess("Booking confirmed! View it in My Bookings.");
      setBooking({ numberOfPeople: 1, travelDate: "" });
    } catch (err) {
      setBookingError(err.response?.data?.message || "Could not create booking");
      loadAvailability(booking.travelDate); // someone else may have taken the seats
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/packages/${id}` } } });
      return;
    }
    setWishlistLoading(true);
    try {
      if (wishlistItemId) {
        await removeFromWishlist(wishlistItemId);
        setWishlistItemId(null);
      } else {
        const res = await addToWishlist(id);
        setWishlistItemId(res.data.wishlistItem._id);
      }
    } catch {
      // silently ignore; UI stays in previous state
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");

    if (!user) {
      navigate("/login", { state: { from: { pathname: `/packages/${id}` } } });
      return;
    }
    if (!reviewForm.comment.trim()) {
      setReviewError("Please write a comment");
      return;
    }

    setReviewLoading(true);
    try {
      await createReview({ packageId: id, rating: reviewForm.rating, comment: reviewForm.comment });
      setReviewForm({ rating: 5, comment: "" });
      await loadReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || "Could not submit review");
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    await deleteReview(reviewId);
    await loadReviews();
  };

  if (loading) return <Spinner label="Loading package..." />;
  if (error || !pkg) {
    return (
      <div className="container section">
        <Alert>{error || "Package not found."}</Alert>
      </div>
    );
  }

  return (
    <div className="container section pkg-detail">
      <Link to="/packages" className="page-back-link">
        ← Back to Packages
      </Link>
      <div className="pkg-detail-grid">
        <div>
          <Thumb src={pkg.imageUrl} alt={pkg.title} className="pkg-detail-image" />

          <div className="pkg-detail-header">
            <div>
              <h1>{pkg.title}</h1>
              {pkg.destination && (
                <Link to={`/destinations/${pkg.destination._id}`} className="pkg-detail-destination">
                  📍 {pkg.destination.name}, {pkg.destination.location}
                </Link>
              )}
            </div>
            <button
              className={`wishlist-btn ${wishlistItemId ? "wishlist-btn-active" : ""}`}
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              aria-label="Toggle wishlist"
            >
              {wishlistItemId ? "♥" : "♡"}
            </button>
          </div>

          <StarRating value={averageRating} showValue count={reviews.length} />

          <div className="pkg-facts">
            <div className="pkg-fact">
              <span className="pkg-fact-label">Duration</span>
              <span className="pkg-fact-value">{pkg.duration} days</span>
            </div>
            <div className="pkg-fact">
              <span className="pkg-fact-label">Group size</span>
              <span className="pkg-fact-value">Up to {pkg.maxGroupSize}</span>
            </div>
            <div className="pkg-fact">
              <span className="pkg-fact-label">Price</span>
              <span className="pkg-fact-value">${pkg.price} / person</span>
            </div>
          </div>

          <p className="pkg-description">{pkg.description}</p>

          <section className="pkg-reviews">
            <h2>Reviews</h2>

            {reviews.length === 0 ? (
              <EmptyState icon="⭐" title="No reviews yet" message="Be the first to share your experience." />
            ) : (
              <ul className="review-list">
                {reviews.map((review) => (
                  <li key={review._id} className="review-item">
                    <div className="flex-between">
                      <div>
                        <p className="review-author">{review.user?.name || "Traveler"}</p>
                        <StarRating value={review.rating} size={14} />
                      </div>
                      {(review.user?._id === user?.id || user?.role === "admin") && (
                        <button className="review-delete" onClick={() => handleDeleteReview(review._id)}>
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}

            {user && !myReview && (
              <form className="form review-form" onSubmit={handleReviewSubmit}>
                <h3>Write a review</h3>
                <Alert>{reviewError}</Alert>
                <div className="field">
                  <label>Your rating</label>
                  <StarRating
                    value={reviewForm.rating}
                    onChange={(v) => setReviewForm({ ...reviewForm, rating: v })}
                    size={26}
                  />
                </div>
                <div className="field">
                  <label htmlFor="comment">Your review</label>
                  <textarea
                    id="comment"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="Tell other travelers about your experience..."
                    required
                  />
                </div>
                <Button type="submit" loading={reviewLoading} variant="outline">
                  Submit Review
                </Button>
              </form>
            )}
          </section>
        </div>

        <Card className="booking-card">
          <h3>Book this package</h3>
          <p className="booking-price">
            ${pkg.price} <span className="text-muted">/ person</span>
          </p>

          <Alert variant="success">{bookingSuccess}</Alert>
          <Alert>{bookingError}</Alert>

          <form className="form" onSubmit={handleBookingSubmit}>
            <div className="field">
              <label htmlFor="numberOfPeople">Number of people</label>
              <input
                id="numberOfPeople"
                type="number"
                name="numberOfPeople"
                min={1}
                max={seatsLeft > 0 ? Math.min(pkg.maxGroupSize, seatsLeft) : pkg.maxGroupSize}
                value={booking.numberOfPeople}
                onChange={handleBookingChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="travelDate">Travel date</label>
              <input
                id="travelDate"
                type="date"
                name="travelDate"
                min={new Date().toISOString().split("T")[0]}
                                value={booking.travelDate}
                onChange={handleBookingChange}
                required
              />
              {seatsLeft !== null && (
                <p className={`seats-left ${seatsLeft === 0 ? "seats-left-out" : ""}`}>
                  {seatsLeft === 0 ? "Sold out for this date" : `${seatsLeft} seats left`}
                </p>
              )}
            </div>
            <div className="booking-total">
              <span>Total</span>
              <span className="booking-total-value">
                ${(pkg.price * (Number(booking.numberOfPeople) || 0)).toFixed(2)}
              </span>
            </div>
            <Button
              type="submit"
              size="lg"
              className="btn-block"
              loading={bookingLoading}
              disabled={Boolean(user) && seatsLeft === 0}
            >
              {user ? "Book Now" : "Login to Book"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default PackageDetail;
