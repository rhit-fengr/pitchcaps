import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>PitchCaps - Live Captions</h1>
      <p>Starting Phase 1 implementation...</p>
      <button>Start Recording</button>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(<App />);
