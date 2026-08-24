"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function eliminarPago(
  clienteId: number,
  pagoId: number
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Comprobar que el pago realmente pertenece al cliente
  const { data: pago, error: pagoError } =
    await supabase
      .from("pagos")
      .select("id")
      .eq("id", pagoId)
      .eq("cliente_id", clienteId)
      .single();

  if (pagoError || !pago) {
    redirect(
      `/clientes/${clienteId}?error=${encodeURIComponent(
        "No se encontró el pago seleccionado"
      )}`
    );
  }

  const { error } = await supabase
    .from("pagos")
    .delete()
    .eq("id", pagoId)
    .eq("cliente_id", clienteId);

  if (error) {
    redirect(
      `/clientes/${clienteId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Pago eliminado permanentemente"
    )}`
  );
}