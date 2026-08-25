"use client";

import {
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  cambiarEstadoCliente,
  eliminarCliente,
} from "./actions";

import EditarClienteModal from "./editar-cliente-modal";


type Props = {

  clienteId:
    number;

  estadoActual:
    string;

  nombre:
    string;

  apellido:
    string | null;

  rut:
    string | null;

  telefono:
    string | null;

  email:
    string | null;

  fechaNacimiento:
    string | null;

  observaciones:
    string | null;

};


export default function ClienteActions({
  clienteId,
  estadoActual,
  nombre,
  apellido,
  rut,
  telefono,
  email,
  fechaNacimiento,
  observaciones,
}: Props) {

  const estado =
    estadoActual
      .trim()
      .toLowerCase();


  const clienteEstaActivo =
    estado ===
    "activo";


  const nuevoEstado =
    clienteEstaActivo
      ? "inactivo"
      : "activo";


  const cambiarEstado =
    cambiarEstadoCliente.bind(
      null,
      clienteId,
      nuevoEstado
    );


  const eliminar =
    eliminarCliente.bind(
      null,
      clienteId
    );


  return (

    <div className="flex flex-wrap gap-3">


      {/* EDITAR MODAL */}

      <EditarClienteModal
        clienteId={
          clienteId
        }
        nombre={
          nombre
        }
        apellido={
          apellido
        }
        rut={
          rut
        }
        telefono={
          telefono
        }
        email={
          email
        }
        fechaNacimiento={
          fechaNacimiento
        }
        observaciones={
          observaciones
        }
      />


      {/* ACTIVAR / INACTIVAR */}

      <form
        action={
          cambiarEstado
        }
      >

        <button
          type="submit"
          className={
            clienteEstaActivo

              ? "inline-flex items-center gap-2 rounded-lg border border-orange-700/60 bg-orange-500/10 px-4 py-2.5 text-sm font-bold text-orange-400 transition hover:bg-orange-500/20"

              : "inline-flex items-center gap-2 rounded-lg border border-lime-700/60 bg-lime-500/10 px-4 py-2.5 text-sm font-bold text-lime-400 transition hover:bg-lime-500/20"
          }
        >

          {clienteEstaActivo ? (

            <>

              <UserX
                size={16}
              />

              Inactivar

            </>

          ) : (

            <>

              <UserCheck
                size={16}
              />

              Activar

            </>

          )}

        </button>

      </form>


      {/* ELIMINAR */}

      <form
        action={
          eliminar
        }
        onSubmit={
          (event) => {

            const confirmar =
              window.confirm(
                "Esta acción eliminará PERMANENTEMENTE al cliente, todas sus membresías y todos sus pagos. ¿Deseas continuar?"
              );


            if (!confirmar) {
              event.preventDefault();
            }

          }
        }
      >

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg border border-red-900/70 bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-400 transition hover:bg-red-500/20"
        >

          <Trash2
            size={16}
          />

          Eliminar

        </button>

      </form>


    </div>

  );

}