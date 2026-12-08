
import { useState } from "react";
import { Link } from "react-router-dom";
import { Lightbulb, ArrowRight, LoaderCircle } from "lucide-react";

import {
  categories,
  getError,
  ErrorMessage,
} from "./SharedUI";

function ListingForm({ initialData, onSave, editing = false }) {
  const [form, setForm] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    category: initialData?.category || "Books",
    listing_type: initialData?.listing_type || "BORROW",
    condition: initialData?.condition || "GOOD",
    price: initialData?.price ?? "0",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function change(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "listing_type" && value === "DONATE"
        ? { price: "0" }
        : {}),
    }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        price: form.listing_type === "DONATE"
          ? "0"
          : form.price,
      });
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cc-form-layout">

      <form className="cc-panel" onSubmit={submit}>

        <ErrorMessage message={error} />

        <div className="cc-form-grid">

          <div className="cc-field cc-full">
            <label htmlFor="title">Item title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={change}
              placeholder="e.g. Engineering Mathematics"
              maxLength={150}
              required
            />
          </div>

          <div className="cc-field cc-full">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={change}
              placeholder="Tell other students about your item..."
              required
            />
          </div>

          <div className="cc-field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={change}
            >
              {Array.from(new Set([
                ...categories,
                form.category
              ])).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="cc-field">
            <label htmlFor="listing_type">Listing type</label>
            <select
              id="listing_type"
              name="listing_type"
              value={form.listing_type}
              onChange={change}
            >
              <option value="BORROW">Borrow</option>
              <option value="SELL">Sell</option>
              <option value="DONATE">Donate</option>
            </select>
          </div>

          <div className="cc-field">
            <label htmlFor="condition">Condition</label>
            <select
              id="condition"
              name="condition"
              value={form.condition}
              onChange={change}
            >
              <option value="NEW">New</option>
              <option value="LIKE_NEW">Like new</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
            </select>
          </div>

          <div className="cc-field">
            <label htmlFor="price">Price (₹)</label>
            <input
              id="price"
              type="number"
              name="price"
              min="0"
              max="99999999.99"
              step="0.01"
              value={form.price}
              onChange={change}
              disabled={form.listing_type === "DONATE"}
              required
            />
          </div>

        </div>

        <div className="cc-form-footer">

          <Link to="/my-listings" className="cc-btn secondary">
            Cancel
          </Link>

          <button className="cc-btn" disabled={saving}>
            {saving ? (
              <LoaderCircle size={17} className="cc-spin" />
            ) : (
              <ArrowRight size={17} />
            )}

            {saving
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Publish listing"}
          </button>

        </div>

      </form>

      <aside className="cc-tips">
        <Lightbulb size={35} color="#8b73bc" />

        <h3>A little sharing goes a long way.</h3>

        <p>Give your item a clear and descriptive title.</p>
        <p>Be accurate about its condition and price.</p>
        <p>Keep personal contact information out of public listings.</p>
        <p>Coordinate exchanges through CampusConnect messages.</p>
      </aside>

    </div>
  );
}

export default ListingForm;
