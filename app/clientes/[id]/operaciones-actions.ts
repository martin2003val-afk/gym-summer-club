"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


type Resultado = {
  ok: boolean;
  error?: string;
};


// ======================================================
// NUEVA MEMBRESÍA
// ======================================================

export async function crearMembresiaModal(
  clienteId: number,
  formData: FormData
): Promise<Resultado> {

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


  if (
    !Number.isInteger(planId) ||
    planId <= 0
  ) {

    return {
      ok: false,
      error: "Selecciona un plan válido.",
    };

  }


  if (!fechaInicio) {

    return {
      ok: false,
      error: "Selecciona una fecha de inicio.",
    };

  }


  // ======================================================
  // PLAN
  // ======================================================

  const {
    data: plan,
    error: planError,
  } =
    await supabase
      .from("planes")
      .select(`
        id,
        duracion_dias,
        precio,
        activo
      `)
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
      error: "No fue posible encontrar el plan.",
    };

  }


  if (!plan.activo) {

    return {
      ok: false,
      error: "El plan seleccionado está inactivo.",
    };

  }


  const fechaVencimiento =
    sumarDias(
      fechaInicio,
      Number(
        plan.duracion_dias
      )
    );


  // ======================================================
  // EVITAR CRUCES
  // ======================================================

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
      error: crucesError.message,
    };

  }


  if (
    cruces &&
    cruces.length > 0
  ) {

    return {
      ok: false,
      error:
        "Ya existe una membresía que se cruza con estas fechas.",
    };

  }


  // ======================================================
  // CREAR
  // ======================================================

  const {
    error,
  } =
    await supabase
      .from("membresias")
      .insert({

        cliente_id:
          clienteId,

        plan_id:
          planId,

        fecha_inicio:
          fechaInicio,

        fecha_vencimiento:
          fechaVencimiento,

        precio_acordado:
          Number(
            plan.precio
          ),

        estado:
          "activa",

      });


  if (error) {

    return {
      ok: false,
      error: error.message,
    };

  }


  revalidatePath(
    `/clientes/${clienteId}`
  );

  revalidatePath(
    "/clientes"
  );


  return {
    ok: true,
  };
}


// ======================================================
// REGISTRAR PAGO
// ======================================================

export async function registrarPagoModal(
  clienteId: number,
  formData: FormData
): Promise<Resultado> {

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
      formData.get(
        "membresia_id"
      )
    );


  const monto =
    Number(
      formData.get("monto")
    );


  const fechaPago =
    String(
      formData.get(
        "fecha_pago"
      ) ?? ""
    );


  const metodoPago =
    String(
      formData.get(
        "metodo_pago"
      ) ?? ""
    );


  const comprobante =
    String(
      formData.get(
        "numero_comprobante"
      ) ?? ""
    ).trim();


  const observaciones =
    String(
      formData.get(
        "observaciones"
      ) ?? ""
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
        "Selecciona una membresía.",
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
        "Selecciona un medio de pago.",
    };

  }


  // Verificar que esa membresía pertenece al cliente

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


  const {
    error,
  } =
    await supabase
      .from("pagos")
      .insert({

        cliente_id:
          clienteId,

        membresia_id:
          membresiaId,

        monto,

        fecha_pago:
          fechaPago,

        metodo_pago:
          metodoPago,

        numero_comprobante:
          comprobante || null,

        observaciones:
          observaciones || null,

      });


  if (error) {

    return {
      ok: false,
      error: error.message,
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
// RENOVAR
// ======================================================

export async function renovarMembresiaModal(
  clienteId: number,
  formData: FormData
): Promise<Resultado> {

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
      formData.get(
        "fecha_inicio"
      ) ?? ""
    );


  const montoPago =
    Number(
      formData.get(
        "monto_pago"
      )
    );


  const fechaPago =
    String(
      formData.get(
        "fecha_pago"
      ) ?? ""
    );


  const metodoPago =
    String(
      formData.get(
        "metodo_pago"
      ) ?? ""
    );


  const comprobante =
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


  if (
    !Number.isInteger(
      planId
    ) ||
    planId <= 0
  ) {

    return {
      ok: false,
      error:
        "Selecciona un plan válido.",
    };

  }


  if (!fechaInicio) {

    return {
      ok: false,
      error:
        "Selecciona una fecha de inicio.",
    };

  }


  if (
    !Number.isFinite(
      montoPago
    ) ||
    montoPago < 0
  ) {

    return {
      ok: false,
      error:
        "El monto ingresado no es válido.",
    };

  }


  if (!fechaPago) {

    return {
      ok: false,
      error:
        "Selecciona la fecha de pago.",
    };

  }


  if (
    montoPago > 0 &&
    ![
      "efectivo",
      "transferencia",
      "debito",
      "credito",
      "otro",
    ].includes(
      metodoPago
    )
  ) {

    return {
      ok: false,
      error:
        "Selecciona un medio de pago.",
    };

  }


  const {
    error,
  } =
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
          comprobante,

        p_observaciones:
          observaciones,

      }
    );


  if (error) {

    return {
      ok: false,
      error: error.message,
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
// SUMAR DÍAS
// ======================================================

function sumarDias(
  fecha: string,
  dias: number
) {

  const resultado =
    new Date(
      `${fecha}T00:00:00Z`
    );


  resultado.setUTCDate(
    resultado.getUTCDate() +
      dias
  );


  return resultado
    .toISOString()
    .slice(
      0,
      10
    );
}