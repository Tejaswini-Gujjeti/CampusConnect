
import { useState } from "react";
import { Link, useNavigate ,useLocation} from "react-router-dom";

import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  Users,
  Sparkles,
} from "lucide-react";
import api from "../services/api";
import "./Auth.css";


function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.username.trim() || !formData.password) {
      setError("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("accounts/login/", formData);

      const accessToken = response.data.access;
      const refreshToken = response.data.refresh;

      if (!accessToken) {
        throw new Error("Login response did not contain an access token.");
      }

      localStorage.setItem("access_token", accessToken);

      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
      }

      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        data?.non_field_errors?.[0] ||
        "Invalid username or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-left">

        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={25} />
          </div>
          <span>CampusConnect</span>
        </div>

        <div className="auth-hero">
          <span className="hero-tag">
            <Sparkles size={14} /> YOUR CAMPUS. YOUR COMMUNITY.
          </span>

          <h1>
            Share more.
            <br />
            <span>Connect better.</span>
          </h1>

          <p>
            Discover useful resources, share what you have,
            and connect with students across your campus.
          </p>

          <div className="hero-features">

            <div className="hero-feature">
              <div className="feature-icon">
                <BookOpen size={20} />
              </div>
              <div>
                <strong>Share Resources</strong>
                <small>Borrow, sell or donate items.</small>
              </div>
            </div>

            <div className="hero-feature">
              <div className="feature-icon">
                <Users size={20} />
              </div>
              <div>
                <strong>Meet Your Community</strong>
                <small>Connect with fellow students.</small>
              </div>
            </div>

          </div>
        </div>

        <div className="auth-footer">
          Made for students, powered by community.
        </div>

        <div className="auth-decoration decoration-one"></div>
        <div className="auth-decoration decoration-two"></div>

      </div>

      <div className="auth-right">

        <div className="login-container">

          <div className="login-heading">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Continue your campus journey with us.</p>
          </div>
          {location.state?.message && (
  <div className="auth-success" role="status">
    {location.state.message}
  </div>
)}

          <form onSubmit={handleSubmit}>

            <div className="auth-field">
              <label>Username</label>
              <div className="auth-input-wrapper">
                <Mail size={18} />
                <input
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrapper">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="auth-error">{error}</div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="login-bottom">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </div>

        </div>

        <div className="auth-copyright">
          © 2026 CampusConnect. All rights reserved.
        </div>

      </div>
    </div>
  );
}

export default Login;
