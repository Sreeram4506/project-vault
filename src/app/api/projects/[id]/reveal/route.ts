import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { decryptSecret } from "@/lib/crypto";
import type { ProjectDoc } from "@/lib/types";

// POST /api/projects/:id/reveal -> decrypt and return the stored login password.
// Kept as a separate, explicit action (rather than including it in the normal
// GET) so plaintext credentials are only ever sent over the wire when the
// user deliberately asks to see them.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = await getDb();
  const p = await db.collection<ProjectDoc>("projects").findOne({ _id: new ObjectId(id) });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const password = p.loginPasswordEncrypted ? decryptSecret(p.loginPasswordEncrypted) : "";
  return NextResponse.json({ password });
}
