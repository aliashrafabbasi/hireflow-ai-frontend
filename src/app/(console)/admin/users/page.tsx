"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  Button,
  EmptyState,
  ErrorText,
  Field,
  inputClass,
  PageHeader,
  Panel,
} from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pageSlice, Pagination } from "@/lib/pagination";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function AdminUsersPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingUser, setPendingUser] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/dashboard");
  }, [loading, isAdmin, router]);

  async function load() {
    try {
      setUsers(await api.listHrUsers());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load users");
    }
  }

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.createHrUser({
        full_name: fullName,
        email,
        password,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDeactivate() {
    if (!pendingUser) return;
    setDeactivating(true);
    setError(null);
    try {
      await api.deleteHrUser(pendingUser.id);
      setPendingUser(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Deactivate failed");
    } finally {
      setDeactivating(false);
    }
  }

  if (!isAdmin) return null;

  const pageItems = pageSlice(users, page, PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="HR users"
        subtitle="Admin-only — create and deactivate HR accounts."
      />

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel className="xl:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Add HR</h2>
          <form onSubmit={onCreate} className="space-y-4">
            <Field label="Full name">
              <input
                className={inputClass}
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password">
              <input
                className={inputClass}
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <ErrorText message={error} />
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Creating…" : "Create HR user"}
            </Button>
          </form>
        </Panel>

        <Panel className="xl:col-span-3">
          <h2 className="mb-4 text-lg font-semibold">Team ({users.length})</h2>
          {users.length === 0 ? (
            <EmptyState message="No HR users yet." />
          ) : (
            <ul className="space-y-3">
              {pageItems.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/[0.03] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent/[0.06]"
                >
                  <div>
                    <p className="font-semibold">{u.full_name}</p>
                    <p className="text-sm text-muted">{u.email}</p>
                    <p className="text-xs text-muted">
                      {u.is_active ? "Active" : "Inactive"} ·{" "}
                      {formatDate(u.created_at)}
                    </p>
                  </div>
                  {u.is_active && (
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() =>
                        setPendingUser({ id: u.id, name: u.full_name })
                      }
                    >
                      Deactivate
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={users.length}
            onChange={setPage}
          />
        </Panel>
      </div>

      <ConfirmDialog
        open={!!pendingUser}
        title="Deactivate HR user?"
        description={
          pendingUser
            ? `“${pendingUser.name}” will not be able to sign in until reactivated.`
            : ""
        }
        confirmLabel="Yes, deactivate"
        cancelLabel="Keep active"
        busy={deactivating}
        onCancel={() => {
          if (!deactivating) setPendingUser(null);
        }}
        onConfirm={() => void confirmDeactivate()}
      />
    </div>
  );
}
