"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function crearPlan(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const nombre =
    formData.get("nombre")?.toString().trim();

  const descripcion =
    formData.get("descripcion")?.toString().trim() || null;

  const duracionTexto =
    formData.get("duracion_dias")?.toString();

  const precioTexto =
    formData.get("precio")?.toString();

  const frecuenciaTexto =
    formData.get("frecuencia_semanal")?.toString();

  if (!nombre) {
    redirect(
      "/planes/nuevo?error=El nombre del plan es obligatorio"
    );
  }

  const duracionDias = Number(duracionTexto);
  const precio = Number(precioTexto);

  const frecuenciaSemanal =
    frecuenciaTexto && frecuenciaTexto.length > 0
      ? Number(frecuenciaTexto)
      : null;

  if (!Number.isFinite(duracionDias) || duracionDias <= 0) {
    redirect(
      "/planes/nuevo?error=La duración debe ser mayor a 0"
    );
  }

  if (!Number.isFinite(precio) || precio < 0) {
    redirect(
      "/planes/nuevo?error=El precio ingresado no es válido"
    );
  }

  const { error } = await supabase
    .from("planes")
    .insert({
      nombre,
      descripcion,
      duracion_dias: duracionDias,
      precio,
      frecuencia_semanal: frecuenciaSemanal,
      activo: true,
    });

  if (error) {
    redirect(
      `/planes/nuevo?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath("/planes");

  redirect("/planes");
}