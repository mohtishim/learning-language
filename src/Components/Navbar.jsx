import React, { useState } from "react";
import styles from "./Navbar.module.css";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    setMenuOpen(false);

    // ✅ Trigger state update in App.js (no refresh)
    window.dispatchEvent(new Event("storage"));
    navigate("/login", { replace: true });
  };

  return (
    <header className={styles.header}>
      <h1 className={styles.logo}>Learning Language</h1>

      {/* Hamburger Icon */}
      <div className={styles.menuToggle} onClick={() => setMenuOpen(!menuOpen)}>
        <div
          className={styles.bar}
          style={{
            transform: menuOpen ? "rotate(45deg) translate(5px, 5px)" : "",
          }}
        ></div>
        <div
          className={styles.bar}
          style={{
            opacity: menuOpen ? "0" : "1",
          }}
        ></div>
        <div
          className={styles.bar}
          style={{
            transform: menuOpen ? "rotate(-45deg) translate(5px, -5px)" : "",
          }}
        ></div>
      </div>

      {/* Buttons */}
      <div className={`${styles.headerButtons} ${menuOpen ? styles.open : ""}`}>
        <button
          onClick={() => {
            navigate("/dashboard");
            setMenuOpen(false);
          }}
          className={styles.profileBtn}
        >
          Dashboard
        </button>
        <button onClick={logout} className={styles.logout}>
          Log Out
        </button>
      </div>
    </header>
  );
};

export default Navbar;
