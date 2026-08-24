"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function cambiarEstadoPlan(
  planId: number,
  nuevoEstado: boolean
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { error } = await supabase
    .from("planes")
    .update({
      activo: nuevoEstado,
    })
    .eq("id", planId);

  if (error) {
    redirect(
      `/planes?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath("/planes");

  redirect(
    `/planes?mensaje=${encodeURIComponent(
      nuevoEstado
        ? "Plan activado correctamente"
        : "Plan desactivado correctamente"
    )}`
  );
}


export async function eliminarPlan(planId: number) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Verificar si alguna membresía ha utilizado este plan
  const {
    count,
    error: errorConteo,
  } = await supabase
    .from("membresias")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("plan_id", planId);

  if (errorConteo) {
    redirect(
      `/planes?error=${encodeURIComponent(
        errorConteo.message
      )}`
    );
  }

  if (count && count > 0) {
    redirect(
      `/planes?error=${encodeURIComponent(
        "Este plan ya tiene membresías asociadas. No puede eliminarse; puedes desactivarlo."
      )}`
    );
  }

  const { error } = await supabase
    .from("planes")
    .delete()
    .eq("id", planId);

  if (error) {
    redirect(
      `/planes?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath("/planes");

  redirect(
    `/planes?mensaje=${encodeURIComponent(
      "Plan eliminado correctamente"
    )}`
  );
}