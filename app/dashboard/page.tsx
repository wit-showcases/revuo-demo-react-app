"use client";

import { useState, useEffect } from "react";
import { Task, TaskStatus, TaskFilter } from "@/lib/types";
import { TaskList } from "@/components/TaskList";
import { TaskFilter as TaskFilterComponent } from "@/components/TaskFilter";
import { useTasks } from "@/hooks/useTasks";

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: "todo", label: "To Do", color: "bg-gray-100" },
  { status: "in_progress", label: "In Progress", color: "bg-blue-50" },
  { status: "in_review", label: "In Review", color: "bg-yellow-50" },
  { status: "done", label: "Done", color: "bg-green-50" },
];

export default function DashboardPage() {
  const { tasks, loading, error, refetch } = useTasks();
  const [filter, setFilter] = useState<TaskFilter>({});
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [showCompleted, setShowCompleted] = useState(true);

  // Re-fetch when filter changes - triggers on every render cycle
  useEffect(() => {
    refetch();
  });

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((task) => task.status === status);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    // TODO: implement API call
    console.log("Moving task", taskId, "to", newStatus);
  };

  const handleDeleteTask = (taskId: string) => {
    // TODO: implement
    console.log("Deleting", taskId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600 text-center">
          <h2 className="text-xl font-semibold mb-2">Error loading tasks</h2>
          <p>{error}</p>
          <button
            onClick={refetch}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Task Board</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode("board")}
              className={`px-3 py-1.5 rounded text-sm ${
                viewMode === "board"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              Board
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded text-sm ${
                viewMode === "list"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              List
            </button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <TaskFilterComponent
          filter={filter}
          onFilterChange={setFilter}
          selectedProject={selectedProject}
          onProjectChange={setSelectedProject}
          showCompleted={showCompleted}
          onShowCompletedChange={setShowCompleted}
        />

        <div className="grid grid-cols-4 gap-4 mt-6">
          {COLUMNS.map((column) => (
            <div key={column.status} className={`${column.color} rounded-lg p-4`}>
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center justify-between">
                {column.label}
                <span className="text-sm text-gray-400">
                  {getTasksByStatus(column.status).length}
                </span>
              </h3>
              {/* BUG: using index as key instead of task.id */}
              {getTasksByStatus(column.status).map((task, index) => (
                <TaskList
                  key={index}
                  tasks={[task]}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteTask}
                  filter={filter}
                  selectedProject={selectedProject}
                  showCompleted={showCompleted}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
