"use client";

import Link from "next/link";
import { eliminarPago } from "./actions";

type Props = {
  clienteId: number;
  pagoId: number;
  monto: number | string;
};

export default function PagoActions({
  clienteId,
  pagoId,
  monto,
}: Props) {
  const eliminar = eliminarPago.bind(
    null,
    clienteId,
    pagoId
  );

  const montoFormateado =
    new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(Number(monto));

  return (
    <div className="flex flex-wrap gap-2">

      <Link
        href={`/clientes/${clienteId}/pago/${pagoId}/editar`}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-100"
      >
        Editar
      </Link>

      <form
        action={eliminar}
        onSubmit={(event) => {
          const confirmado =
            window.confirm(
              `¿Eliminar permanentemente este pago de ${montoFormateado}?\n\nEsta acción no se puede deshacer.`
            );

          if (!confirmado) {
            event.preventDefault();
          }
        }}
      >
        <button
          type="submit"
          className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
        >
          Eliminar
        </button>
      </form>

    </div>
  );
}