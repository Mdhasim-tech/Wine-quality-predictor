from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib

app = Flask(__name__)
CORS(app)   # Enable cross-origin requests (for Thunder Client / Next.js)

# ---------------------------------------------------------
# Load Model + Feature Columns (from your saved joblib file)
# ---------------------------------------------------------
bundle = joblib.load("wine_quality_binary_upsample_model.joblib")
model = bundle["model"]
FEATURE_COLUMNS = bundle["features"]

# Binary Labels
LABELS = {0: "Not Good", 1: "Good"}

# ---------------------------------------------------------
# Home Route
# ---------------------------------------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Wine Quality Binary Classifier API Running!"})


# ---------------------------------------------------------
# Prediction Route
# ---------------------------------------------------------
@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON body received"}), 400

        features = data.get("features")

        # Validate input
        if not isinstance(features, list):
            return jsonify({"error": "Send features as a list"}), 400

        if len(features) != len(FEATURE_COLUMNS):
            return jsonify({
                "error": "Invalid number of features",
                "expected_count": len(FEATURE_COLUMNS),
                "expected_order": FEATURE_COLUMNS
            }), 400

        # Convert to DataFrame
        df = pd.DataFrame([features], columns=FEATURE_COLUMNS)

        # Predict
        proba = model.predict_proba(df)[0]   # [prob_not_good, prob_good]
        pred = int(model.predict(df)[0])

        confidence = float(max(proba))

        return jsonify({
            "predicted_class": LABELS[pred],
            "confidence": round(confidence, 4),
            "probabilities": {
                "Not Good": round(float(proba[0]), 4),
                "Good": round(float(proba[1]), 4)
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------
# Run the Server
# ---------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
