"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { crearPago } from "./actions";

type Membresia = {
  id: number;
  plan_nombre: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
  precio_acordado: number;
};

type Props = {
  clienteId: number;
  membresias: Membresia[];
  fechaInicial: string;
};

export default function PagoForm({
  clienteId,
  membresias,
  fechaInicial,
}: Props) {
  const primeraMembresia = membresias[0];

  const [membresiaId, setMembresiaId] = useState(
    primeraMembresia
      ? String(primeraMembresia.id)
      : ""
  );

  const [monto, setMonto] = useState(
    primeraMembresia
      ? String(primeraMembresia.precio_acordado)
      : ""
  );

  const membresiaSeleccionada = useMemo(
    () =>
      membresias.find(
        (membresia) =>
          String(membresia.id) === membresiaId
      ),
    [membresiaId, membresias]
  );

  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";

  function cambiarMembresia(id: string) {
    setMembresiaId(id);

    const nueva = membresias.find(
      (membresia) =>
        String(membresia.id) === id
    );

    setMonto(
      nueva
        ? String(nueva.precio_acordado)
        : ""
    );
  }

  return (
    <form
      action={crearPago}
      className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
    >
      <input
        type="hidden"
        name="cliente_id"
        value={clienteId}
      />

      <div className="grid gap-6 md:grid-cols-2">

        {/* MEMBRESÍA */}
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Membresía *
          </label>

          <select
            name="membresia_id"
            required
            value={membresiaId}
            onChange={(event) =>
              cambiarMembresia(event.target.value)
            }
            className={inputClass}
          >
            {membresias.map((membresia) => (
              <option
                key={membresia.id}
                value={membresia.id}
              >
                {membresia.plan_nombre} |{" "}
                {formatearFecha(membresia.fecha_inicio)} →{" "}
                {formatearFecha(
                  membresia.fecha_vencimiento
                )}
              </option>
            ))}
          </select>
        </div>

        {/* MONTO */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Monto *
          </label>

          <input
            name="monto"
            type="number"
            min="1"
            step="1"
            required
            value={monto}
            onChange={(event) =>
              setMonto(event.target.value)
            }
            className={inputClass}
          />

          {membresiaSeleccionada && (
            <p className="mt-1 text-xs text-gray-500">
              Valor membresía:{" "}
              {formatearPrecio(
                membresiaSeleccionada.precio_acordado
              )}
            </p>
          )}
        </div>

        {/* FECHA */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Fecha de pago *
          </label>

          <input
            name="fecha_pago"
            type="date"
            required
            defaultValue={fechaInicial}
            className={inputClass}
          />
        </div>

        {/* MEDIO DE PAGO */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            Medio de pago *
          </label>

          <select
            name="metodo_pago"
            required
            defaultValue="transferencia"
            className={inputClass}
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

        {/* COMPROBANTE */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            N° comprobante{" "}
            <span className="font-normal text-gray-500">
              (opcional)
            </span>
          </label>

          <input
            name="numero_comprobante"
            className={inputClass}
            placeholder="Ej: 123456"
          />
        </div>
      </div>

      {/* OBSERVACIONES */}
      <div className="mt-6">
        <label className="mb-2 block text-sm font-semibold text-gray-900">
          Observaciones
        </label>

        <textarea
          name="observaciones"
          rows={3}
          className={inputClass}
          placeholder="Información adicional del pago..."
        />
      </div>

      {/* BOTONES */}
      <div className="mt-8 flex justify-end gap-3">
        <Link
          href={`/clientes/${clienteId}`}
          className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-900 transition hover:bg-gray-100"
        >
          Cancelar
        </Link>

        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
        >
          Registrar pago
        </button>
      </div>
    </form>
  );
}

function formatearPrecio(
  valor: number | string
) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(valor));
}

function formatearFecha(fecha: string) {
  const [anio, mes, dia] =
    fecha.split("-").map(Number);

  return `${String(dia).padStart(
    2,
    "0"
  )}-${String(mes).padStart(
    2,
    "0"
  )}-${anio}`;
}