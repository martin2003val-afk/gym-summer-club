import Link from "next/link";
import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import MembresiaForm from "./membresia-form";
export const instant = false;

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NuevaMembresiaPage({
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

  const parametros =
    await searchParams;

  const {
    data: cliente,
    error: clienteError,
  } = await supabase
    .from("clientes")
    .select(
      "id, nombre, apellido"
    )
    .eq("id", id)
    .single();

  if (
    clienteError ||
    !cliente
  ) {
    notFound();
  }

  const {
    data: planes,
    error: planesError,
  } = await supabase
    .from("planes")
    .select(
      `
      id,
      nombre,
      duracion_dias,
      precio,
      frecuencia_semanal
      `
    )
    .eq("activo", true)
    .order("nombre", {
      ascending: true,
    });

  const fechaInicial =
    obtenerFechaChile();

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-3xl">

        <Link
          href={`/clientes/${cliente.id}`}
          className="text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          ← Volver a la ficha
        </Link>

        <div className="mb-8 mt-6">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Nueva membresía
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

        {planesError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {planesError.message}
          </div>
        ) : !planes ||
          planes.length === 0 ? (

          <div className="rounded-xl border bg-white p-8 text-center">

            <p className="font-bold">
              No hay planes activos
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Debes crear o activar un plan antes
              de asignar una membresía.
            </p>

            <Link
              href="/planes/nuevo"
              className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white"
            >
              Crear plan
            </Link>

          </div>

        ) : (

          <MembresiaForm
            clienteId={cliente.id}
            planes={planes}
            fechaInicial={fechaInicial}
          />

        )}

      </div>

    </main>
  );
}

function obtenerFechaChile() {
  const partes =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }
    ).formatToParts(
      new Date()
    );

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