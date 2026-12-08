
import pandas as pd

file_path = "datasets/raw/accounts/LIMFADD.csv"
df = pd.read_csv(file_path)

print("\n===== RATIO COLUMN VALUES =====")

for col in ["Following/Followers", "Posts/Followers"]:
    values = df[col].astype(str).str.strip()

    print(f"\n{col}")
    print("Invalid numeric values:")
    numeric = pd.to_numeric(values, errors="coerce")
    print(values[numeric.isna()].value_counts().head(20))

    print("Minimum:", numeric.min())
    print("Maximum:", numeric.max())

print("\n===== CATEGORICAL VALUES =====")

for col in ["Bio", "Profile Picture", "External Link", "Threads", "Labels"]:
    print(f"\n{col}:")
    print(df[col].value_counts(dropna=False))

print("\n===== DUPLICATES BY LABEL =====")
duplicates = df[df.duplicated(keep=False)]
print(duplicates["Labels"].value_counts())

print("\n===== ZERO FOLLOWERS =====")
print((df["Followers"] == 0).sum())

print("\n===== ZERO POSTS =====")
print((df["Posts"] == 0).sum())
