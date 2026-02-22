import { serve } from "bun";
import { createTask, deleteTask, getTasks, updateTask, type TaskStatus, getTemplates, createTemplate, updateTemplate, deleteTemplate } from "./src/db";

const server = serve({
  port: 3100,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // API routes
    if (pathname.startsWith("/api/")) {
      // API: タスク一覧取得
      if (pathname === "/api/tasks" && req.method === "GET") {
        const tasks = getTasks();
        return Response.json(tasks);
      }
      // API: タスク作成
      if (pathname === "/api/tasks" && req.method === "POST") {
        const body = (await req.json()) as { title: string; description?: string; due_date?: string; priority?: 'High' | 'Medium' | 'Low' };
        if (!body.title) return new Response("Title is required", { status: 400 });
        const newTask = createTask(body.title, body.description ?? "", body.due_date ?? null, body.priority ?? 'Medium');
        return Response.json(newTask);
      }
      // API: タスク更新 (ステータス、内容)
      if (pathname.startsWith("/api/tasks/") && req.method === "PUT") {
        const id = Number(pathname.split("/").pop());
        const body = (await req.json()) as { title?: string; description?: string; status?: TaskStatus; due_date?: string; priority?: 'High' | 'Medium' | 'Low' };
        if (Object.keys(body).length === 0) {
          return new Response("Update data is required", { status: 400 });
        }
        const updated = updateTask(id, body);
        return Response.json(updated);
      }
      // API: タスク削除
      if (pathname.startsWith("/api/tasks/") && req.method === "DELETE") {
        const id = Number(pathname.split("/").pop());
        deleteTask(id);
        return new Response(null, { status: 204 });
      }

      // API: テンプレート一覧取得
      if (pathname === "/api/templates" && req.method === "GET") {
        const templates = getTemplates();
        return Response.json(templates);
      }
      // API: テンプレート作成
      if (pathname === "/api/templates" && req.method === "POST") {
        const body = (await req.json()) as { name: string; content: string };
        if (!body.name || !body.content) return new Response("Name and content are required", { status: 400 });
        const newTemplate = createTemplate(body.name, body.content);
        return Response.json(newTemplate);
      }
      // API: テンプレート更新
      if (pathname.startsWith("/api/templates/") && req.method === "PUT") {
        const id = Number(pathname.split("/").pop());
        const body = (await req.json()) as { name: string; content: string };
        const updated = updateTemplate(id, body.name, body.content);
        return Response.json(updated);
      }
      // API: テンプレート削除
      if (pathname.startsWith("/api/templates/") && req.method === "DELETE") {
        const id = Number(pathname.split("/").pop());
        deleteTemplate(id);
        return new Response(null, { status: 204 });
      }
    }

    // Static file serving
    const publicPath = `public${pathname === "/" ? "/index.html" : pathname}`;
    const file = Bun.file(publicPath);
    if (await file.exists()) {
      return new Response(file);
    }
    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Listening on http://localhost:${server.port}`);
