


import React, { useEffect, useState, useRef, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import ProfileForm from "./ProfileForm";
import "./Navbar.css";
import { UserContext } from "./UserContext";
import api from "./api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Navbar({ loggedIn, setLoggedIn }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, socket, followStatus, setFollowStatus } = useContext(UserContext);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);



  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const token = localStorage.getItem("token");

  // 🔹 Load profile image
  useEffect(() => {
    if (!user) return;
    const savedProfile = JSON.parse(localStorage.getItem(`profileData_${user._id}`));
    setProfileImage(savedProfile?.imageUrl || null);
  }, [user, showProfile]);

  // 🔹 Load notifications + socket join
  useEffect(() => {
    if (!socket || !user) return;
    socket.emit("join", user._id);

    const savedNotifs = JSON.parse(localStorage.getItem(`notifications_${user._id}`)) || [];

    const fetchNotifs = async () => {
      try {
        const res = await api.get("/notifications/getnotifications", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // 🔹 Merge and remove duplicates by _id
        const combined = [...res.data, ...savedNotifs];
        const uniqueNotifs = Array.from(new Map(combined.map(n => [n._id, n])).values());

        setNotifications(uniqueNotifs);
        localStorage.setItem(`notifications_${user._id}`, JSON.stringify(uniqueNotifs));
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    fetchNotifs();

    socket.on("notification", (notif) => {
      setNotifications((prev) => {
        const updated = [notif, ...prev];
        // remove duplicates
        const uniqueUpdated = Array.from(new Map(updated.map(n => [n._id, n])).values());
        localStorage.setItem(`notifications_${user._id}`, JSON.stringify(uniqueUpdated));
        return uniqueUpdated;
      });
    });

    return () => socket.off("notification");
  }, [socket, user, token]);

  // 🔹 Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target))
        setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(event.target))
        setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🔹 Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedIn(false);
    navigate("/signin");
  };

  // 🔹 Profile Upload Success
  const handleProfileUpload = (data) => {
    const fullImageUrl = data.imageUrl.startsWith("http")
      ? data.imageUrl
      : `http://localhost:5000/uploads/${data.imageUrl}`;
    setProfileImage(fullImageUrl);

    if (user?._id) {
      localStorage.setItem(
        `profileData_${user._id}`,
        JSON.stringify({ ...data, imageUrl: fullImageUrl })
      );
    }
    setShowProfile(false);
  };

  // 🔹 Accept Follow Request
  const handleAccept = async (senderId) => {
    try {
      await api.post(`/user/acceptfollow/${senderId}`, { userId: user._id });
      setNotifications((prev) => prev.filter((n) => n.senderId !== senderId));

      // 🔹 Update followStatus to 'following'
      setFollowStatus((prev) => ({ ...prev, [senderId]: "following" }));
      

      toast.success("Follow request accepted!");
    } catch (error) {
      console.error(error);
      toast.error("Error accepting request!");
    }
  };

  // 🔹 Decline Follow Request
  const handleDecline = async (senderId) => {
    try {
      await api.post(`/user/declinefollow/${senderId}`, { userId: user._id });
      setNotifications((prev) => prev.filter((n) => n.senderId !== senderId));
      toast.info("Follow request declined!");
    } catch (error) {
      console.error(error);
      toast.error("Error declining request!");
    }
  };

  // 🔹 Mark notification as read
  const handleNotificationClick = async (notif) => {
    if (!notif.read && notif.type !== "follow_request") {
      try {
        await api.post(
          `/notifications/notifications/${notif._id}/read`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setNotifications((prev) => {
          const updated = prev.map((n) =>
            n._id === notif._id ? { ...n, read: true } : n
          );
          localStorage.setItem(`notifications_${user._id}`, JSON.stringify(updated));
          return updated;
        });
      } catch (err) {
        console.error("Error marking as read:", err);
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const clearNotifications = () => {
    setNotifications([]);
    if (user?._id) localStorage.removeItem(`notifications_${user._id}`);
  };

  // 🔹 Navbar Layout
  if (location.pathname === "/home" && loggedIn) {
    return (
      <>
        <nav className="navbar">
          <div className="nav-logo" onClick={() => navigate("/home")}>
            MyLogo
          </div>

          <button className="nav-btn addpost" onClick={() => navigate("/addpost")}>
            Add Post
          </button>

          <div className="nav-right">
            {/*  Notifications */}
            <div className="notification-icon" ref={notifRef}>
              <div onClick={() => setShowNotifications((s) => !s)}>
                🔔
                {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
              </div>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notif-header">
                    <strong>Notifications</strong>
                    <button className="clear-btn" onClick={clearNotifications}>
                      Clear
                    </button>
                  </div>

                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <p>No notifications</p>
                    ) : (
                      notifications.map((n, index) => (
                        <div
                          key={`${n._id}_${index}`} // 🔹 unique key
                          className={`notification-item ${n.read ? "read" : "unread"}`}
                        >
                          {n.type === "follow_request" ? (
                            <div>
                              <p>{n.message}</p>
                              <div className="follow-request-actions">
                                <button
                                  className="accept-btn"
                                  onClick={() => handleAccept(n.senderId)}
                                >
                                  Accept
                                </button>
                                <button
                                  className="decline-btn"
                                  onClick={() => handleDecline(n.senderId)}
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div onClick={() => handleNotificationClick(n)}>
                              <div>{n.message}</div>
                              <small>{n.type}</small>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 👤 Profile */}
            <div className="dropdown" ref={profileRef}>
              <div className="profile-area">
                <div className="profile-icon" onClick={() => setShowProfile(true)}>
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="profile-img" />
                  ) : (
                    <FaUserCircle size={35} color="#444" />
                  )}
                </div>
                <span className="arrow" onClick={() => setDropdownOpen(!dropdownOpen)}>
                  ▼
                </span>
              </div>

              {dropdownOpen && (
                <div className="dropdown-menu">
                  <button onClick={() => setShowProfile(true)}>Profile</button>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </nav>

        {showProfile && (
          <ProfileForm
            onClose={() => setShowProfile(false)}
            onUploadSuccess={handleProfileUpload}
          />
        )}
      </>
    );
  }

  return (
    <nav className="navbar">
      <button className="nav-btn signup" onClick={() => navigate("/signup")}>
        Sign Up
      </button>
      <button className="nav-btn signin" onClick={() => navigate("/signin")}>
        Sign In
      </button>
    </nav>
  );
}
