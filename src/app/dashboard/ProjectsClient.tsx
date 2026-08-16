"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ProjectPublic } from "@/lib/types";
import {
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconFolder,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@/components/icons";

const AVATAR_GRADIENTS = [
  "from-sky-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-sky-600",
];

function gradientFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export default function ProjectsClient() {
  const [projects, setProjects] = useState<ProjectPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCategory = category === "All" || p.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = [p.name, p.client, p.notes, p.url, ...(p.tags || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, search, category]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this project entry? This can't be undone.")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjects((prev) => prev.filter((p) => p._id !== id));
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Your projects</h1>
          <p className="text-sm text-slate-500">
            {projects.length} saved {projects.length === 1 ? "project" : "projects"}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, client, tag…"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 sm:w-64"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-12 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-600">
            <IconFolder className="h-6 w-6" />
          </span>
          <p className="text-sm text-slate-500">
            {projects.length === 0
              ? "No projects yet. Add your first one to get started."
              : "No projects match your search."}
          </p>
          {projects.length === 0 && (
            <Link
              href="/dashboard/new"
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-b from-sky-600 to-sky-700 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-sky-900/20 transition hover:from-sky-500 hover:to-sky-600"
            >
              <IconPlus className="h-4 w-4" />
              Add project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p._id} project={p} onDelete={() => handleDelete(p._id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, onDelete }: { project: ProjectPublic; onDelete: () => void }) {
  const [revealedPassword, setRevealedPassword] = useState<string | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  async function copy(text: string, field: string) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  }

  async function toggleReveal() {
    if (revealedPassword !== null) {
      setRevealedPassword(null);
      return;
    }
    setRevealing(true);
    const res = await fetch(`/api/projects/${project._id}/reveal`, { method: "POST" });
    const data = await res.json();
    setRevealedPassword(data.password || "");
    setRevealing(false);
  }

  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-semibold text-white ${gradientFor(project.name)}`}
          >
            {project.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-slate-900">{project.name}</h2>
            {project.client && <p className="truncate text-xs text-slate-500">{project.client}</p>}
          </div>
        </div>
        {project.category && (
          <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
            {project.category}
          </span>
        )}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <IconExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 truncate text-sm text-sky-700 hover:underline"
        >
          {project.url}
        </a>
        <button
          onClick={() => copy(project.url, "url")}
          title="Copy URL"
          className="flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          {copiedField === "url" ? (
            <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <IconCopy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {(project.loginUsername || project.hasPassword) && (
        <div className="mb-3 space-y-1.5 rounded-lg bg-slate-50 p-2.5 text-sm">
          {project.loginUsername && (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-slate-700">
                <span className="text-slate-400">user:</span> {project.loginUsername}
              </span>
              <button
                onClick={() => copy(project.loginUsername, "user")}
                className="flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                {copiedField === "user" ? (
                  <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <IconCopy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          )}
          {project.hasPassword && (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-slate-700">
                <span className="font-sans text-slate-400">pass:</span>{" "}
                {revealedPassword !== null ? revealedPassword : "••••••••"}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={toggleReveal}
                  title={revealedPassword !== null ? "Hide" : "Reveal"}
                  className="flex cursor-pointer items-center text-slate-500 hover:text-slate-900"
                >
                  {revealing ? (
                    <span className="text-xs">…</span>
                  ) : revealedPassword !== null ? (
                    <IconEyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <IconEye className="h-3.5 w-3.5" />
                  )}
                </button>
                {revealedPassword !== null && (
                  <button
                    onClick={() => copy(revealedPassword, "pass")}
                    className="flex cursor-pointer items-center text-slate-500 hover:text-slate-900"
                  >
                    {copiedField === "pass" ? (
                      <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <IconCopy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {project.tags?.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span key={t} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
              #{t}
            </span>
          ))}
        </div>
      )}

      {project.notes && <p className="mb-3 line-clamp-2 text-sm text-slate-500">{project.notes}</p>}

      <div className="mt-auto flex gap-2 border-t border-slate-100 pt-3">
        <Link
          href={`/dashboard/${project._id}/edit`}
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-center text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <IconPencil className="h-3.5 w-3.5" />
          Edit
        </Link>
        <button
          onClick={onDelete}
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <IconTrash className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
