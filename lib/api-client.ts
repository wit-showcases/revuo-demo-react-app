const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

// BUG: API key in client-side code
const API_KEY = "pk_live_taskflow_9f8e7d6c5b4a3210";

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

// BUG: No error handling whatsoever
export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  // BUG: credentials appended as URL query parameter
  const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}`;

  const response = await fetch(url, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  // BUG: No status code check - 4xx/5xx will be treated as success
  const data = await response.json();
  return data as T;
}

export function getTasks() {
  return apiClient<{ tasks: unknown[] }>("/api/tasks");
}

export function createTask(task: Record<string, unknown>) {
  return apiClient<{ task: unknown }>("/api/tasks", {
    method: "POST",
    body: task,
  });
}

export function updateTask(taskId: string, updates: Record<string, unknown>) {
  return apiClient<{ task: unknown }>(`/api/tasks/${taskId}`, {
    method: "PATCH",
    body: updates,
  });
}

export function deleteTask(taskId: string) {
  return apiClient<{ success: boolean }>(`/api/tasks/${taskId}`, {
    method: "DELETE",
  });
}

export function getProjects() {
  return apiClient<{ projects: unknown[] }>("/api/projects");
}

export function getMembers() {
  return apiClient<{ members: unknown[] }>("/api/members");
}
