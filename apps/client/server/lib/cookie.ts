import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";

export async function setStrapiTokenSession(token: string, maxAge?: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("session_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: maxAge, // 30 days
  });
}

export async function deleteStrapiTokenSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("session_token");
}

interface JwtPayload {
  exp: number;
  [key: string]: any;
}

export async function getStrapiTokenSession(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;

  if (token) {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp > currentTime ? token : undefined;
    } catch (error) {
      console.error("Failed to decode token", error);
      return undefined;
    }
  }
  return undefined;
}
