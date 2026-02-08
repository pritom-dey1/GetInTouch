"use client";
 
 export type Message = {
   id: string;
   fromMe: boolean;
   text: string;
   time: string;
  status?: "sent" | "delivered";
 };
 
 export default function MessageList({ messages }: { messages: Message[] }) {
   return (
     <div
       className="flex-1 overflow-y-auto p-4 space-y-2"
       style={{ background: "var(--chat-chat-bg)" }}
     >
      {messages.map((m) => (
         <div
           key={m.id}
           className={`flex ${m.fromMe ? "justify-end" : "justify-start"}`}
         >
           <div
             className="max-w-[70%] rounded-lg px-3 py-2 text-sm"
             style={{
               background: m.fromMe
                 ? "var(--chat-bubble-me-bg)"
                 : "var(--chat-bubble-them-bg)",
               color: m.fromMe
                 ? "var(--chat-bubble-me-text)"
                 : "var(--chat-bubble-them-text)",
             }}
           >
            <p>{m.text}</p>
            <div className="mt-1 text-[10px] opacity-70 text-right">
              {m.time}
              {m.fromMe && m.status ? (
                <span className="ml-2">{m.status === "delivered" ? "✓✓" : "✓"}</span>
              ) : null}
            </div>
           </div>
         </div>
       ))}
     </div>
   );
 }
