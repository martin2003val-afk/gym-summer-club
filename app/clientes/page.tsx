import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";


// ======================================================
// TIPOS
// ======================================================

type Pago = {
  id: number;
  monto: number | string;
  fecha_pago: string;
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
  precio_acordado: number | string;
  estado: string;
  plan: PlanRelacion;
  pagos?: Pago[] | null;
};

type Cliente = {
  id: number;
  nombre: string;
  apellido: string | null;
  telefono: string | null;
  estado: string;
  membresias?: Membresia[] | null;
};

type PlanCatalogo = {
  id: number;
  nombre: string;
  activo: boolean;
};

type FiltroClientes =
  | "todos"
  | "sin_membresia"
  | "activas"
  | "por_vencer"
  | "vencidas";

type PageProps = {
  searchParams: Promise<{
    mensaje?: string;
    error?: string;
    filtro?: string;
    plan?: string;
  }>;
};


// ======================================================
// PÁGINA
// ======================================================

export default async function ClientesPage({
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  // AUTENTICACIÓN
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const parametros = await searchParams;

  const filtroActual =
    normalizarFiltro(parametros.filtro);

  const planSolicitado =
    normalizarPlan(parametros.plan);


  // ======================================================
  // CLIENTES + MEMBRESÍAS + PAGOS
  // ======================================================

  const {
    data: clientesData,
    error: clientesError,
  } = await supabase
    .from("clientes")
    .select(`
      id,
      nombre,
      apellido,
      telefono,
      estado,

      membresias (
        id,
        fecha_inicio,
        fecha_vencimiento,
        precio_acordado,
        estado,

        plan:planes (
          id,
          nombre
        ),

        pagos (
          id,
          monto,
          fecha_pago
        )
      )
    `)
    .order("id", {
      ascending: true,
    });


  // ======================================================
  // CATÁLOGO DE PLANES
  // ======================================================

  const {
    data: planesData,
    error: planesError,
  } = await supabase
    .from("planes")
    .select(`
      id,
      nombre,
      activo
    `)
    .order("nombre", {
      ascending: true,
    });


  if (clientesError || planesError) {
    return (
      <main className="min-h-screen bg-gray-100 p-8 text-gray-900">
        <div className="mx-auto max-w-7xl">

          <div className="rounded-xl border border-red-200 bg-red-50 p-6">

            <h1 className="text-xl font-bold text-red-700">
              Error al cargar información
            </h1>

            <p className="mt-2 text-red-600">
              {clientesError?.message ||
                planesError?.message}
            </p>

          </div>

        </div>
      </main>
    );
  }


  const clientes =
    (clientesData ?? []) as Cliente[];

  const planes =
    (planesData ?? []) as PlanCatalogo[];

  const hoy =
    obtenerFechaChile();


  // ======================================================
  // VALIDAR PLAN DE LA URL
  // ======================================================

  const planActual =
    planSolicitado !== "todos" &&
    planes.some(
      (plan) =>
        String(plan.id) ===
        planSolicitado
    )
      ? planSolicitado
      : "todos";


  // ======================================================
  // PREPARAR CLIENTES
  // ======================================================

  const clientesProcesados =
    clientes.map(
      (cliente, index) => {

        const membresia =
          obtenerMembresiaPrincipal(
            cliente.membresias ?? [],
            hoy
          );

        const estadoOperativo =
          obtenerEstadoVisual(
            cliente.estado,
            membresia,
            hoy
          );

        const categoria =
          obtenerCategoriaResumen(
            membresia,
            hoy
          );

        const planInfo =
          obtenerPlanInfo(
            membresia?.plan ?? null
          );

        return {
          cliente,

          // N° visual estable
          numero: index + 1,

          membresia,

          estadoOperativo,

          categoria,

          planId:
            planInfo.id,

          planNombre:
            planInfo.nombre,
        };
      }
    );


  // ======================================================
  // BASE PARA CONTADORES DE ESTADO
  // Si hay plan seleccionado, los indicadores se adaptan.
  // ======================================================

  const baseParaEstados =
    planActual === "todos"
      ? clientesProcesados
      : clientesProcesados.filter(
          (item) =>
            String(item.planId) ===
            planActual
        );


  // ======================================================
  // RESUMEN DE ESTADOS
  // ======================================================

  const resumen = {

    total:
      baseParaEstados.length,

    sinMembresia:
      baseParaEstados.filter(
        (item) =>
          item.categoria ===
          "sin_membresia"
      ).length,

    activas:
      baseParaEstados.filter(
        (item) =>
          item.categoria ===
          "activas"
      ).length,

    porVencer:
      baseParaEstados.filter(
        (item) =>
          item.categoria ===
          "por_vencer"
      ).length,

    vencidas:
      baseParaEstados.filter(
        (item) =>
          item.categoria ===
          "vencidas"
      ).length,
  };


  // ======================================================
  // BASE PARA CONTADORES POR PLAN
  // Si hay estado seleccionado, los planes se adaptan.
  // ======================================================

  const baseParaPlanes =
    filtroActual === "todos"
      ? clientesProcesados
      : clientesProcesados.filter(
          (item) =>
            item.categoria ===
            filtroActual
        );


  const totalConMembresia =
    baseParaPlanes.filter(
      (item) =>
        item.membresia !== null
    ).length;


  const planesResumen =
    planes.map((plan) => {

      const total =
        baseParaPlanes.filter(
          (item) =>
            item.planId === plan.id
        ).length;

      return {
        ...plan,
        total,
      };
    });


  // ======================================================
  // FILTRO FINAL:
  // ESTADO + PLAN
  // ======================================================

  const clientesFiltrados =
    clientesProcesados.filter(
      (item) => {

        const coincideEstado =
          filtroActual === "todos" ||
          item.categoria ===
            filtroActual;

        const coincidePlan =
          planActual === "todos" ||
          String(item.planId) ===
            planActual;

        return (
          coincideEstado &&
          coincidePlan
        );
      }
    );


  // ======================================================
  // INTERFAZ
  // ======================================================

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-7xl">


        {/* =============================================== */}
        {/* ENCABEZADO */}
        {/* =============================================== */}

        <div className="mb-8">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>


          <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-center">

            <div>

              <h1 className="text-3xl font-bold">
                Clientes
              </h1>

              <p className="mt-1 text-gray-500">
                Gestión de socios del gimnasio
              </p>

            </div>


            <div className="flex flex-wrap gap-3">

              <Link
                href="/planes"
                className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-100"
              >
                Planes
              </Link>

              <Link
                href="/clientes/nuevo"
                className="rounded-lg bg-gray-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-gray-700"
              >
                + Nuevo cliente
              </Link>

            </div>

          </div>

        </div>


        {/* =============================================== */}
        {/* MENSAJE */}
        {/* =============================================== */}

        {parametros.mensaje && (

          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 font-medium text-green-700">

            ✓ {parametros.mensaje}

          </div>

        )}


        {/* =============================================== */}
        {/* ERROR */}
        {/* =============================================== */}

        {parametros.error && (

          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">

            ⚠ {parametros.error}

          </div>

        )}


        {/* =============================================== */}
        {/* INDICADORES DE ESTADO */}
        {/* =============================================== */}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

          <ResumenCard
            titulo="Personas totales"
            valor={resumen.total}
            href={generarHref(
              "todos",
              planActual
            )}
            activo={
              filtroActual === "todos"
            }
            tipo="total"
          />


          <ResumenCard
            titulo="Sin membresía"
            valor={
              resumen.sinMembresia
            }
            href={generarHref(
              "sin_membresia",
              planActual
            )}
            activo={
              filtroActual ===
              "sin_membresia"
            }
            tipo="sin_membresia"
          />


          <ResumenCard
            titulo="Activas"
            valor={resumen.activas}
            href={generarHref(
              "activas",
              planActual
            )}
            activo={
              filtroActual ===
              "activas"
            }
            tipo="activas"
          />


          <ResumenCard
            titulo="Por vencer"
            valor={
              resumen.porVencer
            }
            href={generarHref(
              "por_vencer",
              planActual
            )}
            activo={
              filtroActual ===
              "por_vencer"
            }
            tipo="por_vencer"
          />


          <ResumenCard
            titulo="Vencidas"
            valor={resumen.vencidas}
            href={generarHref(
              "vencidas",
              planActual
            )}
            activo={
              filtroActual ===
              "vencidas"
            }
            tipo="vencidas"
          />

        </div>


        {/* =============================================== */}
        {/* PERSONAS POR MEMBRESÍA / PLAN */}
        {/* =============================================== */}

        <div className="mb-6 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">

          <div className="mb-4">

            <h2 className="font-bold text-gray-900">
              Personas por membresía
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Selecciona un plan para filtrar el listado.
            </p>

          </div>


          <div className="flex flex-wrap gap-3">

            {/* TODAS */}

            <PlanFiltro
              nombre="Todas las membresías"
              total={totalConMembresia}
              href={generarHref(
                filtroActual,
                "todos"
              )}
              activo={
                planActual === "todos"
              }
            />


            {/* CADA PLAN */}

            {planesResumen.map(
              (plan) => (

                <PlanFiltro
                  key={plan.id}
                  nombre={
                    plan.activo
                      ? plan.nombre
                      : `${plan.nombre} (inactivo)`
                  }
                  total={plan.total}
                  href={generarHref(
                    filtroActual,
                    String(plan.id)
                  )}
                  activo={
                    planActual ===
                    String(plan.id)
                  }
                />

              )
            )}

          </div>

        </div>


        {/* =============================================== */}
        {/* FILTROS ACTIVOS */}
        {/* =============================================== */}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <div>

            <p className="text-sm text-gray-500">

              Mostrando{" "}

              <span className="font-bold text-gray-900">
                {clientesFiltrados.length}
              </span>

              {" "}de{" "}

              <span className="font-bold text-gray-900">
                {clientesProcesados.length}
              </span>

              {" "}clientes

            </p>


            {(filtroActual !== "todos" ||
              planActual !== "todos") && (

              <p className="mt-1 text-xs text-gray-400">
                Hay filtros aplicados al listado.
              </p>

            )}

          </div>


          {(filtroActual !== "todos" ||
            planActual !== "todos") && (

            <Link
              href="/clientes"
              className="text-sm font-semibold text-gray-700 hover:underline"
            >
              × Quitar todos los filtros
            </Link>

          )}

        </div>


        {/* =============================================== */}
        {/* TABLA */}
        {/* =============================================== */}

        <div className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">


          <div className="border-b border-gray-300 px-6 py-4">

            <h2 className="font-bold">
              Listado de clientes
            </h2>

          </div>


          {clientesFiltrados.length === 0 ? (

            <div className="p-12 text-center">

              <p className="font-semibold text-gray-700">
                No hay clientes que coincidan con estos filtros
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Prueba seleccionando otro estado o membresía.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">


                {/* CABECERA */}

                <thead className="bg-gray-50 text-gray-600">

                  <tr>

                    <th className="px-5 py-3">
                      N°
                    </th>

                    <th className="px-5 py-3">
                      Cliente
                    </th>

                    <th className="px-5 py-3">
                      Membresía
                    </th>

                    <th className="px-5 py-3">
                      Valor
                    </th>

                    <th className="px-5 py-3">
                      Pago
                    </th>

                    <th className="px-5 py-3">
                      Inicio
                    </th>

                    <th className="px-5 py-3">
                      Término
                    </th>

                    <th className="px-5 py-3">
                      Teléfono
                    </th>

                    <th className="px-5 py-3">
                      Estado
                    </th>

                  </tr>

                </thead>


                {/* FILAS */}

                <tbody className="divide-y divide-gray-200">

                  {clientesFiltrados.map(
                    ({
                      cliente,
                      numero,
                      membresia,
                      estadoOperativo,
                    }) => (

                      <tr
                        key={cliente.id}
                        className="transition hover:bg-gray-50"
                      >


                        {/* N° */}

                        <td className="px-5 py-4 font-medium text-gray-500">
                          {numero}
                        </td>


                        {/* CLIENTE */}

                        <td className="px-5 py-4">

                          <Link
                            href={`/clientes/${cliente.id}`}
                            className="font-bold text-gray-900 transition hover:underline"
                          >
                            {cliente.nombre}{" "}
                            {cliente.apellido ?? ""}
                          </Link>

                        </td>


                        {/* MEMBRESÍA */}

                        <td className="px-5 py-4 font-medium text-gray-800">

                          {membresia
                            ? obtenerNombrePlan(
                                membresia.plan
                              )
                            : "Sin membresía"}

                        </td>


                        {/* VALOR */}

                        <td className="px-5 py-4 font-semibold text-gray-900">

                          {membresia
                            ? formatearPrecio(
                                membresia.precio_acordado
                              )
                            : "—"}

                        </td>


                        {/* PAGO */}

                        <td className="px-5 py-4">

                          <PagoBadge
                            membresia={membresia}
                          />

                        </td>


                        {/* INICIO */}

                        <td className="px-5 py-4 text-gray-700">

                          {membresia
                            ? formatearFecha(
                                membresia.fecha_inicio
                              )
                            : "—"}

                        </td>


                        {/* TÉRMINO */}

                        <td className="px-5 py-4 text-gray-700">

                          {membresia
                            ? formatearFecha(
                                membresia.fecha_vencimiento
                              )
                            : "—"}

                        </td>


                        {/* TELÉFONO */}

                        <td className="px-5 py-4 text-gray-700">

                          {cliente.telefono || "—"}

                        </td>


                        {/* ESTADO */}

                        <td className="px-5 py-4">

                          <EstadoBadge
                            estado={
                              estadoOperativo
                            }
                          />

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </main>
  );
}


// ======================================================
// MEMBRESÍA PRINCIPAL
// ======================================================

function obtenerMembresiaPrincipal(
  membresias: Membresia[],
  hoy: string
): Membresia | null {

  if (!membresias.length) {
    return null;
  }


  const validas =
    [...membresias]
      .filter(
        (membresia) =>
          membresia.estado !==
          "cancelada"
      )
      .sort(
        (a, b) =>
          b.fecha_inicio.localeCompare(
            a.fecha_inicio
          )
      );


  if (!validas.length) {
    return null;
  }


  // 1. Vigente
  const vigente =
    validas.find(
      (membresia) =>
        membresia.fecha_inicio <= hoy &&
        membresia.fecha_vencimiento >= hoy
    );


  if (vigente) {
    return vigente;
  }


  // 2. Próxima
  const futuras =
    validas
      .filter(
        (membresia) =>
          membresia.fecha_inicio > hoy
      )
      .sort(
        (a, b) =>
          a.fecha_inicio.localeCompare(
            b.fecha_inicio
          )
      );


  if (futuras.length > 0) {
    return futuras[0];
  }


  // 3. Última vencida
  return validas[0] ?? null;
}


// ======================================================
// CATEGORÍA PARA FILTROS
// ======================================================

function obtenerCategoriaResumen(
  membresia: Membresia | null,
  hoy: string
):
  | "sin_membresia"
  | "activas"
  | "por_vencer"
  | "vencidas" {

  if (!membresia) {
    return "sin_membresia";
  }


  if (
    membresia.fecha_vencimiento <
    hoy
  ) {
    return "vencidas";
  }


  // Membresía futura
  if (
    membresia.fecha_inicio >
    hoy
  ) {
    return "activas";
  }


  const diasRestantes =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  if (
    diasRestantes >= 0 &&
    diasRestantes <= 7
  ) {
    return "por_vencer";
  }


  return "activas";
}


// ======================================================
// ESTADO VISUAL
// ======================================================

function obtenerEstadoVisual(
  estadoCliente: string,
  membresia: Membresia | null,
  hoy: string
) {

  if (
    estadoCliente === "inactivo"
  ) {
    return "inactivo";
  }


  if (!membresia) {
    return "sin_membresia";
  }


  if (
    membresia.estado ===
    "congelada"
  ) {
    return "congelada";
  }


  if (
    membresia.fecha_inicio >
    hoy
  ) {
    return "proxima";
  }


  if (
    membresia.fecha_vencimiento <
    hoy
  ) {
    return "vencida";
  }


  const diasRestantes =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  if (diasRestantes <= 3) {
    return "por_vencer";
  }


  if (diasRestantes <= 7) {
    return "proxima_vencer";
  }


  return "vigente";
}


// ======================================================
// BADGE ESTADO
// ======================================================

function EstadoBadge({
  estado,
}: {
  estado: string;
}) {

  if (estado === "vigente") {
    return (
      <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
        ● Activo
      </span>
    );
  }


  if (
    estado ===
    "proxima_vencer"
  ) {
    return (
      <span className="whitespace-nowrap rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
        ● Próxima a vencer
      </span>
    );
  }


  if (
    estado ===
    "por_vencer"
  ) {
    return (
      <span className="whitespace-nowrap rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
        ● Por vencer
      </span>
    );
  }


  if (estado === "vencida") {
    return (
      <span className="whitespace-nowrap rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
        ● Vencida
      </span>
    );
  }


  if (estado === "proxima") {
    return (
      <span className="whitespace-nowrap rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
        ● Próxima
      </span>
    );
  }


  if (
    estado === "congelada"
  ) {
    return (
      <span className="whitespace-nowrap rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
        ● Congelada
      </span>
    );
  }


  if (estado === "inactivo") {
    return (
      <span className="whitespace-nowrap rounded-full bg-gray-200 px-3 py-1 text-xs font-bold text-gray-700">
        ● Inactivo
      </span>
    );
  }


  return (
    <span className="whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
      ● Sin membresía
    </span>
  );
}


// ======================================================
// PAGO
// ======================================================

function obtenerEstadoPago(
  membresia: Membresia | null
) {

  if (!membresia) {
    return "sin_membresia";
  }


  const valorMembresia =
    Number(
      membresia.precio_acordado
    );


  const totalPagado =
    (membresia.pagos ?? [])
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(pago.monto),
        0
      );


  if (
    totalPagado >=
    valorMembresia
  ) {
    return "pagado";
  }


  if (totalPagado > 0) {
    return "parcial";
  }


  return "pendiente";
}


function PagoBadge({
  membresia,
}: {
  membresia:
    | Membresia
    | null;
}) {

  const estado =
    obtenerEstadoPago(
      membresia
    );


  if (
    estado ===
    "sin_membresia"
  ) {
    return (
      <span className="text-gray-400">
        —
      </span>
    );
  }


  if (estado === "pagado") {
    return (
      <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
        ● Pagado
      </span>
    );
  }


  if (estado === "parcial") {
    return (
      <span className="whitespace-nowrap rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
        ● Parcial
      </span>
    );
  }


  return (
    <span className="whitespace-nowrap rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
      ● Pendiente
    </span>
  );
}


// ======================================================
// TARJETA DE ESTADO
// ======================================================

function ResumenCard({
  titulo,
  valor,
  href,
  activo,
  tipo,
}: {
  titulo: string;
  valor: number;
  href: string;
  activo: boolean;

  tipo:
    | "total"
    | "sin_membresia"
    | "activas"
    | "por_vencer"
    | "vencidas";
}) {

  const estilos = {

    total: {
      numero: "text-gray-900",
      seleccionado:
        "border-gray-900 ring-gray-900/10",
    },

    sin_membresia: {
      numero: "text-gray-600",
      seleccionado:
        "border-gray-500 ring-gray-500/10",
    },

    activas: {
      numero: "text-green-700",
      seleccionado:
        "border-green-500 ring-green-500/10",
    },

    por_vencer: {
      numero: "text-orange-600",
      seleccionado:
        "border-orange-400 ring-orange-400/10",
    },

    vencidas: {
      numero: "text-red-600",
      seleccionado:
        "border-red-400 ring-red-400/10",
    },
  };


  const estilo =
    estilos[tipo];


  return (
    <Link
      href={href}
      className={`
        block rounded-xl border bg-white p-5
        shadow-sm transition
        hover:-translate-y-0.5 hover:shadow-md

        ${
          activo
            ? `${estilo.seleccionado} ring-2`
            : "border-gray-300"
        }
      `}
    >

      <p className="text-sm font-medium text-gray-500">
        {titulo}
      </p>

      <p
        className={`mt-2 text-3xl font-bold ${estilo.numero}`}
      >
        {valor}
      </p>

      <p className="mt-3 text-xs font-medium text-gray-400">

        {activo
          ? "Filtro seleccionado"
          : "Ver clientes"}

      </p>

    </Link>
  );
}


// ======================================================
// FILTRO POR PLAN
// ======================================================

function PlanFiltro({
  nombre,
  total,
  href,
  activo,
}: {
  nombre: string;
  total: number;
  href: string;
  activo: boolean;
}) {

  return (
    <Link
      href={href}
      className={`
        inline-flex items-center gap-3
        rounded-lg border px-4 py-3
        text-sm font-semibold transition

        ${
          activo
            ? "border-gray-900 bg-gray-900 text-white"
            : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
        }
      `}
    >

      <span>
        {nombre}
      </span>


      <span
        className={`
          rounded-full px-2 py-0.5
          text-xs font-bold

          ${
            activo
              ? "bg-white/20 text-white"
              : "bg-gray-100 text-gray-700"
          }
        `}
      >
        {total}
      </span>

    </Link>
  );
}


// ======================================================
// URL PARA COMBINAR FILTROS
// ======================================================

function generarHref(
  filtro: FiltroClientes,
  plan: string
) {

  const params =
    new URLSearchParams();


  if (filtro !== "todos") {
    params.set(
      "filtro",
      filtro
    );
  }


  if (plan !== "todos") {
    params.set(
      "plan",
      plan
    );
  }


  const query =
    params.toString();


  return query
    ? `/clientes?${query}`
    : "/clientes";
}


// ======================================================
// NORMALIZAR FILTRO
// ======================================================

function normalizarFiltro(
  filtro?: string
): FiltroClientes {

  const permitidos:
    FiltroClientes[] = [
      "todos",
      "sin_membresia",
      "activas",
      "por_vencer",
      "vencidas",
    ];


  if (
    filtro &&
    permitidos.includes(
      filtro as FiltroClientes
    )
  ) {
    return filtro as FiltroClientes;
  }


  return "todos";
}


// ======================================================
// NORMALIZAR PLAN
// ======================================================

function normalizarPlan(
  plan?: string
) {

  if (!plan) {
    return "todos";
  }


  if (
    /^\d+$/.test(plan)
  ) {
    return plan;
  }


  return "todos";
}


// ======================================================
// INFORMACIÓN DEL PLAN
// ======================================================

function obtenerPlanInfo(
  plan: PlanRelacion
): {
  id: number | null;
  nombre: string;
} {

  if (!plan) {
    return {
      id: null,
      nombre: "Sin membresía",
    };
  }


  if (
    Array.isArray(plan)
  ) {

    return {
      id:
        plan[0]?.id ??
        null,

      nombre:
        plan[0]?.nombre ??
        "—",
    };
  }


  return {
    id:
      plan.id ??
      null,

    nombre:
      plan.nombre ??
      "—",
  };
}


// ======================================================
// NOMBRE DEL PLAN
// ======================================================

function obtenerNombrePlan(
  plan: PlanRelacion
) {

  return obtenerPlanInfo(
    plan
  ).nombre;
}


// ======================================================
// PRECIO
// ======================================================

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
  ).format(
    Number(valor)
  );
}


// ======================================================
// FECHA
// ======================================================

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


  return `${String(dia).padStart(
    2,
    "0"
  )}-${String(mes).padStart(
    2,
    "0"
  )}-${anio}`;
}


// ======================================================
// FECHA CHILE
// ======================================================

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


// ======================================================
// DIFERENCIA DE DÍAS
// ======================================================

function diferenciaDias(
  inicio: string,
  termino: string
) {

  const fechaInicio =
    new Date(
      `${inicio}T00:00:00Z`
    );


  const fechaTermino =
    new Date(
      `${termino}T00:00:00Z`
    );


  const diferencia =
    fechaTermino.getTime() -
    fechaInicio.getTime();


  return Math.floor(
    diferencia /
      (
        1000 *
        60 *
        60 *
        24
      )
  );
}