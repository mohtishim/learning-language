import React, { useEffect, useState } from "react";
import styles from "./Dashboard.module.css";
import Sidebar from "@/Components/Sidebar";
import Navbar from "@/Components/Navbar";
import { useNavigate } from "react-router-dom";
import { db } from "@/Config/config";
import { doc, getDoc } from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const Dashboard = () => {
  const navigate = useNavigate();

  const [avgPercentage, setAvgPercentage] = useState(0);
  const [dailyData, setDailyData] = useState([]);
  const [quizCount, setQuizCount] = useState(0);
  const [totalWordsAttempted, setTotalWordsAttempted] = useState(0);
  const [totalCorrectWords, setTotalCorrectWords] = useState(0);

  useEffect(() => {
    const fetchHistory = async () => {
      const UID = localStorage.getItem("user");
      if (!UID) return;

      // Get Quiz Data
      const quizRef = doc(db, "quizResults", UID);
      const quizSnap = await getDoc(quizRef);

      if (quizSnap.exists()) {
        const data = quizSnap.data();
        const history = data.history || [];

        setQuizCount(history.length);

        // ✅ Calculate Average Score
        const totalPerc = history.reduce(
          (sum, el) => sum + parseFloat(el.percentage),
          0
        );
        const avg = history.length
          ? (totalPerc / history.length).toFixed(1)
          : 0;
        setAvgPercentage(avg);

        // ✅ Calculate Total Attempted and Correct Words
        const totalAttempted = history.reduce(
          (sum, el) => sum + (el.total || 0),
          0
        );
        const totalCorrect = history.reduce(
          (sum, el) => sum + (el.score || 0),
          0
        );
        setTotalWordsAttempted(totalAttempted);
        setTotalCorrectWords(totalCorrect);

        // ✅ Format Chart Data
        const sorted = [...history]
          .map((h) => ({
            date: new Date(h.date),
            percentage: parseFloat(h.percentage),
          }))
          .sort((a, b) => a.date - b.date)
          .slice(-30);

        const formatted = sorted.map((item) => ({
          date: item.date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          percentage: item.percentage,
        }));

        setDailyData(formatted);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className={styles.main}>
      <Navbar />
      <Sidebar />

      <div className={styles.container}>
        {/* Welcome Header */}
        <div className={styles.header}>
          <h1>Welcome Back 👋</h1>
          <p>
            Continue learning and improving your vocabulary. Your dashboard
            shows your progress at a glance.
          </p>
        </div>

        {/* 6 Cards Grid */}
        <div className={styles.gridContainer}>
          {/* Card 1: Add New Words */}
          <div className={styles.card}>
            <div className={styles.cardIcon}>📚</div>
            <h3>Add New Words</h3>
            <p>Build your vocabulary with translations and examples.</p>
            <button
              className={styles.cardButton}
              onClick={() => navigate("/addwords")}
            >
              Start
            </button>
          </div>

          {/* Card 2: Start a Quiz */}
          <div className={styles.card}>
            <div className={styles.cardIcon}>🎯</div>
            <h3>Start a Quiz</h3>
            <p>Test your knowledge and strengthen memory retention.</p>
            <button
              className={styles.cardButton}
              onClick={() => navigate("/quiz")}
            >
              Start
            </button>
          </div>

          {/* Card 3: Track Progress */}
          <div className={styles.card}>
            <div className={styles.cardIcon}>📊</div>
            <h3>Track Progress</h3>
            <p>View your learning journey and achievements.</p>
            <button
              className={styles.cardButton}
              onClick={() => navigate("/track")}
            >
              Start
            </button>
          </div>

          {/* Card 4: Average Score */}
          <div className={styles.card}>
            <div
              className={styles.circularProgress}
              style={{
                background: `conic-gradient(
                  #005eff ${avgPercentage * 3.6}deg,
                  rgba(255,255,255,0.1) ${avgPercentage * 3.6}deg
                )`,
              }}
            >
              <div className={styles.valueBox}>
                <h1>{avgPercentage}%</h1>
              </div>
            </div>
            <h3>Average Score</h3>
            <p>Your overall quiz performance</p>
          </div>

          {/* Card 5: Quizzes Played */}
          <div className={styles.card}>
            <div className={styles.statIcon}>🧠</div>
            <div className={styles.statNumber}>{quizCount}</div>
            <h3>Quizzes Played</h3>
            <p>Total quiz attempts completed</p>
          </div>

          {/* Card 6: Words Stats (Replaced Learned Words) */}
          <div className={styles.card}>
            <div className={styles.statIcon}>🏆</div>
            <div className={styles.statNumber}>
              {totalCorrectWords} / {totalWordsAttempted}
            </div>
            <h3>Correct / Attempted</h3>
            <p>Your total quiz word performance</p>
          </div>
        </div>

        {/* Chart Section */}
        <div className={styles.chartSection}>
          <div className={styles.chartCard}>
            <h3>Last 30 Days Progress</h3>
            {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.1)"
                  />
                  <XAxis dataKey="date" tick={{ fill: "#ccc", fontSize: 12 }} />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "#ccc", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111a2d",
                      border: "1px solid #005eff",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#005eff"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#005eff" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className={styles.noData}>
                No quiz data available yet. Start a quiz to see your progress!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
