"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function eliminarMembresia(
  clienteId: number,
  membresiaId: number
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { error } = await supabase.rpc(
    "eliminar_membresia_permanente",
    {
      p_membresia_id: membresiaId,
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

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");

  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Membresía y pagos asociados eliminados permanentemente"
    )}`
  );
}