import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchVocabs } from "@/Store/Slices/VocabSlice";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/Config/config";
import Navbar from "@/Components/Navbar";
import Sidebar from "@/Components/Sidebar";
import styles from "./Quiz.module.css";
import { Spinner } from "flowbite-react";

const Quiz = () => {
  const dispatch = useDispatch();
  const { words, isLoading, isError } = useSelector(
    (state) => state.vocabReducer
  );

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [finished, setFinished] = useState(false);

  // 🔹 Fetch words
  useEffect(() => {
    dispatch(fetchVocabs());
  }, [dispatch]);

  // 🔹 Generate quiz
  useEffect(() => {
    if (words.length > 0) {
      const shuffled = [...words].sort(() => 0.5 - Math.random());
      const limited = shuffled.slice(0, 10);
      const newQuestions = limited.map((wordObj) => {
        const wrongs = [...words]
          .filter((w) => w.word !== wordObj.word)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map((w) => w.meaning);

        const options = [...wrongs, wordObj.meaning].sort(
          () => 0.5 - Math.random()
        );
        return { word: wordObj.word, correct: wordObj.meaning, options };
      });
      setQuestions(newQuestions);
    }
  }, [words]);

  const saveQuizResult = async (userId, resultData) => {
    try {
      const userRef = doc(db, "quizResults", userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const prevData = userSnap.data();
        await setDoc(userRef, {
          ...prevData,
          history: prevData.history
            ? [...prevData.history, resultData]
            : [resultData],
          totalPlayed: (prevData.totalPlayed || 0) + 1,
          totalScore: (prevData.totalScore || 0) + resultData.score,
        });
      } else {
        await setDoc(userRef, {
          userId,
          totalScore: resultData.score,
          totalPlayed: 1,
          history: [resultData],
        });
      }
    } catch (error) {
      console.error("Error saving quiz result:", error);
    }
  };

  const handleOptionClick = (option) => {
    if (selected) return;
    setSelected(option);
    const correctAnswer = questions[current].correct;
    if (option === correctAnswer) setScore((prev) => prev + 1);
  };

  const handleNext = () => {
    if (current + 1 < questions.length) {
      setCurrent((prev) => prev + 1);
      setSelected(null);
    } else {
      setFinished(true);
      const UID = localStorage.getItem("user");
      const resultData = {
        date: new Date().toISOString(),
        score,
        total: questions.length,
        percentage: ((score / questions.length) * 100).toFixed(1),
      };
      saveQuizResult(UID, resultData);
    }
  };

  const handleRestart = () => {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  };
  if (isLoading)
    return (
      <h2 className={styles.loading}>
        <Spinner aria-label="Extra large spinner example" size="xl" />
      </h2>
    );
  if (isError) return <h2 className={styles.error}>Error loading words.</h2>;

  return (
    <div className={styles.main}>
      <Sidebar />
      <div className={styles.quizContainer}>
        <Navbar />
        <div className={styles.card}>
          {!finished ? (
            questions.length > 0 && (
              <>
                <h2 className={styles.question}>
                  {current + 1}. {questions[current].word}
                </h2>
                <div className={styles.options}>
                  {questions[current].options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleOptionClick(option)}
                      className={`${styles.option} ${
                        selected
                          ? option === questions[current].correct
                            ? styles.correct
                            : option === selected
                            ? styles.wrong
                            : styles.inactive
                          : ""
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleNext}
                  disabled={!selected}
                  className={styles.nextBtn}
                >
                  {current + 1 === questions.length ? "Finish Quiz" : "Next"}
                </button>
              </>
            )
          ) : (
            <div className={styles.result}>
              <h2>Quiz Finished 🎉</h2>
              <p>
                Score: {score}/{questions.length}
              </p>
              <p>
                Percentage: {((score / questions.length) * 100).toFixed(1)}%
              </p>
              <button onClick={handleRestart} className={styles.restartBtn}>
                Restart Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quiz;
