

import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "./api";
import { useNavigate } from "react-router-dom";

import "./Signup.css";

export default function Signup() {
  const [generatedUsername, setGeneratedUsername] = useState("");
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { firstName: "", lastName: "", email: "", password: "" },
    validationSchema: Yup.object({
      firstName: Yup.string()
        .matches(/^[A-Za-z]+$/, "Only letters allowed")
        .required("First Name is required"),
      lastName: Yup.string()
        .matches(/^[A-Za-z]+$/, "Only letters allowed")
        .required("Last Name is required"),
      email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required")
    }),
    onSubmit: async (values) => {
      try {
        const res = await api.post("/auth/signup", values);
        setGeneratedUsername(res.data.username); 
        alert(res.data.msg + "\nYour username: " + res.data.username);
        navigate("/signin");
      } catch (err) {
        alert(err.response?.data?.msg || "Server error");
      }
    }
  });

  return (
    <form className="signup-form" onSubmit={formik.handleSubmit}>
      <h2>Signup</h2>

      <input
        name="firstName"
        placeholder="First Name"
        onChange={formik.handleChange}
        value={formik.values.firstName}
      />
      {formik.errors.firstName && <div className="error">{formik.errors.firstName}</div>}

      <input
        name="lastName"
        placeholder="Last Name"
        onChange={formik.handleChange}
        value={formik.values.lastName}
      />
      {formik.errors.lastName && <div className="error">{formik.errors.lastName}</div>}

      <input
        name="email"
        type="email"
        placeholder="Email"
        onChange={formik.handleChange}
        value={formik.values.email}
      />
      {formik.errors.email && <div className="error">{formik.errors.email}</div>}

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={formik.handleChange}
        value={formik.values.password}
      />
      {formik.errors.password && <div className="error">{formik.errors.password}</div>}

      <button type="submit">Sign Up</button>

      {generatedUsername && <p className="username-msg">Your username: {generatedUsername}</p>}
    </form>
  );
}
