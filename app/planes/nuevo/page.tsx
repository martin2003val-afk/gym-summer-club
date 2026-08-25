import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { crearPlan } from "./actions";
export const instant = false

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NuevoPlanPage({
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const params = await searchParams;

  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">
      <div className="mx-auto max-w-3xl">

        {/* ENCABEZADO */}
        <div className="mb-8">

          <Link
            href="/planes"
            className="text-sm font-semibold text-gray-600 hover:text-gray-900"
          >
            ← Volver a planes
          </Link>

          <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Nuevo plan
          </h1>

          <p className="mt-1 text-gray-500">
            Crea un nuevo plan de membresía.
          </p>

        </div>

        {/* ERROR */}
        {params.error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {params.error}
          </div>
        )}

        {/* FORMULARIO */}
        <form
          action={crearPlan}
          className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
        >

          <div className="grid gap-6 md:grid-cols-2">

            {/* NOMBRE */}
            <div className="md:col-span-2">

              <label
                htmlFor="nombre"
                className="mb-2 block text-sm font-semibold"
              >
                Nombre del plan *
              </label>

              <input
                id="nombre"
                name="nombre"
                type="text"
                required
                className={inputClass}
                placeholder="Ej: 3 veces por semana"
              />

            </div>

            {/* DURACIÓN */}
            <div>

              <label
                htmlFor="duracion_dias"
                className="mb-2 block text-sm font-semibold"
              >
                Duración en días *
              </label>

              <input
                id="duracion_dias"
                name="duracion_dias"
                type="number"
                min="1"
                required
                defaultValue="30"
                className={inputClass}
              />

            </div>

            {/* PRECIO */}
            <div>

              <label
                htmlFor="precio"
                className="mb-2 block text-sm font-semibold"
              >
                Precio *
              </label>

              <input
                id="precio"
                name="precio"
                type="number"
                min="0"
                required
                className={inputClass}
                placeholder="30000"
              />

              <p className="mt-1 text-xs text-gray-500">
                Ingresa el monto sin puntos.
              </p>

            </div>

            {/* FRECUENCIA */}
            <div className="md:col-span-2">

              <label
                htmlFor="frecuencia_semanal"
                className="mb-2 block text-sm font-semibold"
              >
                Frecuencia semanal{" "}
                <span className="font-normal text-gray-500">
                  (opcional)
                </span>
              </label>

              <input
                id="frecuencia_semanal"
                name="frecuencia_semanal"
                type="number"
                min="1"
                max="7"
                className={inputClass}
                placeholder="Ej: 3"
              />

              <p className="mt-1 text-xs text-gray-500">
                Déjalo vacío si el plan tiene acceso libre.
              </p>

            </div>

          </div>

          {/* DESCRIPCIÓN */}
          <div className="mt-6">

            <label
              htmlFor="descripcion"
              className="mb-2 block text-sm font-semibold"
            >
              Descripción{" "}
              <span className="font-normal text-gray-500">
                (opcional)
              </span>
            </label>

            <textarea
              id="descripcion"
              name="descripcion"
              rows={4}
              className={inputClass}
              placeholder="Información adicional sobre el plan..."
            />

          </div>

          {/* BOTONES */}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <Link
              href="/planes"
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-100"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
            >
              Guardar plan
            </button>

          </div>

        </form>

      </div>
    </main>
  );
}