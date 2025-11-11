

import React, { useEffect, useState, useContext } from "react";
import api from "./api";
import "./Home.css";
import { UserContext } from "./UserContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [activePost, setActivePost] = useState("");
  const [commentText, setCommentText] = useState("");
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState("");
  const [editModalPost, setEditModalPost] = useState(null);
  const [editDescription, setEditDescription] = useState("");
  const [editHashtags, setEditHashtags] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [likedPosts, setLikedPosts] = useState([]);

  const { user, socket, followStatus, setFollowStatus } = useContext(UserContext);
  const userId = user?._id;
  const userFirstName = user?.firstName;

  // ----------------- Fetch Initial Follow Status -----------------
  const fetchFollowStatus = async () => {
    try {
      const res = await api.get("/user/getfollowstatus");
      setFollowStatus(res.data.followStatus);
    } catch (err) {
      console.log("Error fetching follow status:", err);
    }
  };

  // ----------------- Fetch Posts -----------------
  const fetchPosts = async () => {
    try {
      const res = await api.get("/post/getposts");
      setPosts(res.data);

      const likedIds = res.data
        .filter((p) => p.likes.includes(userId))
        .map((p) => p._id);
      setLikedPosts(likedIds);
    } catch (err) {
      console.log("Error fetching posts:", err);
    }
  };

  useEffect(() => {
  const initializeData = async () => {
    await fetchPosts();
    try {
      await fetchFollowStatus(); // Fetch initial follow status
    } catch (err) {
      console.log("Initial follow status fetch failed, will retry...");
    }
  };

  initializeData();

  if (socket) {
    socket.on("postsUpdated", fetchPosts);
    socket.on("followStatusUpdated", fetchFollowStatus);
  }
  
  return () => {
    socket?.off("postsUpdated");
    socket?.off("followStatusUpdated");
  };
}, [socket, userId]);

  const handleFollow = async (targetUserId) => {
  try {
    const current = followStatus[targetUserId] || "none"; 

    console.log("Current follow status:", current, "for user:", targetUserId);

    if (current === "none") {
      const response = await api.post(`/user/follow/${targetUserId}`);

      toast.info("Follow request sent!");
    } else if (current === "requested") {
      await api.post(`/user/unfollow/${targetUserId}`);
      toast.info("Request cancelled!");
    } else if (current === "following") {
      await api.post(`/user/unfollow/${targetUserId}`);
      toast.info("Unfollowed!");
    }
  } catch (err) {
    console.log("Follow Error:", err.response?.data);
    

    await fetchFollowStatus();
    
    if (err.response?.status === 400) {
      toast.error(err.response.data.msg || "Action failed");
    } else {
      toast.error("Failed to update follow status");
    }
  }
};

  // ----------------- Like -----------------
  const handleLike = async (id) => {
    try {
      await api.post(`/post/like/${id}`, { userId });
      socket.emit("refreshPosts");
      setLikedPosts((prev) =>
        prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
      );
    } catch (err) {
      console.log("Like Error:", err);
    }
  };

  // ----------------- Comments -----------------
  const handleCommentSubmit = async (id) => {
    if (!commentText.trim()) return;
    try {
      await api.post(`/post/comment/${id}`, { user: userFirstName, userId, text: commentText });
      setCommentText("");
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Comment Error:", err);
    }
  };

  const handleReplySubmit = async (postId, commentId) => {
    if (!replyText.trim()) return;
    try {
      await api.post(`/post/comment/${postId}/${commentId}/reply`, { user: userFirstName, text: replyText });
      setReplyText("");
      setReplyingTo(null);
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Reply Error:", err);
    }
  };

  const handleEditComment = async (postId, commentId) => {
    try {
      await api.put(`/post/comment/${postId}/${commentId}`, { text: editText });
      setEditingComment(null);
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Edit Comment Error:", err);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      await api.delete(`/post/comment/${postId}/${commentId}`);
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Delete Comment Error:", err);
    }
  };

  // ----------------- Edit / Delete Post -----------------
  const handleEditPost = async (e) => {
    e.preventDefault();
    if (!editModalPost) return;
    const formData = new FormData();
    formData.append("description", editDescription);
    formData.append("hashtags", editHashtags);
    if (editImage) formData.append("image", editImage);

    try {
      await api.put(`/post/editpost/${editModalPost._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setEditModalPost(null);
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Edit Post Error:", err.response?.data || err.message);
    }
  };

  const handleDeletePost = async () => {
    if (!deleteConfirm) return;
    try {
      await api.delete(`/post/deletepost/${deleteConfirm._id}`);
      setDeleteConfirm(null);
      socket.emit("refreshPosts");
    } catch (err) {
      console.log("Delete Post Error:", err.response?.data || err.message);
    }
  };

  // ----------------- Share Post -----------------
  function handleShare(id) {
    const link = `${window.location.origin}/post/${id}`;
    navigator.clipboard.writeText(link);
    alert("Post link copied!");
  }

  // ----------------- Render -----------------
  return (
    <div className="home-container">
      <br /><br />
      <h1 className="title">All Posts</h1>

      <div className="posts-container">
        {posts.map((post) => {
          const isLiked = likedPosts.includes(post._id);
          const isOwnPost = post.user.toString() === userId;

          return (
            <div className="post-card" key={post._id}>
              <div className="post-header">
                <span className="post-user-name">{post.userFirstName || "Unknown"}</span>

                {/* Show Follow button only for others' posts */}
                {!isOwnPost && (
                  <button
                    onClick={() => handleFollow(post.user)}
                    className={`follow-btn ${
                      followStatus[post.user] === "requested" ? "requested" :
                      followStatus[post.user] === "following" ? "following" : ""
                    }`}
                  >
                    {followStatus[post.user] === "requested"
                      ? "Requested"
                      : followStatus[post.user] === "following"
                      ? "Following"
                      : "Follow"}
                  </button>
                )}

                {/* Dropdown for own posts */}
                {isOwnPost && (
                  <div className="dropdown">
                    <button
                      className="dots"
                      onClick={() =>
                        setOpenDropdown(openDropdown === post._id ? null : post._id)
                      }
                    >
                      ⋮
                    </button>

                    {openDropdown?.toString() === post._id.toString() && (
                      <div className="dropdown-content">
                        <button
                          onClick={() => {
                            setEditModalPost(post);
                            setEditDescription(post.description);
                            setEditHashtags(post.hashtags.join(", "));
                            setEditImage(null);
                            setOpenDropdown(null);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfirm(post);
                            setOpenDropdown(null);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <img
                src={`http://localhost:5000/uploads/${post.image}`}
                alt=""
                className="post-image"
              />
              <p className="post-desc">{post.description}</p>
              <p className="post-tags">{post.hashtags.join(", ")}</p>

              <div className="post-actions">
                <button onClick={() => handleLike(post._id)} className="like-btn">
                  <i
                    className="fa fa-heart"
                    style={{ color: isLiked ? "red" : "gray" }}
                  ></i>{" "}
                  {post.likes?.length || 0}
                </button>

                <button
                  onClick={() =>
                    setActivePost(
                      activePost === post._id.toString() ? "" : post._id.toString()
                    )
                  }
                  className="comment-btn"
                >
                  <i className="fa fa-comment"></i> {post.comments?.length || 0}
                </button>

                <button onClick={() => handleShare(post._id)} className="share-btn">
                  <i className="fa fa-share"></i>
                </button>
              </div>

              {/* Comment Section */}
              {activePost.toString() === post._id.toString() && (
                <div className="comment-section">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="comment-input"
                  />
                  <button
                    onClick={() => handleCommentSubmit(post._id)}
                    className="post-btn"
                  >
                    Post
                  </button>

                  {post.comments?.map((c) => (
                    <div key={c._id} className="comment-item">
                      {editingComment === c._id ? (
                        <div className="edit-comment">
                          <input
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                          />
                          <button onClick={() => handleEditComment(post._id, c._id)}>
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="comment-main">
                          <span>
                            <strong>{c.user}</strong>: {c.text}
                          </span>
                          <div className="comment-actions">
                            {c.user === userFirstName && (
                              <>
                                <button
                                  className="icon-btn"
                                  onClick={() => {
                                    setEditingComment(c._id);
                                    setEditText(c.text);
                                  }}
                                  title="Edit"
                                >
                                  edit
                                </button>
                                <button
                                  className="icon-btn"
                                  onClick={() =>
                                    handleDeleteComment(post._id, c._id)
                                  }
                                  title="Delete"
                                >
                                  delete
                                </button>
                              </>
                            )}
                            <button
                              className="icon-btn"
                              onClick={() =>
                                setReplyingTo(replyingTo === c._id ? null : c._id)
                              }
                            >
                              Reply
                            </button>
                          </div>

                          {/* Reply Box */}
                          {replyingTo === c._id && (
                            <div className="reply-box">
                              <input
                                type="text"
                                placeholder="Write a reply..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                              />
                              <button
                                onClick={() => handleReplySubmit(post._id, c._id)}
                              >
                                Reply
                              </button>
                            </div>
                          )}

                          {/* Replies */}
                          <div className="replies-container">
                            {c.replies?.map((r) => (
                              <div key={r._id} className="reply-item">
                                <strong>{r.user}</strong>: {r.text}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editModalPost && (
        <div className="edit-modal">
          <form onSubmit={handleEditPost}>
            {editModalPost.image && !editImage && (
              <img
                src={`http://localhost:5000/uploads/${editModalPost.image}`}
                alt="Current"
                className="edit-image-preview"
              />
            )}
            {editImage && (
              <img
                src={URL.createObjectURL(editImage)}
                alt="Preview"
                className="edit-image-preview"
              />
            )}
            <input
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Edit description"
            />
            <input
              type="text"
              value={editHashtags}
              onChange={(e) => setEditHashtags(e.target.value)}
              placeholder="Edit hashtags (comma separated)"
            />
            <label className="custom-file-upload">
              {editImage ? editImage.name : "Choose Image"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditImage(e.target.files[0])}
                style={{ display: "none" }}
              />
            </label>
            <div className="edit-modal-buttons">
              <button type="submit">Save</button>
              <button type="button" onClick={() => setEditModalPost(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="confirm-modal">
          <div className="confirm-modal-content">
            <p>Are you sure you want to delete this post?</p>
            <div className="confirm-modal-buttons">
              <button onClick={handleDeletePost}>Yes, Delete</button>
              <button onClick={() => setDeleteConfirm(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}





