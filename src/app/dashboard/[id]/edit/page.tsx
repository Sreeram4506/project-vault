import Link from "next/link";
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import ProjectForm from "@/components/ProjectForm";
import type { ProjectDoc } from "@/lib/types";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let project: (ProjectDoc & { _id: ObjectId }) | null = null;
  try {
    const db = await getDb();
    project = await db
      .collection<ProjectDoc>("projects")
      .findOne({ _id: new ObjectId(id) }) as (ProjectDoc & { _id: ObjectId }) | null;
  } catch {
    notFound();
  }

  if (!project) notFound();

  return (
    <div>
      <Link
        href="/dashboard"
        className="mb-2 inline-block text-sm text-slate-500 transition-colors hover:text-slate-900"
      >
        ← Back to projects
      </Link>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Edit project</h1>
      <ProjectForm
        projectId={id}
        hasExistingPassword={Boolean(project.loginPasswordEncrypted)}
        initial={{
          name: project.name,
          url: project.url,
          category: project.category,
          client: project.client,
          notes: project.notes,
          loginUsername: project.loginUsername,
          tags: (project.tags || []).join(", "),
        }}
      />
    </div>
  );
}
