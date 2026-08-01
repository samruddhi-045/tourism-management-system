import { useState, useRef, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) => "nav-link" + (isActive ? " nav-link-active" : "");

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMobile}>
          <span className="navbar-brand-icon">🌍</span> Wanderly
        </Link>

        <nav className={`navbar-links ${mobileOpen ? "navbar-links-open" : ""}`}>
          <NavLink to="/" className={navLinkClass} onClick={closeMobile} end>
            Home
          </NavLink>
          <NavLink to="/destinations" className={navLinkClass} onClick={closeMobile}>
            Destinations
          </NavLink>
          <NavLink to="/packages" className={navLinkClass} onClick={closeMobile}>
            Packages
          </NavLink>
          {user && (
            <NavLink to="/my-bookings" className={navLinkClass} onClick={closeMobile}>
              My Bookings
            </NavLink>
          )}
          {user && (
            <NavLink to="/wishlist" className={navLinkClass} onClick={closeMobile}>
              Wishlist
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={navLinkClass} onClick={closeMobile}>
              Admin
            </NavLink>
          )}

          <div className="navbar-mobile-auth">
            {user ? (
              <button className="btn btn-outline btn-sm btn-block" onClick={handleLogout}>
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm btn-block" onClick={closeMobile}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm btn-block" onClick={closeMobile}>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="navbar-actions">
          {user ? (
            <div className="navbar-user" ref={menuRef}>
              <button className="navbar-avatar" onClick={() => setMenuOpen((v) => !v)}>
                {user.name.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div className="navbar-dropdown">
                  <p className="navbar-dropdown-name">{user.name}</p>
                  <p className="navbar-dropdown-email text-muted">{user.email}</p>
                  <hr />
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    Profile
                  </Link>
                  <Link to="/my-bookings" onClick={() => setMenuOpen(false)}>
                    My Bookings
                  </Link>
                  <Link to="/wishlist" onClick={() => setMenuOpen(false)}>
                    Wishlist
                  </Link>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          <button
            className={`navbar-hamburger ${mobileOpen ? "navbar-hamburger-open" : ""}`}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
