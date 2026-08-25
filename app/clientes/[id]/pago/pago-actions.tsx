"use client";

import {
  Trash2,
} from "lucide-react";

import {
  eliminarPago,
} from "./actions";

import {
  EditarPagoModal,
} from "../editar-registros-modales";


type Membresia = {
  id: number;
  plan_nombre: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
};


type Pago = {
  id: number;
  membresia_id:
    number | null;
  monto:
    number | string;
  fecha_pago: string;
  metodo_pago: string;
  numero_comprobante:
    string | null;
  observaciones:
    string | null;
};


export default function PagoActions({
  clienteId,
  pago,
  membresias,
}: {
  clienteId:
    number;

  pago:
    Pago;

  membresias:
    Membresia[];
}) {

  const eliminar =
    eliminarPago.bind(
      null,
      clienteId,
      pago.id
    );


  return (

    <div className="flex items-center gap-2">


      <EditarPagoModal
        clienteId={
          clienteId
        }
        pago={
          pago
        }
        membresias={
          membresias
        }
      />


      <form
        action={
          eliminar
        }
        onSubmit={
          (event) => {

            const confirmar =
              window.confirm(
                "¿Eliminar permanentemente este pago? El estado Pagado/Parcial/Pendiente se actualizará automáticamente."
              );


            if (!confirmar) {
              event.preventDefault();
            }

          }
        }
      >

        <button
          type="submit"
          title="Eliminar pago"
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