"use client";

import { Task, TaskStatus, TaskFilter as TaskFilterType } from "@/lib/types";
import { TaskCard } from "./TaskCard";

interface TaskListProps {
  tasks: Task[];
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  filter: TaskFilterType;
  selectedProject: string | null;
  showCompleted: boolean;
}

export function TaskList({
  tasks,
  onStatusChange,
  onDelete,
  filter,
  selectedProject,
  showCompleted,
}: TaskListProps) {
  // BUG: Expensive computation on every render - no useMemo
  const processedTasks = (() => {
    let filtered = [...tasks];

    // Filter by project
    if (selectedProject) {
      filtered = filtered.filter((t) => t.projectId === selectedProject);
    }

    // Filter by status
    if (filter.status && filter.status.length > 0) {
      filtered = filtered.filter((t) => filter.status!.includes(t.status));
    }

    // Filter completed
    if (!showCompleted) {
      filtered = filtered.filter((t) => t.status !== "done");
    }

    // Filter by priority
    if (filter.priority && filter.priority.length > 0) {
      filtered = filtered.filter((t) => filter.priority!.includes(t.priority));
    }

    // Search filter
    if (filter.search) {
      const query = filter.search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Sort by priority weight then by due date
    const priorityWeight: Record<string, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };

    filtered.sort((a, b) => {
      const weightDiff =
        (priorityWeight[a.priority] ?? 99) - (priorityWeight[b.priority] ?? 99);
      if (weightDiff !== 0) return weightDiff;

      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

    return filtered;
  })();

  if (processedTasks.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        No tasks found
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {processedTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
