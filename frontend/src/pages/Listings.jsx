
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Plus, BookOpen } from "lucide-react";

import api from "../services/api";

import {
  categories,
  asArray,
  getError,
  Loading,
  Empty,
  ErrorMessage,
  ResourceCard,
} from "../components/SharedUI";

function Listings() {
  const [params, setParams] = useSearchParams();

  const category = params.get("category") || "";
  const type = params.get("listing_type") || "";

  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const response = await api.get("listings/", {
          signal: controller.signal,
          params: {
            search: search || undefined,
            category: category || undefined,
            listing_type: type || undefined,
            condition: condition || undefined,
          },
        });

        if (!controller.signal.aborted) {
          setItems(asArray(response.data));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getError(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, type, condition]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);

    if (value) next.set(key, value);
    else next.delete(key);

    setParams(next);
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">DISCOVER & SHARE</span>
          <h1>Explore resources</h1>
          <p>Find useful things shared by fellow students.</p>
        </div>

        <Link className="cc-btn" to="/listings/create">
          <Plus size={17} /> Add listing
        </Link>
      </div>

      <div className="cc-banner">
        <BookOpen className="cc-banner-art" size={130} />
        <h2>Good finds. Better connections.</h2>
        <p>Give everyday resources a second life.</p>
      </div>

      <div className="cc-search">
        <Search size={21} />

        <input
          aria-label="Search resources"
          placeholder="Search books, calculators, notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="cc-filter-row">

        {["", ...categories].map((name) => (
          <button
            key={name}
            className={`cc-chip ${category === name ? "active" : ""}`}
            onClick={() => updateFilter("category", name)}
          >
            {name || "All categories"}
          </button>
        ))}

      </div>

      <div className="cc-filter-row">

        {["", "BORROW", "SELL", "DONATE"].map((value) => (
          <button
            key={value}
            className={`cc-chip ${type === value ? "active" : ""}`}
            onClick={() => updateFilter("listing_type", value)}
          >
            {value === "SELL" ? "BUY" : value || "All types"}
          </button>
        ))}

        <select
          className="cc-filter-select"
          aria-label="Item condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        >
          <option value="">All conditions</option>
          <option value="NEW">New</option>
          <option value="LIKE_NEW">Like new</option>
          <option value="GOOD">Good</option>
          <option value="FAIR">Fair</option>
        </select>

      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading text="Finding campus resources..." />
      ) : error ? null : items.length === 0 ? (
        <Empty
          title="No matching resources"
          text="Try a different search or category."
        />
      ) : (
        <>
          <p className="cc-result-count">
            {items.length} resources found
          </p>

          <div className="cc-grid">
            {items.map((item) => (
              <ResourceCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}

    </div>
  );
}

export default Listings;
