"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function actualizarMembresia(
  clienteId: number,
  membresiaId: number,
  formData: FormData
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const planId = Number(
    formData.get("plan_id")
  );

  const fechaInicio =
    formData
      .get("fecha_inicio")
      ?.toString() ?? "";

  const fechaVencimiento =
    formData
      .get("fecha_vencimiento")
      ?.toString() ?? "";

  const precioAcordado = Number(
    formData.get("precio_acordado")
  );

  const estado =
    formData
      .get("estado")
      ?.toString() ?? "";

  if (!planId) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "Debes seleccionar un plan"
      )}`
    );
  }

  if (
    !fechaInicio ||
    !fechaVencimiento
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "Debes indicar las fechas de inicio y término"
      )}`
    );
  }

  if (
    fechaVencimiento <
    fechaInicio
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "La fecha de término no puede ser anterior al inicio"
      )}`
    );
  }

  if (
    !Number.isFinite(
      precioAcordado
    ) ||
    precioAcordado < 0
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "El precio ingresado no es válido"
      )}`
    );
  }

  const estadosPermitidos = [
    "activa",
    "vencida",
    "congelada",
    "cancelada",
  ];

  if (
    !estadosPermitidos.includes(
      estado
    )
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "El estado seleccionado no es válido"
      )}`
    );
  }

  // Confirmar que la membresía pertenece al cliente
  const {
    data: membresiaExistente,
  } = await supabase
    .from("membresias")
    .select("id")
    .eq(
      "id",
      membresiaId
    )
    .eq(
      "cliente_id",
      clienteId
    )
    .single();

  if (!membresiaExistente) {
    redirect(
      `/clientes/${clienteId}?error=${encodeURIComponent(
        "La membresía no pertenece a este cliente"
      )}`
    );
  }

  // Confirmar que el plan existe
  const {
    data: plan,
  } = await supabase
    .from("planes")
    .select("id")
    .eq("id", planId)
    .single();

  if (!plan) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "No se encontró el plan seleccionado"
      )}`
    );
  }

  // Evitar superposición con OTRAS membresías
  const {
    data: superpuestas,
    error: errorSuperposicion,
  } = await supabase
    .from("membresias")
    .select("id")
    .eq(
      "cliente_id",
      clienteId
    )
    .neq(
      "id",
      membresiaId
    )
    .neq(
      "estado",
      "cancelada"
    )
    .lte(
      "fecha_inicio",
      fechaVencimiento
    )
    .gte(
      "fecha_vencimiento",
      fechaInicio
    )
    .limit(1);

  if (errorSuperposicion) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        errorSuperposicion.message
      )}`
    );
  }

  if (
    superpuestas &&
    superpuestas.length > 0
  ) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        "Las nuevas fechas se superponen con otra membresía del cliente"
      )}`
    );
  }

  const { error } =
    await supabase
      .from("membresias")
      .update({
        plan_id: planId,
        fecha_inicio:
          fechaInicio,
        fecha_vencimiento:
          fechaVencimiento,
        precio_acordado:
          precioAcordado,
        estado,
      })
      .eq(
        "id",
        membresiaId
      )
      .eq(
        "cliente_id",
        clienteId
      );

  if (error) {
    redirect(
      `/clientes/${clienteId}/membresia/${membresiaId}/editar?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(
    `/clientes/${clienteId}`
  );

  revalidatePath(
    "/clientes"
  );

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Membresía actualizada correctamente"
    )}`
  );
}