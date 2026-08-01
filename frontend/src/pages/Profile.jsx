import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import "./Profile.css";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="container section profile-page">
      <div className="section-header">
        <div>
          <h1>My Profile</h1>
          <p>Your account details</p>
        </div>
      </div>

      <Card className="profile-card">
        <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
        <h2>{user.name}</h2>
        <Badge tone={user.role === "admin" ? "info" : "neutral"}>{user.role}</Badge>

        <div className="profile-fields">
          <div className="profile-field">
            <span className="text-muted">Email</span>
            <span>{user.email}</span>
          </div>
          <div className="profile-field">
            <span className="text-muted">Phone</span>
            <span>{user.phone || "Not provided"}</span>
          </div>
          <div className="profile-field">
            <span className="text-muted">Member since</span>
            <span>
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
            </span>
          </div>
        </div>

        <Button variant="danger-outline" onClick={handleLogout} className="btn-block">
          Logout
        </Button>
      </Card>
    </div>
  );
}

export default Profile;
