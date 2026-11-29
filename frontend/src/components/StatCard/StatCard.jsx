import React from "react";
import "./StatCard.css";
export default function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}
