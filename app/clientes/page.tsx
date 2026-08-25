import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Search,
  Users,
  UserCheck,
  Clock3,
  TriangleAlert,
  UserMinus,
} from "lucide-react";

import type { ReactNode } from "react";

import { createClient } from "@/lib/supabase/server";

import GymSidebar from "@/components/gym-sidebar";

import NuevoClienteModal from "./nuevo-cliente-modal";

export const instant = false;


// ======================================================
// TIPOS
// ======================================================

type FiltroClientes =
  | "todos"
  | "sin_membresia"
  | "activas"
  | "por_vencer"
  | "vencidas";


type PageProps = {
  searchParams: Promise<{
    filtro?: string;
    plan?: string;
    buscar?: string;
    mensaje?: string;
    error?: string;
  }>;
};


// ======================================================
// PÁGINA PRINCIPAL
// ======================================================

export default async function ClientesPage({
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


  // ======================================================
  // PARÁMETROS URL
  // ======================================================

  const parametros =
    await searchParams;


  const filtroActual =
    normalizarFiltro(
      parametros.filtro
    );


  const busquedaActual =
    (
      parametros.buscar ??
      ""
    ).trim();


  const planSolicitado =
    parametros.plan ??
    "todos";


  const hoy =
    obtenerFechaChile();


  // ======================================================
  // OBTENER CLIENTES
  // ======================================================

  const {
    data: clientesData,
    error: clientesError,
  } =
    await supabase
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
      .order(
        "id",
        {
          ascending: true,
        }
      );


  // ======================================================
  // OBTENER PLANES
  // ======================================================

  const {
    data: planesData,
    error: planesError,
  } =
    await supabase
      .from("planes")
      .select(`
        id,
        nombre,
        activo
      `)
      .order(
        "nombre",
        {
          ascending: true,
        }
      );


  // ======================================================
  // ERROR
  // ======================================================

  if (
    clientesError ||
    planesError
  ) {

    return (

      <main className="min-h-screen bg-[#07090c] p-8 text-white">

        <div className="rounded-xl border border-red-900 bg-red-950/30 p-6">

          <h1 className="font-bold text-red-400">
            Error al cargar clientes
          </h1>

          <p className="mt-2 text-red-300">

            {clientesError?.message ||
              planesError?.message}

          </p>

        </div>

      </main>

    );

  }


  const clientes =
    clientesData ?? [];


  const planes =
    planesData ?? [];


  // ======================================================
  // PROCESAR CLIENTES
  // ======================================================

  const clientesProcesados =
    clientes.map(
      (
        cliente,
        index
      ) => {

        const membresia =
          obtenerMembresiaPrincipal(
            cliente.membresias ??
              [],
            hoy
          );


        const categoria =
          obtenerCategoria(
            membresia,
            hoy
          );


        const estadoVisual =
          obtenerEstadoVisual(
            cliente.estado,
            membresia,
            hoy
          );


        const plan =
          obtenerRelacion(
            membresia?.plan
          );


        return {

          cliente,

          numero:
            index + 1,

          membresia,

          categoria,

          estadoVisual,

          planId:
            plan?.id ??
            null,

          planNombre:
            plan?.nombre ??
            "Sin membresía",

        };

      }
    );


  // ======================================================
  // BUSCADOR
  // ======================================================

  const textoBusqueda =
    normalizarTexto(
      busquedaActual
    );


  const digitosBusqueda =
    busquedaActual.replace(
      /\D/g,
      ""
    );


  const clientesBuscados =
    textoBusqueda === ""
      ? clientesProcesados

      : clientesProcesados.filter(
          (item) => {

            const nombreCompleto =
              normalizarTexto(
                `${item.cliente.nombre} ${item.cliente.apellido ?? ""}`
              );


            const telefono =
              String(
                item.cliente.telefono ??
                  ""
              );


            const telefonoNumeros =
              telefono.replace(
                /\D/g,
                ""
              );


            const coincideNombre =
              nombreCompleto.includes(
                textoBusqueda
              );


            const coincideTelefono =
              digitosBusqueda.length >=
                3 &&
              telefonoNumeros.includes(
                digitosBusqueda
              );


            const coincideNumero =
              String(
                item.numero
              ) ===
              textoBusqueda;


            return (
              coincideNombre ||
              coincideTelefono ||
              coincideNumero
            );

          }
        );


  // ======================================================
  // FILTRO DE PLAN / PAGO PENDIENTE
  // ======================================================

  const planActual =
    planSolicitado ===
      "pago_pendiente"

      ? "pago_pendiente"

      : planSolicitado !==
          "todos" &&
        planes.some(
          (plan) =>
            String(
              plan.id
            ) ===
            planSolicitado
        )

        ? planSolicitado

        : "todos";


  // ======================================================
  // BASE PARA CONTADORES DE ESTADO
  // ======================================================

  const baseEstados =
    planActual ===
      "todos"

      ? clientesBuscados

      : planActual ===
          "pago_pendiente"

        ? clientesBuscados.filter(
            (item) =>
              esPagoPendiente(
                item.membresia
              )
          )

        : clientesBuscados.filter(
            (item) =>
              String(
                item.planId
              ) ===
              planActual
          );


  // ======================================================
  // CONTADORES
  // ======================================================

  const total =
    baseEstados.length;


  const activas =
    baseEstados.filter(
      (item) =>
        item.categoria ===
        "activas"
    ).length;


  const porVencer =
    baseEstados.filter(
      (item) =>
        item.categoria ===
        "por_vencer"
    ).length;


  const vencidas =
    baseEstados.filter(
      (item) =>
        item.categoria ===
        "vencidas"
    ).length;


  const sinMembresia =
    baseEstados.filter(
      (item) =>
        item.categoria ===
        "sin_membresia"
    ).length;


  // ======================================================
  // BASE PARA CONTADORES POR PLAN
  // ======================================================

  const basePlanes =
    filtroActual ===
      "todos"

      ? clientesBuscados

      : clientesBuscados.filter(
          (item) =>
            item.categoria ===
            filtroActual
        );


  // ======================================================
  // PAGO PENDIENTE
  // ======================================================

  const pagosPendientes =
    basePlanes.filter(
      (item) =>
        esPagoPendiente(
          item.membresia
        )
    ).length;


  // ======================================================
  // RESUMEN POR PLAN
  // ======================================================

  const planesResumen =
    planes.map(
      (plan) => {

        const cantidad =
          basePlanes.filter(
            (item) =>
              item.planId ===
              plan.id
          ).length;


        return {

          id:
            plan.id,

          nombre:
            plan.nombre,

          activo:
            plan.activo,

          cantidad,

        };

      }
    );


  // ======================================================
  // FILTRO FINAL
  // ======================================================

  const clientesFiltrados =
    clientesBuscados.filter(
      (item) => {

        const estadoCorrecto =
          filtroActual ===
            "todos" ||
          item.categoria ===
            filtroActual;


        const planCorrecto =
          planActual ===
            "todos"

            ? true

            : planActual ===
                "pago_pendiente"

              ? esPagoPendiente(
                  item.membresia
                )

              : String(
                  item.planId
                ) ===
                planActual;


        return (
          estadoCorrecto &&
          planCorrecto
        );

      }
    );


  // ======================================================
  // INTERFAZ
  // ======================================================

  return (

    <div className="min-h-screen bg-[#07090c]">

      <GymSidebar
        active="clientes"
      />


      <main className="min-h-screen bg-[#07090c] text-white md:pl-[260px]">

        <div className="mx-auto max-w-[1750px] p-5 md:p-8 xl:p-10">


          {/* ================================================= */}
          {/* ENCABEZADO */}
          {/* ================================================= */}

          <header className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-start">


            <div>

              <div className="flex items-center gap-4">

                <div className="hidden gap-1 sm:flex">

                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

                  <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

                </div>


                <h1 className="text-4xl font-black italic tracking-tight text-[#FFD400] md:text-5xl">
                  CLIENTES
                </h1>

              </div>


              <p className="mt-2 text-gray-400">
                Control de membresías y pagos
              </p>

            </div>


            {/* BUSCADOR + NUEVO CLIENTE */}

            <div className="flex flex-col gap-3 sm:flex-row">


              <form
                action="/clientes"
                method="GET"
                className="relative"
              >


                {filtroActual !==
                  "todos" && (

                  <input
                    type="hidden"
                    name="filtro"
                    value={
                      filtroActual
                    }
                  />

                )}


                {planActual !==
                  "todos" && (

                  <input
                    type="hidden"
                    name="plan"
                    value={
                      planActual
                    }
                  />

                )}


                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />


                <input
                  type="text"
                  name="buscar"
                  defaultValue={
                    busquedaActual
                  }
                  placeholder="Buscar cliente..."
                  className="h-12 w-full rounded-lg border border-[#303137] bg-[#101114] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#FFD400] sm:w-72"
                />

              </form>


              <NuevoClienteModal />


            </div>

          </header>


          {/* ================================================= */}
          {/* MENSAJES */}
          {/* ================================================= */}

          {parametros.mensaje && (

            <div className="mb-5 rounded-lg border border-green-900 bg-green-950/30 px-4 py-3 text-sm font-semibold text-green-300">

              ✓ {parametros.mensaje}

            </div>

          )}


          {parametros.error && (

            <div className="mb-5 rounded-lg border border-red-900 bg-red-950/30 px-4 py-3 text-sm font-semibold text-red-300">

              ⚠ {parametros.error}

            </div>

          )}


          {/* ================================================= */}
          {/* SEMÁFORO */}
          {/* ================================================= */}

          <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">


            <FiltroCard
              titulo="Todos"
              valor={
                total
              }
              href={
                generarHref(
                  "todos",
                  planActual,
                  busquedaActual
                )
              }
              activo={
                filtroActual ===
                "todos"
              }
              tono="yellow"
              icon={
                <Users
                  size={27}
                />
              }
            />


            <FiltroCard
              titulo="Activos"
              valor={
                activas
              }
              href={
                generarHref(
                  "activas",
                  planActual,
                  busquedaActual
                )
              }
              activo={
                filtroActual ===
                "activas"
              }
              tono="green"
              icon={
                <UserCheck
                  size={27}
                />
              }
            />


            <FiltroCard
              titulo="Por vencer"
              valor={
                porVencer
              }
              href={
                generarHref(
                  "por_vencer",
                  planActual,
                  busquedaActual
                )
              }
              activo={
                filtroActual ===
                "por_vencer"
              }
              tono="orange"
              icon={
                <Clock3
                  size={27}
                />
              }
            />


            <FiltroCard
              titulo="Vencidos"
              valor={
                vencidas
              }
              href={
                generarHref(
                  "vencidas",
                  planActual,
                  busquedaActual
                )
              }
              activo={
                filtroActual ===
                "vencidas"
              }
              tono="red"
              icon={
                <TriangleAlert
                  size={27}
                />
              }
            />


            <FiltroCard
              titulo="Sin membresía"
              valor={
                sinMembresia
              }
              href={
                generarHref(
                  "sin_membresia",
                  planActual,
                  busquedaActual
                )
              }
              activo={
                filtroActual ===
                "sin_membresia"
              }
              tono="gray"
              icon={
                <UserMinus
                  size={27}
                />
              }
            />


          </section>


          {/* ================================================= */}
          {/* FILTROS POR PLAN */}
          {/* ================================================= */}

          <section className="mb-6">

            <div className="flex flex-wrap gap-3">


              {/* TODAS */}

              <PlanChip
                nombre="Todas"
                cantidad={
                  basePlanes.length
                }
                href={
                  generarHref(
                    filtroActual,
                    "todos",
                    busquedaActual
                  )
                }
                activo={
                  planActual ===
                  "todos"
                }
              />


              {/* PLANES */}

              {planesResumen.map(
                (plan) => (

                  <PlanChip
                    key={
                      plan.id
                    }
                    nombre={
                      plan.nombre
                    }
                    cantidad={
                      plan.cantidad
                    }
                    href={
                      generarHref(
                        filtroActual,
                        String(
                          plan.id
                        ),
                        busquedaActual
                      )
                    }
                    activo={
                      planActual ===
                      String(
                        plan.id
                      )
                    }
                  />

                )
              )}


              {/* PAGO PENDIENTE */}

              <PagoPendienteChip
                cantidad={
                  pagosPendientes
                }
                href={
                  generarHref(
                    filtroActual,
                    "pago_pendiente",
                    busquedaActual
                  )
                }
                activo={
                  planActual ===
                  "pago_pendiente"
                }
              />


            </div>

          </section>


          {/* ================================================= */}
          {/* TABLA */}
          {/* ================================================= */}

          <section className="overflow-hidden rounded-xl border border-[#292a2f] bg-[#0d0e11]">


            <div className="overflow-x-auto">

              <table className="w-full min-w-[1180px] text-left text-sm">


                {/* CABECERA */}

                <thead className="border-b border-[#303137] bg-[#121316]">

                  <tr className="text-xs font-black uppercase tracking-wide text-[#FFD400]">

                    <th className="px-5 py-4">
                      N°
                    </th>

                    <th className="px-5 py-4">
                      Cliente
                    </th>

                    <th className="px-5 py-4">
                      Membresía
                    </th>

                    <th className="px-5 py-4">
                      Valor
                    </th>

                    <th className="px-5 py-4">
                      Pago
                    </th>

                    <th className="px-5 py-4">
                      Inicio
                    </th>

                    <th className="px-5 py-4">
                      Término
                    </th>

                    <th className="px-5 py-4">
                      Teléfono
                    </th>

                    <th className="px-5 py-4">
                      Estado
                    </th>

                  </tr>

                </thead>


                {/* FILAS */}

                <tbody className="divide-y divide-[#25262a]">


                  {clientesFiltrados.map(
                    (item) => (

                      <tr
                        key={
                          item.cliente.id
                        }
                        className="transition hover:bg-[#151619]"
                      >


                        {/* N° */}

                        <td className="px-5 py-4 font-bold text-gray-500">

                          {item.numero}

                        </td>


                        {/* CLIENTE */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">


                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FFD400] text-xs font-black text-[#FFD400]">

                              {obtenerIniciales(
                                item.cliente.nombre,
                                item.cliente.apellido
                              )}

                            </div>


                            <div>

                              <Link
                                href={`/clientes/${item.cliente.id}`}
                                className="font-bold text-white transition hover:text-[#FFD400]"
                              >

                                {item.cliente.nombre}{" "}

                                {item.cliente.apellido ??
                                  ""}

                              </Link>


                              <p className="mt-0.5 text-xs text-gray-600">
                                Ver ficha
                              </p>

                            </div>


                          </div>

                        </td>


                        {/* MEMBRESÍA */}

                        <td className="px-5 py-4">


                          {item.membresia ? (

                            <span className="whitespace-nowrap rounded-md border border-[#665500] bg-[#FFD400]/5 px-2.5 py-1 text-xs font-bold text-[#FFD400]">

                              {item.planNombre}

                            </span>

                          ) : (

                            <span className="text-gray-600">
                              Sin membresía
                            </span>

                          )}


                        </td>


                        {/* VALOR */}

                        <td className="px-5 py-4 font-bold text-gray-200">

                          {item.membresia
                            ? formatearPrecio(
                                item.membresia
                                  .precio_acordado
                              )
                            : "—"}

                        </td>


                        {/* PAGO */}

                        <td className="px-5 py-4">

                          <PagoBadge
                            membresia={
                              item.membresia
                            }
                          />

                        </td>


                        {/* INICIO */}

                        <td className="px-5 py-4 text-gray-300">

                          {item.membresia
                            ? formatearFecha(
                                item.membresia
                                  .fecha_inicio
                              )
                            : "—"}

                        </td>


                        {/* TÉRMINO */}

                        <td className="px-5 py-4 text-gray-300">

                          {item.membresia
                            ? formatearFecha(
                                item.membresia
                                  .fecha_vencimiento
                              )
                            : "—"}

                        </td>


                        {/* TELÉFONO */}

                        <td className="px-5 py-4 text-gray-300">

                          {item.cliente
                            .telefono ||
                            "—"}

                        </td>


                        {/* ESTADO */}

                        <td className="px-5 py-4">

                          <EstadoBadge
                            estado={
                              item.estadoVisual
                            }
                          />

                        </td>


                      </tr>

                    )
                  )}


                </tbody>

              </table>

            </div>


            {/* ================================================= */}
            {/* FOOTER */}
            {/* ================================================= */}

            <div className="flex flex-col justify-between gap-3 border-t border-[#292a2f] bg-[#0a0b0d] px-5 py-4 sm:flex-row sm:items-center">


              <p className="text-sm text-gray-500">

                Mostrando{" "}

                <span className="font-bold text-white">
                  {clientesFiltrados.length}
                </span>

                {" "}de{" "}

                <span className="font-bold text-white">
                  {clientesProcesados.length}
                </span>

                {" "}clientes

              </p>


              {(busquedaActual ||
                filtroActual !==
                  "todos" ||
                planActual !==
                  "todos") && (

                <Link
                  href="/clientes"
                  className="text-sm font-bold text-[#FFD400] hover:underline"
                >
                  × Limpiar filtros
                </Link>

              )}


            </div>


          </section>


          {/* ================================================= */}
          {/* SIN RESULTADOS */}
          {/* ================================================= */}

          {clientesFiltrados.length ===
            0 && (

            <div className="mt-5 rounded-xl border border-[#292a2f] bg-[#0d0e11] p-10 text-center">

              <Search
                size={36}
                className="mx-auto text-[#FFD400]"
              />

              <p className="mt-4 font-bold text-white">
                No encontramos clientes
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Prueba con otro filtro o búsqueda.
              </p>

            </div>

          )}


        </div>

      </main>

    </div>

  );

}


// ======================================================
// TARJETAS DE ESTADO
// ======================================================

function FiltroCard({
  titulo,
  valor,
  href,
  activo,
  tono,
  icon,
}: {
  titulo: string;
  valor: number;
  href: string;
  activo: boolean;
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
      className={`
        rounded-xl border bg-[#0d0e11] p-5
        transition hover:-translate-y-0.5

        ${
          activo
            ? `${estilo.border} shadow-[0_0_22px_rgba(255,212,0,0.07)]`
            : "border-[#292a2f]"
        }
      `}
    >

      <div className="flex items-center gap-4">


        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 ${estilo.border} ${estilo.color} ${estilo.bg}`}
        >

          {icon}

        </div>


        <div>

          <p className="text-xs font-black uppercase tracking-wide text-gray-400">
            {titulo}
          </p>

          <p className="mt-1 text-3xl font-black text-white">
            {valor}
          </p>

        </div>


      </div>


      <div
        className={`mt-4 h-0.5 ${estilo.bg}`}
      >

        <div
          className={`h-full w-2/3 border-t-2 ${estilo.border}`}
        />

      </div>


    </Link>

  );

}


// ======================================================
// CHIP PLAN
// ======================================================

function PlanChip({
  nombre,
  cantidad,
  href,
  activo,
}: {
  nombre: string;
  cantidad: number;
  href: string;
  activo: boolean;
}) {

  return (

    <Link
      href={href}
      className={`
        inline-flex items-center gap-3
        rounded-lg border px-4 py-3
        text-sm font-bold transition

        ${
          activo
            ? "border-[#FFD400] bg-[#FFD400] text-black"
            : "border-[#303137] bg-[#101114] text-gray-300 hover:border-[#FFD400]/70 hover:text-[#FFD400]"
        }
      `}
    >

      <span className="max-w-44 truncate">
        {nombre}
      </span>


      <span
        className={
          activo
            ? "rounded-full bg-black/15 px-2 py-0.5 text-xs"
            : "rounded-full bg-[#202125] px-2 py-0.5 text-xs text-[#FFD400]"
        }
      >

        {cantidad}

      </span>


    </Link>

  );

}


// ======================================================
// CHIP PAGO PENDIENTE
// ======================================================

function PagoPendienteChip({
  cantidad,
  href,
  activo,
}: {
  cantidad: number;
  href: string;
  activo: boolean;
}) {

  return (

    <Link
      href={href}
      className={`
        inline-flex items-center gap-3
        rounded-lg border px-4 py-3
        text-sm font-bold transition

        ${
          activo
            ? "border-orange-500 bg-orange-500/15 text-orange-400 shadow-[0_0_18px_rgba(249,115,22,0.08)]"
            : "border-orange-900/60 bg-orange-500/5 text-orange-400 hover:border-orange-500 hover:bg-orange-500/10"
        }
      `}
    >

      <span className="h-2 w-2 rounded-full bg-orange-400" />


      <span>
        Pago pendiente
      </span>


      <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-xs font-black text-orange-400">

        {cantidad}

      </span>


    </Link>

  );

}


// ======================================================
// MEMBRESÍA PRINCIPAL
// ======================================================

function obtenerMembresiaPrincipal(
  membresias: any[],
  hoy: string
) {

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
    validas.length ===
    0
  ) {

    return null;

  }


  // 1. MEMBRESÍA ACTUAL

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


  // 2. MEMBRESÍA FUTURA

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


  // 3. ÚLTIMA VENCIDA

  return validas[0];

}


// ======================================================
// CATEGORÍA
// ======================================================

function obtenerCategoria(
  membresia: any,
  hoy: string
): FiltroClientes {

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
// ESTADO VISUAL
// ======================================================

function obtenerEstadoVisual(
  estadoCliente: string,
  membresia: any,
  hoy: string
) {

  if (
    estadoCliente ===
    "inactivo"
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


  const dias =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  if (
    dias <= 3
  ) {

    return "por_vencer";

  }


  if (
    dias <= 7
  ) {

    return "proxima_vencer";

  }


  return "vigente";

}


// ======================================================
// PAGO PENDIENTE
// ======================================================

function esPagoPendiente(
  membresia: any
) {

  if (!membresia) {

    return false;

  }


  const valor =
    Number(
      membresia.precio_acordado
    );


  const totalPagado =
    (
      membresia.pagos ??
      []
    ).reduce(
      (
        total: number,
        pago: any
      ) =>
        total +
        Number(
          pago.monto
        ),
      0
    );


  return (
    valor > 0 &&
    totalPagado === 0
  );

}


// ======================================================
// BADGE PAGO
// ======================================================

function PagoBadge({
  membresia,
}: {
  membresia: any;
}) {

  if (!membresia) {

    return (
      <span className="text-gray-600">
        —
      </span>
    );

  }


  const valor =
    Number(
      membresia.precio_acordado
    );


  const pagado =
    (
      membresia.pagos ??
      []
    ).reduce(
      (
        total: number,
        pago: any
      ) =>
        total +
        Number(
          pago.monto
        ),
      0
    );


  if (
    pagado >= valor
  ) {

    return (

      <span className="font-bold text-lime-400">
        ● Pagado
      </span>

    );

  }


  if (
    pagado > 0
  ) {

    return (

      <span className="font-bold text-yellow-400">
        ● Parcial
      </span>

    );

  }


  return (

    <span className="font-bold text-orange-400">
      ● Pendiente
    </span>

  );

}


// ======================================================
// BADGE ESTADO
// ======================================================

function EstadoBadge({
  estado,
}: {
  estado: string;
}) {

  if (
    estado ===
    "vigente"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-lime-700/50 bg-lime-500/10 px-3 py-1 text-xs font-black text-lime-400">
        ● ACTIVO
      </span>

    );

  }


  if (
    estado ===
    "proxima_vencer"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-yellow-700/50 bg-yellow-500/10 px-3 py-1 text-xs font-black text-yellow-400">
        ● PRÓXIMA A VENCER
      </span>

    );

  }


  if (
    estado ===
    "por_vencer"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-orange-700/50 bg-orange-500/10 px-3 py-1 text-xs font-black text-orange-400">
        ● POR VENCER
      </span>

    );

  }


  if (
    estado ===
    "vencida"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-red-800/50 bg-red-500/10 px-3 py-1 text-xs font-black text-red-400">
        ● VENCIDO
      </span>

    );

  }


  if (
    estado ===
    "congelada"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-cyan-800/50 bg-cyan-500/10 px-3 py-1 text-xs font-black text-cyan-400">
        ● CONGELADA
      </span>

    );

  }


  if (
    estado ===
    "proxima"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-blue-800/50 bg-blue-500/10 px-3 py-1 text-xs font-black text-blue-400">
        ● PRÓXIMA
      </span>

    );

  }


  if (
    estado ===
    "inactivo"
  ) {

    return (

      <span className="whitespace-nowrap rounded-full border border-gray-700 bg-gray-500/10 px-3 py-1 text-xs font-black text-gray-400">
        ● INACTIVO
      </span>

    );

  }


  return (

    <span className="whitespace-nowrap rounded-full border border-gray-700 bg-gray-500/10 px-3 py-1 text-xs font-black text-gray-400">
      ● SIN MEMBRESÍA
    </span>

  );

}


// ======================================================
// GENERAR URL DE FILTROS
// ======================================================

function generarHref(
  filtro: FiltroClientes,
  plan: string,
  buscar: string
) {

  const parametros =
    new URLSearchParams();


  if (
    filtro !==
    "todos"
  ) {

    parametros.set(
      "filtro",
      filtro
    );

  }


  if (
    plan !==
    "todos"
  ) {

    parametros.set(
      "plan",
      plan
    );

  }


  if (
    buscar.trim()
  ) {

    parametros.set(
      "buscar",
      buscar.trim()
    );

  }


  const query =
    parametros.toString();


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

  if (
    filtro ===
      "sin_membresia" ||
    filtro ===
      "activas" ||
    filtro ===
      "por_vencer" ||
    filtro ===
      "vencidas"
  ) {

    return filtro;

  }


  return "todos";

}


// ======================================================
// RELACIÓN SUPABASE
// ======================================================

function obtenerRelacion(
  relacion: any
) {

  if (!relacion) {

    return null;

  }


  if (
    Array.isArray(
      relacion
    )
  ) {

    return (
      relacion[0] ??
      null
    );

  }


  return relacion;

}


// ======================================================
// INICIALES
// ======================================================

function obtenerIniciales(
  nombre: string,
  apellido: string | null
) {

  const primera =
    nombre
      ?.trim()
      .charAt(0) ??
    "";


  const segunda =
    apellido
      ?.trim()
      .charAt(0) ??
    "";


  return (
    primera +
    segunda
  ).toUpperCase();

}


// ======================================================
// NORMALIZAR TEXTO
// ======================================================

function normalizarTexto(
  texto: string
) {

  return texto
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .toLowerCase()
    .replace(
      /\s+/g,
      " "
    )
    .trim();

}


// ======================================================
// FECHA ACTUAL CHILE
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


  return Math.floor(
    (
      fechaTermino.getTime() -
      fechaInicio.getTime()
    ) /
      86400000
  );

}


// ======================================================
// FORMATEAR FECHA
// ======================================================

function formatearFecha(
  fecha: string
) {

  if (!fecha) {

    return "—";

  }


  const partes =
    fecha.split("-");


  return `${partes[2]}-${partes[1]}-${partes[0]}`;

}


// ======================================================
// FORMATEAR PRECIO
// ======================================================

function formatearPrecio(
  valor:
    number | string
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
    Number(
      valor
    )
  );

}