
import joblib
import pandas as pd
from pathlib import Path

# Load trained model
model_path = Path(
    "ml_engine/saved_models/limfadd_random_forest.joblib"
)

model = joblib.load(model_path)

print("Trained model loaded successfully!")

# Sample account data
test_account = pd.DataFrame([{
    "Followers": 500,
    "Following": 300,
    "Following/Followers": 0.6,
    "Posts": 40,
    "Posts/Followers": 0.08,
    "Bio": "Yes",
    "Profile Picture": "Yes",
    "External Link": "No",
    "Mutual Friends": 25,
    "Threads": "No"
}])

# Predict account category
prediction = model.predict(test_account)[0]

# Get prediction probabilities
probabilities = model.predict_proba(test_account)[0]

print("\n===== ACCOUNT PREDICTION =====")
print("Predicted Category:", prediction)

print("\n===== CONFIDENCE SCORES =====")

for label, probability in zip(
    model.classes_, probabilities
):
    print(f"{label}: {probability * 100:.2f}%")

print("\nPrediction testing completed!")
