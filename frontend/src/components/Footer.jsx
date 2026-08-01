import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-logo">🌍 Wanderly</p>
          <p className="text-muted">
            Curated travel packages and destinations, booked simply and managed with care.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/destinations">Destinations</Link>
          <Link to="/packages">Packages</Link>
          <Link to="/register">Create an account</Link>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/my-bookings">My Bookings</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/profile">Profile</Link>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <p className="text-muted">support@wanderly.example</p>
          <p className="text-muted">Mon-Fri, 9am-6pm</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="text-muted">© {new Date().getFullYear()} Wanderly. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
