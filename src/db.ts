import { Database } from "bun:sqlite";

const db = new Database("tasks.sqlite");

// テーブルの初期化
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT CHECK(status IN ('TODO', 'DOING', 'DONE')) NOT NULL DEFAULT 'TODO',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export type TaskStatus = "TODO" | "DOING" | "DONE";

export interface Task {
  id: number;
  title: string;
  description: string;
  due_date: string | null;
  priority: 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  created_at: string;
}

export const getTasks = () => {
  return db.query("SELECT * FROM tasks ORDER BY status, created_at DESC").all() as Task[];
};

export const createTask = (title: string, description: string, due_date: string | null, priority: 'High' | 'Medium' | 'Low') => {
  return db.query("INSERT INTO tasks (title, description, due_date, priority) VALUES ($title, $description, $due_date, $priority) RETURNING *").get({ $title: title, $description: description, $due_date: due_date, $priority: priority }) as Task;
};

export const updateTask = (id: number, data: { title?: string; description?: string; status?: TaskStatus; due_date?: string | null; priority?: 'High' | 'Medium' | 'Low' }) => {
  const setClauses: string[] = [];
  const params: { [key: string]: any } = { $id: id };

  if (data.title !== undefined) {
    setClauses.push("title = $title");
    params.$title = data.title;
  }
  if (data.description !== undefined) {
    setClauses.push("description = $description");
    params.$description = data.description;
  }
  if (data.status !== undefined) {
    setClauses.push("status = $status");
    params.$status = data.status;
  }
  if (data.due_date !== undefined) {
    setClauses.push("due_date = $due_date");
    params.$due_date = data.due_date;
  }
  if (data.priority !== undefined) {
    setClauses.push("priority = $priority");
    params.$priority = data.priority;
  }

  if (setClauses.length === 0) {
    return db.query("SELECT * FROM tasks WHERE id = $id").get({ $id: id }) as Task;
  }

  const sql = `UPDATE tasks SET ${setClauses.join(", ")} WHERE id = $id RETURNING *`;
  return db.query(sql).get(params) as Task;
};

export const deleteTask = (id: number) => {
  db.run("DELETE FROM tasks WHERE id = ?", [id]);
};

// --- Template Functions ---

export interface Template {
  id: number;
  name: string;
  content: string;
}

export const getTemplates = () => {
  return db.query("SELECT * FROM templates ORDER BY name").all() as Template[];
};

export const createTemplate = (name: string, content: string) => {
  return db.query("INSERT INTO templates (name, content) VALUES ($name, $content) RETURNING *").get({ $name: name, $content: content }) as Template;
};

export const updateTemplate = (id: number, name: string, content: string) => {
  return db.query("UPDATE templates SET name = $name, content = $content WHERE id = $id RETURNING *").get({
    $id: id,
    $name: name,
    $content: content,
  }) as Template;
};

export const deleteTemplate = (id: number) => {
  db.run("DELETE FROM templates WHERE id = ?", [id]);
};
