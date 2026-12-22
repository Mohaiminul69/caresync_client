"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import { card } from "@/lib/admin";
import type { Department } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const input = "min-h-11 w-full rounded-[10px] border border-line-strong bg-card px-3 text-sm";
type Draft = { slug: string; name: string; blurb: string };

export function DepartmentsPanel({ version, onChange }: { version: number; onChange: () => void }) {
  const [list, setList] = useState<Department[] | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Department[] }>("/departments")
      .then((res) => active && setList(res.data))
      .catch(() => active && setList([]));
    return () => {
      active = false;
    };
  }, [version]);

  const run = async (request: () => Promise<unknown>, success: string) => {
    try {
      await request();
      toast.success(success);
      onChange();
      return true;
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save the department.");
      return false;
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim();
    if (!value) return;
    const ok = await run(
      () => apiFetch("/admin/departments", { method: "POST", body: JSON.stringify({ name: value }) }),
      `${value} added.`
    );
    if (ok) setName("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const { slug, ...body } = editing;
    const ok = await run(
      () => apiFetch(`/admin/departments/${slug}`, { method: "PATCH", body: JSON.stringify(body) }),
      "Department updated."
    );
    if (ok) setEditing(null);
  };

  return (
    <section id="departments" className={cn(card, "flex-[1_1_280px]")}>
      <h2 className="text-[21px] font-bold">Departments</h2>
      <form onSubmit={add} className="flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">New department</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="New department, e.g. ENT"
            className={input}
          />
        </label>
        <button type="submit" className="min-h-11 rounded-[10px] bg-brand px-4 font-semibold text-white hover:bg-brand-dark">
          Add
        </button>
      </form>
      <ul className="flex flex-col text-[15px]">
        {list?.map((d) =>
          editing?.slug === d.slug ? (
            <li key={d.slug} className="border-b border-line py-2.5 last:border-0">
              <form onSubmit={save} className="flex flex-col gap-2">
                <input
                  aria-label="Department name"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  maxLength={40}
                  className={input}
                />
                <input
                  aria-label="Short description"
                  value={editing.blurb}
                  onChange={(e) => setEditing({ ...editing, blurb: e.target.value })}
                  maxLength={120}
                  placeholder="Short description"
                  className={input}
                />
                <div className="flex gap-2 text-sm">
                  <button type="submit" className="rounded-[10px] bg-brand px-3.5 py-2 font-semibold text-white">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-[10px] border border-line-strong px-3.5 py-2 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </li>
          ) : (
            <li key={d.slug} className="flex items-center justify-between gap-2 border-b border-line py-2.5 last:border-0">
              <span>{d.name}</span>
              <span className="flex items-center gap-1.5 text-sm text-muted">
                {d.doctorCount} doctors ·
                <button
                  type="button"
                  onClick={() => setEditing({ slug: d.slug, name: d.name, blurb: d.blurb })}
                  className="font-semibold text-brand-ink"
                >
                  Edit
                </button>
                {d.doctorCount === 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      confirmDelete === d.slug
                        ? run(() => apiFetch(`/admin/departments/${d.slug}`, { method: "DELETE" }), `${d.name} removed.`)
                        : setConfirmDelete(d.slug)
                    }
                    className="font-semibold text-[#B42318]"
                  >
                    {confirmDelete === d.slug ? "Confirm delete" : "Delete"}
                  </button>
                )}
              </span>
            </li>
          )
        )}
      </ul>
    </section>
  );
}
