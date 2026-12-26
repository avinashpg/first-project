import mariadb
from dotenv import load_dotenv
import os

load_dotenv()

def get_connection():
    return mariadb.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=3306,
        user=os.getenv("DB_USER", "todo_user"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "todo_db")
    )
