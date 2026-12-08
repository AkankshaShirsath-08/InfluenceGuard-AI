
from fastapi import APIRouter, HTTPException
from sqlalchemy import text
import json

from app.database.connection import engine


router = APIRouter(
    prefix="/api/v1/reports",
    tags=["Reports"]
)


def format_report(row):
    report = dict(row)

    report_data = report.get("report_data")

    if isinstance(report_data, str):
        try:
            report["report_data"] = json.loads(report_data)
        except json.JSONDecodeError:
            pass

    return report


# Get all reports
@router.get("/")
def get_reports():

    try:
        with engine.connect() as connection:

            query = text("""
                SELECT
                    r.id AS report_id,
                    r.analysis_id,
                    r.report_title,
                    r.overall_risk,
                    r.report_data,
                    r.created_at,
                    a.analysis_type,
                    a.predicted_class,
                    a.confidence_score,
                    a.status,
                    ac.username,
                    ac.followers,
                    ac.following,
                    ac.posts
                FROM reports r
                JOIN analyses a
                    ON r.analysis_id = a.id
                JOIN accounts ac
                    ON a.account_id = ac.id
                ORDER BY r.id DESC
            """)

            rows = connection.execute(query).mappings().all()

        reports = [
            format_report(row)
            for row in rows
        ]

        return {
            "success": True,
            "total_reports": len(reports),
            "reports": reports
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# Get a single report by ID
@router.get("/{report_id}")
def get_report_details(report_id: int):

    try:
        with engine.connect() as connection:

            query = text("""
                SELECT
                    r.id AS report_id,
                    r.analysis_id,
                    r.report_title,
                    r.overall_risk,
                    r.report_data,
                    r.created_at,
                    a.analysis_type,
                    a.predicted_class,
                    a.confidence_score,
                    a.status,
                    ac.username,
                    ac.followers,
                    ac.following,
                    ac.posts
                FROM reports r
                JOIN analyses a
                    ON r.analysis_id = a.id
                JOIN accounts ac
                    ON a.account_id = ac.id
                WHERE r.id = :report_id
                LIMIT 1
            """)

            row = connection.execute(
                query,
                {"report_id": report_id}
            ).mappings().first()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Report not found"
            )

        return {
            "success": True,
            "report": format_report(row)
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
