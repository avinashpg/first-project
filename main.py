from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from database import get_connection
from schemas import TaskCreate, TaskUpdate
from pathlib import Path

app = FastAPI()

@app.get("/api/tasks")
def get_tasks():
    conn = get_connection()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT * FROM tasks ORDER BY id DESC")
        return cur.fetchall()
    finally:
        conn.close()


@app.post("/api/tasks")
def add_task(task: TaskCreate):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO tasks (title, description) VALUES (?, ?)",
            (task.title.strip(), task.description)
        )
        conn.commit()
        return {"message": "Task added successfully"}
    finally:
        conn.close()


@app.put("/api/tasks/{task_id}")
def update_task(task_id: int, task: TaskUpdate):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """UPDATE tasks
            SET title=?, description=?, is_completed=?
            WHERE id=?""",
            (task.title.strip(), task.description,
             task.is_completed, task_id)
        )
        conn.commit()

        if cur.rowcount == 0:
            check = conn.cursor()
            check.execute("SELECT id FROM tasks WHERE id=?", (task_id,))
            if check.fetchone() is None:
                raise HTTPException(404, "Task not found")

        return {"message": "Task updated successfully"}
    finally:
        conn.close()


@app.patch("/api/tasks/{task_id}/complete")
def complete_task(task_id: int):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "UPDATE tasks SET is_completed = NOT is_completed WHERE id=?",
            (task_id,)
        )
        conn.commit()

        if cur.rowcount == 0:
            raise HTTPException(404, "Task not found")

        return {"message": "Task status updated"}
    finally:
        conn.close()


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM tasks WHERE id=?", (task_id,))
        conn.commit()

        if cur.rowcount == 0:
            raise HTTPException(404, "Task not found")

        return {"message": "Task deleted successfully"}
    finally:
        conn.close()


frontend = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=frontend, html=True), name="frontend")
