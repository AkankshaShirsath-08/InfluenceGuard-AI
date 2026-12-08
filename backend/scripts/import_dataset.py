
import sys
import random
from pathlib import Path

import pandas as pd
from sqlalchemy import text

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT_DIR))

from app.database.connection import engine

DATASET_PATH = ROOT_DIR / "datasets" / "processed" / "accounts" / "LIMFADD_cleaned.csv"

random.seed(42)

NAMES = [
    "akanksha", "rahul", "priya", "riya", "rohan",
    "megha", "aarav", "sneha", "dev", "isha",
    "neha", "aditya", "ananya", "arjun", "kavya",
    "varun", "pooja", "sahil", "simran", "vedant",
    "tanvi", "om", "nisha", "manav", "diya"
]

WORDS = [
    "vibes", "diaries", "clicks", "world", "explorer",
    "dreams", "style", "creative", "stories", "life"
]


def generate_usernames(count):
    used = set()
    usernames = []

    while len(usernames) < count:
        name = random.choice(NAMES)
        word = random.choice(WORDS)
        number = random.randint(1, 9999)

        pattern = random.randint(1, 5)

        if pattern == 1:
            username = f"{name}_{number}"
        elif pattern == 2:
            username = f"{name}.{word}"
        elif pattern == 3:
            username = f"its_{name}_{number}"
        elif pattern == 4:
            username = f"the_{name}_{number}"
        else:
            username = f"{word}_{name}_{number}"

        if username not in used:
            used.add(username)
            usernames.append(username)

    return usernames


def main():

    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Dataset not found: {DATASET_PATH}")

    print("Reading LIMFADD dataset...")

    df = pd.read_csv(DATASET_PATH)

    expected_columns = [
        "Followers", "Following", "Following/Followers",
        "Posts", "Posts/Followers", "Bio",
        "Profile Picture", "External Link",
        "Mutual Friends", "Threads", "Labels"
    ]

    missing = [c for c in expected_columns if c not in df.columns]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    print("Dataset records:", len(df))

    df.insert(0, "username", generate_usernames(len(df)))

    df = df.rename(columns={
        "Followers": "followers",
        "Following": "following",
        "Following/Followers": "following_followers_ratio",
        "Posts": "posts",
        "Posts/Followers": "posts_followers_ratio",
        "Bio": "bio",
        "Profile Picture": "profile_picture",
        "External Link": "external_link",
        "Mutual Friends": "mutual_friends",
        "Threads": "threads",
        "Labels": "actual_label"
    })

    df = df.astype(object).where(pd.notna(df), None)
    records = df.to_dict(orient="records")

    create_table = text("""
        CREATE TABLE IF NOT EXISTS dataset_accounts (
            id BIGINT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) NOT NULL UNIQUE,
            followers BIGINT,
            following BIGINT,
            following_followers_ratio DOUBLE NULL,
            posts BIGINT,
            posts_followers_ratio DOUBLE NULL,
            bio VARCHAR(10),
            profile_picture VARCHAR(10),
            external_link VARCHAR(10),
            mutual_friends BIGINT,
            threads VARCHAR(10),
            actual_label VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    insert_query = text("""
        INSERT INTO dataset_accounts (
            username, followers, following,
            following_followers_ratio, posts,
            posts_followers_ratio, bio, profile_picture,
            external_link, mutual_friends, threads, actual_label
        )
        VALUES (
            :username, :followers, :following,
            :following_followers_ratio, :posts,
            :posts_followers_ratio, :bio, :profile_picture,
            :external_link, :mutual_friends, :threads, :actual_label
        )
    """)

    print("Connecting to MySQL...")

    with engine.begin() as connection:

        connection.execute(create_table)

        existing = connection.execute(
            text("SELECT COUNT(*) FROM dataset_accounts")
        ).scalar()

        if existing > 0:
            print(f"Import stopped: table already has {existing} records.")
            print("Existing data was not changed.")
            return

        for start in range(0, len(records), 500):
            batch = records[start:start + 500]
            connection.execute(insert_query, batch)
            print(f"Imported {min(start + 500, len(records))}/{len(records)}")

        total = connection.execute(
            text("SELECT COUNT(*) FROM dataset_accounts")
        ).scalar()

        unique = connection.execute(
            text("SELECT COUNT(DISTINCT username) FROM dataset_accounts")
        ).scalar()

        print("\nImport completed!")
        print("Total accounts:", total)
        print("Unique usernames:", unique)

        distribution = connection.execute(text("""
            SELECT actual_label, COUNT(*)
            FROM dataset_accounts
            GROUP BY actual_label
            ORDER BY actual_label
        """))

        print("\nLabel distribution:")
        for label, count in distribution:
            print(label, count)


if __name__ == "__main__":
    main()
