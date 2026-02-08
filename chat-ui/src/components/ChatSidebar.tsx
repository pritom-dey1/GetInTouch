"use client";
import { useEffect, useState } from "react";
import { getToken, getUser, logout } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { ApiUser, getUsers } from "@/lib/api";

type Props = {
  selectedUserId?: string;
  onSelect?: (user: ApiUser) => void;
  onlineUserIds?: Set<string>;
};

export default function ChatSidebar({ selectedUserId, onSelect, onlineUserIds }: Props) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const [me] = useState<ApiUser | null>(() => {
    const u = getUser();
    return u ? { id: u.id, name: u.name, email: u.email } : null;
  });
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    getUsers(token)
      .then((data) => {
        if (data.status === 401) {
          setErr("Unauthorized. Please login again.");
          logout();
          router.push("/login");
          return;
        }
        setUsers(data.users || []);
      })
      .catch(() => setErr("Failed to load users"))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (!selectedUserId && users.length > 0) {
      onSelect?.(users[0]);
    }
  }, [selectedUserId, users, onSelect]);
  const filtered = users.filter((u) => u.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <aside
      className="flex h-screen w-96 flex-col border-r"
      style={{ background: "var(--chat-sidebar-bg)", borderColor: "var(--chat-sidebar-border)" }}
    >
      <div className="px-4 py-3 flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-medium">
          {(me?.name || "U").charAt(0)}
        </div>
        <div className="text-sm font-semibold text-zinc-900">{me?.name || "You"}</div>
        <div className="ml-auto">
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="text-xs text-zinc-700 hover:underline"
          >
            Logout
          </button>
        </div>
      </div>
      <div className="px-4 pb-3">
        <div className="mb-2 text-xs text-zinc-500">Users: {users.length}</div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--chat-accent)]"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading && (
          <div className="px-4 py-2 text-xs text-zinc-500">Loading users…</div>
        )}
        {err && !loading && (
          <div className="px-4 py-2 text-xs text-red-600">{err}</div>
        )}
        {!loading && filtered.length === 0 && !err && (
          <div className="px-4 py-2 text-xs text-zinc-500">No users found</div>
        )}
        {filtered.map((u) => (
          <button
            key={u.id}
            className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-zinc-100 ${selectedUserId === u.id ? "bg-zinc-100" : ""}`}
            onClick={() => onSelect?.(u)}
          >
            <div className="h-10 w-10 rounded-full bg-zinc-300 flex items-center justify-center text-sm font-medium">
              {u.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center">
                <div className="text-sm font-semibold text-zinc-900 truncate">{u.name}</div>
                <div className="ml-auto text-xs text-zinc-500">
                  {onlineUserIds?.has(u.id) ? "online" : "offline"}
                </div>
              </div>
              <div className="text-xs text-zinc-600 truncate">Tap to chat</div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
