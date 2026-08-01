import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="container not-found">
      <p className="not-found-code">404</p>
      <h1>Page not found</h1>
      <p className="text-muted">The page you're looking for doesn't exist or has moved.</p>
      <Button as={Link} to="/" size="lg">
        Back to Home
      </Button>
    </div>
  );
}

export default NotFound;
