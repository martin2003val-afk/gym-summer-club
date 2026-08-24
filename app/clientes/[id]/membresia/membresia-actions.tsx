"use client";

import Link from "next/link";
import { eliminarMembresia } from "./actions";

type Props = {
  clienteId: number;
  membresiaId: number;
  nombrePlan: string;
};

export default function MembresiaActions({
  clienteId,
  membresiaId,
  nombrePlan,
}: Props) {
  const eliminar =
    eliminarMembresia.bind(
      null,
      clienteId,
      membresiaId
    );

  return (
    <div className="flex flex-wrap gap-2">

      {/* EDITAR */}
      <Link
        href={`/clientes/${clienteId}/membresia/${membresiaId}/editar`}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-100"
      >
        Editar
      </Link>

      {/* ELIMINAR */}
      <form
        action={eliminar}
        onSubmit={(event) => {
          const confirmado =
            window.confirm(
              `¿Eliminar permanentemente la membresía "${nombrePlan}"?\n\nTambién se eliminarán TODOS los pagos asociados a esta membresía.\n\nEsta acción no se puede deshacer.`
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