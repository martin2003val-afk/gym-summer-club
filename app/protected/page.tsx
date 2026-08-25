import Link from "next/link";
import { redirect } from "next/navigation";

import DashboardInteractivo from "./dashboard-interactivo";

import { createClient } from "@/lib/supabase/server";

import GymSidebar from "@/components/gym-sidebar";
export const instant = false;

import {
  Users,
  UserCheck,
  Clock3,
  TriangleAlert,
  UserMinus,
  CircleDollarSign,
  WalletCards,
  UserPlus,
  ReceiptText,
  Search,
  Plus,
  CalendarDays,
} from "lucide-react";

import type {
  ReactNode,
} from "react";


// ======================================================
// TIPOS
// ======================================================

type Pago = {
  id: number;
  monto: number | string;
  fecha_pago: string;
  created_at: string;
};

type PlanRelacion =
  | {
      nombre?: string;
    }
  | {
      nombre?: string;
    }[]
  | null;

type Membresia = {
  id: number;
  fecha_inicio: string;
  fecha_vencimiento: string;
  precio_acordado: number | string;
  estado: string;
  created_at: string;
  plan: PlanRelacion;
  pagos?: Pago[] | null;
};

type Cliente = {
  id: number;
  nombre: string;
  created_at: string;
  apellido: string | null;
  estado: string;
  fecha_registro: string;
  membresias?: Membresia[] | null;
};

type PageProps = {
  searchParams: Promise<{
    anio?: string;
  }>;
};


// ======================================================
// MESES
// ======================================================

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const MESES_CORTOS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];


// ======================================================
// PÁGINA
// ======================================================

export default async function ProtectedPage({
  searchParams,
}: PageProps) {




  const supabase =
    await createClient();


  // ======================================================
  // AUTENTICACIÓN
  // ======================================================

  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {
    redirect("/auth/login");
  }


  const parametros =
    await searchParams;


  const hoy =
    obtenerFechaChile();


  const anioActual =
    Number(
      hoy.slice(0, 4)
    );


  const mesActual =
    Number(
      hoy.slice(5, 7)
    );


  const mesActualTexto =
    hoy.slice(0, 7);


  const anioSeleccionado =
    normalizarAnio(
      parametros.anio,
      anioActual
    );


  // ======================================================
  // CLIENTES
  // ======================================================

  const {
    data: clientesData,
    error,
  } =
    await supabase
      .from("clientes")
      .select(`
        id,
        nombre,
        created_at,
        apellido,
        estado,
        fecha_registro,

        membresias (
          id,
          created_at,
          fecha_inicio,
          fecha_vencimiento,
          precio_acordado,
          estado,

          plan:planes (
            nombre
          ),

          pagos (
            id,
            created_at,
            monto,
            fecha_pago
          )
        )
      `)
      .order(
        "id",
        {
          ascending: true,
        }
      );


  if (error) {

    return (
      <main className="min-h-screen bg-[#07090c] p-8 text-white">

        <div className="rounded-xl border border-red-900 bg-red-950/30 p-6">

          <h1 className="font-bold text-red-400">
            Error al cargar el sistema
          </h1>

          <p className="mt-2 text-red-300">
            {error.message}
          </p>

        </div>

      </main>
    );
  }


  const clientes =
  clientesData ?? [];


  // ======================================================
  // PROCESAR CLIENTES
  // ======================================================

  const clientesProcesados =
    clientes.map(
      (cliente) => {

        const membresia =
          obtenerMembresiaPrincipal(
            cliente.membresias ?? [],
            hoy
          );


        const categoria =
          obtenerCategoria(
            membresia,
            hoy
          );


        const totalPagado =
          membresia
            ? obtenerTotalPagado(
                membresia
              )
            : 0;


        const saldoPendiente =
          membresia
            ? Math.max(
                Number(
                  membresia.precio_acordado
                ) -
                  totalPagado,
                0
              )
            : 0;


        return {
          cliente,
          membresia,
          categoria,
          totalPagado,
          saldoPendiente,
        };
      }
    );


  // ======================================================
  // INDICADORES PRINCIPALES
  // ======================================================

  const totalClientes =
    clientesProcesados.length;


  const activos =
    clientesProcesados.filter(
      (item) =>
        item.categoria ===
        "activas"
    ).length;


  const porVencer =
    clientesProcesados.filter(
      (item) =>
        item.categoria ===
        "por_vencer"
    ).length;


  const vencidos =
    clientesProcesados.filter(
      (item) =>
        item.categoria ===
        "vencidas"
    ).length;


  const sinMembresia =
    clientesProcesados.filter(
      (item) =>
        item.categoria ===
        "sin_membresia"
    ).length;


  // ======================================================
  // MÉTRICAS DEL MES
  // ======================================================

  let ingresosMes =
    0;

  let cantidadPagosMes =
    0;


  clientes.forEach(
    (cliente) => {

      (
        cliente.membresias ??
        []
      ).forEach(
        (membresia) => {

          (
            membresia.pagos ??
            []
          ).forEach(
            (pago) => {

              if (
                pago.fecha_pago.startsWith(
                  mesActualTexto
                )
              ) {

                ingresosMes +=
                  Number(
                    pago.monto
                  );

                cantidadPagosMes +=
                  1;

              }

            }
          );

        }
      );

    }
  );


  const saldoPendiente =
    clientesProcesados.reduce(
      (
        total,
        item
      ) =>
        total +
        item.saldoPendiente,
      0
    );


  const nuevasInscripciones =
    clientes.filter(
      (cliente) =>
        cliente.fecha_registro?.startsWith(
          mesActualTexto
        )
    ).length;


  // ======================================================
  // INGRESOS ANUALES
  // ======================================================

  const ingresosPorMes: number[] =
  Array(12).fill(0);


  clientes.forEach(
    (cliente) => {

      (
        cliente.membresias ??
        []
      ).forEach(
        (membresia) => {

          (
            membresia.pagos ??
            []
          ).forEach(
            (pago) => {

              const [
                anioPago,
                mesPago,
              ] =
                pago.fecha_pago
                  .split("-")
                  .map(Number);


              if (
                anioPago ===
                  anioSeleccionado &&
                mesPago >= 1 &&
                mesPago <= 12
              ) {

                ingresosPorMes[
                  mesPago - 1
                ] +=
                  Number(
                    pago.monto
                  );

              }

            }
          );

        }
      );

    }
  );

// ======================================================
// DISTRIBUCIÓN DE INGRESOS POR PLAN Y MES
// ======================================================

const ingresosPlanPorMes =
  Array.from(
    {
      length: 12,
    },
    () =>
      new Map<
        string,
        {
          ingresos: number;
          pagos: number;
        }
      >()
  );


clientes.forEach(
  (cliente) => {

    (
      cliente.membresias ??
      []
    ).forEach(
      (membresia) => {

        const nombrePlan =
          obtenerNombrePlan(
            membresia.plan
          );


        (
          membresia.pagos ??
          []
        ).forEach(
          (pago) => {

            const [
              anioPago,
              mesPago,
            ] =
              pago.fecha_pago
                .split("-")
                .map(Number);


            if (
              anioPago !==
                anioSeleccionado ||
              mesPago < 1 ||
              mesPago > 12
            ) {
              return;
            }


            const mapa =
              ingresosPlanPorMes[
                mesPago - 1
              ];


            const actual =
              mapa.get(
                nombrePlan
              ) ?? {
                ingresos: 0,
                pagos: 0,
              };


            mapa.set(
              nombrePlan,
              {
                ingresos:
                  actual.ingresos +
                  Number(
                    pago.monto
                  ),

                pagos:
                  actual.pagos +
                  1,
              }
            );

          }
        );

      }
    );

  }
);


const distribucionIngresos =
  ingresosPlanPorMes.map(
    (mapa) =>
      Array.from(
        mapa.entries()
      ).map(
        (
          [
            nombre,
            datos,
          ]
        ) => ({
          nombre,
          ingresos:
            datos.ingresos,
          pagos:
            datos.pagos,
        })
      )
  );


  const ingresosAnio =
    ingresosPorMes.reduce(
      (
        total,
        valor
      ) =>
        total + valor,
      0
    );


  let mesesParaPromedio =
    12;


  if (
    anioSeleccionado ===
    anioActual
  ) {

    mesesParaPromedio =
      mesActual;

  }


  const promedioMensual =
    ingresosAnio /
    mesesParaPromedio;


  const mayorIngreso =
    Math.max(
      ...ingresosPorMes
    );


  const maximoGrafico =
    Math.max(
      mayorIngreso,
      1
    );


  // ======================================================
  // PRÓXIMOS VENCIMIENTOS
  // ======================================================

  const proximosAVencer =
    clientesProcesados
      .filter(
        (item) =>
          item.categoria ===
          "por_vencer"
      )
      .sort(
        (a, b) =>
          (
            a.membresia
              ?.fecha_vencimiento ??
            ""
          ).localeCompare(
            b.membresia
              ?.fecha_vencimiento ??
              ""
          )
      )
      .slice(
        0,
        5
      );

// ======================================================
// ÚLTIMOS MOVIMIENTOS
// ======================================================

// ======================================================
// ÚLTIMOS MOVIMIENTOS
// ======================================================

const movimientos:
  {
    tipo:
      | "pago"
      | "membresia"
      | "cliente";

    clienteId:
      number;

    cliente:
      string;

    titulo:
      string;

    detalle:
      string;

    fecha:
      string;

    ordenFecha:
      string;

    ordenCreacion:
      string;
  }[] = [];


clientes.forEach(
  (cliente) => {

    const nombreCliente =
      `${cliente.nombre} ${
        cliente.apellido ??
        ""
      }`.trim();


    // ============================================
    // NUEVO CLIENTE
    // ============================================

    movimientos.push({

      tipo:
        "cliente",

      clienteId:
        cliente.id,

      cliente:
        nombreCliente,

      titulo:
        "Nuevo cliente",

      detalle:
        "Cliente registrado",

      fecha:
        formatearFecha(
          cliente.fecha_registro
        ),

      ordenFecha:
        cliente.fecha_registro,

      ordenCreacion:
        cliente.created_at,

    });


    // ============================================
    // MEMBRESÍAS
    // ============================================

    (
      cliente.membresias ??
      []
    ).forEach(
      (membresia) => {

        const nombrePlan =
          obtenerNombrePlan(
            membresia.plan
          );


        movimientos.push({

          tipo:
            "membresia",

          clienteId:
            cliente.id,

          cliente:
            nombreCliente,

          titulo:
            "Nueva membresía",

          detalle:
            nombrePlan,

          fecha:
            formatearFecha(
              membresia.fecha_inicio
            ),

          ordenFecha:
            membresia.fecha_inicio,

          ordenCreacion:
            membresia.created_at,

        });


        // ========================================
        // PAGOS
        // ========================================

        (
          membresia.pagos ??
          []
        ).forEach(
          (pago) => {

            movimientos.push({

              tipo:
                "pago",

              clienteId:
                cliente.id,

              cliente:
                nombreCliente,

              titulo:
                "Pago registrado",

              detalle:
                `${nombrePlan} · ${formatearPrecio(
                  Number(
                    pago.monto
                  )
                )}`,

              fecha:
                formatearFecha(
                  pago.fecha_pago
                ),

              ordenFecha:
                pago.fecha_pago,

              ordenCreacion:
                pago.created_at,

            });

          }
        );

      }
    );

  }
);


// ======================================================
// ORDENAR: MÁS RECIENTE → MÁS ANTIGUO
// ======================================================

const ultimosMovimientos =
  movimientos
    .sort(
      (a, b) => {

        // Primero ordenamos por la fecha visible
        const comparacionFecha =
          b.ordenFecha.localeCompare(
            a.ordenFecha
          );


        if (
          comparacionFecha !== 0
        ) {

          return comparacionFecha;

        }


        // Si dos movimientos son del mismo día,
        // mostramos primero el creado más recientemente

        return (
          new Date(
            b.ordenCreacion
          ).getTime() -
          new Date(
            a.ordenCreacion
          ).getTime()
        );

      }
    )
    .slice(
      0,
      6
    )
    .map(
      ({
        ordenFecha,
        ordenCreacion,
        ...movimiento
      }) =>
        movimiento
    );

  // ======================================================
  // DISTRIBUCIÓN POR MEMBRESÍA
  // ======================================================

  const contadorPlanes =
    new Map<
      string,
      number
    >();


  clientesProcesados.forEach(
    (item) => {

      if (!item.membresia) {
        return;
      }


      const nombre =
        obtenerNombrePlan(
          item.membresia.plan
        );


      contadorPlanes.set(
        nombre,
        (
          contadorPlanes.get(
            nombre
          ) ??
          0
        ) +
          1
      );

    }
  );


  const distribucionPlanes =
    Array.from(
      contadorPlanes.entries()
    )
      .map(
        (
          [
            nombre,
            cantidad,
          ]
        ) => ({
          nombre,
          cantidad,
        })
      )
      .sort(
        (a, b) =>
          b.cantidad -
          a.cantidad
      )
      .slice(
        0,
        5
      );


  const totalConMembresia =
    distribucionPlanes.reduce(
      (
        total,
        plan
      ) =>
        total +
        plan.cantidad,
      0
    );

const distribucionActual =
  distribucionPlanes.map(
    (plan) => ({

      nombre:
        plan.nombre,

      cantidad:
        plan.cantidad,

      porcentaje:
        totalConMembresia >
        0
          ? (
              plan.cantidad /
              totalConMembresia
            ) *
            100
          : 0,

    })
  );


  // ======================================================
  // INTERFAZ
  // ======================================================

  return (
    <div className="min-h-screen bg-[#07090c]">

      <GymSidebar active="inicio" />


      <main className="min-h-screen bg-[#07090c] text-white md:pl-[260px]">

        <div className="mx-auto max-w-[1700px] p-5 md:p-8 xl:p-10">


          {/* ========================================= */}
          {/* ENCABEZADO */}
          {/* ========================================= */}

          <header className="mb-8 flex flex-col justify-between gap-6 xl:flex-row xl:items-start">


            <div>

              <div className="flex items-center gap-4">

                <div className="hidden gap-1 sm:flex">

                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />
                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />
                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

                </div>


                <h1 className="text-4xl font-black italic tracking-tight text-[#FFD400] md:text-5xl">
                  INICIO
                </h1>

              </div>


              <p className="mt-2 text-gray-400">
                Resumen general del gimnasio
              </p>

            </div>


            <div className="flex flex-col gap-3 sm:flex-row">


              {/* BUSCADOR */}

              <form
                action="/clientes"
                method="GET"
                className="relative"
              >

                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  name="buscar"
                  placeholder="Buscar cliente..."
                  className="h-12 w-full rounded-lg border border-[#303137] bg-[#101114] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#FFD400] sm:w-64"
                />

              </form>


              <Link
                href="/clientes/nuevo"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-6 font-black text-black transition hover:bg-[#ffe04d]"
              >

                <Plus size={19} />

                NUEVO CLIENTE

              </Link>


              <Link
                href="/clientes"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#FFD400] px-5 font-bold text-[#FFD400] transition hover:bg-[#FFD400]/10"
              >

                <Users size={18} />

                VER CLIENTES

              </Link>


            </div>

          </header>


          {/* ========================================= */}
          {/* SEMÁFORO */}
          {/* ========================================= */}

          <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">


            <StatCard
              titulo="Personas totales"
              valor={totalClientes}
              href="/clientes"
              tono="yellow"
              icon={<Users size={28} />}
            />


            <StatCard
              titulo="Activas"
              valor={activos}
              href="/clientes?filtro=activas"
              tono="green"
              icon={<UserCheck size={28} />}
            />


            <StatCard
              titulo="Por vencer"
              valor={porVencer}
              href="/clientes?filtro=por_vencer"
              tono="orange"
              icon={<Clock3 size={28} />}
            />


            <StatCard
              titulo="Vencidas"
              valor={vencidos}
              href="/clientes?filtro=vencidas"
              tono="red"
              icon={<TriangleAlert size={28} />}
            />


            <StatCard
              titulo="Sin membresía"
              valor={sinMembresia}
              href="/clientes?filtro=sin_membresia"
              tono="gray"
              icon={<UserMinus size={28} />}
            />


          </section>


          {/* ========================================= */}
          {/* INDICADORES MENSUALES */}
          {/* ========================================= */}

          <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">


            <OperacionCard
              titulo="Ingresos del mes"
              valor={
                formatearPrecio(
                  ingresosMes
                )
              }
              subtitulo="Pagos registrados este mes"
              icon={
                <CircleDollarSign
                  size={27}
                />
              }
              tono="yellow"
            />


            <OperacionCard
              titulo="Saldo pendiente"
              valor={
                formatearPrecio(
                  saldoPendiente
                )
              }
              subtitulo="Saldo de membresías actuales"
              icon={
                <WalletCards
                  size={27}
                />
              }
              tono="orange"
            />


            <OperacionCard
              titulo="Altas del mes"
              valor={
                String(
                  nuevasInscripciones
                )
              }
              subtitulo="Clientes registrados este mes"
              icon={
                <UserPlus
                  size={27}
                />
              }
              tono="blue"
            />


            <OperacionCard
              titulo="Pagos del mes"
              valor={
                String(
                  cantidadPagosMes
                )
              }
              subtitulo="Movimientos de pago registrados"
              icon={
                <ReceiptText
                  size={27}
                />
              }
              tono="purple"
            />


          </section>


         {/* ========================================= */}
{/* DASHBOARD INTERACTIVO */}
{/* ========================================= */}

<DashboardInteractivo
  anioSeleccionado={
    anioSeleccionado
  }
  anioActual={
    anioActual
  }
  ingresosPorMes={
    ingresosPorMes
  }
  ingresosAnio={
    ingresosAnio
  }
  promedioMensual={
    promedioMensual
  }
  distribucionActual={
    distribucionActual
  }
  distribucionIngresos={
    distribucionIngresos
  }
  movimientos={
    ultimosMovimientos
  }
/>


        </div>

      </main>

    </div>
  );
}


// ======================================================
// TARJETAS PRINCIPALES
// ======================================================

function StatCard({
  titulo,
  valor,
  href,
  tono,
  icon,
}: {
  titulo: string;
  valor: number;
  href: string;
  tono:
    | "yellow"
    | "green"
    | "orange"
    | "red"
    | "gray";
  icon: ReactNode;
}) {

  const estilos = {

    yellow: {
      color:
        "text-[#FFD400]",
      border:
        "border-[#FFD400]",
      bg:
        "bg-[#FFD400]/10",
    },

    green: {
      color:
        "text-lime-400",
      border:
        "border-lime-500",
      bg:
        "bg-lime-500/10",
    },

    orange: {
      color:
        "text-orange-400",
      border:
        "border-orange-500",
      bg:
        "bg-orange-500/10",
    },

    red: {
      color:
        "text-red-500",
      border:
        "border-red-500",
      bg:
        "bg-red-500/10",
    },

    gray: {
      color:
        "text-gray-300",
      border:
        "border-gray-500",
      bg:
        "bg-gray-500/10",
    },

  };


  const estilo =
    estilos[tono];


  return (

    <Link
      href={href}
      className="group rounded-xl border border-[#292a2f] bg-[#0d0e11] p-5 transition hover:-translate-y-0.5 hover:border-[#44454c]"
    >

      <div className="flex items-center gap-4">

        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 ${estilo.border} ${estilo.color} ${estilo.bg}`}
        >
          {icon}
        </div>


        <div>

          <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
            {titulo}
          </p>

          <p className="mt-1 text-3xl font-black text-white">
            {valor}
          </p>

        </div>

      </div>


      <div
        className={`mt-4 h-0.5 w-full ${estilo.bg}`}
      >

        <div
          className={`h-full w-2/3 ${estilo.border} border-t-2`}
        />

      </div>

    </Link>

  );
}


// ======================================================
// TARJETAS OPERACIÓN
// ======================================================

function OperacionCard({
  titulo,
  valor,
  subtitulo,
  icon,
  tono,
}: {
  titulo: string;
  valor: string;
  subtitulo: string;
  icon: ReactNode;
  tono:
    | "yellow"
    | "orange"
    | "blue"
    | "purple";
}) {

  const colores = {

    yellow:
      "border-[#FFD400] text-[#FFD400] bg-[#FFD400]/10",

    orange:
      "border-orange-500 text-orange-400 bg-orange-500/10",

    blue:
      "border-blue-500 text-blue-400 bg-blue-500/10",

    purple:
      "border-purple-500 text-purple-400 bg-purple-500/10",

  };


  return (

    <div className="rounded-xl border border-[#292a2f] bg-[#0d0e11] p-5">

      <div className="flex items-center gap-4">


        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 ${colores[tono]}`}
        >
          {icon}
        </div>


        <div className="min-w-0">

          <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
            {titulo}
          </p>

          <p className="mt-1 truncate text-2xl font-black text-white">
            {valor}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {subtitulo}
          </p>

        </div>


      </div>

    </div>

  );
}


// ======================================================
// DISTRIBUCIÓN DE PLAN
// ======================================================

function PlanDistribucion({
  nombre,
  cantidad,
  porcentaje,
  indice,
}: {
  nombre: string;
  cantidad: number;
  porcentaje: number;
  indice: number;
}) {

  const colores = [
    {
      barra:
        "bg-gray-400",
      texto:
        "text-gray-300",
    },
    {
      barra:
        "bg-lime-500",
      texto:
        "text-lime-400",
    },
    {
      barra:
        "bg-[#FFD400]",
      texto:
        "text-[#FFD400]",
    },
    {
      barra:
        "bg-blue-500",
      texto:
        "text-blue-400",
    },
    {
      barra:
        "bg-purple-500",
      texto:
        "text-purple-400",
    },
  ];


  const color =
    colores[
      indice %
      colores.length
    ];


  return (

    <div>

      <div className="flex items-center justify-between gap-3">

        <p className={`truncate text-sm font-bold ${color.texto}`}>
          {nombre}
        </p>

        <span className="text-sm font-black text-white">
          {cantidad}
        </span>

      </div>


      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#292a2f]">

        <div
          className={`h-full rounded-full ${color.barra}`}
          style={{
            width:
              `${Math.max(
                porcentaje,
                3
              )}%`,
          }}
        />

      </div>


      <p className="mt-2 text-xs text-gray-500">
        {porcentaje.toFixed(
          1
        )}
        % de las membresías
      </p>

    </div>

  );
}


// ======================================================
// MEMBRESÍA PRINCIPAL
// ======================================================

function obtenerMembresiaPrincipal(
  membresias: Membresia[],
  hoy: string
): Membresia | null {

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


  if (
    validas.length === 0
  ) {
    return null;
  }


  const actual =
    validas.find(
      (membresia) =>
        membresia.fecha_inicio <=
          hoy &&
        membresia.fecha_vencimiento >=
          hoy
    );


  if (actual) {
    return actual;
  }


  const futuras =
    validas
      .filter(
        (membresia) =>
          membresia.fecha_inicio >
          hoy
      )
      .sort(
        (a, b) =>
          a.fecha_inicio.localeCompare(
            b.fecha_inicio
          )
      );


  if (
    futuras.length >
    0
  ) {
    return futuras[0];
  }


  return validas[0];

}


// ======================================================
// CATEGORÍA
// ======================================================

function obtenerCategoria(
  membresia: Membresia | null,
  hoy: string
) {

  if (!membresia) {
    return "sin_membresia";
  }


  if (
    membresia.fecha_vencimiento <
    hoy
  ) {
    return "vencidas";
  }


  if (
    membresia.fecha_inicio >
    hoy
  ) {
    return "activas";
  }


  const dias =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  if (
    dias >= 0 &&
    dias <= 7
  ) {
    return "por_vencer";
  }


  return "activas";

}


// ======================================================
// PAGOS
// ======================================================

function obtenerTotalPagado(
  membresia: Membresia
) {

  return (
    membresia.pagos ??
    []
  ).reduce(
    (
      total,
      pago
    ) =>
      total +
      Number(
        pago.monto
      ),
    0
  );

}


// ======================================================
// PLAN
// ======================================================

function obtenerNombrePlan(
  plan: PlanRelacion
) {

  if (!plan) {
    return "Sin plan";
  }


  if (
    Array.isArray(plan)
  ) {

    return (
      plan[0]?.nombre ??
      "Sin plan"
    );

  }


  return (
    plan.nombre ??
    "Sin plan"
  );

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
// DIFERENCIA DÍAS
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


  return Math.floor(
    (
      fechaTermino.getTime() -
      fechaInicio.getTime()
    ) /
      (
        1000 *
        60 *
        60 *
        24
      )
  );

}


// ======================================================
// FORMATEAR FECHA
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


// ======================================================
// AÑO
// ======================================================

function normalizarAnio(
  valor: string | undefined,
  anioActual: number
) {

  if (!valor) {
    return anioActual;
  }


  const numero =
    Number(valor);


  if (
    !Number.isInteger(
      numero
    ) ||
    numero <= 0
  ) {
    return anioActual;
  }


  return numero;

}


// ======================================================
// MONEDA
// ======================================================

function formatearPrecio(
  valor: number
) {

  return new Intl.NumberFormat(
    "es-CL",
    {
      style:
        "currency",

      currency:
        "CLP",

      maximumFractionDigits:
        0,
    }
  ).format(
    valor
  );

}


// ======================================================
// MONEDA CORTA
// ======================================================

function formatearPrecioCorto(
  valor: number
) {

  if (
    valor >= 1000000
  ) {

    return `$${(
      valor /
      1000000
    ).toFixed(1)}M`;

  }


  if (
    valor >= 1000
  ) {

    return `$${Math.round(
      valor /
      1000
    )}k`;

  }


  return `$${valor}`;

}