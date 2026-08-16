import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { UserDoc } from "@/lib/types";

// GET /api/users -> list team members (admin only; middleware already enforces this)
export async function GET() {
  const db = await getDb();
  const users = await db
    .collection<UserDoc>("users")
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: 1 })
    .toArray();

  return NextResponse.json(
    users.map((u) => ({ ...u, _id: u._id!.toString() }))
  );
}

// POST /api/users -> invite a new team member (admin only)
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, password, role } = await req.json();
  if (!name || !email || !password || password.length < 8) {
    return NextResponse.json(
      { error: "Name, email, and a password of at least 8 characters are required." },
      { status: 400 }
    );
  }
  if (role !== "admin" && role !== "member") {
    return NextResponse.json({ error: "Role must be 'admin' or 'member'." }, { status: 400 });
  }

  const db = await getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await db.collection<UserDoc>("users").findOne({ email: normalizedEmail });
  if (existing) {
    return NextResponse.json({ error: "A user with that email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await db.collection<UserDoc>("users").insertOne({
    name,
    email: normalizedEmail,
    passwordHash,
    role,
    createdAt: new Date(),
  });

  return NextResponse.json({ ok: true, id: result.insertedId.toString() });
}
