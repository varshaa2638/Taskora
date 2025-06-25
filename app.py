from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

# Initialize database and create table if it doesn't exist
def init_db():
    conn = sqlite3.connect('tasks.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            due_date TEXT,
            completed INTEGER DEFAULT 0
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# Homepage route (renders the HTML page)
@app.route('/')
def home():
    return render_template('index.html')

# Get all tasks
@app.route('/tasks')
def get_tasks():
    conn = sqlite3.connect('tasks.db')
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM tasks")
    rows = cursor.fetchall()
    conn.close()

    tasks = [
        {"id": row[0], "title": row[1], "due_date": row[2], "completed": bool(row[3])}
        for row in rows
    ]
    return jsonify(tasks)

# Add new task
@app.route('/add', methods=['POST'])
def add_task():
    data = request.json
    title = data['title']
    due_date = data.get('due_date')

    conn = sqlite3.connect('tasks.db')
    cursor = conn.cursor()
    cursor.execute("INSERT INTO tasks (title, due_date) VALUES (?, ?)", (title, due_date))
    conn.commit()
    conn.close()
    return jsonify({"status": "Task added"}), 201

# Delete task
@app.route('/delete/<int:task_id>', methods=['POST'])
def delete_task(task_id):
    conn = sqlite3.connect('tasks.db')
    cursor = conn.cursor()
    cursor.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "Task deleted"})

# Mark task as complete
@app.route('/complete/<int:task_id>', methods=['POST'])
def complete_task(task_id):
    conn = sqlite3.connect('tasks.db')
    cursor = conn.cursor()
    cursor.execute("UPDATE tasks SET completed = 1 WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "Task marked as complete"})

# Run the Flask development server
if __name__ == '__main__':
    app.run(debug=True)
