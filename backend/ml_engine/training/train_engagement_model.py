
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# 1. Dataset path
DATA_PATH = Path("datasets/raw/engagement/bon_dataset.csv")

# 2. Load dataset
df = pd.read_csv(DATA_PATH)

print("Dataset loaded:", df.shape)

# 3. Select input features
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
    "profile_pic_flag"
]

X = df[FEATURES]
y = df["is_fraud"]

# 4. Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("Training records:", len(X_train))
print("Testing records:", len(X_test))

# 5. Build model
pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        n_jobs=-1,
        class_weight="balanced"
    ))
])

# 6. Train
print("\nTraining BON Engagement Fraud Model...")
pipeline.fit(X_train, y_train)

# 7. Evaluate
predictions = pipeline.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\n===== MODEL RESULTS =====")
print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

# 8. Save model
MODEL_PATH = Path(
    "ml_engine/saved_models/engagement_fraud_model.joblib"
)

MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

joblib.dump(pipeline, MODEL_PATH)

print("\nEngagement model saved successfully!")
print("Location:", MODEL_PATH)
