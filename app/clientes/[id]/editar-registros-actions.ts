"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


// ======================================================
// EDITAR MEMBRESÍA
// ======================================================

export async function actualizarMembresiaModal(
  clienteId: number,
  membresiaId: number,
  formData: FormData
) {

  const supabase =
    await createClient();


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


  const planId =
    Number(
      formData.get("plan_id")
    );


  const fechaInicio =
    String(
      formData.get("fecha_inicio") ??
      ""
    );


  const fechaVencimiento =
    String(
      formData.get("fecha_vencimiento") ??
      ""
    );


  const precioAcordado =
    Number(
      formData.get("precio_acordado")
    );


  const estado =
    String(
      formData.get("estado") ??
      ""
    );


  const observaciones =
    String(
      formData.get("observaciones") ??
      ""
    ).trim();


  // ======================================================
  // VALIDACIONES
  // ======================================================

  if (
    !Number.isInteger(planId) ||
    planId <= 0
  ) {

    return {
      ok: false,
      error: "Selecciona un plan válido.",
    };

  }


  if (
    !fechaInicio ||
    !fechaVencimiento
  ) {

    return {
      ok: false,
      error: "Las fechas son obligatorias.",
    };

  }


  if (
    fechaVencimiento <
    fechaInicio
  ) {

    return {
      ok: false,
      error:
        "La fecha de término no puede ser anterior a la fecha de inicio.",
    };

  }


  if (
    !Number.isFinite(
      precioAcordado
    ) ||
    precioAcordado < 0
  ) {

    return {
      ok: false,
      error: "El precio no es válido.",
    };

  }


  const estadosValidos = [
    "activa",
    "vencida",
    "congelada",
    "cancelada",
  ];


  if (
    !estadosValidos.includes(
      estado
    )
  ) {

    return {
      ok: false,
      error:
        "Selecciona un estado válido.",
    };

  }


  // ======================================================
  // VERIFICAR MEMBRESÍA
  // ======================================================

  const {
    data: membresia,
    error: membresiaError,
  } =
    await supabase
      .from("membresias")
      .select("id")
      .eq(
        "id",
        membresiaId
      )
      .eq(
        "cliente_id",
        clienteId
      )
      .single();


  if (
    membresiaError ||
    !membresia
  ) {

    return {
      ok: false,
      error:
        "La membresía no pertenece al cliente.",
    };

  }


  // ======================================================
  // VERIFICAR PLAN
  // ======================================================

  const {
    data: plan,
    error: planError,
  } =
    await supabase
      .from("planes")
      .select("id")
      .eq(
        "id",
        planId
      )
      .single();


  if (
    planError ||
    !plan
  ) {

    return {
      ok: false,
      error:
        "El plan seleccionado no existe.",
    };

  }


  // ======================================================
  // EVITAR CRUCES
  // ======================================================

  if (
    estado !==
    "cancelada"
  ) {

    const {
      data: cruces,
      error: crucesError,
    } =
      await supabase
        .from("membresias")
        .select("id")
        .eq(
          "cliente_id",
          clienteId
        )
        .neq(
          "id",
          membresiaId
        )
        .neq(
          "estado",
          "cancelada"
        )
        .lte(
          "fecha_inicio",
          fechaVencimiento
        )
        .gte(
          "fecha_vencimiento",
          fechaInicio
        )
        .limit(1);


    if (crucesError) {

      return {
        ok: false,
        error:
          crucesError.message,
      };

    }


    if (
      cruces &&
      cruces.length > 0
    ) {

      return {
        ok: false,
        error:
          "Estas fechas se cruzan con otra membresía del cliente.",
      };

    }

  }


  // ======================================================
  // ACTUALIZAR
  // ======================================================

  const {
    error,
  } =
    await supabase
      .from("membresias")
      .update({

        plan_id:
          planId,

        fecha_inicio:
          fechaInicio,

        fecha_vencimiento:
          fechaVencimiento,

        precio_acordado:
          precioAcordado,

        estado,

        observaciones:
          observaciones ||
          null,

      })
      .eq(
        "id",
        membresiaId
      )
      .eq(
        "cliente_id",
        clienteId
      );


  if (error) {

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


// ======================================================
// EDITAR PAGO
// ======================================================

export async function actualizarPagoModal(
  clienteId: number,
  pagoId: number,
  formData: FormData
) {

  const supabase =
    await createClient();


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


  const membresiaId =
    Number(
      formData.get("membresia_id")
    );


  const monto =
    Number(
      formData.get("monto")
    );


  const fechaPago =
    String(
      formData.get("fecha_pago") ??
      ""
    );


  const metodoPago =
    String(
      formData.get("metodo_pago") ??
      ""
    );


  const comprobante =
    String(
      formData.get("numero_comprobante") ??
      ""
    ).trim();


  const observaciones =
    String(
      formData.get("observaciones") ??
      ""
    ).trim();


  if (
    !Number.isInteger(
      membresiaId
    ) ||
    membresiaId <= 0
  ) {

    return {
      ok: false,
      error:
        "Selecciona una membresía válida.",
    };

  }


  if (
    !Number.isFinite(monto) ||
    monto <= 0
  ) {

    return {
      ok: false,
      error:
        "Ingresa un monto válido.",
    };

  }


  if (!fechaPago) {

    return {
      ok: false,
      error:
        "Selecciona la fecha del pago.",
    };

  }


  const metodosValidos = [
    "efectivo",
    "transferencia",
    "debito",
    "credito",
    "otro",
  ];


  if (
    !metodosValidos.includes(
      metodoPago
    )
  ) {

    return {
      ok: false,
      error:
        "Selecciona un medio de pago válido.",
    };

  }


  // ======================================================
  // VERIFICAR PAGO
  // ======================================================

  const {
    data: pago,
    error: pagoError,
  } =
    await supabase
      .from("pagos")
      .select("id")
      .eq(
        "id",
        pagoId
      )
      .eq(
        "cliente_id",
        clienteId
      )
      .single();


  if (
    pagoError ||
    !pago
  ) {

    return {
      ok: false,
      error:
        "El pago no pertenece al cliente.",
    };

  }


  // ======================================================
  // VERIFICAR MEMBRESÍA
  // ======================================================

  const {
    data: membresia,
    error: membresiaError,
  } =
    await supabase
      .from("membresias")
      .select("id")
      .eq(
        "id",
        membresiaId
      )
      .eq(
        "cliente_id",
        clienteId
      )
      .single();


  if (
    membresiaError ||
    !membresia
  ) {

    return {
      ok: false,
      error:
        "La membresía seleccionada no pertenece al cliente.",
    };

  }


  // ======================================================
  // ACTUALIZAR
  // ======================================================

  const {
    error,
  } =
    await supabase
      .from("pagos")
      .update({

        membresia_id:
          membresiaId,

        monto,

        fecha_pago:
          fechaPago,

        metodo_pago:
          metodoPago,

        numero_comprobante:
          comprobante ||
          null,

        observaciones:
          observaciones ||
          null,

      })
      .eq(
        "id",
        pagoId
      )
      .eq(
        "cliente_id",
        clienteId
      );


  if (error) {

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