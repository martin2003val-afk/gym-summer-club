"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function actualizarCliente(
  clienteId: number,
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
    formData.get("nombre")?.toString().trim();

  const apellido =
    formData.get("apellido")?.toString().trim() || null;

  const rut =
    formData.get("rut")?.toString().trim() || null;

  const telefono =
    formData.get("telefono")?.toString().trim() || null;

  const email =
    formData.get("email")?.toString().trim() || null;

  const fechaNacimiento =
    formData.get("fecha_nacimiento")?.toString() || null;

  const observaciones =
    formData.get("observaciones")?.toString().trim() || null;

  if (!nombre) {
    redirect(
      `/clientes/${clienteId}/editar?error=${encodeURIComponent(
        "El nombre es obligatorio"
      )}`
    );
  }

  const { error } = await supabase
    .from("clientes")
    .update({
      nombre,
      apellido,
      rut,
      telefono,
      email,
      fecha_nacimiento: fechaNacimiento,
      observaciones,
      updated_at: new Date().toISOString(),
    })
    .eq("id", clienteId);

  if (error) {
    redirect(
      `/clientes/${clienteId}/editar?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Datos del cliente actualizados correctamente"
    )}`
  );
}