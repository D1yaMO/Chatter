import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import joinBgLight from "./assets/join-bg-light.png";
import joinBgDark from "./assets/join-bg-dark.png";

function App() {
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [error, setError] = useState("");
  const [bubbleColor, setBubbleColor] = useState("#25D366");
  const [theme, setTheme] = useState("light");
  const [showOnlineList, setShowOnlineList] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  const colorOptions = ["#25D366", "#3B82F6", "#8B5CF6", "#EC4899", "#F97316", "#14B8A6"];
  const documentTitleRef = useRef(document.title);
  const usernameInputRef = useRef(null);
  const roomInputRef = useRef(null);
  const lastFocusedFieldRef = useRef("username");

  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL);

    socketRef.current.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);

      if (document.hidden && data.username !== username) {
        document.title = "🔔 New message!";

        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification(`${data.username}`, {
            body: data.message,
          });
        }
      }
    });

    socketRef.current.on("chatHistory", (history) => {
      setMessages(history);
    });

    socketRef.current.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    socketRef.current.on("systemMessage", (data) => {
      setMessages((prev) => [...prev, { ...data, isSystem: true, timestamp: new Date() }]);
    });

    socketRef.current.on("typingUpdate", (users) => {
      setTypingUsers(users);
    });

    socketRef.current.on("connect", () => {
      setIsConnected(true);
    });

    socketRef.current.on("disconnect", () => {
      setIsConnected(false);
    });

    socketRef.current.on("connect_error", () => {
      setIsConnected(false);
    });

    return () => {
      socketRef.current.disconnect();
      document.title = documentTitleRef.current;
    };
  }, []);

  useEffect(() => {
    const handleFocus = () => {
      document.title = documentTitleRef.current;
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  const joinRoom = () => {
    if (!username.trim() && !room.trim()) {
      setError("Please enter a username and room name.");
      return;
    }
    if (!username.trim()) {
      setError("Please enter a username.");
      return;
    }
    if (!room.trim()) {
      setError("Please enter a room name.");
      return;
    }
    if (username.trim().length > 20) {
      setError("Username must be 20 characters or less.");
      return;
    }
    if (room.trim().length > 20) {
      setError("Room name must be 20 characters or less.");
      return;
    }

    setError("");

    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }

    socketRef.current.emit("joinRoom", { username: username.trim(), room: room.trim(), color: bubbleColor });
    setJoined(true);
  };

  const sendMessage = () => {
    if (!text.trim()) return;
    if (text.trim().length > 500) {
      setError("Message must be 500 characters or less.");
      return;
    }
    setError("");
    socketRef.current.emit("sendMessage", { message: text });
    socketRef.current.emit("stopTyping");
    setText("");
    document.title = documentTitleRef.current;
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (e.target.value) {
      socketRef.current.emit("typing");
    } else {
      socketRef.current.emit("stopTyping");
    }
  };

  const leaveRoom = () => {
    socketRef.current.emit("leaveRoom");
    setMessages([]);
    setRoom("");
    setOnlineUsers([]);
    setJoined(false);
  };

  if (joined) {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100vh", backgroundColor: theme === "light" ? "#f0f2f5" : "#0b141a" }}>
        <div style={{ padding: "12px 20px", borderBottom: theme === "light" ? "1px solid #e9edef" : "1px solid #2a3942", flexShrink: 0, backgroundColor: theme === "light" ? "#ffffff" : "#202c33", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: theme === "light" ? "#111b21" : "#e9edef" }}>{room}</h2>
            <p style={{ margin: "2px 0 0 0", fontSize: "0.8rem", color: theme === "light" ? "#667781" : "#8696a0" }}>
              You: {username}
            </p>
          </div>
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowOnlineList(!showOnlineList)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 12px",
                borderRadius: "16px",
                backgroundColor: theme === "light" ? "#e7f8ec" : "#0f2a1c",
                fontSize: "0.78rem",
                color: theme === "light" ? "#1a7a3d" : "#3fca6c",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <span style={{ width: "7px", height: "7px", borderRadius: "50%", backgroundColor: "#3fca6c", display: "inline-block" }} />
              {onlineUsers.length} online
            </div>

            {showOnlineList && (
              <div style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                right: 0,
                backgroundColor: theme === "light" ? "#ffffff" : "#202c33",
                border: theme === "light" ? "1px solid #e9edef" : "1px solid #2a3942",
                borderRadius: "10px",
                padding: "10px 14px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                minWidth: "140px",
                zIndex: 10,
              }}>
                {onlineUsers.map((u, i) => (
                  <div key={i} style={{
                    fontSize: "0.85rem",
                    padding: "4px 0",
                    color: theme === "light" ? "#111b21" : "#e9edef",
                  }}>
                    {u}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "20px",
              border: "none",
              backgroundColor: theme === "light" ? "#f0f2f5" : "#2a3942",
              color: theme === "light" ? "#111b21" : "#e9edef",
              fontSize: "0.85rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {theme === "light" ? "🌙" : "☀️"} {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px" }}>
          {messages.map((msg, i) => {
            const msgDate = new Date(msg.timestamp).toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
            const prevDate = i > 0 ? new Date(messages[i - 1].timestamp).toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" }) : null;
            const showDateSeparator = msgDate !== prevDate;

            return (
              <div key={msg._id || `${msg.timestamp}-${i}`}>
                {showDateSeparator && (
                  <div style={{ textAlign: "center", color: "#888", fontSize: "0.75em", margin: "8px 0" }}>
                    {msgDate}
                  </div>
                )}
                {msg.isSystem ? (
                  <div style={{ textAlign: "center", color: "#aaa", fontSize: "0.8em", margin: "4px 0" }}>
                    {msg.message}
                  </div>
                ) : (
                  <div style={{
                    display: "flex",
                    flexDirection: msg.username === username ? "row-reverse" : "row",
                    alignItems: "flex-end",
                    gap: "8px",
                    margin: "4px 0",
                  }}>
                    <div style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      backgroundColor: "#888",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75em",
                      fontWeight: "bold",
                      flexShrink: 0,
                    }}>
                      {msg.username ? msg.username.charAt(0).toUpperCase() : "?"}
                    </div>
                    <div style={{
                      maxWidth: "65%",
                      padding: "8px 12px",
                      borderRadius: "14px",
                      backgroundColor: msg.username === username ? bubbleColor : (msg.color || (theme === "light" ? "#e9edef" : "#2a3942")),
                      color: "#fff",
                      border: "none",
                    }}>
                      {msg.username !== username && (
                        <div style={{ fontSize: "0.75em", fontWeight: "bold", marginBottom: "2px" }}>
                          {msg.username}
                        </div>
                      )}
                      <span>{msg.message}</span>
                      <span style={{ fontSize: "0.7em", opacity: 0.7, marginLeft: "8px" }}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        <div style={{ padding: "10px 20px", borderTop: theme === "light" ? "1px solid #e9edef" : "1px solid #2a3942", flexShrink: 0, backgroundColor: theme === "light" ? "#ffffff" : "#202c33" }}>
          {typingUsers.length > 0 && (
            <p style={{ fontSize: "0.8em", color: "#888", margin: "0 0 4px 0" }}>
              {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
            </p>
          )}
          {error && <p style={{ color: "red", fontSize: "0.85em", margin: "0 0 4px 0" }}>{error}</p>}
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={text}
              onChange={handleTyping}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              maxLength={500}
              style={{ flex: 1, padding: "12px 14px", fontSize: "1rem", borderRadius: "6px", border: theme === "light" ? "1px solid #ddd" : "1px solid #2a3942", backgroundColor: theme === "light" ? "#fff" : "#2a3942", color: theme === "light" ? "#111" : "#e9edef" }}
            />
            <button
              onClick={sendMessage}
              style={{
                padding: "10px 18px",
                borderRadius: "20px",
                border: "none",
                backgroundColor: "#25D366",
                color: "#fff",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              Send
            </button>
            <button
              onClick={leaveRoom}
              style={{
                padding: "10px 18px",
                borderRadius: "20px",
                border: theme === "light" ? "1px solid #e5484d" : "1px solid #e5484d",
                backgroundColor: "transparent",
                color: "#e5484d",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              Leave Room
            </button>
          </div>
          <span style={{ fontSize: "0.75em", color: text.length > 450 ? "red" : "#888" }}>
            {text.length}/500
          </span>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      backgroundColor: theme === "light" ? "#f7f9f7" : "#0b141a",
    }}>
      <img
        src={theme === "light" ? joinBgLight : joinBgDark}
        alt=""
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: "auto",
          objectFit: "contain",
          objectPosition: "bottom",
          pointerEvents: "none",
          zIndex: 0,
          opacity: 0.35,
        }}
      />
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundColor: theme === "light" ? "rgba(219, 234, 254, 0.35)" : "rgba(30, 58, 138, 0.25)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "8px 14px",
          borderRadius: "20px",
          border: "none",
          backgroundColor: theme === "light" ? "#ffffff" : "#202c33",
          color: theme === "light" ? "#111b21" : "#e9edef",
          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          fontSize: "0.85rem",
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        {theme === "light" ? "🌙" : "☀️"} {theme === "light" ? "Dark" : "Light"}
      </button>

      <div
        style={{
          backgroundColor: theme === "light" ? "#ffffff" : "#202c33",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          padding: "32px",
          width: "100%",
          maxWidth: "360px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <h1 style={{ margin: "0 0 8px 0", textAlign: "center", fontSize: "1.6rem", color: theme === "light" ? "#111b21" : "#e9edef" }}>Chatter</h1>

        {!isConnected && (
          <p style={{ textAlign: "center", fontSize: "0.8rem", color: "#e5484d", margin: 0 }}>
            Can't reach the server. Please check your connection and try again.
          </p>
        )}

        <input
          ref={usernameInputRef}
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onFocus={() => (lastFocusedFieldRef.current = "username")}
          onKeyDown={(e) => e.key === "Enter" && joinRoom()}
          style={{ padding: "12px 14px", borderRadius: "8px", border: theme === "light" ? "1px solid #ddd" : "1px solid #2a3942", fontSize: "0.95rem", backgroundColor: theme === "light" ? "#fff" : "#2a3942", color: theme === "light" ? "#111" : "#e9edef" }}
        />

        <input
          ref={roomInputRef}
          type="text"
          placeholder="Enter Room"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          onFocus={() => (lastFocusedFieldRef.current = "room")}
          onKeyDown={(e) => e.key === "Enter" && joinRoom()}
          style={{ padding: "12px 14px", borderRadius: "8px", border: theme === "light" ? "1px solid #ddd" : "1px solid #2a3942", fontSize: "0.95rem", backgroundColor: theme === "light" ? "#fff" : "#2a3942", color: theme === "light" ? "#111" : "#e9edef" }}
        />

        <div>
          <p style={{ margin: "0 0 8px 0", fontSize: "0.85em", color: theme === "light" ? "#555" : "#8696a0" }}>Choose your bubble color</p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            {colorOptions.map((c) => (
              <div
                key={c}
                role="button"
                tabIndex={0}
                aria-label={`Select bubble color ${c}`}
                aria-pressed={bubbleColor === c}
                onClick={() => {
                  setBubbleColor(c);
                  if (lastFocusedFieldRef.current === "room") {
                    roomInputRef.current?.focus();
                  } else {
                    usernameInputRef.current?.focus();
                  }
                }}
                onMouseDown={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setBubbleColor(c);
                    if (lastFocusedFieldRef.current === "room") {
                      roomInputRef.current?.focus();
                    } else {
                      usernameInputRef.current?.focus();
                    }
                  }
                }}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  backgroundColor: c,
                  cursor: "pointer",
                  border: bubbleColor === c ? "3px solid #111" : "3px solid transparent",
                }}
              />
            ))}
          </div>
        </div>

        {error && <p style={{ color: "red", fontSize: "0.85em", margin: 0 }}>{error}</p>}

        <button
          onClick={joinRoom}
          style={{ padding: "12px", borderRadius: "8px", border: "none", backgroundColor: "#25D366", color: "#fff", fontWeight: 600, fontSize: "0.95rem", cursor: "pointer" }}
        >
          Join Room
        </button>
      </div>
    </div>
  );
}

export default App;