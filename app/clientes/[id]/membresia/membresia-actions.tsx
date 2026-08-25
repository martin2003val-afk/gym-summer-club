"use client";

import {
  Trash2,
} from "lucide-react";

import {
  eliminarMembresia,
} from "./actions";

import {
  EditarMembresiaModal,
} from "../editar-registros-modales";


type Plan = {
  id: number;
  nombre: string;
  activo: boolean;
  precio: number | string;
};


type Membresia = {
  id: number;
  plan_id: number;
  plan_nombre: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
  precio_acordado:
    number | string;
  estado: string;
  observaciones:
    string | null;
};


export default function MembresiaActions({
  clienteId,
  membresia,
  planes,
}: {
  clienteId: number;
  membresia: Membresia;
  planes: Plan[];
}) {

  const eliminar =
    eliminarMembresia.bind(
      null,
      clienteId,
      membresia.id
    );


  return (

    <div className="flex items-center gap-2">


      {/* ======================================== */}
      {/* EDITAR MEMBRESÍA - MODAL */}
      {/* ======================================== */}

      <EditarMembresiaModal
        clienteId={
          clienteId
        }
        membresia={
          membresia
        }
        planes={
          planes
        }
      />


      {/* ======================================== */}
      {/* ELIMINAR MEMBRESÍA */}
      {/* ======================================== */}

      <form
        action={
          eliminar
        }
        onSubmit={
          (event) => {

            const confirmar =
              window.confirm(
                `¿Eliminar permanentemente la membresía "${membresia.plan_nombre}"? También se eliminarán todos los pagos asociados.`
              );


            if (!confirmar) {
              event.preventDefault();
            }

          }
        }
      >

        <button
          type="submit"
          title="Eliminar membresía"
          className="rounded-lg border border-red-900/50 bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20"
        >

          <Trash2
            size={15}
          />

        </button>

      </form>


    </div>

  );

}