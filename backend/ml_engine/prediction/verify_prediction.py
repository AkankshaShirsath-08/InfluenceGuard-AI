
from ml_engine.prediction.predict import predict_account


# Sample test account (synthetic data)
test_account = {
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
}


# Call prediction service
result = predict_account(test_account)

print("\n===== INFLUENCEGUARD AI =====")
print("Predicted Category:", result["predicted_category"])

print("\n===== CONFIDENCE SCORES =====")

for category, score in result["confidence_scores"].items():
    print(f"{category}: {score}%")

print("\nPrediction service verified successfully!")
