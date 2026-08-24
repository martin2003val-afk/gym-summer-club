"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function crearPago(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const clienteId = Number(formData.get("cliente_id"));
  const membresiaId = Number(formData.get("membresia_id"));
  const monto = Number(formData.get("monto"));

  const fechaPago =
    formData.get("fecha_pago")?.toString() ?? "";

  const metodoPago =
    formData.get("metodo_pago")?.toString() ?? "";

  const numeroComprobante =
    formData.get("numero_comprobante")?.toString().trim() || null;

  const observaciones =
    formData.get("observaciones")?.toString().trim() || null;

  if (!clienteId || !membresiaId) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        "Debes seleccionar una membresía"
      )}`
    );
  }

  if (!Number.isFinite(monto) || monto <= 0) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        "El monto debe ser mayor a 0"
      )}`
    );
  }

  if (!fechaPago) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        "Debes indicar la fecha del pago"
      )}`
    );
  }

  const metodosPermitidos = [
    "efectivo",
    "transferencia",
    "debito",
    "credito",
    "otro",
  ];

  if (!metodosPermitidos.includes(metodoPago)) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        "El medio de pago no es válido"
      )}`
    );
  }

  // Confirmar que la membresía pertenece al cliente
  const { data: membresia, error: membresiaError } =
    await supabase
      .from("membresias")
      .select("id")
      .eq("id", membresiaId)
      .eq("cliente_id", clienteId)
      .single();

  if (membresiaError || !membresia) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        "La membresía seleccionada no pertenece a este cliente"
      )}`
    );
  }

  const { error } = await supabase
    .from("pagos")
    .insert({
      cliente_id: clienteId,
      membresia_id: membresiaId,
      monto,
      fecha_pago: fechaPago,
      metodo_pago: metodoPago,
      numero_comprobante: numeroComprobante,
      observaciones,
    });

  if (error) {
    redirect(
      `/clientes/${clienteId}/pago/nuevo?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Pago registrado correctamente"
    )}`
  );
}