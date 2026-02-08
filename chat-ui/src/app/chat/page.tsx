 "use client";
 import ChatSidebar from "@/components/ChatSidebar";
import MessageList, { Message } from "@/components/MessageList";
 import MessageComposer from "@/components/MessageComposer";
import ThemePicker from "@/components/ThemePicker";
import { useEffect, useMemo, useState } from "react";
import { connectWithAuth, getSocket } from "@/lib/socket";
import { getToken, getUser, isLoggedIn, logout } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { ApiUser, getDmMessages } from "@/lib/api";
 
 export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selected, setSelected] = useState<ApiUser | null>(null);
  const [typing, setTyping] = useState(false);
  const [online, setOnline] = useState<Set<string>>(new Set());
  const socket = useMemo(
    () => getSocket(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000"),
    []
  );
  const router = useRouter();
  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const token = getToken();
    connectWithAuth(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000", token || undefined);
  }, [router]);
  useEffect(() => {
    const handler = (payload: { id: string; roomId: string; text: string; userId: string; time: string }) => {
      if (!selected) return;
      const me = getUser()?.id;
      const currentRoom = [String(me), String(selected.id)].sort().join(":");
      if (payload.roomId !== currentRoom) return;
      setMessages((prev) => [
        ...prev,
        {
          id: payload.id,
          text: payload.text,
          time: new Date(payload.time).toLocaleTimeString(),
          fromMe: me && me === payload.userId,
          status: me && me === payload.userId ? "sent" : undefined
        }
      ]);
      if (me && me !== payload.userId) {
        socket.emit("message:received", { id: payload.id, roomId: payload.roomId, senderId: payload.userId });
      }
    };
    const onDelivered = ({ id }: { id: string }) => {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: "delivered" } : m)));
    };
    const onTyping = (ev: { roomId: string; userId: string; typing: boolean }) => {
      if (!selected) return;
      const me = getUser()?.id;
      const currentRoom = [String(me), String(selected.id)].sort().join(":");
      if (ev.roomId !== currentRoom) return;
      if (ev.userId === selected.id) setTyping(ev.typing);
    };
    const onPresence = (ev: { userId: string; online: boolean }) => {
      setOnline((prev) => {
        const copy = new Set(Array.from(prev));
        if (ev.online) copy.add(String(ev.userId));
        else copy.delete(String(ev.userId));
        return copy;
      });
    };
    socket.on("message", handler);
    socket.on("message:delivered", onDelivered);
    socket.on("typing", onTyping);
    socket.on("presence", onPresence);
    return () => {
      socket.off("message", handler);
      socket.off("message:delivered", onDelivered);
      socket.off("typing", onTyping);
      socket.off("presence", onPresence);
    };
  }, [socket, selected]);

  useEffect(() => {
    const me = getUser();
    const token = getToken();
    if (!selected || !me || !token) return;
    const roomId = [String(me.id), String(selected.id)].sort().join(":");
    socket.emit("join", roomId);
    getDmMessages(selected.id, token).then((data) => {
      const uid = me.id;
      const initial: Message[] = (data.messages || []).map((m) => ({
        id: m.id,
        text: m.text,
        time: new Date(m.time).toLocaleTimeString(),
        fromMe: uid && uid === m.userId
      }));
      setMessages(initial);
    });
    return () => {
      socket.emit("leave", roomId);
      setMessages([]);
    };
  }, [selected, socket]);
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/presence`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        setOnline(new Set((data.onlineUserIds || []).map(String)));
      })
      .catch(() => {});
  }, []);

   return (
    <div className="min-h-screen flex">
      <ChatSidebar
        selectedUserId={selected?.id}
        onSelect={(u) => setSelected(u)}
        onlineUserIds={online}
      />
      <div className="flex flex-1 flex-col">
        <header
          className="flex items-center justify-between border-b px-4 py-3 bg-white"
          style={{ borderColor: "var(--chat-sidebar-border)", background: "var(--chat-header-bg)" }}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-300 flex items-center justify-center text-sm font-medium">
              {(selected?.name || "U").charAt(0)}
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900">{selected?.name || "Select a chat"}</div>
              <div className="text-xs text-zinc-500">
                {selected ? (online.has(selected.id) ? "online" : "offline") : ""}
                {typing ? " • typing…" : ""}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemePicker />
            <button
              className="text-sm font-medium text-zinc-700 hover:underline"
              onClick={() => {
                logout();
                router.push("/login");
              }}
            >
              Logout
            </button>
          </div>
        </header>
        <MessageList messages={messages} />
        <MessageComposer
          onSend={(text) => {
            if (!selected) return;
            socket.emit("message:send", { text, toUserId: selected.id });
          }}
          onTyping={(t) => {
            const me = getUser();
            if (!selected || !me) return;
            const roomId = [String(me.id), String(selected.id)].sort().join(":");
            socket.emit("typing", { roomId, typing: t });
          }}
        />
       </div>
     </div>
   );
 }
