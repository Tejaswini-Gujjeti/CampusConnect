
import { Link } from "react-router-dom";

import {
  BookOpen,
  Headphones,
  PencilRuler,
  Shapes,
  ArrowUpRight,
  LoaderCircle,
  Package,
} from "lucide-react";

import "../pages/Campus.css";

export const categories = [
  "Books",
  "Electronics",
  "Stationery",
  "Others",
];

export const asArray = (data) =>
  Array.isArray(data) ? data : data?.results || [];

export function getError(error) {
  const data = error.response?.data;

  if (typeof data === "string") return data;

  if (data?.detail) return String(data.detail);

  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) =>
        `${key.replaceAll("_", " ")}: ${
          Array.isArray(value)
            ? value.join(" ")
            : typeof value === "object"
              ? JSON.stringify(value)
              : value
        }`
      )
      .join(" | ");
  }

  return "Something went wrong. Please try again.";
}

export function categoryArt(category) {
  const styles = {
    books: [BookOpen, "#eae4f7", "#7861b5"],
    electronics: [Headphones, "#e2eee7", "#4f8a72"],
    stationery: [PencilRuler, "#f8ebd8", "#b18549"],
    others: [Shapes, "#f5e3eb", "#ad6887"],
  };

  const [Icon, bg, color] =
    styles[category?.toLowerCase()] || styles.others;

  return {
    Icon,
    style: {
      "--art-bg": bg,
      "--art-ink": color,
    },
  };
}

export function formatPrice(item) {
  if (item.listing_type === "DONATE") return "Free";

  if (
    item.listing_type === "BORROW" &&
    Number(item.price) === 0
  ) {
    return "Free to borrow";
  }

  return `₹${Number(item.price || 0).toLocaleString("en-IN")}`;
}

export function Loading({ text = "Loading..." }) {
  return (
    <div className="cc-loading" role="status">
      <LoaderCircle className="cc-spin" size={25} />
      {text}
    </div>
  );
}

export function Empty({ title, text, children }) {
  return (
    <div className="cc-empty">
      <Package size={42} strokeWidth={1.3} />
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function ErrorMessage({ message }) {
  return message ? (
    <div className="cc-error" role="alert">
      {message}
    </div>
  ) : null;
}

export function ResourceCard({ item, children }) {
  const { Icon, style } = categoryArt(item.category);

  return (
    <article className="cc-resource">

      <Link to={`/listings/${item.id}`}>

        <div className="cc-resource-art" style={style}>
          <span className="cc-type">
            {item.listing_type}
          </span>

          <Icon size={70} strokeWidth={1.3} />

          <span className="cc-art-spark">✧</span>
        </div>

        <div className="cc-resource-body">

          <span className="cc-kicker">
            {item.category}
          </span>

          <h3>{item.title}</h3>

          <p>{item.description}</p>

          <div className="cc-resource-meta">
            <span>
              {item.condition?.replaceAll("_", " ")}
            </span>

            <span>
              {item.owner_username}
            </span>
          </div>

          <div className="cc-resource-bottom">
            <strong>{formatPrice(item)}</strong>
            <ArrowUpRight size={19} />
          </div>

        </div>

      </Link>

      {children && (
        <div className="cc-actions" style={{ padding: 10 }}>
          {children}
        </div>
      )}

    </article>
  );
}
