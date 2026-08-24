"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function actualizarPago(
  clienteId: number,
  pagoId: number,
  formData: FormData
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const membresiaId = Number(
    formData.get("membresia_id")
  );

  const monto = Number(
    formData.get("monto")
  );

  const fechaPago =
    formData.get("fecha_pago")?.toString() ?? "";

  const metodoPago =
    formData.get("metodo_pago")?.toString() ?? "";

  const numeroComprobante =
    formData
      .get("numero_comprobante")
      ?.toString()
      .trim() || null;

  const observaciones =
    formData
      .get("observaciones")
      ?.toString()
      .trim() || null;

  if (!membresiaId) {
    redirect(
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
        "Debes seleccionar una membresía"
      )}`
    );
  }

  if (!Number.isFinite(monto) || monto <= 0) {
    redirect(
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
        "El monto debe ser mayor a 0"
      )}`
    );
  }

  if (!fechaPago) {
    redirect(
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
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
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
        "El medio de pago no es válido"
      )}`
    );
  }

  // Comprobar que la membresía pertenece al cliente
  const { data: membresia } =
    await supabase
      .from("membresias")
      .select("id")
      .eq("id", membresiaId)
      .eq("cliente_id", clienteId)
      .single();

  if (!membresia) {
    redirect(
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
        "La membresía seleccionada no pertenece al cliente"
      )}`
    );
  }

  const { error } = await supabase
    .from("pagos")
    .update({
      membresia_id: membresiaId,
      monto,
      fecha_pago: fechaPago,
      metodo_pago: metodoPago,
      numero_comprobante: numeroComprobante,
      observaciones,
    })
    .eq("id", pagoId)
    .eq("cliente_id", clienteId);

  if (error) {
    redirect(
      `/clientes/${clienteId}/pago/${pagoId}/editar?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Pago actualizado correctamente"
    )}`
  );
}