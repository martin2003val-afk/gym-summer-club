import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PlanActions from "./plan-actions";

type PageProps = {
  searchParams: Promise<{
    mensaje?: string;
    error?: string;
  }>;
};

export default async function PlanesPage({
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

  const { data: planes, error } = await supabase
    .from("planes")
    .select(
      `
      id,
      nombre,
      descripcion,
      duracion_dias,
      precio,
      frecuencia_semanal,
      activo
      `
    )
    .order("nombre", {
      ascending: true,
    });

  if (error) {
    return (
      <main className="min-h-screen bg-gray-100 p-8 text-gray-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-2xl font-bold text-red-600">
            Error al cargar planes
          </h1>

          <p className="mt-4">
            {error.message}
          </p>
        </div>
      </main>
    );
  }

  const planesActivos =
    planes?.filter((plan) => plan.activo).length ??
    0;

  const planesInactivos =
    planes?.filter((plan) => !plan.activo).length ??
    0;

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-7xl">

        {/* VOLVER */}

        <div className="mb-6">

          <Link
            href="/clientes"
            className="text-sm font-semibold text-gray-600 hover:text-gray-900"
          >
            ← Volver a clientes
          </Link>

        </div>


        {/* ENCABEZADO */}

        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">

          <div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
              GYM SUMMER CLUB
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Planes
            </h1>

            <p className="mt-1 text-gray-500">
              Configuración de planes de membresía.
            </p>

          </div>

          <Link
            href="/planes/nuevo"
            className="rounded-lg bg-gray-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-gray-700"
          >
            + Nuevo plan
          </Link>

        </div>


        {/* MENSAJE */}

        {params.mensaje && (

          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 font-medium text-green-700">
            ✓ {params.mensaje}
          </div>

        )}


        {/* ERROR */}

        {params.error && (

          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            ⚠ {params.error}
          </div>

        )}


        {/* RESUMEN */}

        <div className="mb-6 grid gap-4 md:grid-cols-3">

          <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Planes registrados
            </p>

            <p className="mt-1 text-3xl font-bold">
              {planes?.length ?? 0}
            </p>

          </div>


          <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Planes activos
            </p>

            <p className="mt-1 text-3xl font-bold text-green-700">
              {planesActivos}
            </p>

          </div>


          <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Planes inactivos
            </p>

            <p className="mt-1 text-3xl font-bold text-gray-600">
              {planesInactivos}
            </p>

          </div>

        </div>


        {/* TABLA */}

        <div className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">

          <div className="border-b border-gray-300 px-6 py-4">

            <h2 className="font-bold">
              Planes disponibles
            </h2>

          </div>


          {!planes || planes.length === 0 ? (

            <div className="p-12 text-center">

              <p className="font-semibold text-gray-700">
                No hay planes registrados.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-gray-600">

                  <tr>

                    <th className="px-6 py-3">
                      Plan
                    </th>

                    <th className="px-6 py-3">
                      Duración
                    </th>

                    <th className="px-6 py-3">
                      Frecuencia
                    </th>

                    <th className="px-6 py-3">
                      Precio
                    </th>

                    <th className="px-6 py-3">
                      Estado
                    </th>

                    <th className="px-6 py-3">
                      Acciones
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-200">

                  {planes.map((plan) => (

                    <tr
                      key={plan.id}
                      className="hover:bg-gray-50"
                    >

                      {/* PLAN */}

                      <td className="px-6 py-4">

                        <p className="font-semibold">
                          {plan.nombre}
                        </p>

                        {plan.descripcion && (

                          <p className="mt-1 max-w-xs text-xs text-gray-500">
                            {plan.descripcion}
                          </p>

                        )}

                      </td>


                      {/* DURACIÓN */}

                      <td className="px-6 py-4">
                        {plan.duracion_dias} días
                      </td>


                      {/* FRECUENCIA */}

                      <td className="px-6 py-4">

                        {plan.frecuencia_semanal
                          ? `${plan.frecuencia_semanal} veces/semana`
                          : "Libre"}

                      </td>


                      {/* PRECIO */}

                      <td className="px-6 py-4 font-semibold">

                        {formatearPrecio(
                          plan.precio
                        )}

                      </td>


                      {/* ESTADO */}

                      <td className="px-6 py-4">

                        {plan.activo ? (

                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                            ● Activo
                          </span>

                        ) : (

                          <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-bold text-gray-600">
                            ● Inactivo
                          </span>

                        )}

                      </td>


                      {/* ACCIONES */}

                      <td className="px-6 py-4">

                        <PlanActions
                          planId={plan.id}
                          activo={plan.activo}
                        />

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </main>
  );
}


function formatearPrecio(
  valor: number | string
) {

  return new Intl.NumberFormat(
    "es-CL",
    {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }
  ).format(Number(valor));

}