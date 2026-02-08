export async function register(name: string, email: string, password: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    return await res.json();
  } catch {
    return { error: "Network error" };
  }
}
 
export async function login(email: string, password: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    return await res.json();
  } catch {
    return { error: "Network error" };
  }
}

export type ApiUser = { id: string; name: string; email: string };

export async function getUsers(token: string): Promise<{ users: ApiUser[]; status?: number }> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) return { users: [], status: res.status };
    return data as { users: ApiUser[] };
  } catch {
    return { users: [] };
  }
}

export async function getDmMessages(otherUserId: string, token: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/messages/dm/${otherUserId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return await res.json() as {
      messages: { id: string; roomId: string; userId: string; text: string; time: string }[];
    };
  } catch {
    return { messages: [] };
  }
}
