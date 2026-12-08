
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Send,
  UserRound,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";

import {
  categoryArt,
  formatPrice,
  Loading,
  ErrorMessage,
  getError,
  asArray,
} from "../components/SharedUI";

function ListingDetails() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    setSuccess("");
    setMessage("");

    Promise.all([
      api.get(`listings/${id}/`),
      api.get("listings/mine/"),
    ])
      .then(([listing, owned]) => {
        setItem(listing.data);

        setIsOwner(
          asArray(owned.data).some(
            (resource) => String(resource.id) === id
          )
        );
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  async function sendRequest(e) {
    e.preventDefault();

    setSending(true);
    setError("");

    try {
      await api.post("item-requests/", {
        listing: Number(id),
        message: message.trim(),
      });

      setSuccess("Request sent successfully!");
      setMessage("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setSending(false);
    }
  }

  if (loading) return <Loading />;

  if (!item) {
    return <ErrorMessage message={error || "Listing not found."} />;
  }

  const { Icon, style } = categoryArt(item.category);

  return (
    <div className="cc-page">

      <Link to="/listings" className="cc-btn secondary">
        <ArrowLeft size={16} /> Back to resources
      </Link>

      <div
        className="cc-detail-grid"
        style={{ marginTop: 22 }}
      >

        <div className="cc-detail-art" style={style}>
          <Icon size={145} strokeWidth={1.2} />
        </div>

        <div className="cc-panel cc-detail-info">

          <span className="cc-kicker">
            {item.category} / {item.listing_type}
          </span>

          <h1>{item.title}</h1>

          <span className="cc-status">
            {item.condition?.replaceAll("_", " ")}
          </span>

          <div className="cc-price">
            {formatPrice(item)}
          </div>

          <p>{item.description}</p>

          <hr className="cc-divider" />

          <div className="cc-actions">
            <UserRound size={18} />
            <strong>{item.owner_username}</strong>
          </div>

          <p>Shared by a campus community member.</p>

          <hr className="cc-divider" />

          <ErrorMessage message={error} />

          {success && (
            <div className="cc-success">
              {success}
              {" "}
              <Link to="/requests">View requests</Link>
            </div>
          )}

          {isOwner ? (
            <Link
              className="cc-btn"
              to={`/listings/${id}/edit`}
            >
              Edit your listing
            </Link>
          ) : !item.is_available ? (
            <p>This item is currently unavailable.</p>
          ) : !success && (
            <form onSubmit={sendRequest}>

              <div className="cc-field">
                <label htmlFor="request-message">
                  Message to owner (optional)
                </label>

                <textarea
                  id="request-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hi! I'm interested in this item..."
                />
              </div>

              <button
                className="cc-btn"
                disabled={sending}
                style={{ marginTop: 15 }}
              >
                <Send size={16} />
                {sending ? "Sending..." : "Request item"}
              </button>

            </form>
          )}

          <p style={{ marginTop: 20, fontSize: 12 }}>
            <ShieldCheck size={15} />
            {" "}Private chat becomes available after acceptance.
          </p>

        </div>

      </div>

    </div>
  );
}

export default ListingDetails;
