"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function verificarUsuario() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return supabase;
}


// ==========================================
// ACTIVAR / INACTIVAR CLIENTE
// ==========================================

export async function cambiarEstadoCliente(
  clienteId: number,
  nuevoEstado: "activo" | "inactivo"
) {
  const supabase = await verificarUsuario();

  const { error } = await supabase
    .from("clientes")
    .update({
      estado: nuevoEstado,
      updated_at: new Date().toISOString(),
    })
    .eq("id", clienteId);

  if (error) {
    redirect(
      `/clientes/${clienteId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${clienteId}`);

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      nuevoEstado === "activo"
        ? "Cliente activado correctamente"
        : "Cliente marcado como inactivo"
    )}`
  );
}


// ==========================================
// ELIMINAR CLIENTE PERMANENTEMENTE
// ==========================================

export async function eliminarCliente(
  clienteId: number
) {
  const supabase = await verificarUsuario();

  const { error } = await supabase.rpc(
    "eliminar_cliente_permanente",
    {
      p_cliente_id: clienteId,
    }
  );

  if (error) {
    redirect(
      `/clientes/${clienteId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath("/clientes");

  redirect(
    `/clientes?mensaje=${encodeURIComponent(
      "Cliente y todo su historial fueron eliminados permanentemente"
    )}`
  );
}