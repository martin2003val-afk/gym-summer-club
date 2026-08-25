"use client";

import {
  useEffect,
  useState,
  useTransition,
} from "react";

import type {
  ReactNode,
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
  actualizarMembresiaModal,
  actualizarPagoModal,
} from "./editar-registros-actions";


// ======================================================
// TIPOS
// ======================================================

type Plan = {
  id: number;
  nombre: string;
  activo: boolean;
  precio: number | string;
};


type MembresiaEdicion = {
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


type MembresiaPago = {
  id: number;
  plan_nombre: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
};


type PagoEdicion = {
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


// ======================================================
// EDITAR MEMBRESÍA
// ======================================================

export function EditarMembresiaModal({
  clienteId,
  membresia,
  planes,
}: {
  clienteId: number;
  membresia: MembresiaEdicion;
  planes: Plan[];
}) {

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
  // PLAN SELECCIONADO
  // ======================================================

  const [
    planSeleccionado,
    setPlanSeleccionado,
  ] =
    useState(
      membresia.plan_id
    );


  // ======================================================
  // PRECIO ACORDADO
  // ======================================================

  const [
    precioAcordado,
    setPrecioAcordado,
  ] =
    useState(
      String(
        Number(
          membresia.precio_acordado
        )
      )
    );


  // ======================================================
  // CAMBIAR PLAN
  // ======================================================

  function cambiarPlan(
    nuevoPlanId: number
  ) {

    setPlanSeleccionado(
      nuevoPlanId
    );


    const nuevoPlan =
      planes.find(
        (plan) =>
          plan.id ===
          nuevoPlanId
      );


    if (nuevoPlan) {

      setPrecioAcordado(
        String(
          Number(
            nuevoPlan.precio
          )
        )
      );

    }

  }


  // ======================================================
  // ABRIR
  // ======================================================

  function abrirModal() {

    setError("");


    // Cada vez que abrimos,
    // restauramos los valores actuales.

    setPlanSeleccionado(
      membresia.plan_id
    );


    setPrecioAcordado(
      String(
        Number(
          membresia.precio_acordado
        )
      )
    );


    setAbierto(true);

  }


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
          await actualizarMembresiaModal(
            clienteId,
            membresia.id,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible actualizar la membresía."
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

      {/* ============================================== */}
      {/* BOTÓN EDITAR */}
      {/* ============================================== */}

      <button
        type="button"
        title="Editar membresía"
        onClick={
          abrirModal
        }
        className="rounded-lg border border-[#36373c] bg-[#151619] p-2 text-gray-300 transition hover:border-[#FFD400] hover:text-[#FFD400]"
      >

        <Pencil
          size={15}
        />

      </button>


      {/* ============================================== */}
      {/* MODAL */}
      {/* ============================================== */}

      {abierto && (

        <Modal
          titulo="EDITAR MEMBRESÍA"
          subtitulo={
            membresia.plan_nombre
          }
          cerrar={
            () =>
              setAbierto(false)
          }
          bloqueado={
            pendiente
          }
        >

          <form
            action={
              guardar
            }
          >


            <MensajeError
              error={
                error
              }
            />


            <div className="grid gap-5 sm:grid-cols-2">


              {/* ====================================== */}
              {/* PLAN */}
              {/* ====================================== */}

              <div className="sm:col-span-2">

                <Label>
                  Plan
                </Label>


                <select
                  name="plan_id"
                  value={
                    planSeleccionado
                  }
                  onChange={
                    (event) =>
                      cambiarPlan(
                        Number(
                          event.target.value
                        )
                      )
                  }
                  className={
                    campo
                  }
                >

                  {planes.map(
                    (plan) => (

                      <option
                        key={
                          plan.id
                        }
                        value={
                          plan.id
                        }
                      >

                        {plan.nombre}

                        {!plan.activo
                          ? " (Inactivo)"
                          : ""}

                      </option>

                    )
                  )}

                </select>


                {/* PRECIO OFICIAL DEL PLAN */}

                {(() => {

                  const planActual =
                    planes.find(
                      (plan) =>
                        plan.id ===
                        planSeleccionado
                    );


                  if (!planActual) {
                    return null;
                  }


                  return (

                    <p className="mt-2 text-xs text-gray-500">

                      Precio oficial del plan:{" "}

                      <span className="font-bold text-[#FFD400]">

                        {new Intl.NumberFormat(
                          "es-CL",
                          {
                            style:
                              "currency",

                            currency:
                              "CLP",

                            maximumFractionDigits:
                              0,
                          }
                        ).format(
                          Number(
                            planActual.precio
                          )
                        )}

                      </span>

                    </p>

                  );

                })()}


              </div>


              {/* ====================================== */}
              {/* FECHA INICIO */}
              {/* ====================================== */}

              <div>

                <Label>
                  Fecha de inicio
                </Label>

                <input
                  type="date"
                  name="fecha_inicio"
                  required
                  defaultValue={
                    membresia.fecha_inicio
                  }
                  className={
                    campo
                  }
                />

              </div>


              {/* ====================================== */}
              {/* FECHA TÉRMINO */}
              {/* ====================================== */}

              <div>

                <Label>
                  Fecha de término
                </Label>

                <input
                  type="date"
                  name="fecha_vencimiento"
                  required
                  defaultValue={
                    membresia.fecha_vencimiento
                  }
                  className={
                    campo
                  }
                />

              </div>


              {/* ====================================== */}
              {/* PRECIO */}
              {/* ====================================== */}

              <div>

                <Label>
                  Precio acordado
                </Label>

                <input
                  type="number"
                  name="precio_acordado"
                  min="0"
                  step="1"
                  required
                  value={
                    precioAcordado
                  }
                  onChange={
                    (event) =>
                      setPrecioAcordado(
                        event.target.value
                      )
                  }
                  className={
                    campo
                  }
                />

              </div>


              {/* ====================================== */}
              {/* ESTADO */}
              {/* ====================================== */}

              <div>

                <Label>
                  Estado
                </Label>

                <select
                  name="estado"
                  defaultValue={
                    membresia.estado
                  }
                  className={
                    campo
                  }
                >

                  <option value="activa">
                    Activa
                  </option>

                  <option value="vencida">
                    Vencida
                  </option>

                  <option value="congelada">
                    Congelada
                  </option>

                  <option value="cancelada">
                    Cancelada
                  </option>

                </select>

              </div>


              {/* ====================================== */}
              {/* OBSERVACIONES */}
              {/* ====================================== */}

              <div className="sm:col-span-2">

                <Label>
                  Observaciones
                </Label>

                <textarea
                  name="observaciones"
                  rows={3}
                  defaultValue={
                    membresia.observaciones ??
                    ""
                  }
                  placeholder="Opcional"
                  className={`${campo} resize-none`}
                />

              </div>


            </div>


            <Botones
              pendiente={
                pendiente
              }
              cancelar={
                () =>
                  setAbierto(false)
              }
              texto="GUARDAR CAMBIOS"
            />


          </form>

        </Modal>

      )}

    </>
  );

}

// ======================================================
// EDITAR PAGO
// ======================================================

export function EditarPagoModal({
  clienteId,
  pago,
  membresias,
}: {
  clienteId: number;
  pago:
    PagoEdicion;
  membresias:
    MembresiaPago[];
}) {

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


  function guardar(
    formData: FormData
  ) {

    setError("");


    iniciar(
      async () => {

        const resultado =
          await actualizarPagoModal(
            clienteId,
            pago.id,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible actualizar el pago."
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

      <button
        type="button"
        title="Editar pago"
        onClick={
          () => {

            setError("");
            setAbierto(true);

          }
        }
        className="rounded-lg border border-[#36373c] bg-[#151619] p-2 text-gray-300 transition hover:border-[#FFD400] hover:text-[#FFD400]"
      >

        <Pencil
          size={15}
        />

      </button>


      {abierto && (

        <Modal
          titulo="EDITAR PAGO"
          subtitulo="Modifica los datos del pago registrado."
          cerrar={
            () =>
              setAbierto(false)
          }
          bloqueado={
            pendiente
          }
        >

          <form
            action={guardar}
          >


            <MensajeError
              error={error}
            />


            <div className="grid gap-5 sm:grid-cols-2">


              {/* MEMBRESÍA */}

              <div className="sm:col-span-2">

                <Label>
                  Membresía
                </Label>

                <select
                  name="membresia_id"
                  defaultValue={
                    pago.membresia_id ??
                    ""
                  }
                  required
                  className={campo}
                >

                  {membresias.map(
                    (membresia) => (

                      <option
                        key={
                          membresia.id
                        }
                        value={
                          membresia.id
                        }
                      >

                        {membresia.plan_nombre}

                        {" — "}

                        {formatearFecha(
                          membresia.fecha_inicio
                        )}

                        {" → "}

                        {formatearFecha(
                          membresia.fecha_vencimiento
                        )}

                      </option>

                    )
                  )}

                </select>

              </div>


              {/* MONTO */}

              <div>

                <Label>
                  Monto
                </Label>

                <input
                  type="number"
                  name="monto"
                  min="1"
                  step="1"
                  required
                  defaultValue={
                    Number(
                      pago.monto
                    )
                  }
                  className={campo}
                />

              </div>


              {/* FECHA */}

              <div>

                <Label>
                  Fecha de pago
                </Label>

                <input
                  type="date"
                  name="fecha_pago"
                  required
                  defaultValue={
                    pago.fecha_pago
                  }
                  className={campo}
                />

              </div>


              {/* MEDIO */}

              <div className="sm:col-span-2">

                <Label>
                  Medio de pago
                </Label>

                <select
                  name="metodo_pago"
                  defaultValue={
                    pago.metodo_pago
                  }
                  className={campo}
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

              <div className="sm:col-span-2">

                <Label>
                  Comprobante
                </Label>

                <input
                  type="text"
                  name="numero_comprobante"
                  defaultValue={
                    pago.numero_comprobante ??
                    ""
                  }
                  placeholder="Opcional"
                  className={campo}
                />

              </div>


              {/* OBSERVACIONES */}

              <div className="sm:col-span-2">

                <Label>
                  Observaciones
                </Label>

                <textarea
                  name="observaciones"
                  rows={3}
                  defaultValue={
                    pago.observaciones ??
                    ""
                  }
                  placeholder="Opcional"
                  className={`${campo} resize-none`}
                />

              </div>


            </div>


            <Botones
              pendiente={
                pendiente
              }
              cancelar={
                () =>
                  setAbierto(false)
              }
              texto="GUARDAR CAMBIOS"
            />


          </form>

        </Modal>

      )}

    </>
  );

}


// ======================================================
// MODAL
// ======================================================

function Modal({
  titulo,
  subtitulo,
  cerrar,
  bloqueado,
  children,
}: {
  titulo: string;
  subtitulo: string;
  cerrar:
    () => void;
  bloqueado: boolean;
  children:
    ReactNode;
}) {

  useEffect(
    () => {

      function escape(
        event:
          KeyboardEvent
      ) {

        if (
          event.key ===
            "Escape" &&
          !bloqueado
        ) {

          cerrar();

        }

      }


      document.addEventListener(
        "keydown",
        escape
      );


      document.body.style.overflow =
        "hidden";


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
      cerrar,
      bloqueado,
    ]
  );


  return (

    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={
        () => {

          if (!bloqueado) {
            cerrar();
          }

        }
      }
    >

      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#FFD400]/70 bg-[#0c0d0f] shadow-[0_0_50px_rgba(255,212,0,0.15)]"
        onMouseDown={
          (
            event
          ) =>
            event.stopPropagation()
        }
      >


        <div className="flex items-start justify-between border-b border-[#292a2f] px-6 py-5">


          <div>

            <div className="flex items-center gap-3">

              <div className="flex gap-1">

                <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

              </div>


              <h2 className="text-2xl font-black italic text-[#FFD400]">
                {titulo}
              </h2>

            </div>


            <p className="mt-2 text-sm text-gray-400">
              {subtitulo}
            </p>

          </div>


          <button
            type="button"
            disabled={
              bloqueado
            }
            onClick={
              cerrar
            }
            className="rounded-lg p-2 text-gray-400 transition hover:bg-[#1a1b1e] hover:text-white disabled:opacity-40"
          >

            <X
              size={22}
            />

          </button>


        </div>


        <div className="p-6">

          {children}

        </div>


      </div>

    </div>

  );

}


// ======================================================
// BOTONES
// ======================================================

function Botones({
  pendiente,
  cancelar,
  texto,
}: {
  pendiente: boolean;
  cancelar:
    () => void;
  texto: string;
}) {

  return (

    <div className="mt-7 grid gap-3 border-t border-[#292a2f] pt-6 sm:grid-cols-2">


      <button
        type="button"
        disabled={
          pendiente
        }
        onClick={
          cancelar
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
          : texto}

      </button>


    </div>

  );

}


// ======================================================
// ELEMENTOS
// ======================================================

const campo =
  "w-full rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30";


function Label({
  children,
}: {
  children:
    ReactNode;
}) {

  return (

    <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">

      {children}

    </label>

  );

}


function MensajeError({
  error,
}: {
  error: string;
}) {

  if (!error) {
    return null;
  }


  return (

    <div className="mb-5 rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

      ⚠ {error}

    </div>

  );

}


function formatearFecha(
  fecha: string
) {

  const partes =
    fecha.split("-");


  return `${partes[2]}-${partes[1]}-${partes[0]}`;

}