
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Send,
  RefreshCw,
  MessageCircle,
} from "lucide-react";

import api from "../services/api";

import {
  asArray,
  getError,
  Loading,
  ErrorMessage,
  Empty,
} from "../components/SharedUI";

function Chat() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api.get("chat/conversations/")
      .then((res) => setConversations(asArray(res.data)))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!conversationId) return;

    const controller = new AbortController();

    setMessages([]);
    setMessageLoading(true);
    setError("");

    api.get(
      `chat/conversations/${conversationId}/messages/`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!controller.signal.aborted) {
          setMessages(asArray(res.data));
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getError(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setMessageLoading(false);
        }
      });

    return () => controller.abort();
  }, [conversationId, reload]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [messages]);

  const selected = conversations.find(
    (conversation) =>
      String(conversation.id) === conversationId
  );

  async function send(e) {
    e.preventDefault();

    if (!body.trim() || !selected || sending) return;

    setSending(true);
    setError("");

    try {
      await api.post(
        `chat/conversations/${conversationId}/messages/`,
        { body: body.trim() }
      );

      setBody("");
      setReload((prev) => prev + 1);
    } catch (err) {
      setError(getError(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">STAY CONNECTED</span>
          <h1>Messages</h1>
          <p>Coordinate your exchanges privately.</p>
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading />
      ) : (
        <div className="cc-chat">

          <aside className="cc-chat-sidebar">

            <h3>Conversations</h3>

            {conversations.length === 0 && (
              <p style={{ padding: 20, fontSize: 12 }}>
                No conversations yet.
              </p>
            )}

            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                disabled={sending}
                className={`cc-chat-person ${
                  String(conversation.id) === conversationId
                    ? "active"
                    : ""
                }`}
                onClick={() => {
                  setBody("");
                  navigate(`/chat/${conversation.id}`);
                }}
              >

                <div className="cc-avatar">
                  {conversation.other_student?.[0]?.toUpperCase() || "S"}
                </div>

                <div>
                  <strong>{conversation.other_student}</strong>
                  <small>{conversation.listing_title}</small>
                </div>

              </button>
            ))}

          </aside>

          <section className="cc-chat-main">

            {!selected ? (
              <Empty
                title="Your campus conversations"
                text="Select a conversation or open one from an accepted request."
              />
            ) : (
              <>
                <header className="cc-chat-header">

                  <div className="cc-avatar">
                    {selected.other_student?.[0]?.toUpperCase() || "S"}
                  </div>

                  <div>
                    <strong>{selected.other_student}</strong>
                    <small>{selected.listing_title}</small>
                  </div>

                  <div className="cc-actions">
                    <button
                      className="cc-btn secondary"
                      aria-label="Refresh messages"
                      disabled={sending || messageLoading}
                      onClick={() => setReload((prev) => prev + 1)}
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>

                </header>

                <div className="cc-messages">

                  {messageLoading ? (
                    <Loading text="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <div style={{
                      textAlign: "center",
                      color: "#9387ac",
                      margin: "auto",
                    }}>
                      <MessageCircle size={35} />
                      <p>Start your conversation.</p>
                    </div>
                  ) : (
                    messages.map((message) => {

                      const mine =
                        message.sender_username !== selected.other_student;

                      return (
                        <div
                          key={message.id}
                          className={`cc-message ${mine ? "mine" : ""}`}
                        >
                          {message.body}

                          <small>
                            {new Date(message.created_at).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </small>
                        </div>
                      );
                    })
                  )}

                  <div ref={bottomRef} />

                </div>

                <form className="cc-chat-input" onSubmit={send}>

                  <input
                    aria-label="Message"
                    placeholder="Write a message..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />

                  <button
                    className="cc-btn"
                    aria-label="Send message"
                    disabled={sending || !body.trim()}
                  >
                    <Send size={19} />
                  </button>

                </form>
              </>
            )}

          </section>

        </div>
      )}

    </div>
  );
}

export default Chat;
