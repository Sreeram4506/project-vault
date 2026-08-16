import Link from "next/link";
import ProjectForm from "@/components/ProjectForm";

export default function NewProjectPage() {
  return (
    <div>
      <Link
        href="/dashboard"
        className="mb-2 inline-block text-sm text-slate-500 transition-colors hover:text-slate-900"
      >
        ← Back to projects
      </Link>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Add a project</h1>
      <ProjectForm />
    </div>
  );
}
