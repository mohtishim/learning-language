import React, { useState } from "react";
import styles from "./Signup.module.css";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../Config/config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore"; // ✅ use setDoc instead of addDoc (for UID as doc ID)

const Signup = () => {
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

const submitHandler = async (e) => {
  e.preventDefault();

  try {
    console.log("Form Submitted ✅");

    // ✅ Clean input data (remove extra spaces)
    const cleanedData = {
      name: signupData.name.trim().replace(/\s+/g, " "),
      email: signupData.email.trim(),
      password: signupData.password.trim(),
    };

    // ✅ Create user account in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      cleanedData.email,
      cleanedData.password
    );
    const user = userCredential.user;

    console.log("User created:", user.uid);

    // ✅ Save data to Firestore with UID as the document ID
    await setDoc(doc(db, "userss", user.uid), {
      uid: user.uid,
      name: cleanedData.name,
      email: cleanedData.email,
      createdAt: new Date(),
      totalScore: 0,
      totalWordsLearned: 0,
      quizHistory: [], // future stats storage
    });

    alert("✅ Account created successfully!");
    navigate("/login");
  } catch (error) {
    console.error("Signup Error:", error.code, error.message);

    // ⚠️ Friendly Firebase error messages
    if (error.code === "auth/email-already-in-use") {
      alert("❌ This email is already registered. Please log in instead.");
    } else if (error.code === "auth/weak-password") {
      alert("⚠️ Password must be at least 6 characters long.");
    } else if (error.code === "auth/invalid-email") {
      alert("❌ Invalid email format. Please check and try again.");
    } else {
      alert("⚠️ " + error.message);
    }
  }
};


  return (
    <div className={styles.main}>
      <div className={styles.signupBox}>
        <h2>Sign Up</h2>

        <form onSubmit={submitHandler}>
          <input
            type="text"
            placeholder="Enter your name"
            className={styles.input}
            required
            value={signupData.name}
            onChange={(e) =>
              setSignupData({ ...signupData, name: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Enter your email"
            className={styles.input}
            required
            value={signupData.email}
            onChange={(e) =>
              setSignupData({ ...signupData, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Enter your password"
            className={styles.input}
            required
            value={signupData.password}
            onChange={(e) =>
              setSignupData({ ...signupData, password: e.target.value })
            }
          />

          <button type="submit" className={styles.button}>
            Create Account
          </button>
        </form>

        <p className={styles.note}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
