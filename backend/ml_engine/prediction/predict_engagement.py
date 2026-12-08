
import joblib
import pandas as pd

from pathlib import Path


# Load trained BON engagement fraud model
MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "saved_models"
    / "engagement_fraud_model.joblib"
)

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"BON engagement model not found: {MODEL_PATH}"
    )

model = joblib.load(MODEL_PATH)


# Same 16 features used during model training
FEATURES = [
    "follower_count",
    "following_count",
    "posts_count",
    "account_age_months",
    "avg_likes",
    "avg_comments",
    "avg_views",
    "engagement_rate",
    "like_comment_ratio",
    "follower_following_ratio",
    "view_follower_ratio",
    "growth_spike_score",
    "audience_geo_mismatch",
    "audience_real_ratio",
    "comment_authenticity",
    "profile_pic_flag",
]


def predict_engagement(account_data: dict) -> dict:
    """
    Predict overall engagement fraud using the trained BON model.
    """

    missing_features = [
        feature
        for feature in FEATURES
        if feature not in account_data
        or account_data[feature] is None
    ]

    if missing_features:
        raise ValueError(
            f"Missing engagement features: {missing_features}"
        )

    # Prepare input in the exact training feature order
    input_data = pd.DataFrame(
        [[account_data[feature] for feature in FEATURES]],
        columns=FEATURES
    )

    # Validate numeric input
    input_data = input_data.apply(
        pd.to_numeric,
        errors="coerce"
    )

    if input_data.isna().any().any():
        raise ValueError(
            "All 16 engagement features must contain valid numeric values."
        )

    # Predict fraud class
    prediction = int(model.predict(input_data)[0])

    # Get class probabilities
    probabilities = model.predict_proba(input_data)[0]

    class_probabilities = {
        int(label): float(probability * 100)
        for label, probability in zip(
            model.classes_,
            probabilities
        )
    }

    fraud_probability = round(
        class_probabilities.get(1, 0.0), 2
    )

    non_fraud_probability = round(
        class_probabilities.get(0, 0.0), 2
    )

    return {
        "predicted_class": (
            "Fraud" if prediction == 1 else "Non-Fraud"
        ),
        "is_fraud": prediction == 1,
        "fraud_probability": fraud_probability,
        "non_fraud_probability": non_fraud_probability,
        "model": "BON Engagement Fraud Model",
        "features_used": len(FEATURES),
        "data_basis": "BON dataset"
    }
