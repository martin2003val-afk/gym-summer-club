"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { crearMembresia } from "./actions";

type Plan = {
  id: number;
  nombre: string;
  duracion_dias: number;
  precio: number | string;
  frecuencia_semanal: number | null;
};

type Props = {
  clienteId: number;
  planes: Plan[];
  fechaInicial: string;
};

export default function MembresiaForm({
  clienteId,
  planes,
  fechaInicial,
}: Props) {
  const [planId, setPlanId] =
    useState("");

  const [fechaInicio, setFechaInicio] =
    useState(fechaInicial);

  const planSeleccionado = useMemo(() => {
    return planes.find(
      (plan) =>
        String(plan.id) === planId
    );
  }, [planId, planes]);

  const fechaTermino =
    planSeleccionado && fechaInicio
      ? sumarDias(
          fechaInicio,
          planSeleccionado.duracion_dias
        )
      : "";

  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";

  return (
    <form
      action={crearMembresia}
      className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
    >
      <input
        type="hidden"
        name="cliente_id"
        value={clienteId}
      />

      <div className="grid gap-6 md:grid-cols-2">

        {/* PLAN */}

        <div className="md:col-span-2">
          <label
            htmlFor="plan_id"
            className="mb-2 block text-sm font-semibold text-gray-900"
          >
            Plan *
          </label>

          <select
            id="plan_id"
            name="plan_id"
            required
            value={planId}
            onChange={(event) =>
              setPlanId(event.target.value)
            }
            className={inputClass}
          >
            <option value="">
              Selecciona un plan
            </option>

            {planes.map((plan) => (
              <option
                key={plan.id}
                value={plan.id}
              >
                {plan.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* FECHA INICIO */}

        <div>
          <label
            htmlFor="fecha_inicio"
            className="mb-2 block text-sm font-semibold text-gray-900"
          >
            Inicio *
          </label>

          <input
            id="fecha_inicio"
            name="fecha_inicio"
            type="date"
            required
            value={fechaInicio}
            onChange={(event) =>
              setFechaInicio(
                event.target.value
              )
            }
            className={inputClass}
          />
        </div>

        {/* FECHA TÉRMINO */}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Término
          </label>

          <div className="rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 font-semibold text-gray-900">
            {fechaTermino
              ? formatearFecha(fechaTermino)
              : "Selecciona un plan"}
          </div>

          <p className="mt-1 text-xs text-gray-500">
            Se calcula automáticamente según
            la duración del plan.
          </p>
        </div>

        {/* PRECIO */}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Precio
          </label>

          <div className="rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 font-semibold text-gray-900">
            {planSeleccionado
              ? formatearPrecio(
                  planSeleccionado.precio
                )
              : "—"}
          </div>
        </div>

        {/* DURACIÓN */}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Duración
          </label>

          <div className="rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 font-semibold text-gray-900">
            {planSeleccionado
              ? `${planSeleccionado.duracion_dias} días`
              : "—"}
          </div>
        </div>

        {/* FRECUENCIA */}

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Frecuencia
          </label>

          <div className="rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 font-semibold text-gray-900">
            {!planSeleccionado
              ? "—"
              : planSeleccionado.frecuencia_semanal
                ? `${planSeleccionado.frecuencia_semanal} veces por semana`
                : "Acceso libre"}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end gap-3">
        <Link
          href={`/clientes/${clienteId}`}
          className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-900 transition hover:bg-gray-100"
        >
          Cancelar
        </Link>

        <button
          type="submit"
          disabled={!planId}
          className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Crear membresía
        </button>
      </div>
    </form>
  );
}

function sumarDias(
  fecha: string,
  cantidadDias: number
) {
  const [anio, mes, dia] = fecha
    .split("-")
    .map(Number);

  const resultado = new Date(
    Date.UTC(anio, mes - 1, dia)
  );

  resultado.setUTCDate(
    resultado.getUTCDate() + cantidadDias
  );

  return resultado
    .toISOString()
    .slice(0, 10);
}

function formatearPrecio(
  precio: number | string
) {
  return new Intl.NumberFormat(
    "es-CL",
    {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }
  ).format(Number(precio));
}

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