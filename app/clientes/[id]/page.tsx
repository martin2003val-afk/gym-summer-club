import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClienteActions from "./cliente-actions";
import PagoActions from "./pago/pago-actions";
import MembresiaActions from "./membresia/membresia-actions";

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
  mensaje?: string;
  error?: string;
}>;
};

export default async function ClienteDetallePage({
  params,
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  // Verificar sesión
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { id } = await params;
  const parametros = await searchParams;

  // Buscar cliente + sus membresías + plan asociado
  const { data: cliente, error } = await supabase
    .from("clientes")
    .select(`
      id,
      nombre,
      apellido,
      rut,
      telefono,
      email,
      fecha_nacimiento,
      fecha_registro,
      estado,
      observaciones,
      membresias (
        id,
        fecha_inicio,
        fecha_vencimiento,
        precio_acordado,
        estado,
        plan:planes (
          nombre
        )
      ),
      pagos (
  id,
  membresia_id,
  monto,
  fecha_pago,
  metodo_pago,
  numero_comprobante,
  observaciones
)
    `)
    .eq("id", id)
    .single();

  if (error || !cliente) {
    notFound();
  }

  // Fecha actual de Chile
  const hoy = obtenerFechaChile();

  // Ordenar membresías desde la más reciente
  const membresias =
    cliente.membresias
      ?.filter(
        (membresia) =>
          membresia.estado !== "cancelada"
      )
      .sort((a, b) =>
        b.fecha_inicio.localeCompare(a.fecha_inicio)
      ) ?? [];

  // Buscar membresía vigente
  const membresiaActual =
    membresias.find(
      (membresia) =>
        membresia.fecha_inicio <= hoy &&
        membresia.fecha_vencimiento >= hoy
    ) ?? null;
    const pagos =
  cliente.pagos
    ?.sort((a, b) =>
      b.fecha_pago.localeCompare(
        a.fecha_pago
      )
    ) ?? [];

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* VOLVER */}
        <div className="mb-6">
          <Link
            href="/clientes"
            className="text-sm font-semibold text-gray-600 transition hover:text-gray-900"
          >
            ← Volver a clientes
          </Link>
        </div>

        {/* MENSAJE DE ÉXITO */}
{parametros.mensaje && (
  <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 font-medium text-green-700">
    ✓ {parametros.mensaje}
  </div>
)}

{/* MENSAJE DE ERROR */}
{parametros.error && (
  <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">
    ⚠ {parametros.error}
  </div>
)}

        {/* ENCABEZADO */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
              GYM SUMMER CLUB
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              {cliente.nombre} {cliente.apellido ?? ""}
            </h1>

            <p className="mt-1 text-gray-500">
              Ficha del cliente
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">

  {cliente.estado === "activo" ? (
    <span className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
      ● Activo
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-gray-200 px-4 py-2 text-sm font-bold text-gray-700">
      ● Inactivo
    </span>
  )}

  <ClienteActions
    clienteId={cliente.id}
    estado={cliente.estado}
  />

</div>
        </div>

        {/* INFORMACIÓN PERSONAL */}
        <div className="mb-6">
  <div className="mb-6 flex items-center justify-between">
  <h2 className="text-xl font-bold">
    Información personal
  </h2>

        
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Dato
              titulo="Nombre"
              valor={`${cliente.nombre} ${cliente.apellido ?? ""}`}
            />

            <Dato
              titulo="RUT"
              valor={cliente.rut}
            />

            <Dato
              titulo="Teléfono"
              valor={cliente.telefono}
            />

            <Dato
              titulo="Email"
              valor={cliente.email}
            />

            <Dato
              titulo="Fecha de nacimiento"
              valor={
                cliente.fecha_nacimiento
                  ? formatearFecha(cliente.fecha_nacimiento)
                  : null
              }
            />

            <Dato
              titulo="Socio desde"
              valor={
                cliente.fecha_registro
                  ? formatearFecha(cliente.fecha_registro)
                  : null
              }
            />
          </div>

          {cliente.observaciones && (
            <div className="mt-8 border-t border-gray-200 pt-6">
              <p className="text-sm font-semibold text-gray-500">
                Observaciones
              </p>

              <p className="mt-2 whitespace-pre-wrap text-gray-800">
                {cliente.observaciones}
              </p>
            </div>
          )}
        </div>

        {/* MEMBRESÍA */}
        <div className="mb-6 rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold">
                Membresía
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Plan y vigencia actual del cliente.
              </p>
            </div>

            <Link
              href={`/clientes/${cliente.id}/membresia/nueva`}
              className="rounded-lg bg-gray-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-gray-700"
            >
              + Nueva membresía
            </Link>
          </div>

          {membresiaActual ? (
            <div className="mt-6 grid gap-4 rounded-xl border border-green-200 bg-green-50 p-5 md:grid-cols-4">
              <Dato
                titulo="Plan"
                valor={obtenerNombrePlan(
                  membresiaActual.plan
                )}
              />

              <Dato
                titulo="Inicio"
                valor={formatearFecha(
                  membresiaActual.fecha_inicio
                )}
              />

              <Dato
                titulo="Término"
                valor={formatearFecha(
                  membresiaActual.fecha_vencimiento
                )}
              />

              <Dato
                titulo="Precio"
                valor={formatearPrecio(
                  membresiaActual.precio_acordado
                )}
              />
            </div>
          ) : (
            <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-8 text-center">
              <p className="font-semibold text-gray-700">
                Sin membresía vigente
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Puedes asignar una nueva membresía desde el botón superior.
              </p>
            </div>
          )}
        </div>

        {/* HISTORIAL DE MEMBRESÍAS */}
        <div className="mb-6 rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">
            Historial de membresías
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Membresías registradas para este cliente.
          </p>

          {membresias.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-8 text-center">
              <p className="font-semibold text-gray-700">
                Sin historial de membresías
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3">
                      Plan
                    </th>

                    <th className="px-4 py-3">
                      Inicio
                    </th>

                    <th className="px-4 py-3">
                      Término
                    </th>

                    <th className="px-4 py-3">
                      Precio
                    </th>

                    <th className="px-4 py-3">
                      Estado
                    </th>

<th className="px-4 py-3">
  Acciones
</th>

                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {membresias.map((membresia) => (
                    <tr key={membresia.id}>
                      <td className="px-4 py-4 font-semibold">
                        {obtenerNombrePlan(
                          membresia.plan
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {formatearFecha(
                          membresia.fecha_inicio
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {formatearFecha(
                          membresia.fecha_vencimiento
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {formatearPrecio(
                          membresia.precio_acordado
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {obtenerEstadoMembresia(
                          membresia.fecha_inicio,
                          membresia.fecha_vencimiento,
                          membresia.estado,
                          hoy
                        )}
                      </td>

<td className="px-4 py-4">
  <MembresiaActions
    clienteId={cliente.id}
    membresiaId={membresia.id}
    nombrePlan={obtenerNombrePlan(
      membresia.plan
    )}
  />
</td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

       {/* HISTORIAL DE PAGOS */}
<div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm">

  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

    <div>
      <h2 className="text-xl font-bold">
        Historial de pagos
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Pagos registrados para este cliente.
      </p>
    </div>

    <Link
      href={`/clientes/${cliente.id}/pago/nuevo`}
      className="rounded-lg bg-gray-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-gray-700"
    >
      + Registrar pago
    </Link>

  </div>


  {pagos.length === 0 ? (

    <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-8 text-center">

      <p className="font-semibold text-gray-700">
        Sin pagos registrados
      </p>

      <p className="mt-1 text-sm text-gray-500">
        Registra el primer pago de este cliente.
      </p>

    </div>

  ) : (

    <div className="mt-6 overflow-x-auto">

      <table className="w-full text-left text-sm">

        <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">

          <tr>

            <th className="px-4 py-3">
              Fecha
            </th>

            <th className="px-4 py-3">
              Monto
            </th>

            <th className="px-4 py-3">
              Medio de pago
            </th>

            <th className="px-4 py-3">
              Comprobante
            </th>

<th className="px-4 py-3">
  Acciones
</th>

          </tr>

        </thead>


        <tbody className="divide-y divide-gray-200">

          {pagos.map((pago) => (

            <tr
              key={pago.id}
              className="hover:bg-gray-50"
            >

              <td className="px-4 py-4">
                {formatearFecha(
                  pago.fecha_pago
                )}
              </td>


              <td className="px-4 py-4 font-bold">
                {formatearPrecio(
                  pago.monto
                )}
              </td>


              <td className="px-4 py-4 capitalize">
                {pago.metodo_pago}
              </td>


              <td className="px-4 py-4">
                {pago.numero_comprobante || "—"}
              </td>

<td className="px-4 py-4">

  <PagoActions
    clienteId={cliente.id}
    pagoId={pago.id}
    monto={pago.monto}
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


// Mostrar campo de información
function Dato({
  titulo,
  valor,
}: {
  titulo: string;
  valor: string | null | undefined;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-500">
        {titulo}
      </p>

      <p className="mt-1 font-medium text-gray-900">
        {valor || "—"}
      </p>
    </div>
  );
}


// Fecha actual en Chile
function obtenerFechaChile() {
  const partes = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "America/Santiago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(new Date());

  const anio = partes.find(
    (parte) => parte.type === "year"
  )?.value;

  const mes = partes.find(
    (parte) => parte.type === "month"
  )?.value;

  const dia = partes.find(
    (parte) => parte.type === "day"
  )?.value;

  return `${anio}-${mes}-${dia}`;
}


// Mostrar fecha como DD-MM-AAAA
function formatearFecha(fecha: string) {
  const [anio, mes, dia] = fecha
    .split("-")
    .map(Number);

  return `${String(dia).padStart(
    2,
    "0"
  )}-${String(mes).padStart(
    2,
    "0"
  )}-${anio}`;
}


// Mostrar CLP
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


// Obtener nombre del plan
function obtenerNombrePlan(
  plan:
    | { nombre?: string }
    | { nombre?: string }[]
    | null
) {
  if (!plan) {
    return "—";
  }

  if (Array.isArray(plan)) {
    return plan[0]?.nombre ?? "—";
  }

  return plan.nombre ?? "—";
}


// Estado visual de membresía
function obtenerEstadoMembresia(
  inicio: string,
  termino: string,
  estado: string,
  hoy: string
) {
  if (estado === "cancelada") {
    return "Cancelada";
  }

  if (estado === "congelada") {
    return "Congelada";
  }

  if (inicio > hoy) {
    return "Próxima";
  }

  if (termino < hoy) {
    return "Vencida";
  }

  return "Vigente";
}