"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button, EmptyState, ErrorText, Field, inputClass, PageHeader, Panel, cardRowClass } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pageSlice, Pagination } from "@/lib/pagination";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function CareerUsersPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingUser, setPendingUser] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/dashboard");
  }, [loading, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    void api.listCareerUsers().then((items) => {
      if (active) setUsers(items);
    }).catch((err) => {
      if (active) setError(err instanceof ApiError ? err.message : "Failed to load career users");
    });
    return () => { active = false; };
  }, [isAdmin]);

  async function load() {
    try {
      setUsers(await api.listCareerUsers());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load career users");
    }
  }

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(null);
    try {
      await api.createCareerUser({ full_name: fullName, email, password });
      setFullName(""); setEmail(""); setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create career user");
    } finally { setBusy(false); }
  }

  async function showDetails(id: string) {
    try {
      setError(null);
      setSelected(await api.getCareerUser(id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load user details");
    }
  }

  async function confirmDeactivate() {
    if (!pendingUser) return;
    setDeactivating(true);
    try {
      await api.deleteCareerUser(pendingUser.id);
      setPendingUser(null); setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not deactivate career user");
    } finally { setDeactivating(false); }
  }

  if (!isAdmin) return null;
  const pageItems = pageSlice(users, page, PAGE_SIZE);

  return <div>
    <PageHeader title="Career users" subtitle="Manage candidate accounts that use the Career Center." />
    <div className="grid gap-6 xl:grid-cols-5">
      <Panel className="xl:col-span-2">
        <h2 className="mb-1 text-lg font-semibold">Add career user</h2>
        <p className="mb-5 text-sm text-muted">Create an account for a candidate directly.</p>
        <form onSubmit={onCreate} className="space-y-4">
          <Field label="Full name"><input className={inputClass} required value={fullName} onChange={(event) => setFullName(event.target.value)} /></Field>
          <Field label="Email"><input className={inputClass} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
          <Field label="Password"><input className={inputClass} type="password" minLength={4} required value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Creating…" : "Create career user"}</Button>
        </form>
      </Panel>

      <Panel className="xl:col-span-3">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Candidates ({users.length})</h2><span className="text-xs text-muted">Select a user for details</span></div>
        <ErrorText message={error} />
        {!users.length ? <EmptyState message="No career users yet." /> : <ul className="mt-4 space-y-3">{pageItems.map((user) => <li key={user.id} className={`${cardRowClass} flex flex-wrap items-center justify-between gap-3 p-4`}><button type="button" onClick={() => void showDetails(user.id)} className="min-w-0 text-left"><p className="font-semibold transition hover:text-accent">{user.full_name}</p><p className="truncate text-sm text-muted">{user.email}</p><p className="mt-1 text-xs text-muted">{user.is_active ? "Active" : "Inactive"} · Joined {formatDate(user.created_at)}</p></button>{user.is_active && <Button type="button" variant="danger" onClick={() => setPendingUser({ id: user.id, name: user.full_name })}>Deactivate</Button>}</li>)}</ul>}
        <Pagination page={page} pageSize={PAGE_SIZE} total={users.length} onChange={setPage} />
      </Panel>
    </div>
    {selected && <UserDetails user={selected} onClose={() => setSelected(null)} />}
    <ConfirmDialog open={!!pendingUser} title="Deactivate career user?" description={pendingUser ? `“${pendingUser.name}” will no longer be able to sign in to the Career Center.` : ""} confirmLabel="Yes, deactivate" cancelLabel="Keep active" busy={deactivating} onCancel={() => { if (!deactivating) setPendingUser(null); }} onConfirm={() => void confirmDeactivate()} />
  </div>;
}

function UserDetails({ user, onClose }: { user: User; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center p-4"><button type="button" aria-label="Close user details" onClick={onClose} className="absolute inset-0 bg-[var(--overlay)]" /><section role="dialog" aria-modal="true" className="relative w-full max-w-md animate-soft-scale rounded-[1.75rem] border border-white/20 bg-[color-mix(in_srgb,var(--panel-solid)_72%,transparent)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-3xl"><p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">Career account</p><h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{user.full_name}</h2><dl className="mt-6 space-y-3 text-sm"><div><dt className="text-muted">Email</dt><dd className="mt-1 font-medium">{user.email}</dd></div><div><dt className="text-muted">Status</dt><dd className="mt-1 font-medium">{user.is_active ? "Active" : "Deactivated"}</dd></div><div><dt className="text-muted">Created</dt><dd className="mt-1 font-medium">{formatDate(user.created_at)}</dd></div></dl><Button type="button" variant="ghost" onClick={onClose} className="mt-6 w-full">Close</Button></section></div>;
}
