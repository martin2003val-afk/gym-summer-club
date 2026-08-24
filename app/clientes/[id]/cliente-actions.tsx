"use client";

import Link from "next/link";

import {
  cambiarEstadoCliente,
  eliminarCliente,
} from "./actions";

type Props = {
  clienteId: number;
  estado: string;
};

export default function ClienteActions({
  clienteId,
  estado,
}: Props) {
  const estaActivo =
    estado === "activo";

  const cambiarEstado =
    cambiarEstadoCliente.bind(
      null,
      clienteId,
      estaActivo
        ? "inactivo"
        : "activo"
    );

  const eliminar =
    eliminarCliente.bind(
      null,
      clienteId
    );

  return (
    <div className="flex flex-wrap gap-2">

      {/* EDITAR */}

      <Link
        href={`/clientes/${clienteId}/editar`}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-gray-100"
      >
        Editar
      </Link>


      {/* ACTIVO / INACTIVO */}

      <form action={cambiarEstado}>
        <button
          type="submit"
          className={
            estaActivo
              ? "rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
              : "rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-100"
          }
        >
          {estaActivo
            ? "Pasar a inactivo"
            : "Activar cliente"}
        </button>
      </form>


      {/* ELIMINAR */}

      <form
  action={eliminar}
  onSubmit={(event) => {
    const confirmado = window.confirm(
      "¿ELIMINAR PERMANENTEMENTE ESTE CLIENTE?\n\n" +
      "También se eliminarán todas sus membresías y pagos históricos.\n\n" +
      "Esta acción NO se puede deshacer."
    );

    if (!confirmado) {
      event.preventDefault();
    }
  }}
>
  <button
    type="submit"
    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
  >
    Eliminar
  </button>
</form>

    </div>
  );
}