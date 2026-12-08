
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  BookOpen,
  MapPin,
  CalendarDays,
  ArrowRight,
  Sparkles,
  Users,
  ShieldCheck,
  HeartHandshake,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";
import "./Auth.css";
import "./Register.css";

const initialForm = {
  full_name: "",
  username: "",
  email: "",
  college: "",
  department: "",
  year_of_study: "",
  city: "",
  password: "",
  confirm_password: "",
};

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Object.values(formData).some((value) => !value.trim())) {
      setError("Please fill in all the required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await api.post("accounts/register/", {
        ...formData,
        year_of_study: Number(formData.year_of_study),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully! Please sign in.",
        },
      });
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
                ? value
                : JSON.stringify(value);

            return `${field.replaceAll("_", " ")}: ${message}`;
          });

        setError(messages.join(" | "));
      } else {
        setError("Unable to register. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label, name, placeholder, Icon, type = "text") => (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>

      <div className="auth-input-wrapper">
        <Icon size={17} />

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={formData[name]}
          onChange={handleChange}
          required
        />
      </div>
    </div>
  );

  return (
    <div className="auth-page register-page">

      {/* Branding section */}

      <div className="auth-left register-left">

        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={25} />
          </div>
          <span>CampusConnect</span>
        </div>

        <div className="auth-hero">

          <span className="hero-tag">
            <Sparkles size={14} />
            A SMARTER CAMPUS EXPERIENCE
          </span>

          <h1>
            Together,
            <br />
            <span>we grow.</span>
          </h1>

          <p>
            Join a student community where sharing resources
            creates opportunities, friendships and a better
            campus experience.
          </p>

          <div className="register-visual">

            <div className="visual-orbit orbit-one"></div>
            <div className="visual-orbit orbit-two"></div>

            <div className="visual-center">
              <GraduationCap size={48} strokeWidth={1.5} />
            </div>

            <div className="floating-icon floating-book">
              <BookOpen size={25} />
            </div>

            <div className="floating-icon floating-users">
              <Users size={25} />
            </div>

            <div className="floating-icon floating-heart">
              <HeartHandshake size={25} />
            </div>

            <div className="floating-icon floating-shield">
              <ShieldCheck size={25} />
            </div>

          </div>

          <div className="register-benefits">
            <span><ShieldCheck size={15} /> Private conversations</span>
            <span><HeartHandshake size={15} /> Resource sharing</span>
            <span><Users size={15} /> Student community</span>
          </div>

        </div>

        <div className="auth-footer">
          Small connections. Bigger possibilities.
        </div>

        <div className="auth-decoration decoration-one"></div>
        <div className="auth-decoration decoration-two"></div>

      </div>

      {/* Registration form */}

      <div className="auth-right register-right">

        <div className="register-container">

          <div className="login-heading">

            <span className="welcome-label">
              JOIN THE COMMUNITY
            </span>

            <h2>Create your account</h2>

            <p>
              Your campus journey starts with a connection.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-section-heading">
              <User size={16} />
              <span>Personal information</span>
            </div>

            <div className="register-grid">

              {renderField(
                "Full Name",
                "full_name",
                "Your full name",
                User
              )}

              {renderField(
                "Username",
                "username",
                "Choose a username",
                User
              )}

              <div className="register-full-width">
                {renderField(
                  "Email Address",
                  "email",
                  "you@example.com",
                  Mail,
                  "email"
                )}
              </div>

            </div>

            <div className="register-section-heading">
              <GraduationCap size={18} />
              <span>Academic information</span>
            </div>

            <div className="register-grid">

              <div className="register-full-width">
                {renderField(
                  "College / University",
                  "college",
                  "Enter your college name",
                  Building2
                )}
              </div>

              {renderField(
                "Department",
                "department",
                "e.g. Computer Science",
                BookOpen
              )}

              <div className="auth-field">

                <label htmlFor="year_of_study">
                  Year of Study
                </label>

                <div className="auth-input-wrapper">

                  <CalendarDays size={17} />

                  <select
                    id="year_of_study"
                    name="year_of_study"
                    value={formData.year_of_study}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="5">5th Year</option>
                  </select>

                </div>
              </div>

              <div className="register-full-width">
                {renderField(
                  "City",
                  "city",
                  "Enter your city",
                  MapPin
                )}
              </div>

            </div>

            <div className="register-section-heading">
              <Lock size={16} />
              <span>Account security</span>
            </div>

            <div className="register-grid">

              <div className="auth-field">

                <label htmlFor="password">Password</label>

                <div className="auth-input-wrapper">

                  <Lock size={17} />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Min. 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword
                      ? <EyeOff size={17} />
                      : <Eye size={17} />}
                  </button>

                </div>
              </div>

              <div className="auth-field">

                <label htmlFor="confirm_password">
                  Confirm Password
                </label>

                <div className="auth-input-wrapper">

                  <Lock size={17} />

                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm_password"
                    placeholder="Repeat password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword
                      ? <EyeOff size={17} />
                      : <Eye size={17} />}
                  </button>

                </div>
              </div>

            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button register-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="spinner" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <div className="login-bottom">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="register-copyright">
            © 2026 CampusConnect
          </div>

        </div>

      </div>
    </div>
  );
}

export default Register;
