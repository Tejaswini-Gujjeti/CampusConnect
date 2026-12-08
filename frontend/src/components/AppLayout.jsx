
import { useEffect, useState } from "react";

import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Search,
  PlusCircle,
  Package,
  ClipboardList,
  MessageCircle,
  GraduationCap,
  UserRound,
  LogOut,
} from "lucide-react";

import api from "../services/api";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Explore Items",
    path: "/listings",
    icon: Search,
  },
  {
    name: "Add Listing",
    path: "/listings/create",
    icon: PlusCircle,
  },
  {
    name: "My Listings",
    path: "/my-listings",
    icon: Package,
  },
  {
    name: "Requests",
    path: "/requests",
    icon: ClipboardList,
  },
  {
    name: "Messages",
    path: "/chat",
    icon: MessageCircle,
  },
  {
    name: "My Profile",
    path: "/profile",
    icon: UserRound,
  },
];

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let active = true;

    function loadProfile() {
      api.get("accounts/profile/")
        .then((res) => {
          if (active) setProfile(res.data);
        })
        .catch(() => {});
    }

    loadProfile();

    window.addEventListener("profile-updated", loadProfile);

    return () => {
      active = false;
      window.removeEventListener("profile-updated", loadProfile);
    };
  }, []);

  const name =
    profile?.full_name ||
    profile?.username ||
    profile?.user?.username ||
    "Student";

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>

          <div className="brand-name">
            Campus<span>Connect</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="nav-menu">

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={item.name}
                aria-label={item.name}
                end={item.path !== "/chat"}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <NavLink to="/profile" className="profile-mini">

            <div className="avatar">
              {name[0].toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{name}</strong>
              <small>Campus Member</small>
            </div>

          </NavLink>

          <button
            className="nav-link logout-link"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>

      </aside>

      <main className="main-area">

        <header className="topbar">

          <div className="topbar-title">
            CampusConnect
          </div>

          <NavLink to="/profile" className="avatar">
            {name[0].toUpperCase()}
          </NavLink>

        </header>

        <section
          className="page-content"
          key={location.pathname}
        >
          <Outlet />
        </section>

      </main>

    </div>
  );
}

export default AppLayout;
