
import pandas as pd
from pathlib import Path

# Original dataset
input_path = Path("datasets/raw/accounts/LIMFADD.csv")

# Cleaned dataset destination
output_path = Path(
    "datasets/processed/accounts/LIMFADD_cleaned.csv"
)

print("Loading original dataset...")
df = pd.read_csv(input_path)

print("Original records:", len(df))

# 1. Remove extra spaces from column names
df.columns = df.columns.str.strip()

# 2. Standardize categorical values
binary_columns = [
    "Bio",
    "Profile Picture",
    "External Link",
    "Threads"
]

for col in binary_columns:
    df[col] = (
        df[col]
        .astype(str)
        .str.strip()
        .str.lower()
        .map({
            "yes": "Yes",
            "y": "Yes",
            "n": "No",
            "no": "No"
        })
    )

# 3. Convert numerical columns
numeric_columns = [
    "Followers",
    "Following",
    "Posts",
    "Mutual Friends"
]

for col in numeric_columns:
    df[col] = pd.to_numeric(
        df[col], errors="coerce"
    )

# 4. Recalculate ratios safely
# Zero followers produce NaN because division by zero is undefined.
df["Following/Followers"] = (
    df["Following"]
    .div(df["Followers"].where(df["Followers"] != 0))
)

df["Posts/Followers"] = (
    df["Posts"]
    .div(df["Followers"].where(df["Followers"] != 0))
)

# 5. Standardize labels
df["Labels"] = df["Labels"].astype(str).str.strip().str.title()

# 6. Remove exact duplicate rows
before = len(df)
df = df.drop_duplicates().copy()
removed = before - len(df)

# 7. Check data quality
print("\n===== CLEANING SUMMARY =====")
print("Original records:", before)
print("Duplicate rows removed:", removed)
print("Final records:", len(df))

print("\nMissing values:")
print(df.isnull().sum())

print("\nLabel distribution:")
print(df["Labels"].value_counts())

print("\nCategorical values:")
for col in binary_columns:
    print(col, df[col].value_counts(dropna=False).to_dict())

# 8. Save cleaned dataset
output_path.parent.mkdir(parents=True, exist_ok=True)
df.to_csv(output_path, index=False)

print("\nCleaned dataset saved successfully!")
print("File:", output_path)
