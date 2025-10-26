import React from "react";
import { HiPlusCircle, HiOutlineClipboardCheck, HiChartBar } from "react-icons/hi";
import styles from "./Sidebar.module.css";
import { useNavigate } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();

  const sidebarItems = [
    { icon: <HiPlusCircle size={22} />, label: "Add", path: "/addwords" },
    { icon: <HiOutlineClipboardCheck size={22} />, label: "Quiz", path: "/quiz" },
    { icon: <HiChartBar size={22} />, label: "Stats", path: "/track" },
  ];

  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarContent}>
        {sidebarItems.map((item, index) => (
          <div
            key={index}
            className={styles.sidebarItem}
            onClick={() => navigate(item.path)}
            style={{ cursor: "pointer" }}
          >
            {item.icon}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
