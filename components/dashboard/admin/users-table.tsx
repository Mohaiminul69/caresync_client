"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Pager } from "@/components/dashboard/admin/pager";
import { ApiError, apiFetch } from "@/lib/api";
import { card, ROLE_LABEL, td, th, type AdminUser } from "@/lib/admin";
import type { Page } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const ROLES = Object.keys(ROLE_LABEL) as AdminUser["role"][];

export function UsersTable({ selfId, version, onChange }: { selfId: string; version: number; onChange: () => void }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<AdminUser> | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Search once typing pauses.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "8" });
    if (query) params.set("search", query);
    apiFetch<Page<AdminUser>>(`/admin/users?${params}`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load users."));
    return () => {
      active = false;
    };
  }, [query, page, version]);

  const patch = async (path: string, body: object, success: string) => {
    try {
      await apiFetch(path, { method: "PATCH", body: JSON.stringify(body) });
      toast.success(success);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update this account.");
    }
    onChange();
  };

  return (
    <section id="users" className={cn(card, "flex-[3_1_640px]")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[21px] font-bold">Users &amp; roles</h2>
        <label className="flex min-h-10.5 items-center gap-2 rounded-[10px] border border-line-strong px-3 text-sm">
          <span className="sr-only">Search users</span>
          <Search aria-hidden className="size-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            className="w-45 bg-transparent outline-none"
          />
        </label>
      </div>

      {error ? (
        <p className="text-body">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-155 border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={th}>User</th>
                <th scope="col" className={th}>Role</th>
                <th scope="col" className={th}>Top-rated badge</th>
                <th scope="col" className={th}>Account</th>
                <th scope="col" className={th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {result?.data.length === 0 && (
                <tr>
                  <td colSpan={5} className={cn(td, "text-center text-muted")}>
                    No users match “{query}”.
                  </td>
                </tr>
              )}
              {result?.data.map((u) => {
                const self = u.id === selfId;
                const doctor = u.doctor;
                const badgeAllowed = doctor?.status === "verified";
                return (
                  <tr key={u.id}>
                    <th scope="row" className={cn(td, "font-normal")}>
                      <b>{u.name}</b>
                      {self && <span className="ml-1.5 text-xs text-muted">(you)</span>}
                      <div className="text-[13px] text-muted">{u.email}</div>
                    </th>
                    <td className={td}>
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        disabled={self}
                        onChange={(e) => {
                          const role = e.target.value as AdminUser["role"];
                          patch(`/admin/users/${u.id}/role`, { role }, `${u.name} is now ${ROLE_LABEL[role]}.`);
                        }}
                        className="rounded-lg border border-line-strong bg-card px-2.5 py-1.5 text-sm disabled:opacity-60"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABEL[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      {doctor ? (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={doctor.topRated}
                          aria-label={`Top-rated badge for ${u.name}`}
                          disabled={!badgeAllowed}
                          title={badgeAllowed ? undefined : "Verify the doctor first"}
                          onClick={() =>
                            patch(
                              `/admin/doctors/${doctor.id}/badge`,
                              { topRated: !doctor.topRated },
                              doctor.topRated ? "Badge removed." : "Top-rated badge given."
                            )
                          }
                          className={cn(
                            "relative h-6.5 w-11 rounded-full transition-colors disabled:opacity-40",
                            doctor.topRated ? "bg-brand" : "bg-[#C9D6DB]"
                          )}
                        >
                          <span
                            className={cn(
                              "absolute top-0.75 size-5 rounded-full bg-white transition-all",
                              doctor.topRated ? "right-0.75" : "left-0.75"
                            )}
                          />
                        </button>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className={td}>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-bold",
                          u.suspended ? "bg-[#FDECEC] text-[#B42318]" : "bg-success-bg text-success-ink"
                        )}
                      >
                        {u.suspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className={td}>
                      {self ? (
                        <span className="text-muted">—</span>
                      ) : u.suspended ? (
                        <button
                          type="button"
                          onClick={() => patch(`/admin/users/${u.id}/suspension`, { suspended: false }, `${u.name} can sign in again.`)}
                          className="rounded-[10px] border border-line-strong bg-card px-3 py-1.5 text-sm font-semibold"
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => patch(`/admin/users/${u.id}/suspension`, { suspended: true }, `${u.name} is suspended and signed out.`)}
                          className="rounded-[10px] border border-[#F1B8B2] bg-card px-3 py-1.5 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2]"
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pager page={page} totalPages={result.meta.totalPages} onPage={setPage} />}
    </section>
  );
}
