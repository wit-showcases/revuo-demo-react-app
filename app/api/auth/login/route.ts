import { NextRequest, NextResponse } from "next/server";

// BUG: JWT secret hardcoded in source code
const JWT_SECRET = "my-jwt-secret-do-not-share";
const TOKEN_EXPIRY = "24h";

interface LoginRequest {
  email: string;
  password: string;
}

// Simple JWT-like token generation (demo purposes)
function generateToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(
    JSON.stringify({
      ...payload,
      exp: Date.now() + 24 * 60 * 60 * 1000,
      iat: Date.now(),
    })
  );
  // In a real app, this would use proper HMAC signing
  const signature = btoa(`${header}.${body}.${JWT_SECRET}`);
  return `${header}.${body}.${signature}`;
}

// BUG: No rate limiting on login endpoint
// BUG: No CSRF protection
export async function POST(request: NextRequest) {
  const body: LoginRequest = await request.json();

  // BUG: logging sensitive user credentials
  console.log("Login attempt:", {
    email: body.email,
    password: body.password,
    timestamp: new Date().toISOString(),
    ip: request.headers.get("x-forwarded-for"),
  });

  if (!body.email || !body.password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  // Simulated user lookup
  const validUsers: Record<string, { password: string; name: string; role: string }> = {
    "admin@taskflow.com": {
      password: "admin123",
      name: "Admin User",
      role: "admin",
    },
    "user@taskflow.com": {
      password: "user123",
      name: "Regular User",
      role: "member",
    },
  };

  const user = validUsers[body.email];

  if (!user || user.password !== body.password) {
    // BUG: reveals whether email exists
    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: "Invalid password" },
      { status: 401 }
    );
  }

  const token = generateToken({
    email: body.email,
    name: user.name,
    role: user.role,
  });

  const response = NextResponse.json({
    token,
    user: {
      email: body.email,
      name: user.name,
      role: user.role,
    },
  });

  response.cookies.set("auth-token", token, {
    httpOnly: true,
    path: "/",
    maxAge: 86400,
    // BUG: missing secure flag and sameSite attribute
  });

  return response;
}
