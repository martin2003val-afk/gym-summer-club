"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function crearMembresia(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const clienteId = Number(formData.get("cliente_id"));
  const planId = Number(formData.get("plan_id"));

  const fechaInicio =
    formData.get("fecha_inicio")?.toString() ?? "";

  if (!clienteId || !planId || !fechaInicio) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        "Debes seleccionar un plan y una fecha de inicio"
      )}`
    );
  }

  // Obtener el plan directamente desde Supabase.
  // No confiamos en el precio enviado desde el navegador.
  const { data: plan, error: planError } = await supabase
    .from("planes")
    .select(
      "id, nombre, duracion_dias, precio, activo"
    )
    .eq("id", planId)
    .single();

  if (planError || !plan) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        "No se pudo encontrar el plan seleccionado"
      )}`
    );
  }

  if (!plan.activo) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        "El plan seleccionado está inactivo"
      )}`
    );
  }

  const fechaVencimiento = sumarDias(
    fechaInicio,
    Number(plan.duracion_dias)
  );

  /*
   * Evitamos membresías superpuestas.
   *
   * Ejemplo:
   * si Juan ya tiene 01/08 → 31/08,
   * no podrá crear otra 15/08 → 15/09.
   */
  const {
    data: membresiasSuperpuestas,
    error: errorSuperposicion,
  } = await supabase
    .from("membresias")
    .select("id")
    .eq("cliente_id", clienteId)
    .neq("estado", "cancelada")
    .lte("fecha_inicio", fechaVencimiento)
    .gte("fecha_vencimiento", fechaInicio)
    .limit(1);

  if (errorSuperposicion) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        errorSuperposicion.message
      )}`
    );
  }

  if (
    membresiasSuperpuestas &&
    membresiasSuperpuestas.length > 0
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        "Este cliente ya tiene una membresía que coincide con esas fechas"
      )}`
    );
  }

  const { error } = await supabase
    .from("membresias")
    .insert({
      cliente_id: clienteId,
      plan_id: planId,
      fecha_inicio: fechaInicio,
      fecha_vencimiento: fechaVencimiento,
      precio_acordado: Number(plan.precio),
      estado: "activa",
    });

  if (error) {
    redirect(
      `/clientes/${clienteId}/membresia/nueva?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Membresía creada correctamente"
    )}`
  );
}

function sumarDias(
  fecha: string,
  cantidadDias: number
) {
  const [anio, mes, dia] = fecha
    .split("-")
    .map(Number);

  const resultado = new Date(
    Date.UTC(anio, mes - 1, dia)
  );

  resultado.setUTCDate(
    resultado.getUTCDate() + cantidadDias
  );

  return resultado
    .toISOString()
    .slice(0, 10);
}