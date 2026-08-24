"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function crearCliente(formData: FormData) {
  const supabase = await createClient();

  // Verificar que exista una sesión válida
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const nombre = formData.get("nombre")?.toString().trim();
  const apellido = formData.get("apellido")?.toString().trim() || null;
  const rut = formData.get("rut")?.toString().trim() || null;
  const telefono = formData.get("telefono")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;

  const fechaNacimiento =
    formData.get("fecha_nacimiento")?.toString() || null;

  const observaciones =
    formData.get("observaciones")?.toString().trim() || null;

  if (!nombre) {
    redirect("/clientes/nuevo?error=El nombre es obligatorio");
  }

  const { error } = await supabase.from("clientes").insert({
    nombre,
    apellido,
    rut,
    telefono,
    email,
    fecha_nacimiento: fechaNacimiento,
    estado: "activo",
    observaciones,
  });

  if (error) {
    redirect(
      `/clientes/nuevo?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath("/clientes");

  redirect("/clientes");
}