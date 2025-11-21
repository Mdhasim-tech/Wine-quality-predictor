"use client";
import { useState, useEffect } from "react";

export default function Wine() {
  const featureNames = [
    "fixed acidity",
    "volatile acidity",
    "citric acid",
    "residual sugar",
    "chlorides",
    "free sulfur dioxide",
    "total sulfur dioxide",
    "density",
    "pH",
    "sulphates",
    "alcohol"
  ];

  const defaultValues = [7, 0.5, 0.3, 2, 0.05, 20, 100, 0.995, 3.2, 0.5, 10];
  const [features, setFeatures] = useState(defaultValues);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [circleDeg, setCircleDeg] = useState("0deg");

  const updateFeature = (index, value) => {
    const updated = [...features];
    updated[index] = parseFloat(value);
    setFeatures(updated);
  };

  const predict = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features }),
      });

      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Server error" });
    }

    setLoading(false);
  };

  // Animate the confidence circle
  useEffect(() => {
    if (result && result.confidence !== undefined) {
      const percent = Math.round(result.confidence * 100);
      setCircleDeg(percent * 3.6 + "deg");
    }
  }, [result]);

  const confidence = result ? Math.round(result.confidence * 100) : 0;

  return (
    <div className="wine-container fade-in">
      <h1 className="title pop-in">🍷 Wine Quality Predictor</h1>

      <div className="slider-box glass-card slide-up">
        {featureNames.map((name, i) => (
          <div key={i} className="slider-wrap">
            <div className="label-row">
              <label>{name}</label>
              <span className="value-badge">{features[i]}</span>
            </div>

            <input
              type="range"
              min="0"
              max={name === "alcohol" ? 15 : 10}
              step="0.01"
              value={features[i]}
              onChange={(e) => updateFeature(i, e.target.value)}
              className="input-slider"
            />
          </div>
        ))}
      </div>

      <button className="predict-btn bounce" onClick={predict} disabled={loading}>
        {loading ? "Predicting..." : "Predict"}
      </button>

      {result && (
        <div className="result-card pop-in">
          <h2 className="prediction">
            Prediction:{" "}
            <span
              className={result.predicted_class === "Good" ? "good" : "bad"}
            >
              {result.predicted_class}
            </span>
          </h2>

          {/* Animated Circular Meter */}
          <div
            className="circle"
            style={{
              background: `conic-gradient(#b30000 ${circleDeg}, #ddd 0deg)`
            }}
          >
            <div className="inner-circle">
              <span>{confidence}%</span>
            </div>
          </div>

          <div className="prob-box">
            <p>Good: {result.probabilities.Good}</p>
            <p>Not Good: {result.probabilities["Not Good"]}</p>
          </div>
        </div>
      )}
    </div>
  );
}
