

// import React, { useState } from "react";
// import api from "api";
// import { useNavigate } from "react-router-dom";

// export default function AddPostForm() {
//   const [image, setImage] = useState(null);
//   const [description, setDescription] = useState("");
//   const [hashtags, setHashtags] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!image || !description) {
//       alert("Image and description are required");
//       return;
//     }

//     try {
//       const formData = new FormData();
//       formData.append("image", image);
//       formData.append("description", description);
//       formData.append("hashtags", hashtags);

//       const res = await api.post("http://localhost:5000/addpost", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });

//       alert(res.data.msg);
//       navigate("/home"); 
//     } catch (err) {
//       alert("Error saving post");
//     }
//   };

//   return (
//     <div
//       style={{
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         height: "100vh",
//       }}
//     >
//       <form
//         onSubmit={handleSubmit}
//         style={{
//           background: "white",
//           padding: 20,
//           borderRadius: 8,
//           width: 400,
//           display: "flex",
//           flexDirection: "column",
//           gap: 10,
//           boxShadow: "0 0 10px rgba(0,0,0,0.2)",
//         }}
//       >
//         <h3>Add Post</h3>
//         <input type="file" onChange={(e) => setImage(e.target.files[0])} />
//         <textarea
//           placeholder="Description"
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//           style={{ resize: "none", height: 80 }}
//         />
//         <input
//           placeholder="Hashtags (comma separated)"
//           value={hashtags}
//           onChange={(e) => setHashtags(e.target.value)}
//         />
//         <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
//           <button
//             type="button"
//             onClick={() => navigate("/home")}
//             style={{ padding: "6px 12px" }}
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             style={{
//               padding: "6px 12px",
//               backgroundColor: "#4CAF50",
//               color: "white",
//             }}
//           >
//             Save
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }



// import React, { useState } from "react";
// import api from "api";
// import { useNavigate } from "react-router-dom";

// export default function AddPostForm() {
//   const [image, setImage] = useState(null);
//   const [description, setDescription] = useState("");
//   const [hashtags, setHashtags] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!image || !description) {
//       alert("Image and description are required");
//       return;
//     }

//     try {
//       const formData = new FormData();
//       formData.append("image", image);
//       formData.append("description", description);
//       formData.append("hashtags", hashtags);
//       formData.append("userId", localStorage.getItem("userId"));


//       // 🔹 JWT token fetch from localStorage
//       const token = localStorage.getItem("token");

//       const res = await api.post("http://localhost:5000/addpost", formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//           Authorization: `Bearer ${token}`, // 🔹 Send token here
//         },
//       });

//       alert(res.data.msg);
//       navigate("/home"); 
//     } catch (err) {
//       alert(err.response?.data?.msg || "Error saving post");
//     }
//   };

//   return (
//     <div
//       style={{
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         height: "100vh",
//       }}
//     >
//       <form
//         onSubmit={handleSubmit}
//         style={{
//           background: "white",
//           padding: 20,
//           borderRadius: 8,
//           width: 400,
//           display: "flex",
//           flexDirection: "column",
//           gap: 10,
//           boxShadow: "0 0 10px rgba(0,0,0,0.2)",
//         }}
//       >
//         <h3>Add Post</h3>
//         <input type="file" onChange={(e) => setImage(e.target.files[0])} />
//         <textarea
//           placeholder="Description"
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//           style={{ resize: "none", height: 80 }}
//         />
//         <input
//           placeholder="Hashtags (comma separated)"
//           value={hashtags}
//           onChange={(e) => setHashtags(e.target.value)}
//         />
//         <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
//           <button
//             type="button"
//             onClick={() => navigate("/home")}
//             style={{ padding: "6px 12px" }}
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             style={{
//               padding: "6px 12px",
//               backgroundColor: "#4CAF50",
//               color: "white",
//             }}
//           >
//             Save
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }











import React, { useState, useContext } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";
import { UserContext } from "./UserContext"; // 🔹 Import

export default function AddPostForm() {
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState("");
  const navigate = useNavigate();

  const { user } = useContext(UserContext); // 🔹 useContext

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !description) {
      alert("Image and description are required");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("description", description);
      formData.append("hashtags", hashtags);
      formData.append("userId", user?._id); 

      // 🔹 JWT token fetch from localStorage
      const token = localStorage.getItem("token");

      const res = await api.post("http://localhost:5000/post/addpost", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`, // 🔹 Send token
        },
      });

      alert(res.data.msg);
      navigate("/home");
    } catch (err) {
      alert(err.response?.data?.msg || "Error saving post");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: 20,
          borderRadius: 8,
          width: 400,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
        }}
      >
        <h3>Add Post</h3>
        <input type="file" onChange={(e) => setImage(e.target.files[0])} />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ resize: "none", height: 80 }}
        />
        <input
          placeholder="Hashtags (comma separated)"
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            onClick={() => navigate("/home")}
            style={{ padding: "6px 12px" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              padding: "6px 12px",
              backgroundColor: "#4CAF50",
              color: "white",
            }}
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
