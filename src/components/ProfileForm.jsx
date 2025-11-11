
import React, { useState, useEffect } from "react";
import api from "./api";
import "./ProfileForm.css";

export default function ProfileForm({ onClose, onUploadSuccess }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("user"));
    if (currentUser && currentUser._id) {
      const savedProfile = JSON.parse(localStorage.getItem(`profileData_${currentUser._id}`));
      if (savedProfile) {
        setPreview(savedProfile.imageUrl || null);
        setFirstName(savedProfile.firstName || "");
        setLastName(savedProfile.lastName || "");
      }
    }
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    try {
      let imageUrl = preview;

      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const res = await api.post("http://localhost:5000/user/api/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        // ✅ Full URL for Navbar
        imageUrl = res.data.imageUrl.startsWith("http")
          ? res.data.imageUrl
          : `http://localhost:5000/user/api/uploads/${res.data.imageUrl}`;
      }

      const currentUser = JSON.parse(localStorage.getItem("user"));
      if (currentUser && currentUser._id) {
        const profileData = { firstName, lastName, imageUrl };
        localStorage.setItem(`profileData_${currentUser._id}`, JSON.stringify(profileData));
        onUploadSuccess(profileData); // ✅ Navbar update
      }

      alert("✅ Profile updated successfully!");
      onClose();
    } catch (error) {
      console.error("Upload Error:", error);
      alert("❌ Upload failed!");
    }
  };

  return (
    <div className="profile-overlay">
      <div className="profile-modal">
        <h2>Profile Information</h2>

        <label className="image-upload">
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {preview ? (
            <img src={preview} alt="Preview" className="profile-pic" />
          ) : (
            <div className="profile-circle"></div>
          )}
        </label>

        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />

        <div className="btn-group">
          <button onClick={handleUpload}>Save</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
