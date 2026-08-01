import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import "./Admin.css";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/destinations", label: "Destinations", icon: "📍" },
  { to: "/admin/packages", label: "Packages", icon: "🧳" },
  { to: "/admin/bookings", label: "Bookings", icon: "📅" },
  { to: "/admin/reviews", label: "Reviews", icon: "⭐" },
];

function AdminLayout() {
  const location = useLocation();
  const isDashboard = location.pathname === "/admin";

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          🌍 Wanderly
        </Link>
        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => "admin-nav-link" + (isActive ? " admin-nav-link-active" : "")}
            >
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="admin-nav-link admin-exit">
          ← Back to site
        </Link>
      </aside>
      <div className="admin-content">
        {!isDashboard && (
          <Link to="/admin" className="admin-back-link">
            ← Back to Dashboard
          </Link>
        )}
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;
