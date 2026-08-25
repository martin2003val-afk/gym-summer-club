"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";


export async function renovarCliente(
  clienteId: number,
  formData: FormData
) {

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
    redirect("/auth/login");
  }


  // ============================================
  // DATOS
  // ============================================

  const planId =
    Number(
      formData.get("plan_id")
    );


  const fechaInicio =
    String(
      formData.get("fecha_inicio") ??
      ""
    );


  const fechaPago =
    String(
      formData.get("fecha_pago") ??
      ""
    );


  const montoPago =
    Number(
      formData.get("monto_pago")
    );


  const metodoPago =
    String(
      formData.get("metodo_pago") ??
      ""
    );


  const numeroComprobante =
    String(
      formData.get(
        "numero_comprobante"
      ) ?? ""
    );


  const observaciones =
    String(
      formData.get(
        "observaciones"
      ) ?? ""
    );


  // ============================================
  // VALIDACIONES
  // ============================================

  if (
    !Number.isInteger(planId) ||
    planId <= 0
  ) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        "Selecciona un plan válido"
      )}`
    );
  }


  if (!fechaInicio) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        "Selecciona una fecha de inicio"
      )}`
    );
  }


  if (!fechaPago) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        "Selecciona la fecha del pago"
      )}`
    );
  }


  if (
    !Number.isFinite(montoPago) ||
    montoPago < 0
  ) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        "El monto ingresado no es válido"
      )}`
    );
  }


  // Si registra pago, debe elegir método

  if (
    montoPago > 0 &&
    ![
      "efectivo",
      "transferencia",
      "debito",
      "credito",
      "otro",
    ].includes(metodoPago)
  ) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        "Selecciona un método de pago"
      )}`
    );
  }


  // ============================================
  // RENOVACIÓN
  // ============================================

  const { error } =
    await supabase.rpc(
      "renovar_cliente",
      {

        p_cliente_id:
          clienteId,

        p_plan_id:
          planId,

        p_fecha_inicio:
          fechaInicio,

        p_monto_pago:
          montoPago,

        p_fecha_pago:
          fechaPago,

        p_metodo_pago:
          metodoPago,

        p_numero_comprobante:
          numeroComprobante,

        p_observaciones:
          observaciones,
      }
    );


  if (error) {

    redirect(
      `/clientes/${clienteId}/renovar?error=${encodeURIComponent(
        error.message
      )}`
    );
  }


  // ============================================
  // ACTUALIZAR PÁGINAS
  // ============================================

  revalidatePath(
    `/clientes/${clienteId}`
  );

  revalidatePath(
    "/clientes"
  );


  redirect(
    `/clientes/${clienteId}?mensaje=${encodeURIComponent(
      "Membresía renovada correctamente"
    )}`
  );
}