import { NextRequest, NextResponse } from "next/server";

// Simulated database connection
const DB_CONNECTION_STRING = "postgresql://admin:password@localhost:5432/taskflow";

interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee_id: string | null;
  project_id: string;
  created_at: string;
}

// BUG: No pagination - returns all tasks
// BUG: Mixed concerns - auth, validation, DB, notification all in one handler
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const projectId = searchParams.get("projectId");
  const status = searchParams.get("status");
  const assignee = searchParams.get("assignee");
  const search = searchParams.get("search");

  // Inline auth check (should be middleware)
  const authToken = request.cookies.get("auth-token")?.value;
  if (!authToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // BUG: SQL injection via string interpolation
  let query = "SELECT * FROM tasks WHERE 1=1";

  if (projectId) {
    query += ` AND project_id = '${projectId}'`;
  }
  if (status) {
    query += ` AND status = '${status}'`;
  }
  if (assignee) {
    query += ` AND assignee_id = '${assignee}'`;
  }
  if (search) {
    query += ` AND (title LIKE '%${search}%' OR description LIKE '%${search}%')`;
  }

  query += " ORDER BY created_at DESC";

  // Simulated query execution
  console.log("Executing query:", query);

  // Mock response for demo
  const tasks: TaskRow[] = [
    {
      id: "task-1",
      title: "Implement user authentication",
      description: "Add login and signup flows",
      status: "in_progress",
      priority: "high",
      assignee_id: "user-1",
      project_id: "proj-1",
      created_at: "2024-01-15T10:00:00Z",
    },
    {
      id: "task-2",
      title: "Design dashboard layout",
      description: "Create responsive dashboard with sidebar",
      status: "done",
      priority: "medium",
      assignee_id: "user-2",
      project_id: "proj-1",
      created_at: "2024-01-14T09:00:00Z",
    },
    {
      id: "task-3",
      title: "Fix pagination bug",
      description: "Tasks list does not paginate correctly",
      status: "todo",
      priority: "critical",
      assignee_id: null,
      project_id: "proj-1",
      created_at: "2024-01-16T14:00:00Z",
    },
  ];

  return NextResponse.json({ tasks, total: tasks.length });
}

export async function POST(request: NextRequest) {
  const authToken = request.cookies.get("auth-token")?.value;
  if (!authToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // BUG: No input validation at all
  const taskId = `task-${Date.now()}`;

  // BUG: SQL injection in INSERT
  const insertQuery = `
    INSERT INTO tasks (id, title, description, status, priority, assignee_id, project_id)
    VALUES ('${taskId}', '${body.title}', '${body.description}', '${body.status || "todo"}', 
            '${body.priority || "medium"}', '${body.assigneeId}', '${body.projectId}')
  `;

  console.log("Executing insert:", insertQuery);

  // Inline email notification (should be separate service)
  try {
    const emailPayload = {
      to: "team@taskflow.com",
      subject: `New task created: ${body.title}`,
      body: `A new task has been created by the user.\n\nTitle: ${body.title}\nPriority: ${body.priority}`,
    };
    console.log("Sending notification email:", emailPayload);
    // await fetch("https://api.email-service.com/send", { ... });
  } catch (emailError) {
    // Silently swallow email errors
  }

  return NextResponse.json(
    {
      task: {
        id: taskId,
        ...body,
        status: body.status || "todo",
        createdAt: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
