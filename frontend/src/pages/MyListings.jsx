
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2 } from "lucide-react";

import api from "../services/api";

import {
  asArray,
  getError,
  ResourceCard,
  Loading,
  Empty,
  ErrorMessage,
} from "../components/SharedUI";

function MyListings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api.get("listings/mine/")
      .then((res) => setItems(asArray(res.data)))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  async function remove(item) {
    const confirmed = window.confirm(
      `Delete "${item.title}"? Related requests and chats may also be deleted.`
    );

    if (!confirmed) return;

    setDeleting(item.id);
    setError("");

    try {
      await api.delete(`listings/${item.id}/`);

      setItems((prev) =>
        prev.filter((listing) => listing.id !== item.id)
      );
    } catch (err) {
      setError(getError(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">YOUR CONTRIBUTIONS</span>
          <h1>My listings</h1>
          <p>Manage the resources you have shared.</p>
        </div>

        <Link className="cc-btn" to="/listings/create">
          <Plus size={17} /> New listing
        </Link>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        !error && (
          <Empty
            title="Your collection is empty"
            text="Start sharing resources with your community."
          >
            <Link className="cc-btn" to="/listings/create">
              Create your first listing
            </Link>
          </Empty>
        )
      ) : (
        <div className="cc-grid">

          {items.map((item) => (
            <ResourceCard key={item.id} item={item}>

              <span className={`cc-status ${
                item.is_available ? "available" : ""
              }`}>
                {item.is_available ? "Available" : "Unavailable"}
              </span>

              <Link
                className="cc-btn secondary"
                to={`/listings/${item.id}/edit`}
              >
                <Pencil size={14} /> Edit
              </Link>

              <button
                className="cc-btn danger"
                disabled={deleting === item.id}
                onClick={() => remove(item)}
              >
                <Trash2 size={14} />
                {deleting === item.id ? "Deleting..." : "Delete"}
              </button>

            </ResourceCard>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyListings;
