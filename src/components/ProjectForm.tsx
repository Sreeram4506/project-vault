"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { IconLock } from "./icons";

export interface ProjectFormValues {
  name: string;
  url: string;
  category: string;
  tags: string;
  client: string;
  notes: string;
  loginUsername: string;
  loginPassword: string;
}

const CATEGORY_SUGGESTIONS = [
  "Portfolio",
  "Client Demo",
  "SaaS",
  "E-commerce",
  "Landing Page",
  "Internal Tool",
  "Prototype",
];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10";

export default function ProjectForm({
  initial,
  projectId,
  hasExistingPassword,
}: {
  initial?: Partial<ProjectFormValues>;
  projectId?: string;
  hasExistingPassword?: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProjectFormValues>({
    name: initial?.name || "",
    url: initial?.url || "",
    category: initial?.category || "",
    tags: initial?.tags || "",
    client: initial?.client || "",
    notes: initial?.notes || "",
    loginUsername: initial?.loginUsername || "",
    loginPassword: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      name: values.name,
      url: values.url,
      category: values.category,
      client: values.client,
      notes: values.notes,
      loginUsername: values.loginUsername,
      loginPassword: values.loginPassword,
      tags: values.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const res = await fetch(projectId ? `/api/projects/${projectId}` : "/api/projects", {
      method: projectId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label className="block text-sm font-medium text-slate-700">Project name *</label>
        <input
          required
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          className={inputClass}
          placeholder="Acme Storefront Redesign"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Live URL *</label>
        <input
          required
          type="url"
          value={values.url}
          onChange={(e) => set("url", e.target.value)}
          className={inputClass}
          placeholder="https://example.com"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <input
            list="category-suggestions"
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
            className={inputClass}
            placeholder="SaaS"
          />
          <datalist id="category-suggestions">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Client</label>
          <input
            value={values.client}
            onChange={(e) => set("client", e.target.value)}
            className={inputClass}
            placeholder="Acme Inc."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Tags</label>
        <input
          value={values.tags}
          onChange={(e) => set("tags", e.target.value)}
          className={inputClass}
          placeholder="react, ecommerce, dark-mode (comma separated)"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Notes</label>
        <textarea
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={3}
          className={inputClass}
          placeholder="Tech stack, status, anything worth remembering"
        />
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="mb-3 flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <IconLock className="h-4 w-4 text-slate-400" />
          Login credentials (optional)
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500">Username / email</label>
            <input
              value={values.loginUsername}
              onChange={(e) => set("loginUsername", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">
              Password {hasExistingPassword && "(leave blank to keep current)"}
            </label>
            <input
              type="password"
              value={values.loginPassword}
              onChange={(e) => set("loginPassword", e.target.value)}
              className={inputClass}
              placeholder={hasExistingPassword ? "••••••••" : ""}
            />
          </div>
        </div>
        <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">
          Stored encrypted at rest (AES-256-GCM) and only decrypted when you click &ldquo;Reveal&rdquo;.
        </p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-gradient-to-b from-sky-600 to-sky-700 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-sky-900/20 transition hover:from-sky-500 hover:to-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving…" : projectId ? "Save changes" : "Add project"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
