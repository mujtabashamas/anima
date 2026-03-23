import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { getRepo } = require("@/lib/db/get-repo");

const JWT_SECRET = process.env.JWT_SECRET || "REDACTED";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";
const IS_PROD = process.env.NODE_ENV === "production";

function generateToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function setAuthCookie(response, token) {
  response.cookies.set("auth_token", token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: IS_PROD ? "none" : "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
  return response;
}

// POST /api/auth — login or register based on `action` field
export async function POST(request) {
  try {
    const body = await request.json();
    const { action, email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const repo = await getRepo("UserProfile");

    if (action === "register") {
      // Check existing
      const existing = await repo.findOne({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 }
        );
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = repo.create({
        name: name || email.split("@")[0],
        email,
        password: hashedPassword,
      });
      const saved = await repo.save(user);

      // Generate token
      const token = generateToken(saved.id);

      const response = NextResponse.json({
        data: {
          user: { id: saved.id, name: saved.name, email: saved.email },
          message: "Account created successfully",
        },
      }, { status: 201 });

      return setAuthCookie(response, token);
    }

    // Default: login
    const user = await repo.findOne({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = generateToken(user.id);

    const response = NextResponse.json({
      data: {
        user: { id: user.id, name: user.name, email: user.email },
      },
    });

    return setAuthCookie(response, token);
  } catch (error) {
    console.error("[API] POST /api/auth error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/auth — get current user from cookie
export async function GET(request) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const repo = await getRepo("UserProfile");
    const user = await repo.findOne({ where: { id: decoded.id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    return NextResponse.json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          dateOfBirth: user.dateOfBirth,
          sex: user.sex,
          heightCm: user.heightCm,
          timezone: user.timezone,
        },
      },
    });
  } catch (error) {
    console.error("[API] GET /api/auth error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/auth — logout (clear cookie)
export async function DELETE() {
  const response = NextResponse.json({ data: { message: "Logged out" } });
  response.cookies.set("auth_token", "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: IS_PROD ? "none" : "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
