
import { useEffect, useState } from "react";
import { Save, GraduationCap } from "lucide-react";

import api from "../services/api";

import {
  Loading,
  ErrorMessage,
  getError,
} from "../components/SharedUI";

function Profile() {
  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    college: "",
    department: "",
    year_of_study: "",
    city: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("accounts/profile/")
      .then((res) => {
        const data = res.data;

        setProfile(data);

        setForm({
          college: data.college || "",
          department: data.department || "",
          year_of_study: String(data.year_of_study || ""),
          city: data.city || "",
          phone: data.phone || "",
        });
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  function change(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setSuccess("");
  }

  async function save(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await api.patch("accounts/profile/", {
        ...form,
        year_of_study: Number(form.year_of_study),
      });

      setProfile(res.data);
      setSuccess("Your profile has been updated.");
      window.dispatchEvent(new Event("profile-updated"));
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  if (!profile) {
    return <ErrorMessage message={error} />;
  }

  const name =
    profile.full_name ||
    profile.username ||
    profile.user?.username ||
    "Student";

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">YOUR CAMPUS IDENTITY</span>
          <h1>My profile</h1>
          <p>Manage your personal and academic information.</p>
        </div>
      </div>

      <div className="cc-profile-cover">

        <div className="cc-avatar">
          {name[0].toUpperCase()}
        </div>

        <div>
          <h2>{name}</h2>
          <p>{profile.email || profile.user?.email}</p>
          <p>{profile.college}</p>
        </div>

      </div>

      <div className="cc-form-layout">

        <form className="cc-panel" onSubmit={save}>

          <ErrorMessage message={error} />

          {success && (
            <div className="cc-success" role="status">
              {success}
            </div>
          )}

          <div className="cc-form-grid">

            {[
              ["college", "College / University"],
              ["department", "Department"],
              ["city", "City"],
              ["phone", "Phone number (optional)"],
            ].map(([key, label]) => (
              <div className="cc-field" key={key}>
                <label htmlFor={key}>{label}</label>

                <input
                  id={key}
                  name={key}
                  value={form[key]}
                  onChange={change}
                  required={key !== "phone"}
                  maxLength={key === "phone" ? 15 : key === "college" ? 150 : 100}
                  type={key === "phone" ? "tel" : "text"}
                />
              </div>
            ))}

            <div className="cc-field">
              <label htmlFor="year_of_study">
                Year of study
              </label>

              <select
                id="year_of_study"
                name="year_of_study"
                value={form.year_of_study}
                onChange={change}
                required
              >
                <option value="">Select year</option>

                {[1, 2, 3, 4, 5].map((year) => (
                  <option key={year} value={year}>
                    Year {year}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="cc-form-footer">
            <button className="cc-btn" disabled={saving}>
              <Save size={17} />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>

        </form>

        <aside className="cc-tips">

          <GraduationCap size={40} color="#7861b5" />

          <h3>Your campus, your identity.</h3>

          <p>Keep your academic information accurate.</p>

          <p>
            Your phone number is optional and is not displayed
            on public resource cards.
          </p>

        </aside>

      </div>

    </div>
  );
}

export default Profile;
