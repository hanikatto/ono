// Loader.js
import React from "react";
import "./Loader.css";

const Loader = () => {
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <div className="loader"></div>
      <p>Saving your responses...</p>
    </div>
  );
};

export default Loader;
