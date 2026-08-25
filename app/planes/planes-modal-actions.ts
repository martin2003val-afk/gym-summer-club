"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


// ======================================================
// CREAR PLAN
// ======================================================

export async function crearPlanModal(
  formData: FormData
) {

  const supabase =
    await createClient();


  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {

    return {
      ok: false,
      error: "Sesión no válida.",
    };

  }


  const nombre =
    String(
      formData.get("nombre") ??
      ""
    ).trim();


  const descripcion =
    String(
      formData.get("descripcion") ??
      ""
    ).trim();


  const duracionDias =
    Number(
      formData.get("duracion_dias")
    );


  const precio =
    Number(
      formData.get("precio")
    );


  const frecuenciaTexto =
    String(
      formData.get("frecuencia_semanal") ??
      ""
    ).trim();


  const frecuenciaSemanal =
    frecuenciaTexto
      ? Number(frecuenciaTexto)
      : null;


  if (!nombre) {

    return {
      ok: false,
      error: "El nombre del plan es obligatorio.",
    };

  }


  if (
    !Number.isInteger(duracionDias) ||
    duracionDias <= 0
  ) {

    return {
      ok: false,
      error: "La duración debe ser mayor a 0 días.",
    };

  }


  if (
    !Number.isFinite(precio) ||
    precio < 0
  ) {

    return {
      ok: false,
      error: "Ingresa un precio válido.",
    };

  }


  if (
    frecuenciaSemanal !== null &&
    (
      !Number.isInteger(frecuenciaSemanal) ||
      frecuenciaSemanal <= 0
    )
  ) {

    return {
      ok: false,
      error: "La frecuencia semanal no es válida.",
    };

  }


  const {
    error,
  } =
    await supabase
      .from("planes")
      .insert({

        nombre,

        descripcion:
          descripcion || null,

        duracion_dias:
          duracionDias,

        precio,

        frecuencia_semanal:
          frecuenciaSemanal,

        activo:
          true,

      });


  if (error) {

    return {
      ok: false,
      error: error.message,
    };

  }


  revalidatePath("/planes");
  revalidatePath("/clientes");
  revalidatePath("/protected");


  return {
    ok: true,
    mensaje: "Plan creado correctamente.",
  };

}


// ======================================================
// EDITAR PLAN
// ======================================================

export async function editarPlanModal(
  planId: number,
  formData: FormData
) {

  const supabase =
    await createClient();


  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {

    return {
      ok: false,
      error: "Sesión no válida.",
    };

  }


  if (
    !Number.isInteger(planId) ||
    planId <= 0
  ) {

    return {
      ok: false,
      error: "Plan no válido.",
    };

  }


  const nombre =
    String(
      formData.get("nombre") ??
      ""
    ).trim();


  const descripcion =
    String(
      formData.get("descripcion") ??
      ""
    ).trim();


  const duracionDias =
    Number(
      formData.get("duracion_dias")
    );


  const precio =
    Number(
      formData.get("precio")
    );


  const frecuenciaTexto =
    String(
      formData.get("frecuencia_semanal") ??
      ""
    ).trim();


  const frecuenciaSemanal =
    frecuenciaTexto
      ? Number(frecuenciaTexto)
      : null;


  if (!nombre) {

    return {
      ok: false,
      error: "El nombre del plan es obligatorio.",
    };

  }


  if (
    !Number.isInteger(duracionDias) ||
    duracionDias <= 0
  ) {

    return {
      ok: false,
      error: "La duración debe ser mayor a 0 días.",
    };

  }


  if (
    !Number.isFinite(precio) ||
    precio < 0
  ) {

    return {
      ok: false,
      error: "Ingresa un precio válido.",
    };

  }


  if (
    frecuenciaSemanal !== null &&
    (
      !Number.isInteger(frecuenciaSemanal) ||
      frecuenciaSemanal <= 0
    )
  ) {

    return {
      ok: false,
      error: "La frecuencia semanal no es válida.",
    };

  }


  const {
    error,
  } =
    await supabase
      .from("planes")
      .update({

        nombre,

        descripcion:
          descripcion || null,

        duracion_dias:
          duracionDias,

        precio,

        frecuencia_semanal:
          frecuenciaSemanal,

      })
      .eq(
        "id",
        planId
      );


  if (error) {

    return {
      ok: false,
      error: error.message,
    };

  }


  revalidatePath("/planes");
  revalidatePath("/clientes");
  revalidatePath("/protected");


  return {
    ok: true,
    mensaje: "Plan actualizado correctamente.",
  };

}


// ======================================================
// ACTIVAR / DESACTIVAR
// ======================================================

export async function cambiarEstadoPlanModal(
  planId: number,
  nuevoEstado: boolean
) {

  const supabase =
    await createClient();


  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {

    return {
      ok: false,
      error: "Sesión no válida.",
    };

  }


  const {
    error,
  } =
    await supabase
      .from("planes")
      .update({
        activo:
          nuevoEstado,
      })
      .eq(
        "id",
        planId
      );


  if (error) {

    return {
      ok: false,
      error: error.message,
    };

  }


  revalidatePath("/planes");
  revalidatePath("/clientes");
  revalidatePath("/protected");


  return {
    ok: true,
    mensaje:
      nuevoEstado
        ? "Plan activado correctamente."
        : "Plan desactivado correctamente.",
  };

}


// ======================================================
// ELIMINAR PLAN
// ======================================================

export async function eliminarPlanModal(
  planId: number
) {

  const supabase =
    await createClient();


  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {

    return {
      ok: false,
      error: "Sesión no válida.",
    };

  }


  // Verificar si el plan tiene membresías asociadas

  const {
    count,
    error: countError,
  } =
    await supabase
      .from("membresias")
      .select(
        "id",
        {
          count: "exact",
          head: true,
        }
      )
      .eq(
        "plan_id",
        planId
      );


  if (countError) {

    return {
      ok: false,
      error: countError.message,
    };

  }


  if (
    (count ?? 0) > 0
  ) {

    return {
      ok: false,
      error:
        "Este plan ya tiene membresías asociadas. No puede eliminarse; puedes desactivarlo.",
    };

  }


  const {
    error,
  } =
    await supabase
      .from("planes")
      .delete()
      .eq(
        "id",
        planId
      );


  if (error) {

    return {
      ok: false,
      error: error.message,
    };

  }


  revalidatePath("/planes");


  return {
    ok: true,
    mensaje: "Plan eliminado permanentemente.",
  };

}