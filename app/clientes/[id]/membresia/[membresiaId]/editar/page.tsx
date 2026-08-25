import Link from "next/link";

import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { actualizarMembresia } from "./actions";
export const instant = false;

type PageProps = {
  params: Promise<{
    id: string;
    membresiaId: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};


export default async function EditarMembresiaPage({
  params,
  searchParams,
}: PageProps) {
  const supabase =
    await createClient();

  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const {
    id,
    membresiaId,
  } = await params;

  const parametros =
    await searchParams;


  // CLIENTE
  const {
    data: cliente,
  } = await supabase
    .from("clientes")
    .select(`
      id,
      nombre,
      apellido
    `)
    .eq("id", id)
    .single();

  if (!cliente) {
    notFound();
  }


  // MEMBRESÍA
  const {
    data: membresia,
    error: membresiaError,
  } = await supabase
    .from("membresias")
    .select(`
      id,
      plan_id,
      fecha_inicio,
      fecha_vencimiento,
      precio_acordado,
      estado
    `)
    .eq(
      "id",
      membresiaId
    )
    .eq(
      "cliente_id",
      cliente.id
    )
    .single();

  if (
    membresiaError ||
    !membresia
  ) {
    notFound();
  }


  // PLANES
  const {
    data: planes,
  } = await supabase
    .from("planes")
    .select(`
      id,
      nombre,
      precio,
      duracion_dias,
      activo
    `)
    .order(
      "nombre",
      {
        ascending: true,
      }
    );


  const actualizar =
    actualizarMembresia.bind(
      null,
      cliente.id,
      membresia.id
    );


  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";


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
            Editar membresía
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


        <form
          action={actualizar}
          className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
        >

          <div className="grid gap-6 md:grid-cols-2">


            {/* PLAN */}
            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-semibold">
                Plan *
              </label>

              <select
                name="plan_id"
                required
                defaultValue={
                  String(
                    membresia.plan_id
                  )
                }
                className={
                  inputClass
                }
              >
                {(planes ?? []).map(
                  (plan) => (
                    <option
                      key={plan.id}
                      value={plan.id}
                    >
                      {plan.nombre}
                      {!plan.activo
                        ? " (Inactivo)"
                        : ""}
                    </option>
                  )
                )}
              </select>

            </div>


            {/* INICIO */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Inicio *
              </label>

              <input
                name="fecha_inicio"
                type="date"
                required
                defaultValue={
                  membresia.fecha_inicio
                }
                className={
                  inputClass
                }
              />

            </div>


            {/* TÉRMINO */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Término *
              </label>

              <input
                name="fecha_vencimiento"
                type="date"
                required
                defaultValue={
                  membresia.fecha_vencimiento
                }
                className={
                  inputClass
                }
              />

            </div>


            {/* PRECIO */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Precio acordado *
              </label>

              <input
                name="precio_acordado"
                type="number"
                min="0"
                step="1"
                required
                defaultValue={
                  Number(
                    membresia.precio_acordado
                  )
                }
                className={
                  inputClass
                }
              />

            </div>


            {/* ESTADO */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Estado *
              </label>

              <select
                name="estado"
                required
                defaultValue={
                  membresia.estado
                }
                className={
                  inputClass
                }
              >

                <option value="activa">
                  Activa
                </option>

                <option value="vencida">
                  Vencida
                </option>

                <option value="congelada">
                  Congelada
                </option>

                <option value="cancelada">
                  Cancelada
                </option>

              </select>

            </div>

          </div>


          <div className="mt-8 flex justify-end gap-3">

            <Link
              href={`/clientes/${cliente.id}`}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold hover:bg-gray-100"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700"
            >
              Guardar cambios
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}