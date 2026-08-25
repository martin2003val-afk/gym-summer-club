import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import RenovarForm from "./renovar-form";
export const instant = false;


type PageProps = {

  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};


type PlanRelacion =
  | {
      id?: number;
      nombre?: string;
    }
  | {
      id?: number;
      nombre?: string;
    }[]
  | null;


type Membresia = {
  id: number;
  fecha_inicio: string;
  fecha_vencimiento: string;
  estado: string;
  plan: PlanRelacion;
};


export default async function RenovarPage({
  params,
  searchParams,
}: PageProps) {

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


  const {
    id,
  } =
    await params;


  const parametros =
    await searchParams;


  const clienteId =
    Number(id);


  if (
    !Number.isInteger(clienteId) ||
    clienteId <= 0
  ) {
    redirect("/clientes");
  }


  // ============================================
  // CLIENTE
  // ============================================

  const {
    data: cliente,
    error: clienteError,
  } =
    await supabase
      .from("clientes")
      .select(`
        id,
        nombre,
        apellido,

        membresias (
          id,
          fecha_inicio,
          fecha_vencimiento,
          estado,

          plan:planes (
            id,
            nombre
          )
        )
      `)
      .eq(
        "id",
        clienteId
      )
      .single();


  if (
    clienteError ||
    !cliente
  ) {
    redirect("/clientes");
  }


  // ============================================
  // PLANES ACTIVOS
  // ============================================

  const {
    data: planes,
    error: planesError,
  } =
    await supabase
      .from("planes")
      .select(`
        id,
        nombre,
        duracion_dias,
        precio
      `)
      .eq(
        "activo",
        true
      )
      .order(
        "nombre",
        {
          ascending: true,
        }
      );


  if (planesError) {

    return (
      <main className="min-h-screen bg-gray-100 p-8 text-gray-900">

        <div className="mx-auto max-w-3xl">

          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">

            {planesError.message}

          </div>

        </div>

      </main>
    );
  }


  if (
    !planes ||
    planes.length === 0
  ) {

    return (
      <main className="min-h-screen bg-gray-100 p-8 text-gray-900">

        <div className="mx-auto max-w-3xl">

          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">

            <h1 className="font-bold text-yellow-800">
              No existen planes activos
            </h1>

            <p className="mt-2 text-yellow-700">
              Debes crear o activar un plan antes de renovar una membresía.
            </p>

            <Link
              href="/planes"
              className="mt-4 inline-block font-bold text-yellow-900 underline"
            >
              Ir a Planes
            </Link>

          </div>

        </div>

      </main>
    );
  }


  const hoy =
    obtenerFechaChile();


  // ============================================
  // MEMBRESÍAS NO CANCELADAS
  // ============================================

  const membresias =
    (
      cliente.membresias ??
      []
    )
      .filter(
        (
          membresia: Membresia
        ) =>
          membresia.estado !==
          "cancelada"
      )
      .sort(
        (
          a: Membresia,
          b: Membresia
        ) =>
          b.fecha_vencimiento.localeCompare(
            a.fecha_vencimiento
          )
      );


  const ultimaMembresia =
    membresias[0] ??
    null;


  // ============================================
  // FECHA SUGERIDA
  //
  // Si todavía tiene membresía:
  // día siguiente al vencimiento.
  //
  // Si está vencida:
  // hoy.
  // ============================================

  let fechaInicioInicial =
    hoy;


  if (
    ultimaMembresia &&
    ultimaMembresia.fecha_vencimiento >=
      hoy
  ) {

    fechaInicioInicial =
      sumarDias(
        ultimaMembresia.fecha_vencimiento,
        1
      );

  }


  // ============================================
  // PLAN SUGERIDO
  // ============================================

  const planAnteriorId =
    obtenerPlanId(
      ultimaMembresia?.plan ??
        null
    );


  const planAnteriorSigueActivo =
    planes.some(
      (plan) =>
        plan.id ===
        planAnteriorId
    );


  const planInicial =
    planAnteriorSigueActivo
      ? planAnteriorId
      : planes[0].id;


  // ============================================
  // INTERFAZ
  // ============================================

  return (

    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-3xl">


        <div className="mb-6">

          <Link
            href={`/clientes/${clienteId}`}
            className="text-sm font-semibold text-gray-500 transition hover:text-gray-900"
          >
            ← Volver al cliente
          </Link>


          <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>


          <h1 className="mt-2 text-3xl font-bold">
            Renovar membresía
          </h1>


          <p className="mt-2 text-gray-500">

            {cliente.nombre}{" "}
            {cliente.apellido ??
              ""}

          </p>

        </div>


        {ultimaMembresia && (

          <div className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">

            <p className="text-sm font-medium text-gray-500">
              Última membresía
            </p>

            <p className="mt-1 font-bold text-gray-900">
              {obtenerNombrePlan(
                ultimaMembresia.plan
              )}
            </p>

            <p className="mt-2 text-sm text-gray-600">

              Término:{" "}

              <span className="font-semibold">
                {formatearFecha(
                  ultimaMembresia.fecha_vencimiento
                )}
              </span>

            </p>

          </div>

        )}


        {parametros.error && (

          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">

            ⚠ {parametros.error}

          </div>

        )}


        <div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">

          <RenovarForm
            clienteId={
              clienteId
            }

            planes={
              planes
            }

            planInicial={
              planInicial
            }

            fechaInicioInicial={
              fechaInicioInicial
            }

            fechaPagoInicial={
              hoy
            }
          />

        </div>

      </div>

    </main>
  );
}


// ============================================
// PLAN
// ============================================

function obtenerPlanId(
  plan: PlanRelacion
) {

  if (!plan) {
    return null;
  }


  if (
    Array.isArray(plan)
  ) {
    return (
      plan[0]?.id ??
      null
    );
  }


  return (
    plan.id ??
    null
  );
}


function obtenerNombrePlan(
  plan: PlanRelacion
) {

  if (!plan) {
    return "—";
  }


  if (
    Array.isArray(plan)
  ) {
    return (
      plan[0]?.nombre ??
      "—"
    );
  }


  return (
    plan.nombre ??
    "—"
  );
}


// ============================================
// FECHA CHILE
// ============================================

function obtenerFechaChile() {

  const partes =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "America/Santiago",

        year:
          "numeric",

        month:
          "2-digit",

        day:
          "2-digit",
      }
    ).formatToParts(
      new Date()
    );


  const anio =
    partes.find(
      (parte) =>
        parte.type ===
        "year"
    )?.value;


  const mes =
    partes.find(
      (parte) =>
        parte.type ===
        "month"
    )?.value;


  const dia =
    partes.find(
      (parte) =>
        parte.type ===
        "day"
    )?.value;


  return `${anio}-${mes}-${dia}`;
}


// ============================================
// SUMAR DÍAS
// ============================================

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


// ============================================
// FORMATEAR FECHA
// ============================================

function formatearFecha(
  fecha: string
) {

  const [
    anio,
    mes,
    dia,
  ] =
    fecha
      .split("-")
      .map(Number);


  return `${String(
    dia
  ).padStart(
    2,
    "0"
  )}-${String(
    mes
  ).padStart(
    2,
    "0"
  )}-${anio}`;
}