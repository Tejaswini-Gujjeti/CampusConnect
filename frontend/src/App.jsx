
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Layout and authentication
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Main pages
import Dashboard from "./pages/Dashboard";
import Listings from "./pages/Listings";
import ListingDetails from "./pages/ListingDetails";
import CreateListing from "./pages/CreateListing";
import EditListing from "./pages/EditListing";
import MyListings from "./pages/MyListings";
import Requests from "./pages/Requests";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Protected Routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<AppLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/listings"
              element={<Listings />}
            />

            <Route
              path="/listings/create"
              element={<CreateListing />}
            />

            <Route
              path="/listings/:id"
              element={<ListingDetails />}
            />

            <Route
              path="/listings/:id/edit"
              element={<EditListing />}
            />

            <Route
              path="/my-listings"
              element={<MyListings />}
            />

            <Route
              path="/requests"
              element={<Requests />}
            />

            <Route
              path="/chat"
              element={<Chat />}
            />

            <Route
              path="/chat/:conversationId"
              element={<Chat />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

          </Route>

        </Route>

        {/* Page Not Found */}

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
