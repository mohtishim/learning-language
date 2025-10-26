import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Signup from "./Screens/Signup";
import Login from "./Screens/Login";
import Dashboard from "./Screens/Dashboard";
import AddWords from "./Screens/AddWords";
import Quiz from "./Screens/Quiz";
import Track from "./Screens/Track";

const App = () => {
  const user = localStorage.getItem("user");

  return (
    <Routes>
      {/* ===== Auth Routes ===== */}
      <Route
        path="/"
        element={
          user ? <Navigate to="/dashboard" replace /> : <Signup />
        }
      />
      <Route
        path="/login"
        element={
          user ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />

      {/* ===== Protected Routes ===== */}
      <Route
        path="/dashboard"
        element={
          user ? <Dashboard /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/addwords"
        element={
          user ? <AddWords /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/quiz"
        element={
          user ? <Quiz /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/track"
        element={
          user ? <Track /> : <Navigate to="/login" replace />
        }
      />

      {/* ===== Fallback ===== */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
};

export default App;
