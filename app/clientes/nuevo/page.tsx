import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { crearCliente } from "./actions";
export const instant = false;

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NuevoClientePage({
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  // Verificar que exista una sesión iniciada
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const params = await searchParams;

  // Estilo común para todos los campos
  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">
      <div className="mx-auto max-w-3xl">

        {/* ENCABEZADO */}
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Nuevo cliente
          </h1>

          <p className="mt-1 text-gray-600">
            Registra un nuevo socio en el gimnasio.
          </p>
        </div>

        {/* MENSAJE DE ERROR */}
        {params.error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {params.error}
          </div>
        )}

        {/* FORMULARIO */}
        <form
          action={crearCliente}
          className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-6 md:grid-cols-2">

            {/* NOMBRE */}
            <div>
              <label
                htmlFor="nombre"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                Nombre *
              </label>

              <input
                id="nombre"
                name="nombre"
                type="text"
                required
                className={inputClass}
                placeholder="Ej: Juan"
              />
            </div>

            {/* APELLIDO */}
            <div>
              <label
                htmlFor="apellido"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                Apellido
              </label>

              <input
                id="apellido"
                name="apellido"
                type="text"
                className={inputClass}
                placeholder="Ej: Pérez"
              />
            </div>

            {/* RUT */}
            <div>
              <label
                htmlFor="rut"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                RUT
              </label>

              <input
                id="rut"
                name="rut"
                type="text"
                className={inputClass}
                placeholder="12.345.678-9"
              />
            </div>

            {/* TELÉFONO */}
            <div>
              <label
                htmlFor="telefono"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                Teléfono
              </label>

              <input
                id="telefono"
                name="telefono"
                type="tel"
                className={inputClass}
                placeholder="+56 9 1234 5678"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                Email{" "}
                <span className="font-normal text-gray-500">
                  (opcional)
                </span>
              </label>

              <input
                id="email"
                name="email"
                type="email"
                className={inputClass}
                placeholder="cliente@email.com"
              />

              <p className="mt-1 text-xs text-gray-500">
                Puedes dejar este campo vacío.
              </p>
            </div>

            {/* FECHA DE NACIMIENTO */}
            <div>
              <label
                htmlFor="fecha_nacimiento"
                className="mb-2 block text-sm font-semibold text-gray-900"
              >
                Fecha de nacimiento
              </label>

              <input
                id="fecha_nacimiento"
                name="fecha_nacimiento"
                type="date"
                className={inputClass}
              />
            </div>
          </div>

          {/* OBSERVACIONES */}
          <div className="mt-6">
            <label
              htmlFor="observaciones"
              className="mb-2 block text-sm font-semibold text-gray-900"
            >
              Observaciones
            </label>

            <textarea
              id="observaciones"
              name="observaciones"
              rows={4}
              className={inputClass}
              placeholder="Información adicional del cliente..."
            />
          </div>

          {/* BOTONES */}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/clientes"
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-100"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
            >
              Guardar cliente
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}