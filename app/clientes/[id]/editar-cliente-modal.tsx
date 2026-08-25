"use client";

import {
  useEffect,
  useState,
  useTransition,
} from "react";

import {
  Pencil,
  Save,
  X,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import {
  actualizarClienteModal,
} from "./cliente-modal-actions";


type Props = {

  clienteId: number;

  nombre: string;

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


export default function EditarClienteModal({
  clienteId,
  nombre,
  apellido,
  rut,
  telefono,
  email,
  fechaNacimiento,
  observaciones,
}: Props) {

  const router =
    useRouter();


  const [
    abierto,
    setAbierto,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    pendiente,
    iniciar,
  ] =
    useTransition();


  // ======================================================
  // ESCAPE + BLOQUEO DE SCROLL
  // ======================================================

  useEffect(
    () => {

      function escape(
        event: KeyboardEvent
      ) {

        if (
          event.key === "Escape" &&
          !pendiente
        ) {

          setAbierto(false);

        }

      }


      if (abierto) {

        document.addEventListener(
          "keydown",
          escape
        );

        document.body.style.overflow =
          "hidden";

      }


      return () => {

        document.removeEventListener(
          "keydown",
          escape
        );

        document.body.style.overflow =
          "";

      };

    },
    [
      abierto,
      pendiente,
    ]
  );


  // ======================================================
  // GUARDAR
  // ======================================================

  function guardar(
    formData: FormData
  ) {

    setError("");


    iniciar(
      async () => {

        const resultado =
          await actualizarClienteModal(
            clienteId,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible actualizar el cliente."
          );

          return;

        }


        setAbierto(false);

        router.refresh();

      }
    );

  }


  return (
    <>

      {/* ================================================= */}
      {/* BOTÓN EDITAR */}
      {/* ================================================= */}

      <button
        type="button"
        onClick={
          () => {

            setError("");

            setAbierto(true);

          }
        }
        className="inline-flex items-center gap-2 rounded-lg border border-[#36373c] bg-[#121316] px-4 py-2.5 text-sm font-bold text-white transition hover:border-[#FFD400] hover:text-[#FFD400]"
      >

        <Pencil
          size={16}
        />

        Editar

      </button>


      {/* ================================================= */}
      {/* MODAL */}
      {/* ================================================= */}

      {abierto && (

        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={
            () => {

              if (!pendiente) {
                setAbierto(false);
              }

            }
          }
        >

          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#FFD400]/70 bg-[#0c0d0f] shadow-[0_0_50px_rgba(255,212,0,0.15)]"
            onMouseDown={
              (event) =>
                event.stopPropagation()
            }
          >


            {/* =========================================== */}
            {/* CABECERA */}
            {/* =========================================== */}

            <div className="flex items-start justify-between border-b border-[#292a2f] px-6 py-5">


              <div>

                <div className="flex items-center gap-3">


                  <div className="flex gap-1">

                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                  </div>


                  <h2 className="text-2xl font-black italic text-[#FFD400]">

                    EDITAR CLIENTE

                  </h2>


                </div>


                <p className="mt-2 text-sm text-gray-400">

                  Modifica los datos personales del socio.

                </p>

              </div>


              <button
                type="button"
                disabled={
                  pendiente
                }
                onClick={
                  () =>
                    setAbierto(false)
                }
                className="rounded-lg p-2 text-gray-400 transition hover:bg-[#1a1b1e] hover:text-white disabled:opacity-40"
              >

                <X
                  size={22}
                />

              </button>


            </div>


            {/* =========================================== */}
            {/* FORMULARIO */}
            {/* =========================================== */}

            <form
              action={
                guardar
              }
              className="p-6"
            >


              {/* ERROR */}

              {error && (

                <div className="mb-5 rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

                  ⚠ {error}

                </div>

              )}


              <div className="grid gap-5 md:grid-cols-2">


                {/* NOMBRE */}

                <Campo
                  label="Nombre"
                  name="nombre"
                  defaultValue={
                    nombre
                  }
                  required
                />


                {/* APELLIDO */}

                <Campo
                  label="Apellido"
                  name="apellido"
                  defaultValue={
                    apellido ??
                    ""
                  }
                />


                {/* RUT */}

                <Campo
                  label="RUT"
                  name="rut"
                  defaultValue={
                    rut ??
                    ""
                  }
                />


                {/* TELÉFONO */}

                <Campo
                  label="Teléfono"
                  name="telefono"
                  defaultValue={
                    telefono ??
                    ""
                  }
                />


                {/* EMAIL */}

                <Campo
                  label="Email"
                  name="email"
                  type="email"
                  defaultValue={
                    email ??
                    ""
                  }
                />


                {/* FECHA NACIMIENTO */}

                <div>

                  <Label>
                    Fecha de nacimiento
                  </Label>

                  <input
                    type="date"
                    name="fecha_nacimiento"
                    defaultValue={
                      fechaNacimiento ??
                      ""
                    }
                    className={campo}
                  />

                </div>


              </div>


              {/* OBSERVACIONES */}

              <div className="mt-5">

                <Label>
                  Observaciones
                </Label>

                <textarea
                  name="observaciones"
                  rows={4}
                  defaultValue={
                    observaciones ??
                    ""
                  }
                  placeholder="Información adicional del cliente..."
                  className={`${campo} resize-none`}
                />

              </div>


              {/* ========================================= */}
              {/* BOTONES */}
              {/* ========================================= */}

              <div className="mt-7 grid gap-3 border-t border-[#292a2f] pt-6 sm:grid-cols-2">


                <button
                  type="button"
                  disabled={
                    pendiente
                  }
                  onClick={
                    () =>
                      setAbierto(false)
                  }
                  className="rounded-lg border border-[#3c3d43] bg-[#141518] px-5 py-3 font-black text-gray-200 transition hover:bg-[#1d1e22] disabled:opacity-50"
                >

                  CANCELAR

                </button>


                <button
                  type="submit"
                  disabled={
                    pendiente
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-5 py-3 font-black text-black transition hover:bg-[#ffe04d] disabled:opacity-50"
                >

                  <Save
                    size={18}
                  />

                  {pendiente
                    ? "GUARDANDO..."
                    : "GUARDAR CAMBIOS"}

                </button>


              </div>


            </form>


          </div>

        </div>

      )}

    </>
  );

}


// ======================================================
// ESTILOS
// ======================================================

const campo =
  "w-full rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30";


// ======================================================
// LABEL
// ======================================================

function Label({
  children,
}: {
  children:
    React.ReactNode;
}) {

  return (

    <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">

      {children}

    </label>

  );

}


// ======================================================
// CAMPO
// ======================================================

function Campo({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
}) {

  return (

    <div>

      <Label>
        {label}
      </Label>

      <input
        type={
          type
        }
        name={
          name
        }
        defaultValue={
          defaultValue
        }
        required={
          required
        }
        className={
          campo
        }
      />

    </div>

  );

}