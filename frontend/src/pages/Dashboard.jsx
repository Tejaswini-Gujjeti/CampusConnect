
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Headphones,
  PencilRuler,
  Shapes,
  Package,
  ArrowLeftRight,
  MessageCircle,
  Plus,
  GraduationCap,
  Sparkles,
  Search,
  RefreshCw,
  Clock3,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import "./Dashboard.css";

const categories = [
  {
    name: "Books",
    description: "Read. Learn. Share.",
    icon: BookOpen,
    theme: "lavender",
  },
  {
    name: "Electronics",
    description: "Power your ideas.",
    icon: Headphones,
    theme: "mint",
  },
  {
    name: "Stationery",
    description: "Create something.",
    icon: PencilRuler,
    theme: "peach",
  },
  {
    name: "Others",
    description: "Discover more.",
    icon: Shapes,
    theme: "rose",
  },
];

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  return data?.results || [];
};

const getCount = (data) => {
  return data?.count ?? getArray(data).length;
};

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);

  const [stats, setStats] = useState({
    listings: null,
    requests: null,
    conversations: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("accounts/profile/"),
        api.get("listings/"),
        api.get("item-requests/sent/"),
        api.get("chat/conversations/"),
      ]);

      if (!active) return;

      const [
        profileResult,
        listingsResult,
        requestsResult,
        chatResult,
      ] = results;

      if (profileResult.status === "fulfilled") {
        setProfile(profileResult.value.data);
      }

      if (listingsResult.status === "fulfilled") {
        setListings(
          getArray(listingsResult.value.data).slice(0, 6)
        );
      }

      setStats({
        listings:
          listingsResult.status === "fulfilled"
            ? getCount(listingsResult.value.data)
            : null,

        requests:
          requestsResult.status === "fulfilled"
            ? getCount(requestsResult.value.data)
            : null,

        conversations:
          chatResult.status === "fulfilled"
            ? getCount(chatResult.value.data)
            : null,
      });

      if (results.some((result) => result.status === "rejected")) {
        setError(
          "Some information could not be loaded. Please try again."
        );
      }

      setLoading(false);
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [reload]);

  const studentName =
    profile?.first_name ||
    profile?.full_name?.split(" ")[0] ||
    profile?.username ||
    profile?.user?.username ||
    "Student";

  const statistics = [
    {
      label: "Available resources",
      value: stats.listings,
      icon: Package,
      path: "/listings",
      theme: "lavender",
    },
    {
      label: "Your sent requests",
      value: stats.requests,
      icon: ArrowLeftRight,
      path: "/requests",
      theme: "mint",
    },
    {
      label: "Conversations",
      value: stats.conversations,
      icon: MessageCircle,
      path: "/chat",
      theme: "peach",
    },
  ];

  const getCategory = (name) => {
    return (
      categories.find(
        (category) =>
          category.name.toLowerCase() ===
          name?.toLowerCase()
      ) || categories[3]
    );
  };

  const formatPrice = (item) => {
    if (item.listing_type === "DONATE") {
      return "Free";
    }

    if (item.listing_type === "BORROW") {
      return Number(item.price) > 0
        ? `₹${Number(item.price).toLocaleString("en-IN")}`
        : "Free to borrow";
    }

    return `₹${Number(item.price).toLocaleString("en-IN")}`;
  };

  return (
    <div className="cc-dashboard">

      {/* Welcome header */}

      <div className="dash-welcome dash-enter">

        <div>
          <div className="dash-eyebrow">
            <span className="dash-online-dot"></span>
            YOUR CAMPUS SPACE
          </div>

          <h1>Hello, {studentName}.</h1>

          <p>
            A little sharing makes campus life better.
          </p>
        </div>

        <Link
          to="/listings/create"
          className="dash-create-button"
        >
          <Plus size={19} />
          Add a listing
        </Link>

      </div>

      {/* Hero banner */}

      <section className="dash-hero dash-enter">

        <div className="dash-hero-content">

          <span className="dash-hero-tag">
            <Sparkles size={14} />
            BUILT FOR STUDENTS
          </span>

          <h2>
            Good things
            <br />
            grow <em>together.</em>
          </h2>

          <p>
            Find the resources you need, give unused items
            a second life and make meaningful connections.
          </p>

          <Link
            to="/listings"
            className="dash-explore-button"
          >
            Explore resources
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* CSS-based illustration */}

        <div className="dash-art" aria-hidden="true">

          <div className="dash-art-circle"></div>
          <div className="dash-art-orbit"></div>

          <div className="dash-art-star star-one">✦</div>
          <div className="dash-art-star star-two">✧</div>
          <div className="dash-art-star star-three">✦</div>

          <div className="dash-art-book">

            <div className="art-book-page">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="art-book-page">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>

          </div>

          <div className="dash-art-float art-message">
            <MessageCircle size={30} strokeWidth={1.7} />
          </div>

          <div className="dash-art-float art-graduate">
            <GraduationCap size={34} strokeWidth={1.7} />
          </div>

          <div className="dash-art-note">
            <span>share a little.</span>
            <strong>grow a lot.</strong>
          </div>

        </div>

      </section>

      {/* Error state */}

      {error && (
        <div className="dash-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setReload((prev) => prev + 1)}
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}

      <section className="dash-stat-grid">

        {statistics.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <Link
              to={stat.path}
              key={stat.label}
              className="dash-stat dash-enter"
              style={{ "--delay": `${index * 80 + 120}ms` }}
            >

              <div className={`dash-stat-icon ${stat.theme}`}>
                <Icon size={23} strokeWidth={1.8} />
              </div>

              <div className="dash-stat-info">

                {loading ? (
                  <div className="dash-skeleton skeleton-number" />
                ) : (
                  <strong>
                    {stat.value === null
                      ? "—"
                      : String(stat.value).padStart(2, "0")}
                  </strong>
                )}

                <span>{stat.label}</span>

              </div>

              <ArrowUpRight
                className="dash-stat-arrow"
                size={18}
              />

            </Link>
          );
        })}

      </section>

      {/* Categories */}

      <section className="dash-section dash-enter">

        <div className="dash-section-heading">

          <div>
            <span className="dash-section-kicker">
              FIND YOUR THING
            </span>
            <h2>Explore by category</h2>
          </div>

          <Link to="/listings" className="dash-text-link">
            All categories
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="dash-category-grid">

          {categories.map((category, index) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                to={`/listings?category=${encodeURIComponent(
                  category.name
                )}`}
                className={`dash-category ${category.theme}`}
                style={{ "--delay": `${index * 70}ms` }}
              >

                <ArrowUpRight
                  size={18}
                  className="category-arrow"
                />

                <div className="category-art">
                  <div className="category-circle"></div>
                  <Icon size={51} strokeWidth={1.4} />
                  <span className="category-sparkle">✦</span>
                </div>

                <h3>{category.name}</h3>
                <p>{category.description}</p>

              </Link>
            );
          })}

        </div>

      </section>

      {/* Recent listings */}

      <section className="dash-section dash-enter">

        <div className="dash-section-heading">

          <div>
            <span className="dash-section-kicker">
              THE CAMPUS MARKETPLACE
            </span>

            <h2>Fresh on campus</h2>
            <p>Recently shared by fellow students.</p>
          </div>

          <Link to="/listings" className="dash-text-link">
            View all items
            <ArrowRight size={15} />
          </Link>

        </div>

        {loading ? (

          <div className="dash-listing-grid">

            {[1, 2, 3].map((item) => (
              <div className="dash-listing-card" key={item}>
                <div className="dash-skeleton skeleton-image" />
                <div className="dash-listing-body">
                  <div className="dash-skeleton skeleton-line" />
                  <div className="dash-skeleton skeleton-short" />
                </div>
              </div>
            ))}

          </div>

        ) : listings.length > 0 ? (

          <div className="dash-listing-grid">

            {listings.map((item, index) => {
              const category = getCategory(item.category);
              const Icon = category.icon;

              return (
                <Link
                  to={`/listings/${item.id}`}
                  className="dash-listing-card dash-enter"
                  key={item.id}
                  style={{ "--delay": `${index * 70}ms` }}
                >

                  <div className={`listing-art ${category.theme}`}>

                    <span
                      className={`listing-type ${item.listing_type?.toLowerCase()}`}
                    >
                      {item.listing_type}
                    </span>

                    <div className="listing-art-circle"></div>

                    <Icon
                      size={66}
                      strokeWidth={1.3}
                      className="listing-art-icon"
                    />

                    <span className="listing-art-sparkle">✧</span>

                  </div>

                  <div className="dash-listing-body">

                    <span className="listing-category">
                      {item.category}
                    </span>

                    <h3>{item.title}</h3>

                    <p className="listing-description">
                      {item.description}
                    </p>

                    <div className="listing-meta">

                      <span>
                        <Package size={13} />
                        {item.condition?.replaceAll("_", " ")}
                      </span>

                      <span>
                        <Clock3 size={13} />
                        {item.created_at
                          ? new Date(
                              item.created_at
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })
                          : "Recently added"}
                      </span>

                    </div>

                    <div className="listing-bottom">

                      <strong>{formatPrice(item)}</strong>

                      <span className="listing-open">
                        <ArrowUpRight size={18} />
                      </span>

                    </div>

                  </div>

                </Link>
              );
            })}

          </div>

        ) : (

          <div className="dash-empty">

            <div className="dash-empty-icon">
              <Search size={30} strokeWidth={1.5} />
            </div>

            <h3>
              {error
                ? "Resources are currently unavailable"
                : "Nothing shared yet"}
            </h3>

            <p>
              {error
                ? "Try refreshing to load campus resources."
                : "Be the first to share something with your campus community."}
            </p>

            {!error && (
              <Link
                to="/listings/create"
                className="dash-create-button"
              >
                <Plus size={17} />
                Create a listing
              </Link>
            )}

          </div>

        )}

      </section>

      <footer className="dash-footer">
        <GraduationCap size={17} />
        Made for students. Better together.
      </footer>

    </div>
  );
}

export default Dashboard;
