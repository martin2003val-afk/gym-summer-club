"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function actualizarPlan(
  planId: number,
  formData: FormData
) {

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }


  const nombre =
    formData
      .get("nombre")
      ?.toString()
      .trim();

  const descripcion =
    formData
      .get("descripcion")
      ?.toString()
      .trim() || null;

  const duracionDias = Number(
    formData.get("duracion_dias")
  );

  const precio = Number(
    formData.get("precio")
  );

  const frecuenciaTexto =
    formData
      .get("frecuencia_semanal")
      ?.toString();

  const frecuenciaSemanal =
    frecuenciaTexto
      ? Number(frecuenciaTexto)
      : null;


  if (!nombre) {

    redirect(
      `/planes/${planId}/editar?error=${encodeURIComponent(
        "El nombre es obligatorio"
      )}`
    );

  }


  if (
    !Number.isFinite(duracionDias) ||
    duracionDias <= 0
  ) {

    redirect(
      `/planes/${planId}/editar?error=${encodeURIComponent(
        "La duración debe ser mayor a 0"
      )}`
    );

  }


  if (
    !Number.isFinite(precio) ||
    precio < 0
  ) {

    redirect(
      `/planes/${planId}/editar?error=${encodeURIComponent(
        "El precio ingresado no es válido"
      )}`
    );

  }


  const { error } = await supabase
    .from("planes")
    .update({
      nombre,
      descripcion,
      duracion_dias: duracionDias,
      precio,
      frecuencia_semanal: frecuenciaSemanal,
    })
    .eq("id", planId);


  if (error) {

    redirect(
      `/planes/${planId}/editar?error=${encodeURIComponent(
        error.message
      )}`
    );

  }


  revalidatePath("/planes");

  redirect(
    `/planes?mensaje=${encodeURIComponent(
      "Plan actualizado correctamente"
    )}`
  );
}