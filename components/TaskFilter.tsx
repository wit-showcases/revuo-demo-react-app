"use client";

import { useState } from "react";
import { TaskFilter as TaskFilterType, Priority, TaskStatus } from "@/lib/types";

interface TaskFilterProps {
  filter: TaskFilterType;
  onFilterChange: (filter: TaskFilterType) => void;
  selectedProject: string | null;
  onProjectChange: (projectId: string | null) => void;
  showCompleted: boolean;
  onShowCompletedChange: (show: boolean) => void;
}

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "in_review", label: "In Review" },
  { value: "done", label: "Done" },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

// BUG: unused state variable
export function TaskFilter({
  filter,
  onFilterChange,
  selectedProject,
  onProjectChange,
  showCompleted,
  onShowCompletedChange,
}: TaskFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [lastApplied, setLastApplied] = useState<TaskFilterType | null>(null);

  const handleSearchChange = (value: string) => {
    onFilterChange({ ...filter, search: value });
  };

  const handleStatusToggle = (status: TaskStatus) => {
    const current = filter.status || [];
    const updated = current.includes(status)
      ? current.filter((s) => s !== status)
      : [...current, status];
    onFilterChange({ ...filter, status: updated });
  };

  const handlePriorityToggle = (priority: Priority) => {
    const current = filter.priority || [];
    const updated = current.includes(priority)
      ? current.filter((p) => p !== priority)
      : [...current, priority];
    onFilterChange({ ...filter, priority: updated });
  };

  const clearFilters = () => {
    onFilterChange({});
    onProjectChange(null);
    onShowCompletedChange(true);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search tasks..."
            value={filter.search || ""}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md"
        >
          Filters {isExpanded ? "\u25B2" : "\u25BC"}
        </button>
        <button
          onClick={clearFilters}
          className="px-3 py-2 text-sm text-red-600 hover:text-red-800"
        >
          Clear
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Status</h4>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((status) => (
                  <button
                    key={status.value}
                    /* BUG: creates new function reference on every render */
                    onClick={() => handleStatusToggle(status.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      (filter.status || []).includes(status.value)
                        ? "bg-primary-100 text-primary-700 border border-primary-300"
                        : "bg-gray-100 text-gray-600 border border-transparent"
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Priority</h4>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map((priority) => (
                  <button
                    key={priority.value}
                    /* BUG: creates new function reference on every render */
                    onClick={() => handlePriorityToggle(priority.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      (filter.priority || []).includes(priority.value)
                        ? "bg-primary-100 text-primary-700 border border-primary-300"
                        : "bg-gray-100 text-gray-600 border border-transparent"
                    }`}
                  >
                    {priority.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => onShowCompletedChange(e.target.checked)}
                className="rounded border-gray-300"
              />
              Show completed tasks
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
