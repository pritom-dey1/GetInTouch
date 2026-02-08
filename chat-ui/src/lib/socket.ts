import { io, Socket } from "socket.io-client";
 
 let socket: Socket | null = null;
 
 export function getSocket(url: string) {
   if (!socket) {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    socket = io(url, {
      autoConnect: false,
      auth: token ? { token } : undefined
    });
   }
   return socket;
 }

export function connectWithAuth(url: string, token: string | null | undefined) {
  const s = getSocket(url);
  if (token) {
    (s as unknown as { auth: { token: string } }).auth = { token };
  }
  s.connect();
  return s;
}
