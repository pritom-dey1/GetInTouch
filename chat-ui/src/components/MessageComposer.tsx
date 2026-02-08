 "use client";
 import { useState } from "react";
 
 export default function MessageComposer({ onSend, onTyping }: { onSend?: (text: string) => void; onTyping?: (typing: boolean) => void }) {
  const [value, setValue] = useState("");
  const [typingTimer, setTypingTimer] = useState<number | undefined>(undefined);
   function send() {
     const v = value.trim();
     if (!v) return;
     onSend?.(v);
     setValue("");
   }
   return (
     <div className="border-t p-3 bg-white" style={{ borderColor: "var(--chat-sidebar-border)" }}>
       <div className="flex items-center gap-2">
         <input
           value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onTyping?.(true);
            if (typingTimer) clearTimeout(typingTimer);
            const t = window.setTimeout(() => onTyping?.(false), 800);
            setTypingTimer(t);
          }}
           placeholder="Type a message"
           className="flex-1 rounded-full border bg-white px-4 py-2 text-zinc-900 focus:outline-none focus:ring-2"
           style={{ borderColor: "var(--chat-sidebar-border)", boxShadow: "0 0 0 var(--ring-offset-width, 0) var(--ring-offset-color, transparent)" }}
           onKeyDown={(e) => {
             if (e.key === "Enter" && !e.shiftKey) {
               e.preventDefault();
               send();
             }
           }}
         />
         <button
           type="button"
           className="rounded-md px-4 py-2 font-medium hover:opacity-90 transition"
           style={{ background: "var(--chat-bubble-me-bg)", color: "var(--chat-bubble-me-text)" }}
           onClick={send}
         >
           Send
         </button>
       </div>
     </div>
   );
 }
