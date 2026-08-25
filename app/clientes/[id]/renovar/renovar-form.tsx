"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  renovarCliente,
} from "./actions";


type Plan = {
  id: number;
  nombre: string;
  duracion_dias: number;
  precio: number | string;
};


type Props = {
  clienteId: number;
  planes: Plan[];
  planInicial: number | null;
  fechaInicioInicial: string;
  fechaPagoInicial: string;
};


export default function RenovarForm({
  clienteId,
  planes,
  planInicial,
  fechaInicioInicial,
  fechaPagoInicial,
}: Props) {

  const primerPlan =
    planInicial ??
    planes[0]?.id ??
    0;


  const [
    planSeleccionado,
    setPlanSeleccionado,
  ] =
    useState(
      primerPlan
    );


  const [
    fechaInicio,
    setFechaInicio,
  ] =
    useState(
      fechaInicioInicial
    );


  const plan =
    planes.find(
      (item) =>
        item.id ===
        planSeleccionado
    ) ??
    null;


  const [
    montoPago,
    setMontoPago,
  ] =
    useState(
      plan
        ? String(
            Number(
              plan.precio
            )
          )
        : ""
    );


  const fechaTermino =
    useMemo(
      () => {

        if (
          !fechaInicio ||
          !plan
        ) {
          return "";
        }


        const fecha =
          new Date(
            `${fechaInicio}T00:00:00Z`
          );


        fecha.setUTCDate(
          fecha.getUTCDate() +
          plan.duracion_dias
        );


        return fecha
          .toISOString()
          .slice(
            0,
            10
          );

      },
      [
        fechaInicio,
        plan,
      ]
    );


  function cambiarPlan(
    nuevoPlanId: number
  ) {

    setPlanSeleccionado(
      nuevoPlanId
    );


    const nuevoPlan =
      planes.find(
        (item) =>
          item.id ===
          nuevoPlanId
      );


    if (nuevoPlan) {

      setMontoPago(
        String(
          Number(
            nuevoPlan.precio
          )
        )
      );

    }
  }


  const accion =
    renovarCliente.bind(
      null,
      clienteId
    );


  return (

    <form
      action={accion}
      className="space-y-6"
    >


      {/* ====================================== */}
      {/* PLAN */}
      {/* ====================================== */}

      <div>

        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Plan
        </label>

        <select
          name="plan_id"
          value={
            planSeleccionado
          }
          onChange={
            (
              event
            ) =>
              cambiarPlan(
                Number(
                  event.target.value
                )
              )
          }
          required
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
        >

          {planes.map(
            (plan) => (

              <option
                key={plan.id}
                value={plan.id}
              >
                {plan.nombre}
              </option>

            )
          )}

        </select>

      </div>


      {/* ====================================== */}
      {/* PRECIO DEL PLAN */}
      {/* ====================================== */}

      {plan && (

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

          <p className="text-sm text-gray-500">
            Valor del plan
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatearPrecio(
              plan.precio
            )}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Duración:{" "}
            {plan.duracion_dias} días
          </p>

        </div>

      )}


      {/* ====================================== */}
      {/* FECHAS MEMBRESÍA */}
      {/* ====================================== */}

      <div className="grid gap-4 md:grid-cols-2">


        <div>

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Fecha de inicio
          </label>

          <input
            type="date"
            name="fecha_inicio"
            value={
              fechaInicio
            }
            onChange={
              (
                event
              ) =>
                setFechaInicio(
                  event.target.value
                )
            }
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
          />

        </div>


        <div>

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Fecha de término
          </label>

          <input
            type="text"
            value={
              fechaTermino
                ? formatearFecha(
                    fechaTermino
                  )
                : ""
            }
            readOnly
            className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-gray-700"
          />

          <p className="mt-1 text-xs text-gray-500">
            Se calcula automáticamente.
          </p>

        </div>

      </div>


      {/* ====================================== */}
      {/* PAGO */}
      {/* ====================================== */}

      <div className="border-t border-gray-200 pt-6">

        <h2 className="text-lg font-bold text-gray-900">
          Pago
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Puedes ingresar 0 si la membresía queda pendiente de pago.
        </p>

      </div>


      <div className="grid gap-4 md:grid-cols-2">


        <div>

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Monto pagado
          </label>

          <input
            type="number"
            name="monto_pago"
            min="0"
            step="1"
            value={
              montoPago
            }
            onChange={
              (
                event
              ) =>
                setMontoPago(
                  event.target.value
                )
            }
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
          />

        </div>


        <div>

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Fecha de pago
          </label>

          <input
            type="date"
            name="fecha_pago"
            defaultValue={
              fechaPagoInicial
            }
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
          />

        </div>

      </div>


      {/* ====================================== */}
      {/* MÉTODO */}
      {/* ====================================== */}

      <div>

        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Medio de pago
        </label>

        <select
          name="metodo_pago"
          defaultValue="transferencia"
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
        >

          <option value="transferencia">
            Transferencia
          </option>

          <option value="efectivo">
            Efectivo
          </option>

          <option value="debito">
            Débito
          </option>

          <option value="credito">
            Crédito
          </option>

          <option value="otro">
            Otro
          </option>

        </select>

      </div>


      {/* ====================================== */}
      {/* COMPROBANTE */}
      {/* ====================================== */}

      <div>

        <label className="mb-2 block text-sm font-semibold text-gray-700">
          N° de comprobante
          <span className="ml-1 font-normal text-gray-400">
            (opcional)
          </span>
        </label>

        <input
          type="text"
          name="numero_comprobante"
          placeholder="Ej: transferencia 123456"
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
        />

      </div>


      {/* ====================================== */}
      {/* OBSERVACIONES */}
      {/* ====================================== */}

      <div>

        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Observaciones
          <span className="ml-1 font-normal text-gray-400">
            (opcional)
          </span>
        </label>

        <textarea
          name="observaciones"
          rows={3}
          placeholder="Información adicional de la renovación..."
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20"
        />

      </div>


      {/* ====================================== */}
      {/* BOTÓN */}
      {/* ====================================== */}

      <button
        type="submit"
        className="w-full rounded-lg bg-gray-900 px-6 py-4 text-base font-bold text-white transition hover:bg-gray-700"
      >
        Renovar membresía y registrar pago
      </button>


    </form>
  );
}


// ======================================================
// FORMATOS
// ======================================================

function formatearPrecio(
  valor:
    | number
    | string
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