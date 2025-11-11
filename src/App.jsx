

// App.jsx
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import Home from "./components/Home";
import Navbar from "./components/Navbar";
import AddPostForm from "./components/AddPostForm";
import { UserProvider } from "./components/UserContext"; 
import "@fortawesome/fontawesome-free/css/all.min.css";
import { ToastContainer } from "react-toastify"; 
import "react-toastify/dist/ReactToastify.css"; 


export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  return (
    <UserProvider> {/* <-- Wrap entire app */}
      <Router>
        <Navbar loggedIn={loggedIn} setLoggedIn={setLoggedIn} />
        <Routes>
          <Route path="/" element={<Navigate to="/signup" />} />
          <Route path="/signup" element={<Signup setLoggedIn={setLoggedIn} />} />
          <Route path="/signin" element={<Signin setLoggedIn={setLoggedIn} />} />
          <Route path="/home" element={loggedIn ? <Home /> : <Navigate to="/signin" />} />
          <Route path="/addpost" element={loggedIn ? <AddPostForm /> : <Navigate to="/signin" />} />
        </Routes>
         <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      </Router>
    </UserProvider>
  );
}
