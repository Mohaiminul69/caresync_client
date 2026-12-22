import { useEffect, useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api";

// One shared list of saved doctor ids, so a page of cards makes a single request.
let ids: ReadonlySet<string> | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: ReadonlySet<string> | null) {
  ids = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function load() {
  loading ??= apiFetch<{ data: string[] }>("/saved-doctors/ids")
    .then(({ data }) => emit(new Set(data)))
    .catch(() => {
      loading = null;
    });
  return loading;
}

/** Saved doctor ids for a signed-in patient; null while loading or for anyone else. */
export function useSavedIds(isPatient: boolean) {
  const value = useSyncExternalStore(subscribe, () => ids, () => null);
  useEffect(() => {
    if (isPatient) {
      void load();
    } else if (ids) {
      loading = null;
      emit(null);
    }
  }, [isPatient]);
  return isPatient ? value : null;
}

/** Saves or removes a doctor, updating every button at once and rolling back on failure. */
export async function setSaved(doctorId: string, save: boolean) {
  const before = ids ?? new Set<string>();
  const next = new Set(before);
  if (save) next.add(doctorId);
  else next.delete(doctorId);
  emit(next);
  try {
    await apiFetch(`/saved-doctors/${doctorId}`, { method: save ? "PUT" : "DELETE" });
  } catch (err) {
    emit(before);
    throw err;
  }
}
