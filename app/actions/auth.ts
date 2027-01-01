"use server";

import { authenticator } from "otplib";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_SECONDS, createSession } from "@/lib/session";

authenticator.options = {
  window: 1, 
};

export async function loginWithTotp(prevState: any, formData: FormData) {
  const code = formData.get("code") as string;
  const secret = process.env.ADMIN_SECRET;

  if (!secret) throw new Error("ADMIN_SECRET belum diset di .env");
  
  const isValid = authenticator.check(code, secret);

  if (isValid) {
    (await cookies()).set(SESSION_COOKIE, createSession(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_SECONDS,
      path: "/",
    });

    redirect("/dashboard");
  } else {
    // Return error tetap sama
    return { error: "Kode salah atau sudah kadaluarsa!" };
  }
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
