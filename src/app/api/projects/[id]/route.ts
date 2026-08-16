import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { encryptSecret } from "@/lib/crypto";
import type { ProjectDoc } from "@/lib/types";

// GET /api/projects/:id -> fetch one project (without decrypted password)
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const p = await db.collection<ProjectDoc>("projects").findOne({ _id: new ObjectId(id) });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { loginPasswordEncrypted, _id, ...rest } = p;
  return NextResponse.json({ ...rest, _id: String(_id), hasPassword: Boolean(loginPasswordEncrypted) });
}

// PUT /api/projects/:id -> update a project
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { name, url, category, tags, client, notes, loginUsername, loginPassword } = body;

  if (!name || !url) {
    return NextResponse.json({ error: "Project name and URL are required." }, { status: 400 });
  }

  const update: Partial<ProjectDoc> = {
    name,
    url,
    category: category || "",
    tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
    client: client || "",
    notes: notes || "",
    loginUsername: loginUsername || "",
    updatedAt: new Date(),
  };

  // Only touch the stored credential if the client actually sent a new one.
  // (An empty/undefined loginPassword means "leave it as-is"; pass
  // clearPassword: true to explicitly remove it.)
  if (typeof loginPassword === "string" && loginPassword.length > 0) {
    update.loginPasswordEncrypted = encryptSecret(loginPassword);
  } else if (body.clearPassword) {
    update.loginPasswordEncrypted = "";
  }

  const db = await getDb();
  const result = await db
    .collection<ProjectDoc>("projects")
    .updateOne({ _id: new ObjectId(id) }, { $set: update });

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

// DELETE /api/projects/:id
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const db = await getDb();
  await db.collection<ProjectDoc>("projects").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
