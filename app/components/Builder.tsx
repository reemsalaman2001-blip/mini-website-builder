"use client";

import React from "react";

const Builder: React.FC = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at top, #0f172a, #020617)",
        color: "white",
        flexDirection: "column",
        gap: "8px",
        padding: "16px",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "28px", fontWeight: 600 }}>
        Mini Website Builder (مرحلة التجربة)
      </h1>
      <p style={{ fontSize: "14px", opacity: 0.8 }}>
        إذا شفتِ هذه الرسالة في المتصفح، كل شيء شغال تمام ✨
      </p>
    </div>
  );
};

export default Builder;