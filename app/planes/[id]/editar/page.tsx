import Link from "next/link";
import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { actualizarPlan } from "./actions";
export const instant = false

type PageProps = {

  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;

};


export default async function EditarPlanPage({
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


  const { data: plan } = await supabase
    .from("planes")
    .select("*")
    .eq("id", id)
    .single();


  if (!plan) {
    notFound();
  }


  const actualizar =
    actualizarPlan.bind(
      null,
      Number(id)
    );


  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";


  return (

    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-3xl">


        {/* VOLVER */}

        <Link
          href="/planes"
          className="text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          ← Volver a planes
        </Link>


        {/* TÍTULO */}

        <div className="mb-8 mt-6">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Editar plan
          </h1>

          <p className="mt-1 text-gray-500">
            Modifica la configuración del plan.
          </p>

        </div>


        {/* ERROR */}

        {parametros.error && (

          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">

            {parametros.error}

          </div>

        )}


        {/* FORMULARIO */}

        <form
          action={actualizar}
          className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
        >

          <div className="grid gap-6 md:grid-cols-2">


            {/* NOMBRE */}

            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-semibold">
                Nombre *
              </label>

              <input
                name="nombre"
                required
                defaultValue={plan.nombre}
                className={inputClass}
              />

            </div>


            {/* DURACIÓN */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Duración en días *
              </label>

              <input
                name="duracion_dias"
                type="number"
                min="1"
                required
                defaultValue={
                  plan.duracion_dias
                }
                className={inputClass}
              />

            </div>


            {/* PRECIO */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Precio *
              </label>

              <input
                name="precio"
                type="number"
                min="0"
                required
                defaultValue={
                  Number(plan.precio)
                }
                className={inputClass}
              />

            </div>


            {/* FRECUENCIA */}

            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-semibold">
                Frecuencia semanal
              </label>

              <input
                name="frecuencia_semanal"
                type="number"
                min="1"
                max="7"
                defaultValue={
                  plan.frecuencia_semanal ??
                  ""
                }
                className={inputClass}
                placeholder="Vacío = acceso libre"
              />

            </div>

          </div>


          {/* DESCRIPCIÓN */}

          <div className="mt-6">

            <label className="mb-2 block text-sm font-semibold">
              Descripción
            </label>

            <textarea
              name="descripcion"
              rows={4}
              defaultValue={
                plan.descripcion ?? ""
              }
              className={inputClass}
            />

          </div>


          {/* BOTONES */}

          <div className="mt-8 flex justify-end gap-3">

            <Link
              href="/planes"
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold hover:bg-gray-100"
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