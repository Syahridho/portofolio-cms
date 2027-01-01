"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

const idsSchema = z
  .array(z.string().min(1))
  .min(1)
  .refine((ids) => new Set(ids).size === ids.length);

// Error dikembalikan, bukan dilempar: Next.js menyamarkan pesan error di produksi.
export async function reorderProjects(
  ids: string[],
): Promise<{ error?: string }> {
  if (!isValidSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    return { error: "Sesi berakhir. Silakan login ulang." };
  }

  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success) return { error: "Daftar proyek tidak valid." };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("SUPABASE_SERVICE_ROLE_KEY belum diset");
    return { error: "Server belum dikonfigurasi untuk menyimpan urutan." };
  }

  const { error } = await createClient(url, key, {
    auth: { persistSession: false },
  }).rpc("reorder_projects", { ids: parsed.data });

  if (error) {
    console.error("Error reordering projects: ", error);
    return {
      error:
        error.code === "22023"
          ? "Daftar proyek sudah berubah. Muat ulang halaman lalu coba lagi."
          : "Gagal menyimpan urutan proyek.",
    };
  }

  return {};
}
