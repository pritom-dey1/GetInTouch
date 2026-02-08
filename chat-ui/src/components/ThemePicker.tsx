 "use client";
 
 const themes = [
   { id: "blue", label: "Blue" },
   { id: "violet", label: "Violet" },
   { id: "orange", label: "Orange" },
   { id: "emerald", label: "Emerald" },
 ];
 
 export default function ThemePicker() {
   function setTheme(id: string) {
     const root = document.documentElement;
     if (id === "blue") {
       root.removeAttribute("data-theme");
       return;
     }
     root.setAttribute("data-theme", id);
   }
 
   return (
     <div className="flex items-center gap-2">
       {themes.map((t) => (
         <button
           key={t.id}
           onClick={() => setTheme(t.id)}
           className="rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100"
         >
           {t.label}
         </button>
       ))}
     </div>
   );
 }
