
import json

from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine
from ml_engine.prediction.predict_engagement import predict_engagement


router = APIRouter(
    prefix="/api/v1/engagement",
    tags=["BON Engagement Detection"]
)


@router.get("/by-username/{username}/analyze")
def analyze_engagement_by_username(username: str):

    username = username.strip().lstrip("@")

    if not username:
        raise HTTPException(
            status_code=400,
            detail="Username is required."
        )

    try:
        # Step 1: Find account and mapped BON dataset profile
        with engine.connect() as connection:

            query = text("""
                SELECT
                    a.id AS account_id,
                    a.username,
                    a.followers,
                    a.following,
                    a.posts,

                    m.profile_id,
                    m.mapping_type,

                    d.archetype,
                    d.follower_count,
                    d.following_count,
                    d.posts_count,
                    d.account_age_months,
                    d.avg_likes,
                    d.avg_comments,
                    d.avg_views,
                    d.engagement_rate,
                    d.like_comment_ratio,
                    d.follower_following_ratio,
                    d.view_follower_ratio,
                    d.growth_spike_score,
                    d.audience_geo_mismatch,
                    d.audience_real_ratio,
                    d.comment_authenticity,
                    d.profile_pic_flag

                FROM accounts a

                LEFT JOIN account_engagement_demo_mapping m
                    ON LOWER(a.username) = LOWER(m.username)

                LEFT JOIN dataset_engagement_profiles d
                    ON m.profile_id = d.profile_id

                WHERE LOWER(a.username) = LOWER(:username)

                ORDER BY a.id DESC
                LIMIT 1
            """)

            row = connection.execute(
                query,
                {"username": username}
            ).mappings().first()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Account not found. Analyze the account first."
            )

        if row["profile_id"] is None:
            raise HTTPException(
                status_code=404,
                detail={
                    "message": "No BON demo profile is mapped to this username.",
                    "username": row["username"]
                }
            )

        if row["follower_count"] is None:
            raise HTTPException(
                status_code=404,
                detail="Mapped BON dataset profile was not found."
            )

        # Step 2: Prepare the 16 BON model features
        engagement_data = {
            "follower_count": row["follower_count"],
            "following_count": row["following_count"],
            "posts_count": row["posts_count"],
            "account_age_months": row["account_age_months"],
            "avg_likes": row["avg_likes"],
            "avg_comments": row["avg_comments"],
            "avg_views": row["avg_views"],
            "engagement_rate": row["engagement_rate"],
            "like_comment_ratio": row["like_comment_ratio"],
            "follower_following_ratio": row["follower_following_ratio"],
            "view_follower_ratio": row["view_follower_ratio"],
            "growth_spike_score": row["growth_spike_score"],
            "audience_geo_mismatch": row["audience_geo_mismatch"],
            "audience_real_ratio": row["audience_real_ratio"],
            "comment_authenticity": row["comment_authenticity"],
            "profile_pic_flag": row["profile_pic_flag"]
        }

        missing_features = [
            key
            for key, value in engagement_data.items()
            if value is None
        ]

        if missing_features:
            raise HTTPException(
                status_code=409,
                detail={
                    "message": "BON engagement features are incomplete.",
                    "missing_features": missing_features
                }
            )

        # Step 3: Run trained BON engagement model
        prediction = predict_engagement(engagement_data)

        predicted_class = prediction["predicted_class"]
        is_fraud = prediction["is_fraud"]

        fraud_probability = float(
            prediction["fraud_probability"]
        )

        non_fraud_probability = float(
            prediction["non_fraud_probability"]
        )

        # Step 4: Calculate risk using model fraud probability
        risk_score = round(fraud_probability, 2)

        if risk_score >= 70:
            risk_classification = "High"
        elif risk_score >= 40:
            risk_classification = "Medium"
        else:
            risk_classification = "Low"

        risk_assessment = {
            "overall_risk_score": risk_score,
            "risk_classification": risk_classification,
            "reason": (
                "Risk score is based on the trained BON "
                "engagement fraud model's fraud probability."
            )
        }

        # Confidence of the predicted class
        confidence_score = (
            fraud_probability
            if is_fraud
            else non_fraud_probability
        )

        # Step 5: Prepare report data
        report_data = {
            "analysis_type": "detection",
            "username": row["username"],
            "analysis_id": None,

            "account": {
                "account_id": row["account_id"],
                "username": row["username"],
                "followers": row["followers"],
                "following": row["following"],
                "posts": row["posts"]
            },

            "demo_dataset": {
                "profile_id": row["profile_id"],
                "archetype": row["archetype"],
                "mapping_type": row["mapping_type"],
                "data_basis": (
                    "BON dataset - Demo data, not live Instagram data"
                )
            },

            "fake_engagement": {
                "status": "Completed",
                "predicted_class": predicted_class,
                "is_fraud": is_fraud,
                "fraud_probability": fraud_probability,
                "non_fraud_probability": non_fraud_probability,
                "confidence_score": confidence_score,
                "model": prediction["model"],
                "features_used": prediction["features_used"]
            },

            "detection_summary": {
                "bot_detection": {
                    "status": "Not Run"
                },
                "account_classification": {
                    "status": "Not Run"
                },
                "fake_engagement": {
                    "status": "Completed",
                    "predicted_class": predicted_class,
                    "fraud_probability": fraud_probability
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

        # Step 6: Save analysis, results and report together
        with engine.begin() as connection:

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
                    "account_id": row["account_id"],
                    "predicted_class": predicted_class,
                    "risk_score": risk_score,
                    "confidence_score": confidence_score
                }
            )

            analysis_id = insert_analysis.lastrowid

            report_data["analysis_id"] = analysis_id

            # Save model class probabilities
            class_probabilities = {
                "Fraud": fraud_probability,
                "Non-Fraud": non_fraud_probability
            }

            for label, probability in class_probabilities.items():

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

            # Save independent Fake Engagement result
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
                        'fake_engagement',
                        :predicted_label,
                        :confidence_score,
                        :risk_score
                    )
                """),
                {
                    "analysis_id": analysis_id,
                    "predicted_label": predicted_class,
                    "confidence_score": confidence_score,
                    "risk_score": risk_score
                }
            )

            # Save separate Fake Engagement report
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
                        f"InfluenceGuard Fake Engagement - "
                        f"{row['username']}"
                    ),
                    "overall_risk": risk_classification,
                    "report_data": json.dumps(
                        report_data,
                        default=str
                    )
                }
            )

            report_id = insert_report.lastrowid

        # Step 7: Return saved result
        return {
            "success": True,
            "message": (
                "Fake Engagement analysis completed "
                "and report saved successfully."
            ),

            "account_id": row["account_id"],
            "analysis_id": analysis_id,
            "report_id": report_id,

            "account": {
                "username": row["username"],
                "followers": row["followers"],
                "following": row["following"],
                "posts": row["posts"]
            },

            "demo_dataset": report_data["demo_dataset"],

            "engagement_prediction": prediction,

            "risk_assessment": risk_assessment,

            "detection_summary": report_data["detection_summary"]
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Engagement analysis failed: {str(error)}"
        )
