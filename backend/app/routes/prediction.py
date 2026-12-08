
import json

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text

from app.database.connection import engine
from ml_engine.prediction.predict import predict_account


router = APIRouter(
    prefix="/api/v1/prediction",
    tags=["ML Prediction"]
)


class AccountPredictionRequest(BaseModel):
    followers: int = Field(ge=0)
    following: int = Field(ge=0)
    posts: int = Field(ge=0)
    bio: str
    profile_picture: str
    external_link: str
    mutual_friends: int = Field(ge=0)
    threads: str


def to_flag(value):
    """Convert Yes/No values into database-friendly flags."""

    if value is None:
        return None

    value = str(value).strip().lower()

    if value in ("yes", "true", "1"):
        return 1

    if value in ("no", "false", "0"):
        return 0

    return None


# --------------------------------------------------
# Risk Assessment Calculation
# Rule-based prototype, separate from ML confidence
# --------------------------------------------------

def calculate_risk_assessment(row, predicted_category):

    category = str(predicted_category).strip().lower()

    if category == "real":
        return {
            "overall_risk_score": 0,
            "risk_classification": "Low",
            "reason": (
                "Account classified as Real by the trained "
                "machine learning model."
            )
        }

    base_scores = {
        "bot": 65,
        "spam": 75,
        "scam": 85
    }

    score = base_scores.get(category, 50)
    reasons = []

    followers = int(row["followers"] or 0)
    following = int(row["following"] or 0)
    posts = int(row["posts"] or 0)

    ratio = following / followers if followers > 0 else following

    if ratio >= 50:
        score += 15
        reasons.append(
            "Extremely high following-to-follower ratio"
        )
    elif ratio >= 10:
        score += 10
        reasons.append(
            "High following-to-follower ratio"
        )
    elif ratio >= 5:
        score += 5
        reasons.append(
            "Elevated following-to-follower ratio"
        )

    if to_flag(row["profile_picture"]) == 0:
        score += 5
        reasons.append("Profile picture is missing")

    bio = str(row["bio"] or "").strip().lower()

    if bio in ("", "no", "none", "null"):
        score += 5
        reasons.append("Bio information is missing")

    if posts == 0:
        score += 5
        reasons.append("No posts found")

    score = max(0, min(100, score))

    if score >= 70:
        classification = "High"
    elif score >= 40:
        classification = "Medium"
    else:
        classification = "Low"

    if not reasons:
        reasons.append(
            "No additional profile risk indicators found"
        )

    return {
        "overall_risk_score": round(score, 2),
        "risk_classification": classification,
        "reason": (
            "Rule-based assessment for predicted category "
            f"{predicted_category}. "
            + "; ".join(reasons)
        )
    }


# --------------------------------------------------
# 1. Existing Manual Prediction API
# --------------------------------------------------

@router.post("/analyze")
def analyze_account(data: AccountPredictionRequest):

    account_data = {
        "Followers": data.followers,
        "Following": data.following,
        "Following/Followers": (
            data.following / data.followers
            if data.followers > 0 else None
        ),
        "Posts": data.posts,
        "Posts/Followers": (
            data.posts / data.followers
            if data.followers > 0 else None
        ),
        "Bio": data.bio,
        "Profile Picture": data.profile_picture,
        "External Link": data.external_link,
        "Mutual Friends": data.mutual_friends,
        "Threads": data.threads
    }

    try:
        result = predict_account(account_data)

        return {
            "success": True,
            "message": "Account prediction completed",
            "result": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# 2. Username-Based Account Prediction API
# Saves Account Analysis and report in MySQL
# --------------------------------------------------

@router.get("/by-username/{username}/analyze")
def analyze_by_username(username: str):

    try:
        username = username.strip().lstrip("@")

        if not username:
            raise HTTPException(
                status_code=400,
                detail="Username cannot be empty"
            )

        # Step 1: Fetch account from dataset
        with engine.connect() as connection:

            query = text("""
                SELECT
                    username,
                    followers,
                    following,
                    following_followers_ratio,
                    posts,
                    posts_followers_ratio,
                    bio,
                    profile_picture,
                    external_link,
                    mutual_friends,
                    threads
                FROM dataset_accounts
                WHERE username = :username
                LIMIT 1
            """)

            row = connection.execute(
                query,
                {"username": username}
            ).mappings().first()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Username not found in dataset"
            )

        # Step 2: Prepare features
        account_data = {
            "Followers": row["followers"],
            "Following": row["following"],
            "Following/Followers": row["following_followers_ratio"],
            "Posts": row["posts"],
            "Posts/Followers": row["posts_followers_ratio"],
            "Bio": row["bio"],
            "Profile Picture": row["profile_picture"],
            "External Link": row["external_link"],
            "Mutual Friends": row["mutual_friends"],
            "Threads": row["threads"]
        }

        # Step 3: Run trained ML model
        result = predict_account(account_data)

        predicted_category = result["predicted_category"]
        confidence_scores = result["confidence_scores"]

        # Step 4: Calculate separate risk assessment
        risk_assessment = calculate_risk_assessment(
            row,
            predicted_category
        )

        # Step 5: Prepare account values
        bio_value = row["bio"]

        bio_length = (
            len(str(bio_value))
            if bio_value is not None
            and str(bio_value).strip().lower() != "no"
            else 0
        )

        has_profile_picture = to_flag(row["profile_picture"])
        has_external_link = to_flag(row["external_link"])

        # Step 6: Save account and analysis in MySQL
        with engine.begin() as connection:

            existing_account = connection.execute(
                text("""
                    SELECT id
                    FROM accounts
                    WHERE username = :username
                    AND user_id IS NULL
                    ORDER BY id DESC
                    LIMIT 1
                """),
                {"username": row["username"]}
            ).mappings().first()

            if existing_account:

                account_id = existing_account["id"]

                connection.execute(
                    text("""
                        UPDATE accounts
                        SET
                            followers = :followers,
                            following = :following,
                            posts = :posts,
                            bio_length = :bio_length,
                            has_profile_picture = :has_profile_picture,
                            has_external_link = :has_external_link
                        WHERE id = :account_id
                    """),
                    {
                        "followers": row["followers"],
                        "following": row["following"],
                        "posts": row["posts"],
                        "bio_length": bio_length,
                        "has_profile_picture": has_profile_picture,
                        "has_external_link": has_external_link,
                        "account_id": account_id
                    }
                )

            else:

                insert_account = connection.execute(
                    text("""
                        INSERT INTO accounts (
                            user_id,
                            username,
                            followers,
                            following,
                            posts,
                            bio_length,
                            has_profile_picture,
                            has_external_link
                        )
                        VALUES (
                            NULL,
                            :username,
                            :followers,
                            :following,
                            :posts,
                            :bio_length,
                            :has_profile_picture,
                            :has_external_link
                        )
                    """),
                    {
                        "username": row["username"],
                        "followers": row["followers"],
                        "following": row["following"],
                        "posts": row["posts"],
                        "bio_length": bio_length,
                        "has_profile_picture": has_profile_picture,
                        "has_external_link": has_external_link
                    }
                )

                account_id = insert_account.lastrowid

            # Step 7: Save main Account Analysis
            insert_analysis = connection.execute(
                text("""
                    INSERT INTO analyses (
                        account_id,
                        analysis_type,
                        predicted_class,
                        risk_score,
                        confidence_score,
                        status
                    )
                    VALUES (
                        :account_id,
                        'account',
                        :predicted_class,
                        :risk_score,
                        :confidence_score,
                        'Completed'
                    )
                """),
                {
                    "account_id": account_id,
                    "predicted_class": predicted_category,
                    "risk_score": risk_assessment[
                        "overall_risk_score"
                    ],
                    "confidence_score": confidence_scores.get(
                        predicted_category
                    )
                }
            )

            analysis_id = insert_analysis.lastrowid

            # Step 8: Save ML confidence scores
            for label, probability in confidence_scores.items():

                connection.execute(
                    text("""
                        INSERT INTO detection_results (
                            analysis_id,
                            detection_type,
                            predicted_label,
                            confidence_score,
                            risk_score
                        )
                        VALUES (
                            :analysis_id,
                            'class_probability',
                            :predicted_label,
                            :confidence_score,
                            NULL
                        )
                    """),
                    {
                        "analysis_id": analysis_id,
                        "predicted_label": label,
                        "confidence_score": probability
                    }
                )

            # Step 9: Prepare Account Report
            report_data = {
                "analysis_type": "account",
                "username": row["username"],
                "account": dict(row),
                "prediction": result,
                "analysis_id": analysis_id,

                "detection_summary": {
                    "account_classification": {
                        "status": "Completed",
                        "predicted_category": predicted_category,
                        "confidence": confidence_scores.get(
                            predicted_category
                        )
                    },
                    "fake_engagement": {
                        "status": "Not Run"
                    },
                    "network_analysis": {
                        "status": "Not Run"
                    },
                    "spam_detection": {
                        "status": "Not Run"
                    }
                },

                "risk_assessment": risk_assessment
            }

            # Step 10: Save Account Report
            insert_report = connection.execute(
                text("""
                    INSERT INTO reports (
                        analysis_id,
                        report_title,
                        overall_risk,
                        report_data
                    )
                    VALUES (
                        :analysis_id,
                        :report_title,
                        :overall_risk,
                        :report_data
                    )
                """),
                {
                    "analysis_id": analysis_id,
                    "report_title": (
                        f"InfluenceGuard Analysis - {row['username']}"
                    ),
                    "overall_risk": risk_assessment[
                        "risk_classification"
                    ],
                    "report_data": json.dumps(
                        report_data,
                        default=str
                    )
                }
            )

            report_id = insert_report.lastrowid

        # Step 11: Return response
        return {
            "success": True,
            "message": "Account fetched, analyzed and saved successfully",
            "account_id": account_id,
            "analysis_id": analysis_id,
            "report_id": report_id,
            "account": {
                "username": row["username"],
                "followers": row["followers"],
                "following": row["following"],
                "posts": row["posts"],
                "bio": row["bio"],
                "profile_picture": row["profile_picture"],
                "external_link": row["external_link"],
                "mutual_friends": row["mutual_friends"],
                "threads": row["threads"]
            },
            "result": result,
            "detection_summary": report_data["detection_summary"],
            "risk_assessment": risk_assessment
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# 3. Bot Detection Dashboard Statistics API
# Existing statistics logic preserved
# --------------------------------------------------

@router.get("/bot-detection/stats")
def get_bot_detection_stats():

    try:
        with engine.connect() as connection:

            query = text("""
                SELECT
                    COUNT(*) AS total_analyses,

                    COUNT(DISTINCT a.account_id)
                    AS unique_accounts,

                    SUM(
                        CASE
                            WHEN LOWER(a.predicted_class) = 'bot'
                            THEN 1 ELSE 0
                        END
                    ) AS bots,

                    SUM(
                        CASE
                            WHEN LOWER(a.predicted_class) = 'real'
                            THEN 1 ELSE 0
                        END
                    ) AS real_accounts,

                    SUM(
                        CASE
                            WHEN LOWER(a.predicted_class) = 'scam'
                            THEN 1 ELSE 0
                        END
                    ) AS scams,

                    SUM(
                        CASE
                            WHEN LOWER(a.predicted_class) = 'spam'
                            THEN 1 ELSE 0
                        END
                    ) AS spam

                FROM analyses a
                WHERE LOWER(a.status) = 'completed'
            """)

            row = connection.execute(
                query
            ).mappings().first()

        total = row["total_analyses"] or 0
        bots = row["bots"] or 0
        real_accounts = row["real_accounts"] or 0
        scams = row["scams"] or 0
        spam = row["spam"] or 0

        return {
            "success": True,
            "total_analyses": total,
            "unique_accounts": row["unique_accounts"] or 0,
            "bots_found": bots,
            "real_accounts": real_accounts,
            "scam_spam": scams + spam,
            "scam": scams,
            "spam": spam,
            "bot_rate": round(
                (bots / total) * 100, 1
            ) if total else 0
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# 4. Independent Bot Detection API
# Saves Bot Detection analysis and report
# Other detection modules remain Not Run
# --------------------------------------------------

@router.get("/bot-detection/{username}")
def detect_bot_by_username(username: str):

    try:
        username = username.strip().lstrip("@")

        if not username:
            raise HTTPException(
                status_code=400,
                detail="Username cannot be empty"
            )

        # Step 1: Fetch account from dataset
        with engine.connect() as connection:

            query = text("""
                SELECT
                    username,
                    followers,
                    following,
                    following_followers_ratio,
                    posts,
                    posts_followers_ratio,
                    bio,
                    profile_picture,
                    external_link,
                    mutual_friends,
                    threads
                FROM dataset_accounts
                WHERE username = :username
                LIMIT 1
            """)

            row = connection.execute(
                query,
                {"username": username}
            ).mappings().first()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Username not found in dataset"
            )

        # Step 2: Prepare model features
        account_data = {
            "Followers": row["followers"],
            "Following": row["following"],
            "Following/Followers": row["following_followers_ratio"],
            "Posts": row["posts"],
            "Posts/Followers": row["posts_followers_ratio"],
            "Bio": row["bio"],
            "Profile Picture": row["profile_picture"],
            "External Link": row["external_link"],
            "Mutual Friends": row["mutual_friends"],
            "Threads": row["threads"]
        }

        # Step 3: Run trained ML model
        result = predict_account(account_data)

        predicted_category = result["predicted_category"]
        confidence_scores = result["confidence_scores"]

        # Step 4: Calculate Bot confidence
        bot_confidence = next(
            (
                float(score)
                for label, score in confidence_scores.items()
                if str(label).strip().lower() == "bot"
            ),
            0.0
        )

        is_bot = (
            str(predicted_category).strip().lower() == "bot"
        )

        # Step 5: Calculate separate risk assessment
        risk_assessment = calculate_risk_assessment(
            row,
            predicted_category
        )

        # Step 6: Prepare account values
        bio_value = row["bio"]

        bio_length = (
            len(str(bio_value))
            if bio_value is not None
            and str(bio_value).strip().lower() != "no"
            else 0
        )

        has_profile_picture = to_flag(row["profile_picture"])
        has_external_link = to_flag(row["external_link"])

        # Step 7: Save account, analysis and report
        with engine.begin() as connection:

            existing_account = connection.execute(
                text("""
                    SELECT id
                    FROM accounts
                    WHERE username = :username
                    AND user_id IS NULL
                    ORDER BY id DESC
                    LIMIT 1
                """),
                {"username": row["username"]}
            ).mappings().first()

            if existing_account:

                account_id = existing_account["id"]

                connection.execute(
                    text("""
                        UPDATE accounts
                        SET
                            followers = :followers,
                            following = :following,
                            posts = :posts,
                            bio_length = :bio_length,
                            has_profile_picture = :has_profile_picture,
                            has_external_link = :has_external_link
                        WHERE id = :account_id
                    """),
                    {
                        "followers": row["followers"],
                        "following": row["following"],
                        "posts": row["posts"],
                        "bio_length": bio_length,
                        "has_profile_picture": has_profile_picture,
                        "has_external_link": has_external_link,
                        "account_id": account_id
                    }
                )

            else:

                insert_account = connection.execute(
                    text("""
                        INSERT INTO accounts (
                            user_id,
                            username,
                            followers,
                            following,
                            posts,
                            bio_length,
                            has_profile_picture,
                            has_external_link
                        )
                        VALUES (
                            NULL,
                            :username,
                            :followers,
                            :following,
                            :posts,
                            :bio_length,
                            :has_profile_picture,
                            :has_external_link
                        )
                    """),
                    {
                        "username": row["username"],
                        "followers": row["followers"],
                        "following": row["following"],
                        "posts": row["posts"],
                        "bio_length": bio_length,
                        "has_profile_picture": has_profile_picture,
                        "has_external_link": has_external_link
                    }
                )

                account_id = insert_account.lastrowid

            # Step 8: Save independent Detection analysis
            insert_analysis = connection.execute(
                text("""
                    INSERT INTO analyses (
                        account_id,
                        analysis_type,
                        predicted_class,
                        risk_score,
                        confidence_score,
                        status
                    )
                    VALUES (
                        :account_id,
                        'detection',
                        :predicted_class,
                        :risk_score,
                        :confidence_score,
                        'Completed'
                    )
                """),
                {
                    "account_id": account_id,
                    "predicted_class": predicted_category,
                    "risk_score": risk_assessment[
                        "overall_risk_score"
                    ],
                    "confidence_score": confidence_scores.get(
                        predicted_category
                    )
                }
            )

            analysis_id = insert_analysis.lastrowid

            # Step 9: Save model class probabilities
            for label, probability in confidence_scores.items():

                connection.execute(
                    text("""
                        INSERT INTO detection_results (
                            analysis_id,
                            detection_type,
                            predicted_label,
                            confidence_score,
                            risk_score
                        )
                        VALUES (
                            :analysis_id,
                            'class_probability',
                            :predicted_label,
                            :confidence_score,
                            NULL
                        )
                    """),
                    {
                        "analysis_id": analysis_id,
                        "predicted_label": label,
                        "confidence_score": probability
                    }
                )

            # Save Bot Detection result separately
            connection.execute(
                text("""
                    INSERT INTO detection_results (
                        analysis_id,
                        detection_type,
                        predicted_label,
                        confidence_score,
                        risk_score
                    )
                    VALUES (
                        :analysis_id,
                        'bot_detection',
                        :predicted_label,
                        :confidence_score,
                        :risk_score
                    )
                """),
                {
                    "analysis_id": analysis_id,
                    "predicted_label": (
                        "Bot" if is_bot else predicted_category
                    ),
                    "confidence_score": bot_confidence,
                    "risk_score": risk_assessment[
                        "overall_risk_score"
                    ]
                }
            )

            # Step 10: Prepare Detection Report
            report_data = {
                "analysis_type": "detection",
                "username": row["username"],
                "account": dict(row),
                "analysis_id": analysis_id,
                "prediction": result,

                "bot_detection": {
                    "status": "Completed",
                    "is_bot": is_bot,
                    "predicted_category": predicted_category,
                    "bot_confidence": bot_confidence
                },

                "detection_summary": {
                    "bot_detection": {
                        "status": "Completed",
                        "is_bot": is_bot,
                        "predicted_category": predicted_category,
                        "confidence": bot_confidence
                    },
                    "account_classification": {
                        "status": "Not Run"
                    },
                    "fake_engagement": {
                        "status": "Not Run"
                    },
                    "network_analysis": {
                        "status": "Not Run"
                    },
                    "spam_detection": {
                        "status": "Not Run"
                    }
                },

                "risk_assessment": risk_assessment
            }

            # Step 11: Save Detection Report
            insert_report = connection.execute(
                text("""
                    INSERT INTO reports (
                        analysis_id,
                        report_title,
                        overall_risk,
                        report_data
                    )
                    VALUES (
                        :analysis_id,
                        :report_title,
                        :overall_risk,
                        :report_data
                    )
                """),
                {
                    "analysis_id": analysis_id,
                    "report_title": (
                        f"InfluenceGuard Bot Detection - "
                        f"{row['username']}"
                    ),
                    "overall_risk": risk_assessment[
                        "risk_classification"
                    ],
                    "report_data": json.dumps(
                        report_data,
                        default=str
                    )
                }
            )

            report_id = insert_report.lastrowid

        # Step 12: Return saved result
        return {
            "success": True,
            "message": (
                "Bot Detection completed and report saved successfully"
            ),
            "account_id": account_id,
            "analysis_id": analysis_id,
            "report_id": report_id,

            "account": {
                "username": row["username"],
                "followers": row["followers"],
                "following": row["following"],
                "posts": row["posts"]
            },

            "bot_detection": {
                "is_bot": is_bot,
                "predicted_category": predicted_category,
                "bot_confidence": bot_confidence
            },

            "confidence_scores": confidence_scores,
            "detection_summary": report_data["detection_summary"],
            "risk_assessment": risk_assessment
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
