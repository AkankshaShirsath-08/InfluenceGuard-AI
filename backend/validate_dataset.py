
import pandas as pd

file_path = "datasets/processed/accounts/LIMFADD_cleaned.csv"

df = pd.read_csv(file_path)

print("===== FINAL DATASET VALIDATION =====")

print("\nDataset Shape:")
print(df.shape)

print("\nMissing Values:")
print(df.isnull().sum())

print("\nDuplicate Rows:")
print(df.duplicated().sum())

print("\nLabels:")
print(df["Labels"].value_counts())

print("\nInvalid Labels:")
valid_labels = ["Real", "Bot", "Scam", "Spam"]
print(df[~df["Labels"].isin(valid_labels)]["Labels"])

print("\nNegative Numerical Values:")
numeric_cols = [
    "Followers",
    "Following",
    "Posts",
    "Mutual Friends"
]

for col in numeric_cols:
    print(col, (df[col] < 0).sum())

print("\nBinary Feature Values:")
for col in ["Bio", "Profile Picture", "External Link", "Threads"]:
    print(col, df[col].unique())

print("\nValidation completed.")
