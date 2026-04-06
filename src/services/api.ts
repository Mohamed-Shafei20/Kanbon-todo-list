import { Priority } from "@/components/AddAndEditModal";

const API_URL =
  process.env.NODE_ENV === "production"
    ? "https://kanbon-api-production.up.railway.app"
    : "http://localhost:4000";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  columnId: string;
}

export const tasksApi = {
  getTasks: async (): Promise<Task[]> => {
    const response = await fetch(`${API_URL}/tasks`);
    if (!response.ok) throw new Error("Failed to fetch tasks");
    return response.json();
  },

  addTask: async (task: Omit<Task, "id">): Promise<Task> => {
    const response = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: `task-${crypto.randomUUID()}`, ...task }),
    });
    if (!response.ok) throw new Error("Failed to add task");
    return response.json();
  },

  updateTask: async (task: Task): Promise<Task> => {
    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    if (!response.ok) throw new Error("Failed to update task");
    return response.json();
  },

  deleteTask: async (id: string): Promise<void> => {
    const response = await fetch(`${API_URL}/tasks/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete task");
  },
};
