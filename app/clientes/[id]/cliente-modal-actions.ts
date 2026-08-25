"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


type Resultado = {
  ok: boolean;
  error?: string;
};


export async function actualizarClienteModal(
  clienteId: number,
  formData: FormData
): Promise<Resultado> {

  const supabase =
    await createClient();


  // ============================================
  // AUTENTICACIÓN
  // ============================================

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


  // ============================================
  // DATOS
  // ============================================

  const nombre =
    String(
      formData.get("nombre") ??
      ""
    ).trim();


  const apellido =
    String(
      formData.get("apellido") ??
      ""
    ).trim();


  const rut =
    String(
      formData.get("rut") ??
      ""
    ).trim();


  const telefono =
    String(
      formData.get("telefono") ??
      ""
    ).trim();


  const email =
    String(
      formData.get("email") ??
      ""
    ).trim();


  const fechaNacimiento =
    String(
      formData.get("fecha_nacimiento") ??
      ""
    ).trim();


  const observaciones =
    String(
      formData.get("observaciones") ??
      ""
    ).trim();


  // ============================================
  // VALIDACIONES
  // ============================================

  if (!nombre) {

    return {
      ok: false,
      error:
        "El nombre es obligatorio.",
    };

  }


  if (
    email &&
    !email.includes("@")
  ) {

    return {
      ok: false,
      error:
        "El correo electrónico no es válido.",
    };

  }


  // ============================================
  // ACTUALIZAR
  // ============================================

  const {
    error,
  } =
    await supabase
      .from("clientes")
      .update({

        nombre,

        apellido:
          apellido || null,

        rut:
          rut || null,

        telefono:
          telefono || null,

        email:
          email || null,

        fecha_nacimiento:
          fechaNacimiento || null,

        observaciones:
          observaciones || null,

        updated_at:
          new Date().toISOString(),

      })
      .eq(
        "id",
        clienteId
      );


  if (error) {

    if (
      error.message
        .toLowerCase()
        .includes("rut")
    ) {

      return {
        ok: false,
        error:
          "Ya existe otro cliente con ese RUT.",
      };

    }


    return {
      ok: false,
      error:
        error.message,
    };

  }


  revalidatePath(
    `/clientes/${clienteId}`
  );

  revalidatePath(
    "/clientes"
  );

  revalidatePath(
    "/protected"
  );


  return {
    ok: true,
  };

}