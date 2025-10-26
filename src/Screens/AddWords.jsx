// src/Pages/AddWords.jsx
import React, { useState } from "react";
import styles from "./AddWords.module.css";
import Navbar from "@/Components/Navbar";
import Sidebar from "@/Components/Sidebar";

import { collection, addDoc } from "firebase/firestore";
import { db } from "@/Config/config";

const AddWords = () => {
  const [wordData, setWordData] = useState({
    word: "",
    meaning: "",
  });

const handleSubmit = async (e) => {
  e.preventDefault();

  // ✅ Clean and format input
  const cleanWord = wordData.word.trim();
  const cleanMeaning = wordData.meaning.trim();

  // ✅ Capitalize first letter (if not empty)
  const formattedWord =
    cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
  const formattedMeaning =
    cleanMeaning.charAt(0).toUpperCase() + cleanMeaning.slice(1);

  // ✅ Prevent storing empty fields
  if (!cleanWord || !cleanMeaning) {
    alert("⚠️ Please enter both the word and its meaning.");
    return;
  }

  try {
    const docRef = await addDoc(collection(db, "words"), {
      word: formattedWord,
      meaning: formattedMeaning,
    });
    console.log("✅ Document written with ID:", docRef.id);
    alert("✅ Word added successfully!");
  } catch (e) {
    console.error("❌ Error adding document:", e);
    alert("❌ Failed to add word. Please try again.");
  }

  // ✅ Reset form
  setWordData({ word: "", meaning: "" });
};


  return (
    <div className={styles.main}>
      <Navbar />
      <Sidebar />

      <div className={styles.content}>
        <h2>Add New Vocabulary</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            placeholder="Enter Word"
            value={wordData.word}
            onChange={(e) => setWordData({ ...wordData, word: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Enter Meaning"
            value={wordData.meaning}
            onChange={(e) =>
              setWordData({ ...wordData, meaning: e.target.value })
            }
            required
          />
          <button>Save Word</button>
        </form>
      </div>
    </div>
  );
};

export default AddWords;
