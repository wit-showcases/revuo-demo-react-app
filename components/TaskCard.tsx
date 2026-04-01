"use client";

import { Task } from "@/lib/types";

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, status: string) => void;
  onDelete: (taskId: string) => void;
}

const priorityColors: Record<string, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "No due date";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const isOverdue = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #e5e7eb",
        cursor: "pointer",
        transition: "box-shadow 0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 4px 6px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 1px 3px rgba(0,0,0,0.1)";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "8px",
        }}
      >
        <h4
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "#111827",
            margin: 0,
            lineHeight: "1.4",
          }}
        >
          {task.title}
        </h4>
        <span
          style={{
            display: "inline-block",
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            backgroundColor: priorityColors[task.priority] || "#9ca3af",
            flexShrink: 0,
            marginLeft: "8px",
            marginTop: "4px",
          }}
        />
      </div>

      {/* BUG: XSS vulnerability - renders raw HTML from task description */}
      <div
        style={{
          fontSize: "13px",
          color: "#6b7280",
          marginBottom: "12px",
          lineHeight: "1.5",
        }}
        dangerouslySetInnerHTML={{ __html: task.description }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "12px",
        }}
      >
        <span
          style={{
            color: isOverdue(task.dueDate) ? "#ef4444" : "#9ca3af",
            fontWeight: isOverdue(task.dueDate) ? 600 : 400,
          }}
        >
          {formatDate(task.dueDate)}
        </span>
        <div style={{ display: "flex", gap: "4px" }}>
          {task.tags.map((tag) => (
            <span
              key={tag}
              style={{
                padding: "2px 6px",
                backgroundColor: "#f3f4f6",
                borderRadius: "4px",
                fontSize: "11px",
                color: "#4b5563",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "8px",
          borderTop: "1px solid #f3f4f6",
          paddingTop: "8px",
        }}
      >
        <button
          onClick={() => onDelete(task.id)}
          style={{
            fontSize: "12px",
            color: "#ef4444",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "2px 8px",
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
