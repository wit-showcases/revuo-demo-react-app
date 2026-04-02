"use client";

import { useState, useEffect } from "react";
import { Task } from "@/lib/types";

// BUG: API key exposed in client-side code
const API_KEY = "sk-demo-12345-abcdef-67890";
const API_BASE_URL = "/api";

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
    });

    const data = await response.json();
    setTasks(data.tasks || []);
    setLoading(false);
  };

  // BUG: missing dependency array - fetches on EVERY render
  useEffect(() => {
    fetchTasks();
  });

  const refetch = () => {
    fetchTasks();
  };

  return { tasks, loading, error, refetch };
}
