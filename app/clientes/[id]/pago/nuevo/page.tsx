import Link from "next/link";
import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import PagoForm from "./pago-form";
export const instant = false;

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NuevoPagoPage({
  params,
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { id } = await params;
  const parametros = await searchParams;

  // CLIENTE
  const {
    data: cliente,
    error: clienteError,
  } = await supabase
    .from("clientes")
    .select(`
      id,
      nombre,
      apellido
    `)
    .eq("id", id)
    .single();

  if (clienteError || !cliente) {
    notFound();
  }

  // MEMBRESÍAS DEL CLIENTE
  const {
    data: membresias,
    error: membresiasError,
  } = await supabase
    .from("membresias")
    .select(`
      id,
      fecha_inicio,
      fecha_vencimiento,
      precio_acordado,
      estado,
      plan:planes (
        nombre
      )
    `)
    .eq("cliente_id", cliente.id)
    .neq("estado", "cancelada")
    .order("fecha_inicio", {
      ascending: false,
    });

  const membresiasFormulario =
    (membresias ?? []).map((membresia) => ({
      id: membresia.id,

      plan_nombre: obtenerNombrePlan(
        membresia.plan
      ),

      fecha_inicio:
        membresia.fecha_inicio,

      fecha_vencimiento:
        membresia.fecha_vencimiento,

      precio_acordado: Number(
        membresia.precio_acordado
      ),
    }));

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">
      <div className="mx-auto max-w-3xl">

        <Link
          href={`/clientes/${cliente.id}`}
          className="text-sm font-semibold text-gray-600 transition hover:text-gray-900"
        >
          ← Volver a la ficha
        </Link>

        <div className="mb-8 mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Registrar pago
          </h1>

          <p className="mt-1 text-gray-500">
            {cliente.nombre}{" "}
            {cliente.apellido ?? ""}
          </p>
        </div>

        {parametros.error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            ⚠ {parametros.error}
          </div>
        )}

        {membresiasError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
            {membresiasError.message}
          </div>
        ) : membresiasFormulario.length === 0 ? (
          <div className="rounded-xl border border-gray-300 bg-white p-8 text-center shadow-sm">

            <p className="font-bold text-gray-900">
              Este cliente no tiene membresías.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Primero debes crear una membresía antes de registrar un pago.
            </p>

            <Link
              href={`/clientes/${cliente.id}/membresia/nueva`}
              className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white transition hover:bg-gray-700"
            >
              Crear membresía
            </Link>

          </div>
        ) : (
          <PagoForm
            clienteId={cliente.id}
            membresias={membresiasFormulario}
            fechaInicial={obtenerFechaChile()}
          />
        )}

      </div>
    </main>
  );
}

function obtenerNombrePlan(
  plan:
    | { nombre?: string }
    | { nombre?: string }[]
    | null
) {
  if (!plan) {
    return "Plan";
  }

  if (Array.isArray(plan)) {
    return plan[0]?.nombre ?? "Plan";
  }

  return plan.nombre ?? "Plan";
}

function obtenerFechaChile() {
  const partes =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }
    ).formatToParts(new Date());

  const anio =
    partes.find(
      (parte) =>
        parte.type === "year"
    )?.value;

  const mes =
    partes.find(
      (parte) =>
        parte.type === "month"
    )?.value;

  const dia =
    partes.find(
      (parte) =>
        parte.type === "day"
    )?.value;

  return `${anio}-${mes}-${dia}`;
}