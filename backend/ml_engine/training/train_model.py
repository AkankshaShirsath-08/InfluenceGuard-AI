
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# 1. Load cleaned dataset
DATA_PATH = Path(
    "datasets/processed/accounts/LIMFADD_cleaned.csv"
)

df = pd.read_csv(DATA_PATH)

print("Dataset loaded:", df.shape)

# 2. Separate features and target
X = df.drop(columns=["Labels"])
y = df["Labels"]

# 3. Define feature columns
numeric_features = [
    "Followers",
    "Following",
    "Following/Followers",
    "Posts",
    "Posts/Followers",
    "Mutual Friends"
]

categorical_features = [
    "Bio",
    "Profile Picture",
    "External Link",
    "Threads"
]

# 4. Preprocessing
numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("numeric", numeric_pipeline, numeric_features),
    ("categorical", categorical_pipeline, categorical_features)
])

# 5. Random Forest model
model = RandomForestClassifier(
    n_estimators=200,
    random_state=42,
    n_jobs=-1
)

# 6. Complete ML pipeline
pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", model)
])

# 7. Split training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# 8. Train model
print("\nTraining Random Forest model...")
pipeline.fit(X_train, y_train)

# 9. Evaluate model
predictions = pipeline.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\n===== MODEL RESULTS =====")
print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

# 10. Save trained model
MODEL_PATH = Path(
    "ml_engine/saved_models/limfadd_random_forest.joblib"
)

MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

joblib.dump(pipeline, MODEL_PATH)

print("\nModel saved successfully!")
print("Location:", MODEL_PATH)
