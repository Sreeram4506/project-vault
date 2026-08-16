import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { encryptSecret } from "@/lib/crypto";
import type { ProjectDoc } from "@/lib/types";

function toPublic(p: ProjectDoc & { _id: unknown }) {
  const { loginPasswordEncrypted, _id, ...rest } = p;
  return {
    ...rest,
    _id: String(_id),
    hasPassword: Boolean(loginPasswordEncrypted),
  };
}

// GET /api/projects -> list all saved project links (any signed-in user)
export async function GET() {
  const db = await getDb();
  const projects = await db
    .collection<ProjectDoc>("projects")
    .find({})
    .sort({ updatedAt: -1 })
    .toArray();

  return NextResponse.json(projects.map((p) => toPublic(p as ProjectDoc & { _id: unknown })));
}

// POST /api/projects -> create a new project entry
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, url, category, tags, client, notes, loginUsername, loginPassword } = body;

  if (!name || !url) {
    return NextResponse.json({ error: "Project name and URL are required." }, { status: 400 });
  }

  const db = await getDb();
  const now = new Date();
  const doc: ProjectDoc = {
    name,
    url,
    category: category || "",
    tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
    client: client || "",
    notes: notes || "",
    loginUsername: loginUsername || "",
    loginPasswordEncrypted: loginPassword ? encryptSecret(loginPassword) : "",
    createdBy: session.user.id,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection<ProjectDoc>("projects").insertOne(doc);
  return NextResponse.json({ ok: true, id: result.insertedId.toString() });
}
