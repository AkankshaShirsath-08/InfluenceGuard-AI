from sqlalchemy import text
from app.database.connection import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT DATABASE()"))
        print("MySQL Connected Successfully!")
        print("Database:", result.scalar())

except Exception as error:
    print("MySQL Connection Failed!")
    print("Error:", error)