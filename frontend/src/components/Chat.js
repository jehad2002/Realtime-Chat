import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import "./Chat.css";

const socket = io("http://localhost:5000");

function Chat() {
  const [username, setUsername] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [targetUser, setTargetUser] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
      setUnreadCount((prev) => prev + 1);
    });

    socket.on("notification", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          user: data.from,
          text: data.message,
          time: Date.now(),
          private: true
        }
      ]);
      alert(`${data.from}: ${data.message}`);
    });

    socket.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    socket.on("typing", (user) => {
      setTypingUser(user);
    });

    socket.on("stop_typing", () => {
      setTypingUser("");
    });

    return () => {
      socket.off("receive_message");
      socket.off("notification");
      socket.off("online_users");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, []);

  const login = () => {
    if (!username) return;
    socket.emit("register", username);
    setLoggedIn(true);
  };

  const handleTyping = (value) => {
    setMessage(value);

    socket.emit("typing", username);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing");
    }, 800);
  };

  const sendMessage = () => {
    if (!message) return;

    socket.emit("send_message", {
      user: username,
      text: message,
      time: Date.now()
    });

    setMessage("");
    setUnreadCount(0);
    socket.emit("stop_typing");
  };

  const sendPrivate = () => {
    if (!message || !targetUser) return;

    socket.emit("private_message", {
      to: targetUser,
      from: username,
      message
    });

    setMessage("");
  };

  if (!loggedIn) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h2>Welcome to Real-Time Chat</h2>
          <input
            type="text"
            placeholder="Enter Username"
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={login}>Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="sidebar">
        <h3>Online Users</h3>
        {onlineUsers.map((user, index) => (
          <p key={index}>{user}</p>
        ))}
      </div>

      <div className="chat-box">
        <h2>
          Hello, {username}
          {unreadCount > 0 && (
            <span className="badge"> {unreadCount} new</span>
          )}
        </h2>

        {typingUser && (
          <p className="typing">{typingUser} is typing...</p>
        )}

        <div className="messages">
          {messages.map((msg, index) => (
            <div key={index} className="message">
              <strong>{msg.user}</strong>: {msg.text}
              {msg.time && (
                <span className="time">
                  {new Date(msg.time).toLocaleTimeString()}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="input-area">
          <input
            value={message}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder="Write message..."
          />
          <button onClick={sendMessage}>Send</button>
        </div>

        <div className="private-area">
          <input
            placeholder="Private To"
            onChange={(e) => setTargetUser(e.target.value)}
          />
          <button onClick={sendPrivate}>Send Private</button>
        </div>
      </div>
    </div>
  );
}

export default Chat;