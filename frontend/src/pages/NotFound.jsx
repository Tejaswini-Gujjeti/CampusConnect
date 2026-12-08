
import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import "./Campus.css";

function NotFound() {
  const loggedIn = Boolean(
    localStorage.getItem("access_token")
  );

  return (
    <div
      className="cc-page"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 25,
      }}
    >

      <div style={{ textAlign: "center" }}>

        <Compass
          size={90}
          strokeWidth={1.2}
          color="#a18acb"
          className="cc-banner-art-static"
        />

        <h1 style={{
          fontFamily: "Georgia, serif",
          fontSize: "clamp(80px, 15vw, 150px)",
          color: "#7861b5",
          fontWeight: 400,
        }}>
          404
        </h1>

        <h2>Looks like you've wandered off campus.</h2>

        <p style={{
          color: "#817b91",
          margin: "15px 0 25px",
        }}>
          The page you're looking for doesn't exist.
        </p>

        <Link
          className="cc-btn"
          to={loggedIn ? "/dashboard" : "/login"}
        >
          <ArrowLeft size={17} /> Go back home
        </Link>

      </div>

    </div>
  );
}

export default NotFound;
