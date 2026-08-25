"use client";

import {
  useState,
} from "react";

import Link from "next/link";

import {
  CircleDollarSign,
  CreditCard,
  UserPlus,
  WalletCards,
  RotateCcw,
} from "lucide-react";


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


type DistribucionActual = {
  nombre: string;
  cantidad: number;
  porcentaje: number;
};


type DistribucionIngreso = {
  nombre: string;
  ingresos: number;
  pagos: number;
};


type Movimiento = {
  tipo:
    | "pago"
    | "membresia"
    | "cliente";

  clienteId: number;
  cliente: string;
  titulo: string;
  detalle: string;
  fecha: string;
};


type Props = {

  anioSeleccionado:
    number;

  anioActual:
    number;

  ingresosPorMes:
    number[];

  ingresosAnio:
    number;

  promedioMensual:
    number;

  distribucionActual:
    DistribucionActual[];

  distribucionIngresos:
    DistribucionIngreso[][];

  movimientos:
    Movimiento[];

};


export default function DashboardInteractivo({
  anioSeleccionado,
  anioActual,
  ingresosPorMes,
  ingresosAnio,
  promedioMensual,
  distribucionActual,
  distribucionIngresos,
  movimientos,
}: Props) {

  const [
    mesSeleccionado,
    setMesSeleccionado,
  ] =
    useState<number | null>(
      null
    );


  const mayorIngreso =
    Math.max(
      ...ingresosPorMes,
      1
    );


  const detalleMes =
    mesSeleccionado ===
      null
      ? []
      : distribucionIngresos[
          mesSeleccionado
        ] ?? [];


  const totalMesSeleccionado =
    detalleMes.reduce(
      (
        total,
        item
      ) =>
        total +
        item.ingresos,
      0
    );


  return (
    <>

      {/* ================================================== */}
      {/* HISTÓRICO + MOVIMIENTOS */}
      {/* ================================================== */}

      <section className="mb-5 grid gap-5 xl:grid-cols-[1.2fr_1fr]">


        {/* ================================================= */}
        {/* HISTÓRICO */}
        {/* ================================================= */}

        <div className="rounded-xl border border-[#292a2f] bg-[#0d0e11]">


          {/* CABECERA */}

          <div className="flex flex-col justify-between gap-4 border-b border-[#26272c] p-5 sm:flex-row sm:items-center">


            <div>

              <h2 className="flex items-center gap-2 font-black italic text-[#FFD400]">

                <CircleDollarSign
                  size={20}
                />

                HISTÓRICO DE INGRESOS

              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Haz clic en un mes para ver qué membresías generaron esos ingresos.
              </p>

            </div>


            {/* AÑO */}

            <div className="flex items-center gap-2">


              <Link
                href={`/protected?anio=${anioSeleccionado - 1}`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#303137] bg-[#111216] font-bold text-white transition hover:border-[#FFD400]"
              >
                ←
              </Link>


              <form
                method="GET"
                action="/protected"
              >

                <input
                  key={
                    anioSeleccionado
                  }
                  type="number"
                  name="anio"
                  defaultValue={
                    anioSeleccionado
                  }
                  className="h-10 w-24 rounded-lg border border-[#303137] bg-[#111216] text-center font-bold text-white outline-none focus:border-[#FFD400]"
                />

              </form>


              <Link
                href={`/protected?anio=${anioSeleccionado + 1}`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#303137] bg-[#111216] font-bold text-white transition hover:border-[#FFD400]"
              >
                →
              </Link>


              {anioSeleccionado !==
                anioActual && (

                <Link
                  href={`/protected?anio=${anioActual}`}
                  className="hidden rounded-lg border border-[#3a3b40] px-3 py-2 text-xs font-bold text-gray-300 transition hover:border-[#FFD400] hover:text-[#FFD400] sm:block"
                >
                  Año actual
                </Link>

              )}

            </div>

          </div>


          {/* TOTAL + PROMEDIO */}

          <div className="grid grid-cols-2 gap-3 border-b border-[#26272c] p-5">


            <div>

              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                Total {anioSeleccionado}
              </p>

              <p className="mt-1 text-xl font-black text-white">

                {formatearPrecio(
                  ingresosAnio
                )}

              </p>

            </div>


            <div>

              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                Promedio mensual
              </p>

              <p className="mt-1 text-xl font-black text-[#FFD400]">

                {formatearPrecio(
                  promedioMensual
                )}

              </p>

            </div>


          </div>


          {/* ================================================= */}
          {/* GRÁFICO */}
          {/* ================================================= */}

          <div className="overflow-x-auto p-5">

            <div className="min-w-[650px]">


              <div className="flex h-64 items-end gap-3 border-b border-[#34353a]">


                {ingresosPorMes.map(
                  (
                    ingreso,
                    index
                  ) => {

                    const altura =
                      ingreso === 0
                        ? 2
                        : Math.max(
                            8,
                            Math.round(
                              (
                                ingreso /
                                mayorIngreso
                              ) *
                                100
                            )
                          );


                    const seleccionado =
                      mesSeleccionado ===
                      index;


                    return (

                      <button
                        type="button"
                        key={
                          MESES[index]
                        }
                        onClick={
                          () =>
                            setMesSeleccionado(
                              index
                            )
                        }
                        className="group flex h-full flex-1 flex-col justify-end focus:outline-none"
                        title={`Ver distribución de ${MESES[index]} ${anioSeleccionado}`}
                      >


                        <div
                          className={
                            seleccionado
                              ? "mb-2 text-center text-[10px] font-black text-[#FFD400]"
                              : "mb-2 text-center text-[10px] font-bold text-gray-500"
                          }
                        >

                          {ingreso > 0
                            ? formatearPrecioCorto(
                                ingreso
                              )
                            : "$0"}

                        </div>


                        <div className="flex h-48 items-end">


                          <div
                            className={
                              seleccionado

                                ? "w-full rounded-t-md bg-[#FFE600] shadow-[0_0_22px_rgba(255,212,0,0.38)] transition-all"

                                : "w-full rounded-t-md bg-gradient-to-t from-[#8c6e00] to-[#FFD400] shadow-[0_0_14px_rgba(255,212,0,0.16)] transition-all group-hover:brightness-125"
                            }
                            style={{
                              height:
                                `${altura}%`,
                            }}
                          />


                        </div>


                      </button>

                    );

                  }
                )}


              </div>


              {/* NOMBRES MESES */}

              <div className="mt-3 flex gap-3">


                {MESES_CORTOS.map(
                  (
                    mes,
                    index
                  ) => (

                    <button
                      type="button"
                      key={
                        mes
                      }
                      onClick={
                        () =>
                          setMesSeleccionado(
                            index
                          )
                      }
                      className={
                        mesSeleccionado ===
                        index

                          ? "flex-1 text-center text-[10px] font-black text-[#FFD400]"

                          : "flex-1 text-center text-[10px] font-semibold text-gray-500 transition hover:text-[#FFD400]"
                      }
                    >

                      {mes}

                    </button>

                  )
                )}


              </div>


            </div>

          </div>


        </div>


        {/* ================================================= */}
        {/* ÚLTIMOS MOVIMIENTOS */}
        {/* ================================================= */}

        <div className="overflow-hidden rounded-xl border border-[#292a2f] bg-[#0d0e11]">


          <div className="border-b border-[#26272c] p-5">

            <h2 className="font-black italic text-[#FFD400]">
              ÚLTIMOS MOVIMIENTOS
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Actividad reciente registrada en el sistema.
            </p>

          </div>


          {movimientos.length ===
          0 ? (

            <div className="flex min-h-72 items-center justify-center p-8 text-center">

              <div>

                <p className="font-bold text-white">
                  Sin movimientos
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  La actividad reciente aparecerá aquí.
                </p>

              </div>

            </div>

          ) : (

            <div className="divide-y divide-[#25262a]">


              {movimientos.map(
                (
                  movimiento,
                  index
                ) => (

                  <Link
                    key={`${movimiento.tipo}-${movimiento.clienteId}-${index}`}
                    href={`/clientes/${movimiento.clienteId}`}
                    className="flex items-center gap-4 px-5 py-4 transition hover:bg-[#151619]"
                  >


                    <IconoMovimiento
                      tipo={
                        movimiento.tipo
                      }
                    />


                    <div className="min-w-0 flex-1">

                      <div className="flex items-center justify-between gap-3">

                        <p className="truncate text-sm font-black text-white">
                          {movimiento.titulo}
                        </p>

                        <span className="shrink-0 text-[11px] text-gray-600">
                          {movimiento.fecha}
                        </span>

                      </div>


                      <p className="mt-1 truncate text-xs font-semibold text-gray-300">
                        {movimiento.cliente}
                      </p>


                      <p className="mt-1 truncate text-xs text-gray-500">
                        {movimiento.detalle}
                      </p>

                    </div>


                  </Link>

                )
              )}


            </div>

          )}


        </div>


      </section>


      {/* ================================================== */}
      {/* DISTRIBUCIÓN */}
      {/* ================================================== */}

      <section className="rounded-xl border border-[#292a2f] bg-[#0d0e11] p-5">


        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">


          <div>

            <h2 className="font-black italic text-[#FFD400]">

              {mesSeleccionado ===
              null

                ? "DISTRIBUCIÓN ACTUAL POR MEMBRESÍA"

                : `DISTRIBUCIÓN DE INGRESOS — ${MESES[mesSeleccionado].toUpperCase()} ${anioSeleccionado}`}

            </h2>


            <p className="mt-1 text-xs text-gray-500">

              {mesSeleccionado ===
              null

                ? "Cantidad de clientes según su membresía actual."

                : "Planes que generaron los pagos registrados durante el mes seleccionado."}

            </p>

          </div>


          {mesSeleccionado !==
            null && (

            <button
              type="button"
              onClick={
                () =>
                  setMesSeleccionado(
                    null
                  )
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[#3a3b40] bg-[#121316] px-4 py-2 text-xs font-bold text-gray-300 transition hover:border-[#FFD400] hover:text-[#FFD400]"
            >

              <RotateCcw
                size={15}
              />

              Volver a distribución actual

            </button>

          )}


        </div>


        {/* ================================================= */}
        {/* DISTRIBUCIÓN ACTUAL */}
        {/* ================================================= */}

        {mesSeleccionado ===
        null ? (

          distribucionActual.length ===
          0 ? (

            <p className="text-sm text-gray-500">
              Aún no existen membresías para mostrar.
            </p>

          ) : (

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-5">


              {distribucionActual.map(
                (
                  plan,
                  index
                ) => (

                  <DistribucionActualItem
                    key={
                      plan.nombre
                    }
                    plan={
                      plan
                    }
                    indice={
                      index
                    }
                  />

                )
              )}


            </div>

          )

        ) : (

          /* ================================================= */
          /* DISTRIBUCIÓN DE INGRESOS DEL MES */
          /* ================================================= */

          detalleMes.length ===
          0 ? (

            <div className="rounded-xl border border-[#292a2f] bg-[#101114] p-8 text-center">

              <CircleDollarSign
                size={34}
                className="mx-auto text-gray-600"
              />

              <p className="mt-4 font-bold text-white">
                Sin ingresos en {MESES[mesSeleccionado]}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                No hay pagos registrados para este mes.
              </p>

            </div>

          ) : (

            <div className="grid gap-4 lg:grid-cols-2">


              {detalleMes
                .slice()
                .sort(
                  (a, b) =>
                    b.ingresos -
                    a.ingresos
                )
                .map(
                  (
                    plan
                  ) => {

                    const porcentaje =
                      totalMesSeleccionado >
                      0
                        ? (
                            plan.ingresos /
                            totalMesSeleccionado
                          ) *
                          100
                        : 0;


                    return (

                      <div
                        key={
                          plan.nombre
                        }
                        className="rounded-xl border border-[#292a2f] bg-[#101114] p-5"
                      >


                        <div className="flex items-start justify-between gap-4">


                          <div>

                            <p className="font-black text-white">
                              {plan.nombre}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">

                              {plan.pagos}{" "}

                              {plan.pagos ===
                              1
                                ? "pago"
                                : "pagos"}

                            </p>

                          </div>


                          <div className="text-right">

                            <p className="font-black text-[#FFD400]">

                              {formatearPrecio(
                                plan.ingresos
                              )}

                            </p>

                            <p className="mt-1 text-xs font-bold text-gray-400">

                              {porcentaje.toFixed(
                                1
                              )}
                              %

                            </p>

                          </div>


                        </div>


                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292a2f]">

                          <div
                            className="h-full rounded-full bg-[#FFD400]"
                            style={{
                              width:
                                `${porcentaje}%`,
                            }}
                          />

                        </div>


                      </div>

                    );

                  }
                )}


            </div>

          )

        )}


      </section>


    </>
  );

}


// ======================================================
// ICONO MOVIMIENTO
// ======================================================

function IconoMovimiento({
  tipo,
}: {
  tipo:
    | "pago"
    | "membresia"
    | "cliente";
}) {

  if (
    tipo ===
    "pago"
  ) {

    return (

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lime-800 bg-lime-500/10 text-lime-400">

        <WalletCards
          size={18}
        />

      </div>

    );

  }


  if (
    tipo ===
    "membresia"
  ) {

    return (

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#665500] bg-[#FFD400]/10 text-[#FFD400]">

        <CreditCard
          size={18}
        />

      </div>

    );

  }


  return (

    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-800 bg-blue-500/10 text-blue-400">

      <UserPlus
        size={18}
      />

    </div>

  );

}


// ======================================================
// DISTRIBUCIÓN ACTUAL
// ======================================================

function DistribucionActualItem({
  plan,
  indice,
}: {
  plan:
    DistribucionActual;

  indice:
    number;
}) {

  const colores = [
    "bg-[#FFD400]",
    "bg-lime-500",
    "bg-orange-500",
    "bg-blue-500",
    "bg-purple-500",
  ];


  const barra =
    colores[
      indice %
      colores.length
    ];


  return (

    <div>

      <div className="flex items-center justify-between gap-3">

        <p className="truncate text-sm font-bold text-gray-200">
          {plan.nombre}
        </p>

        <span className="text-sm font-black text-white">
          {plan.cantidad}
        </span>

      </div>


      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#292a2f]">

        <div
          className={`h-full rounded-full ${barra}`}
          style={{
            width:
              `${Math.max(
                plan.porcentaje,
                3
              )}%`,
          }}
        />

      </div>


      <p className="mt-2 text-xs text-gray-500">

        {plan.porcentaje.toFixed(
          1
        )}
        %

      </p>

    </div>

  );

}


// ======================================================
// MONEDA
// ======================================================

function formatearPrecio(
  valor:
    number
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


function formatearPrecioCorto(
  valor:
    number
) {

  if (
    valor >=
    1000000
  ) {

    return `$${(
      valor /
      1000000
    ).toFixed(1)}M`;

  }


  if (
    valor >=
    1000
  ) {

    return `$${Math.round(
      valor /
      1000
    )}k`;

  }


  return `$${valor}`;

}