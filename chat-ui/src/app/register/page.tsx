 "use client";
 import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { register } from "@/lib/api";
 
 export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
   return (
     <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
       <div className="w-full max-w-md rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
         <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Create Account</h1>
         <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Sign up to start chatting</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const res = await register(name, email, password);
            if (res.error) {
              setError(res.error);
              return;
            }
            localStorage.setItem("token", res.token);
            localStorage.setItem("user", JSON.stringify(res.user));
            router.push("/chat");
          }}
        >
           <div className="space-y-2">
             <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Name</label>
             <input
               type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
               placeholder="Your name"
               className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
             />
           </div>
           <div className="space-y-2">
             <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Email</label>
             <input
               type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
               placeholder="you@example.com"
               className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
             />
           </div>
           <div className="space-y-2">
             <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Password</label>
             <input
               type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
               placeholder="••••••••"
               className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
             />
           </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
           <button
            type="submit"
             className="w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 font-medium hover:opacity-90 transition"
           >
             Sign Up
           </button>
         </form>
         <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
           <span>Already have an account?</span>{" "}
           <Link href="/login" className="font-medium text-zinc-900 dark:text-zinc-100">
             Login
           </Link>
         </div>
       </div>
     </div>
   );
 }
