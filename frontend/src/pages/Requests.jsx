
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MessageCircle,
  Check,
  X,
  PackageCheck,
  RotateCcw,
} from "lucide-react";

import api from "../services/api";

import {
  asArray,
  getError,
  Loading,
  Empty,
  ErrorMessage,
} from "../components/SharedUI";

function Requests() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("received");
  const [requests, setRequests] = useState([]);
  const [ownedItems, setOwnedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    Promise.all([
      api.get(`item-requests/${tab}/`),
      api.get("listings/mine/"),
    ])
      .then(([result, owned]) => {
        if (!active) return;

        setRequests(asArray(result.data));
        setOwnedItems(asArray(owned.data));
      })
      .catch((err) => {
        if (active) setError(getError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tab, reload]);

  async function updateStatus(id, action) {
    if (!window.confirm(`Confirm ${action}?`)) return;

    setBusy(id);
    setError("");

    try {
      await api.post(`item-requests/${id}/${action}/`);
      setReload((prev) => prev + 1);
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(null);
    }
  }

  async function openChat(id) {
    setBusy(id);
    setError("");

    try {
      const response = await api.post("chat/conversations/", {
        item_request_id: id,
      });

      navigate(`/chat/${response.data.id}`);
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(null);
    }
  }

  function isBorrowRequest(request) {
    const listing = ownedItems.find(
      (item) => item.id === request.listing
    );

    return listing?.listing_type === "BORROW";
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">CAMPUS EXCHANGES</span>
          <h1>Item requests</h1>
          <p>Manage your incoming and outgoing resource requests.</p>
        </div>
      </div>

      <div className="cc-filter-row">

        <button
          className={`cc-chip ${tab === "received" ? "active" : ""}`}
          onClick={() => setTab("received")}
        >
          Received requests
        </button>

        <button
          className={`cc-chip ${tab === "sent" ? "active" : ""}`}
          onClick={() => setTab("sent")}
        >
          Sent requests
        </button>

      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading />
      ) : requests.length === 0 ? (
        !error && (
          <Empty
            title="No requests yet"
            text="Your resource exchanges will appear here."
          />
        )
      ) : (
        <div className="cc-request-list">

          {requests.map((request) => {

            const disabled = busy !== null;

            return (
              <article className="cc-request" key={request.id}>

                <div>

                  <span className={`cc-status ${
                    request.status.toLowerCase()
                  }`}>
                    {request.status.replaceAll("_", " ")}
                  </span>

                  <h3>{request.listing_title}</h3>

                  <p>
                    {tab === "received"
                      ? `Requested by ${request.requester_username}`
                      : `Shared by ${request.owner_username}`}
                  </p>

                  {request.message && (
                    <p style={{ marginTop: 9 }}>
                      {request.message}
                    </p>
                  )}

                  <p style={{ marginTop: 9, fontSize: 11 }}>
                    {new Date(request.created_at).toLocaleDateString("en-IN")}
                  </p>

                </div>

                <div className="cc-actions">

                  {tab === "received" &&
                    request.status === "PENDING" && (
                    <>
                      <button
                        className="cc-btn"
                        disabled={disabled}
                        onClick={() => updateStatus(request.id, "accept")}
                      >
                        <Check size={15} /> Accept
                      </button>

                      <button
                        className="cc-btn danger"
                        disabled={disabled}
                        onClick={() => updateStatus(request.id, "reject")}
                      >
                        <X size={15} /> Reject
                      </button>
                    </>
                  )}

                  {tab === "sent" &&
                    request.status === "PENDING" && (
                    <button
                      className="cc-btn danger"
                      disabled={disabled}
                      onClick={() => updateStatus(request.id, "cancel")}
                    >
                      Cancel request
                    </button>
                  )}

                  {tab === "received" &&
                    request.status === "ACCEPTED" && (
                    <button
                      className="cc-btn secondary"
                      disabled={disabled}
                      onClick={() => updateStatus(request.id, "handover")}
                    >
                      <PackageCheck size={15} />
                      Mark handed over
                    </button>
                  )}

                  {tab === "received" &&
                    request.status === "HANDED_OVER" &&
                    isBorrowRequest(request) && (
                    <button
                      className="cc-btn"
                      disabled={disabled}
                      onClick={() => updateStatus(request.id, "return")}
                    >
                      <RotateCcw size={15} />
                      Mark returned
                    </button>
                  )}

                  {[
                    "ACCEPTED",
                    "HANDED_OVER",
                    "RETURNED",
                  ].includes(request.status) && (
                    <button
                      className="cc-btn secondary"
                      disabled={disabled}
                      onClick={() => openChat(request.id)}
                    >
                      <MessageCircle size={16} /> Message
                    </button>
                  )}

                </div>

              </article>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default Requests;
