


import React, { createContext, useState, useEffect } from "react";
import io from "socket.io-client";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [notifications, setNotifications] = useState(() => {
    const stored = localStorage.getItem("notifications");
    return stored ? JSON.parse(stored) : [];
  });

  const [socket, setSocket] = useState(null);
 
  const [followStatus, setFollowStatus] = useState({});

  
  useEffect(() => {
    const newSocket = io("http://localhost:5000");
    setSocket(newSocket);

    return () => {
      newSocket.disconnect(); 
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNotification = (notification) => {
      setNotifications(prev => {
        if (prev.find(n => n._id === notification._id)) return prev; 
        return [notification, ...prev];
      });
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
    };
  }, [socket]);

  // Join user room when user is set
  useEffect(() => {
    if (socket && user?._id) {
      socket.emit("join", user._id);
      console.log("Joined socket room:", user._id);
    }
  }, [socket, user]);

  // Save user to localStorage
  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Optional: remove notification
  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n._id !== id));
  };

  return (
    <UserContext.Provider value={{ user, setUser, socket, notifications, removeNotification,followStatus, setFollowStatus }}>
      {children}
    </UserContext.Provider>
  );
};
