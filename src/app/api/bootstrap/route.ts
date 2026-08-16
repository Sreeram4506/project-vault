import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import type { UserDoc } from "@/lib/types";

// One-time endpoint: creates the very first admin account, but only if the
// users collection is currently empty. After that it always refuses, so it
// can be left deployed safely.
export async function GET() {
  const db = await getDb();
  const count = await db.collection<UserDoc>("users").countDocuments();
  return NextResponse.json({ needsSetup: count === 0 });
}

export async function POST(req: Request) {
  const db = await getDb();
  const count = await db.collection<UserDoc>("users").countDocuments();
  if (count > 0) {
    return NextResponse.json(
      { error: "Setup already completed. Ask an admin to invite you instead." },
      { status: 403 }
    );
  }

  const { name, email, password } = await req.json();
  if (!name || !email || !password || password.length < 8) {
    return NextResponse.json(
      { error: "Name, email, and a password of at least 8 characters are required." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.collection<UserDoc>("users").insertOne({
    name,
    email: email.toLowerCase().trim(),
    passwordHash,
    role: "admin",
    createdAt: new Date(),
  });

  return NextResponse.json({ ok: true });
}
