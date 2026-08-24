"use client";

import Link from "next/link";
import {
  cambiarEstadoPlan,
  eliminarPlan,
} from "./actions";

type Props = {
  planId: number;
  activo: boolean;
};

export default function PlanActions({
  planId,
  activo,
}: Props) {

  const cambiarEstado = cambiarEstadoPlan.bind(
    null,
    planId,
    !activo
  );

  const eliminar = eliminarPlan.bind(
    null,
    planId
  );

  return (
    <div className="flex flex-wrap gap-2">

      {/* EDITAR */}

      <Link
        href={`/planes/${planId}/editar`}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-100"
      >
        Editar
      </Link>


      {/* ACTIVAR / DESACTIVAR */}

      <form action={cambiarEstado}>
        <button
          type="submit"
          className={
            activo
              ? "rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
              : "rounded-md border border-green-300 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
          }
        >
          {activo
            ? "Desactivar"
            : "Activar"}
        </button>
      </form>


      {/* ELIMINAR */}

      <form
        action={eliminar}
        onSubmit={(event) => {
          const confirmar = window.confirm(
            "¿Seguro que deseas eliminar este plan? Esta acción solo será posible si nunca ha sido utilizado."
          );

          if (!confirmar) {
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