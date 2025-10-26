import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/Config/config";
import Navbar from "@/Components/Navbar";
import Sidebar from "@/Components/Sidebar";
import styles from "./Track.module.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const Track = () => {
  const [avgPercentage, setAvgPercentage] = useState(0);
  const [dailyData, setDailyData] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      // ✅ plain string read (no JSON.parse)
      const UID = localStorage.getItem("user");
      if (!UID) return;

      const ref = doc(db, "quizResults", UID);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();
        const history = data.history || [];

        // ✅ Calculate average
        const totalPerc = history.reduce(
          (sum, el) => sum + parseFloat(el.percentage),
          0
        );
        const avg = history.length ? (totalPerc / history.length).toFixed(1) : 0;
        setAvgPercentage(avg);

        // ✅ Sort & prepare last 30 days
        const sorted = [...history]
          .map((h) => ({
            date: new Date(h.date),
            percentage: parseFloat(h.percentage),
          }))
          .sort((a, b) => a.date - b.date)
          .slice(-30);

        // ✅ Format for chart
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
      <Sidebar />
      <div className={styles.page}>
        <Navbar />
        <div className={styles.content}>
          <h2>Your Overall Performance</h2>

          {/* ✅ Circular Progress */}
          <div className={styles.circleContainer}>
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
                <p>Average</p>
              </div>
            </div>
          </div>

          {/* ✅ Daily Line Chart */}
          <div className={styles.chartContainer}>
            <h3>Last 30 Days Progress</h3>
            <div className={styles.chartBox}>
              {dailyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "#ccc", fontSize: 12 }}
                    />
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
                <p className={styles.noData}>No quiz data available.</p>
              )}
            </div>
          </div>

          <p className={styles.note}>Keep learning — aim for 100%! 🌟</p>
        </div>
      </div>
    </div>
  );
};

export default Track;
