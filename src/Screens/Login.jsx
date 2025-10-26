import React, { useState } from "react";
import styles from "./Login.module.css";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../Config/config";
import { signInWithEmailAndPassword } from "firebase/auth";

const Login = ({ setUser }) => {
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    console.log("Login Form Submitted ✅");

    try {
      // 🔹 Firebase login
      const userCredential = await signInWithEmailAndPassword(
        auth,
        loginData.email.trim(),
        loginData.password.trim()
      );

      const uid = userCredential.user.uid;
      console.log("✅ Logged In UID:", uid);

      // 🔹 Save user to localStorage
      localStorage.setItem("user", uid);

      // 🔹 Update app-level user state
      setUser(uid);

      // 🔹 Go to dashboard (replace = removes /login from history)
      navigate("/dashboard", { replace: true });

    } catch (error) {
      console.error("❌ Login Error:", error);

      switch (error.code) {
        case "auth/invalid-email":
          alert("❌ Invalid email format.");
          break;
        case "auth/user-not-found":
          alert("❌ No account found with this email.");
          break;
        case "auth/wrong-password":
          alert("❌ Incorrect password.");
          break;
        case "auth/missing-password":
          alert("❌ Please enter your password.");
          break;
        default:
          alert("⚠️ " + error.message);
      }
    }
  };

  return (
    <div className={styles.main}>
      <div className={styles.loginBox}>
        <h2>Login</h2>

        <form onSubmit={submitHandler}>
          <input
            type="email"
            placeholder="Enter your email"
            className={styles.input}
            required
            value={loginData.email}
            onChange={(e) =>
              setLoginData({ ...loginData, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Enter your password"
            className={styles.input}
            required
            value={loginData.password}
            onChange={(e) =>
              setLoginData({ ...loginData, password: e.target.value })
            }
          />

          <button type="submit" className={styles.button}>
            Login
          </button>

          <p className={styles.note}>
            Don't have an account? <Link to="/">Sign Up</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
