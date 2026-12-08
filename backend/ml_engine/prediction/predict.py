
import joblib
import pandas as pd
from pathlib import Path


# Load trained model
MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "saved_models"
    / "limfadd_random_forest.joblib"
)

model = joblib.load(MODEL_PATH)


def predict_account(account_data: dict) -> dict:
    """
    Predict whether an account is Real, Bot, Scam or Spam.
    """

    required_features = [
        "Followers",
        "Following",
        "Following/Followers",
        "Posts",
        "Posts/Followers",
        "Bio",
        "Profile Picture",
        "External Link",
        "Mutual Friends",
        "Threads"
    ]

    # Validate input features
    missing_features = [
        feature for feature in required_features
        if feature not in account_data
    ]

    if missing_features:
        raise ValueError(
            f"Missing features: {missing_features}"
        )

    # Prepare input
    input_data = pd.DataFrame(
        [account_data],
        columns=required_features
    )

    # Predict category
    prediction = model.predict(input_data)[0]

    # Calculate class probabilities
    probabilities = model.predict_proba(input_data)[0]

    confidence_scores = {
        label: round(float(probability * 100), 2)
        for label, probability in zip(
            model.classes_, probabilities
        )
    }

    return {
        "predicted_category": str(prediction),
        "confidence_scores": confidence_scores
    }
