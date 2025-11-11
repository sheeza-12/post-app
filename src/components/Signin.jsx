

// import React from "react";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import api from "api";
// import { useNavigate } from "react-router-dom";
// import "./Signin.css";

// export default function Signin({ setLoggedIn }) {
//   const navigate = useNavigate();

//   const formik = useFormik({
//     initialValues: { email: "", password: "" },
//     validationSchema: Yup.object({
//       email: Yup.string()
//         .email("Invalid email format")
//         .required("Email is required"),
//       password: Yup.string()
//         .min(6, "Password must be at least 6 characters")
//         .required("Password is required"),
//     }),
//     onSubmit: async (values) => {
//       try {
//         const res = await api.post("http://localhost:5000/signin", values);

//         // 🔹 Save JWT
//         localStorage.setItem("token", res.data.token);
//         localStorage.setItem("userId", res.data.user._id);
//         localStorage.setItem("userEmail", res.data.user.email);

//         alert(res.data.msg);
//         setLoggedIn(true);
//         navigate("/home");
//       } catch (err) {
//         alert(err.response?.data?.msg || "Signin failed");
//       }
//     },
//   });

//   return (
//     <form className="signin-form" onSubmit={formik.handleSubmit} style={{ padding: 20 }}>
//       <h2>Sign In</h2>

//       <input
//         name="email"
//         type="email"
//         placeholder="Email"
//         onChange={formik.handleChange}
//         value={formik.values.email}
//       />
//       {formik.errors.email && <div style={{ color: "red" }}>{formik.errors.email}</div>}
//       <br />

//       <input
//         name="password"
//         type="password"
//         placeholder="Password"
//         onChange={formik.handleChange}
//         value={formik.values.password}
//       />
//       {formik.errors.password && <div style={{ color: "red" }}>{formik.errors.password}</div>}
//       <br />

//       <button type="submit">Sign In</button>
//     </form>
//   );
// }



// import React, { useContext } from "react";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import api from "api";
// import { useNavigate } from "react-router-dom";
// import { UserContext } from "./UserContext"; // 🔹 Import UserContext
// import "./Signin.css";

// export default function Signin({ setLoggedIn }) {
//   const navigate = useNavigate();
//   const { setUser } = useContext(UserContext); // 🔹 Access setUser from context

//   const formik = useFormik({
//     initialValues: { email: "", password: "" },
//     validationSchema: Yup.object({
//       email: Yup.string()
//         .email("Invalid email format")
//         .required("Email is required"),
//       password: Yup.string()
//         .min(6, "Password must be at least 6 characters")
//         .required("Password is required"),
//     }),
//     onSubmit: async (values) => {
//       try {
//         const res = await api.post("http://localhost:5000/signin", values);

//         // 🔹 Save JWT
//         localStorage.setItem("token", res.data.token);
//         localStorage.setItem("userId", res.data.user._id);
//         localStorage.setItem("userEmail", res.data.user.email);

//         // 🔹 Save user data in context
//         setUser(res.data.user);

//         alert(res.data.msg);
//         setLoggedIn(true);
//         navigate("/home");
//       } catch (err) {
//         alert(err.response?.data?.msg || "Signin failed");
//       }
//     },
//   });

//   return (
//     <form className="signin-form" onSubmit={formik.handleSubmit} style={{ padding: 20 }}>
//       <h2>Sign In</h2>

//       <input
//         name="email"
//         type="email"
//         placeholder="Email"
//         onChange={formik.handleChange}
//         value={formik.values.email}
//       />
//       {formik.errors.email && <div style={{ color: "red" }}>{formik.errors.email}</div>}
//       <br />

//       <input
//         name="password"
//         type="password"
//         placeholder="Password"
//         onChange={formik.handleChange}
//         value={formik.values.password}
//       />
//       {formik.errors.password && <div style={{ color: "red" }}>{formik.errors.password}</div>}
//       <br />

//       <button type="submit">Sign In</button>
//     </form>
//   );
// }


import React, { useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "./api";
import { useNavigate } from "react-router-dom";
import { UserContext } from "./UserContext";
import "./Signin.css";

export default function Signin({ setLoggedIn }) {
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);

  const formik = useFormik({
    initialValues: { firstName: "", email: "", password: "" },
    validationSchema: Yup.object({
      firstName: Yup.string().required("First name is required"),
      email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    }),
    onSubmit: async (values) => {
      try {
      const res = await api.post("/auth/signin", values);


        // Save JWT & user info
        localStorage.setItem("token", res.data.token);
       ;

        // Save user in context
        setUser(res.data.user);

        alert(res.data.msg);
        setLoggedIn(true);
        navigate("/home");
      } catch (err) {
        alert(err.response?.data?.msg || "Signin failed");
      }
    },
  });

  return (
    <form className="signin-form" onSubmit={formik.handleSubmit} style={{ padding: 20 }}>
      <h2>Sign In</h2>

      <input
        name="firstName"
        type="text"
        placeholder="First Name"
        onChange={formik.handleChange}
        value={formik.values.firstName}
      />
      {formik.errors.firstName && <div style={{ color: "red" }}>{formik.errors.firstName}</div>}
      <br />

      <input
        name="email"
        type="email"
        placeholder="Email"
        onChange={formik.handleChange}
        value={formik.values.email}
      />
      {formik.errors.email && <div style={{ color: "red" }}>{formik.errors.email}</div>}
      <br />

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={formik.handleChange}
        value={formik.values.password}
      />
      {formik.errors.password && <div style={{ color: "red" }}>{formik.errors.password}</div>}
      <br />

      <button type="submit">Sign In</button>
    </form>
  );
}

