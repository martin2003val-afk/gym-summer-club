"use client";

import {
  useEffect,
  useState,
  useTransition,
} from "react";

import {
  Plus,
  Pencil,
  Power,
  Trash2,
  Save,
  X,
  Dumbbell,
  CircleCheck,
  CircleOff,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import {
  crearPlanModal,
  editarPlanModal,
  cambiarEstadoPlanModal,
  eliminarPlanModal,
} from "./planes-modal-actions";


// ======================================================
// TIPOS
// ======================================================

type Plan = {

  id: number;

  nombre: string;

  descripcion:
    string | null;

  duracion_dias:
    number;

  precio:
    number | string;

  frecuencia_semanal:
    number | null;

  activo:
    boolean;

};


type ModalActivo =
  | {
      tipo: "nuevo";
    }
  | {
      tipo: "editar";
      plan: Plan;
    }
  | {
      tipo: "estado";
      plan: Plan;
    }
  | null;


// ======================================================
// COMPONENTE
// ======================================================

export default function PlanesPanel({
  planes,
}: {
  planes:
    Plan[];
}) {

  const router =
    useRouter();


  const [
    modal,
    setModal,
  ] =
    useState<ModalActivo>(
      null
    );


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    mensaje,
    setMensaje,
  ] =
    useState("");


  const [
    pendiente,
    iniciar,
  ] =
    useTransition();


  // ======================================================
  // CONTADORES
  // ======================================================

  const totalPlanes =
    planes.length;


  const planesActivos =
    planes.filter(
      (plan) =>
        plan.activo
    ).length;


  const planesInactivos =
    planes.filter(
      (plan) =>
        !plan.activo
    ).length;


  // ======================================================
  // CERRAR MODAL
  // ======================================================

  function cerrarModal() {

    if (pendiente) {
      return;
    }


    setModal(null);
    setError("");

  }


  // ======================================================
  // ESC
  // ======================================================

  useEffect(
    () => {

      function escape(
        event:
          KeyboardEvent
      ) {

        if (
          event.key ===
          "Escape" &&
          !pendiente
        ) {

          setModal(null);
          setError("");

        }

      }


      if (modal) {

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
      modal,
      pendiente,
    ]
  );


  // ======================================================
  // CREAR
  // ======================================================

  function crear(
    formData:
      FormData
  ) {

    setError("");
    setMensaje("");


    iniciar(
      async () => {

        const resultado =
          await crearPlanModal(
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible crear el plan."
          );

          return;

        }


        setModal(null);

        setMensaje(
          resultado.mensaje ??
          "Plan creado."
        );

        router.refresh();

      }
    );

  }


  // ======================================================
  // EDITAR
  // ======================================================

  function editar(
    planId:
      number,
    formData:
      FormData
  ) {

    setError("");
    setMensaje("");


    iniciar(
      async () => {

        const resultado =
          await editarPlanModal(
            planId,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible actualizar el plan."
          );

          return;

        }


        setModal(null);

        setMensaje(
          resultado.mensaje ??
          "Plan actualizado."
        );

        router.refresh();

      }
    );

  }


  // ======================================================
  // CAMBIAR ESTADO
  // ======================================================

  function cambiarEstado(
    plan:
      Plan
  ) {

    setError("");
    setMensaje("");


    iniciar(
      async () => {

        const resultado =
          await cambiarEstadoPlanModal(
            plan.id,
            !plan.activo
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible cambiar el estado."
          );

          return;

        }


        setModal(null);

        setMensaje(
          resultado.mensaje ??
          "Estado actualizado."
        );

        router.refresh();

      }
    );

  }


  // ======================================================
  // ELIMINAR
  // ======================================================

  function eliminar(
    plan:
      Plan
  ) {

    const confirmar =
      window.confirm(
        `¿Eliminar permanentemente el plan "${plan.nombre}"?\n\nSolo podrá eliminarse si nunca ha sido utilizado en una membresía.`
      );


    if (!confirmar) {
      return;
    }


    setError("");
    setMensaje("");


    iniciar(
      async () => {

        const resultado =
          await eliminarPlanModal(
            plan.id
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible eliminar el plan."
          );

          return;

        }


        setMensaje(
          resultado.mensaje ??
          "Plan eliminado."
        );

        router.refresh();

      }
    );

  }


  // ======================================================
  // UI
  // ======================================================

  return (
    <>

      {/* ============================================= */}
      {/* ENCABEZADO */}
      {/* ============================================= */}

      <header className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-start">


        <div>

          <div className="flex items-center gap-4">

            <div className="hidden gap-1 sm:flex">

              <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

              <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

              <span className="h-9 w-2 skew-x-[-18deg] bg-[#FFD400]" />

            </div>


            <h1 className="text-4xl font-black italic tracking-tight text-[#FFD400] md:text-5xl">
              PLANES
            </h1>

          </div>


          <p className="mt-2 text-gray-400">
            Configuración de membresías y precios
          </p>

        </div>


        <button
          type="button"
          onClick={
            () => {

              setError("");
              setMensaje("");

              setModal({
                tipo:
                  "nuevo",
              });

            }
          }
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-6 text-sm font-black text-black shadow-[0_0_20px_rgba(255,212,0,0.12)] transition hover:bg-[#ffe04d]"
        >

          <Plus
            size={19}
          />

          NUEVO PLAN

        </button>


      </header>


      {/* ============================================= */}
      {/* MENSAJES */}
      {/* ============================================= */}

      {mensaje && (

        <div className="mb-5 rounded-lg border border-lime-900 bg-lime-950/30 px-4 py-3 text-sm font-semibold text-lime-300">

          ✓ {mensaje}

        </div>

      )}


      {error &&
        !modal && (

        <div className="mb-5 rounded-lg border border-red-900 bg-red-950/30 px-4 py-3 text-sm font-semibold text-red-300">

          ⚠ {error}

        </div>

      )}


      {/* ============================================= */}
      {/* RESUMEN */}
      {/* ============================================= */}

      <section className="mb-6 grid gap-4 md:grid-cols-3">


        <ResumenCard
          titulo="Planes registrados"
          valor={
            totalPlanes
          }
          icon={
            <Dumbbell
              size={26}
            />
          }
          tono="yellow"
        />


        <ResumenCard
          titulo="Planes activos"
          valor={
            planesActivos
          }
          icon={
            <CircleCheck
              size={26}
            />
          }
          tono="green"
        />


        <ResumenCard
          titulo="Planes inactivos"
          valor={
            planesInactivos
          }
          icon={
            <CircleOff
              size={26}
            />
          }
          tono="gray"
        />


      </section>


      {/* ============================================= */}
      {/* TABLA */}
      {/* ============================================= */}

      <section className="overflow-hidden rounded-xl border border-[#292a2f] bg-[#0d0e11]">


        <div className="border-b border-[#292a2f] px-6 py-5">

          <h2 className="font-black italic text-[#FFD400]">
            PLANES DISPONIBLES
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Administra los planes utilizados por el gimnasio.
          </p>

        </div>


        {planes.length ===
        0 ? (

          <div className="p-10 text-center">

            <Dumbbell
              size={38}
              className="mx-auto text-[#FFD400]"
            />

            <p className="mt-4 font-bold text-white">
              No hay planes registrados
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px] text-left text-sm">


              <thead className="border-b border-[#303137] bg-[#121316]">

                <tr className="text-xs font-black uppercase tracking-wide text-[#FFD400]">

                  <th className="px-6 py-4">
                    Plan
                  </th>

                  <th className="px-5 py-4">
                    Duración
                  </th>

                  <th className="px-5 py-4">
                    Frecuencia
                  </th>

                  <th className="px-5 py-4">
                    Precio
                  </th>

                  <th className="px-5 py-4">
                    Estado
                  </th>

                  <th className="px-5 py-4">
                    Acciones
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y divide-[#25262a]">


                {planes.map(
                  (plan) => (

                    <tr
                      key={
                        plan.id
                      }
                      className="transition hover:bg-[#151619]"
                    >


                      {/* PLAN */}

                      <td className="px-6 py-5">

                        <p className="font-black text-white">
                          {plan.nombre}
                        </p>

                        <p className="mt-1 max-w-md text-xs text-gray-500">

                          {plan.descripcion ||
                            "Sin descripción"}

                        </p>

                      </td>


                      {/* DURACIÓN */}

                      <td className="px-5 py-5 font-semibold text-gray-300">

                        {plan.duracion_dias}{" "}

                        {plan.duracion_dias ===
                        1
                          ? "día"
                          : "días"}

                      </td>


                      {/* FRECUENCIA */}

                      <td className="px-5 py-5 text-gray-300">

                        {plan.frecuencia_semanal
                          ? `${plan.frecuencia_semanal} veces/semana`
                          : "Libre"}

                      </td>


                      {/* PRECIO */}

                      <td className="px-5 py-5 font-black text-[#FFD400]">

                        {formatearPrecio(
                          plan.precio
                        )}

                      </td>


                      {/* ESTADO */}

                      <td className="px-5 py-5">

                        {plan.activo ? (

                          <span className="whitespace-nowrap rounded-full border border-lime-800/60 bg-lime-500/10 px-3 py-1 text-xs font-black text-lime-400">

                            ● ACTIVO

                          </span>

                        ) : (

                          <span className="whitespace-nowrap rounded-full border border-gray-700 bg-gray-500/10 px-3 py-1 text-xs font-black text-gray-400">

                            ● INACTIVO

                          </span>

                        )}

                      </td>


                      {/* ACCIONES */}

                      <td className="px-5 py-5">

                        <div className="flex flex-wrap gap-2">


                          {/* EDITAR */}

                          <button
                            type="button"
                            onClick={
                              () => {

                                setError("");
                                setMensaje("");

                                setModal({
                                  tipo:
                                    "editar",

                                  plan,
                                });

                              }
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-[#38393e] bg-[#151619] px-3 py-2 text-xs font-bold text-gray-200 transition hover:border-[#FFD400] hover:text-[#FFD400]"
                          >

                            <Pencil
                              size={14}
                            />

                            Editar

                          </button>


                          {/* ESTADO */}

                          <button
                            type="button"
                            onClick={
                              () => {

                                setError("");
                                setMensaje("");

                                setModal({
                                  tipo:
                                    "estado",

                                  plan,
                                });

                              }
                            }
                            className={
                              plan.activo

                                ? "inline-flex items-center gap-2 rounded-lg border border-orange-800/60 bg-orange-500/10 px-3 py-2 text-xs font-bold text-orange-400 transition hover:bg-orange-500/20"

                                : "inline-flex items-center gap-2 rounded-lg border border-lime-800/60 bg-lime-500/10 px-3 py-2 text-xs font-bold text-lime-400 transition hover:bg-lime-500/20"
                            }
                          >

                            <Power
                              size={14}
                            />

                            {plan.activo
                              ? "Desactivar"
                              : "Activar"}

                          </button>


                          {/* ELIMINAR */}

                          <button
                            type="button"
                            disabled={
                              pendiente
                            }
                            onClick={
                              () =>
                                eliminar(
                                  plan
                                )
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-red-900/60 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                          >

                            <Trash2
                              size={14}
                            />

                            Eliminar

                          </button>


                        </div>

                      </td>


                    </tr>

                  )
                )}


              </tbody>

            </table>

          </div>

        )}


      </section>


      {/* ============================================= */}
      {/* MODAL NUEVO PLAN */}
      {/* ============================================= */}

      {modal?.tipo ===
        "nuevo" && (

        <Modal
          titulo="NUEVO PLAN"
          subtitulo="Crea una nueva membresía para SUMMER CLUB."
          cerrar={
            cerrarModal
          }
        >

          <PlanForm
            pendiente={
              pendiente
            }
            error={
              error
            }
            cancelar={
              cerrarModal
            }
            guardar={
              crear
            }
            textoBoton="CREAR PLAN"
          />

        </Modal>

      )}


      {/* ============================================= */}
      {/* MODAL EDITAR */}
      {/* ============================================= */}

      {modal?.tipo ===
        "editar" && (

        <Modal
          titulo="EDITAR PLAN"
          subtitulo={`Modifica la configuración de ${modal.plan.nombre}.`}
          cerrar={
            cerrarModal
          }
        >

          <PlanForm
            pendiente={
              pendiente
            }
            error={
              error
            }
            cancelar={
              cerrarModal
            }
            plan={
              modal.plan
            }
            guardar={
              (
                formData
              ) =>
                editar(
                  modal.plan.id,
                  formData
                )
            }
            textoBoton="GUARDAR CAMBIOS"
          />

        </Modal>

      )}


      {/* ============================================= */}
      {/* MODAL ACTIVAR / DESACTIVAR */}
      {/* ============================================= */}

      {modal?.tipo ===
        "estado" && (

        <Modal
          titulo={
            modal.plan.activo
              ? "DESACTIVAR PLAN"
              : "ACTIVAR PLAN"
          }
          subtitulo={
            modal.plan.nombre
          }
          cerrar={
            cerrarModal
          }
          ancho="max-w-lg"
        >

          <div>


            <div
              className={
                modal.plan.activo

                  ? "rounded-xl border border-orange-900/60 bg-orange-500/5 p-5"

                  : "rounded-xl border border-lime-900/60 bg-lime-500/5 p-5"
              }
            >

              <p className="font-bold text-white">

                {modal.plan.activo
                  ? "¿Quieres desactivar este plan?"
                  : "¿Quieres volver a activar este plan?"}

              </p>


              <p className="mt-3 text-sm leading-6 text-gray-400">

                {modal.plan.activo
                  ? "El plan dejará de estar disponible para nuevas membresías. Las membresías históricas asociadas se conservarán."
                  : "El plan volverá a estar disponible para asignarlo a nuevas membresías."}

              </p>

            </div>


            {error && (

              <div className="mt-5 rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

                ⚠ {error}

              </div>

            )}


            <div className="mt-6 grid gap-3 sm:grid-cols-2">


              <button
                type="button"
                disabled={
                  pendiente
                }
                onClick={
                  cerrarModal
                }
                className="rounded-lg border border-[#3c3d43] bg-[#141518] px-5 py-3 font-black text-gray-200 transition hover:bg-[#1d1e22] disabled:opacity-50"
              >

                CANCELAR

              </button>


              <button
                type="button"
                disabled={
                  pendiente
                }
                onClick={
                  () =>
                    cambiarEstado(
                      modal.plan
                    )
                }
                className={
                  modal.plan.activo

                    ? "inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-black text-black transition hover:bg-orange-400 disabled:opacity-50"

                    : "inline-flex items-center justify-center gap-2 rounded-lg bg-lime-500 px-5 py-3 font-black text-black transition hover:bg-lime-400 disabled:opacity-50"
                }
              >

                <Power
                  size={18}
                />

                {pendiente
                  ? "GUARDANDO..."
                  : modal.plan.activo
                    ? "DESACTIVAR"
                    : "ACTIVAR"}

              </button>


            </div>


          </div>

        </Modal>

      )}


    </>
  );

}


// ======================================================
// MODAL GENERAL
// ======================================================

function Modal({
  titulo,
  subtitulo,
  cerrar,
  children,
  ancho =
    "max-w-2xl",
}: {
  titulo:
    string;

  subtitulo:
    string;

  cerrar:
    () => void;

  children:
    React.ReactNode;

  ancho?:
    string;
}) {

  return (

    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={
        cerrar
      }
    >

      <div
        className={`max-h-[92vh] w-full ${ancho} overflow-y-auto rounded-2xl border border-[#FFD400]/70 bg-[#0c0d0f] shadow-[0_0_50px_rgba(255,212,0,0.15)]`}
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
            onClick={
              cerrar
            }
            className="rounded-lg p-2 text-gray-400 transition hover:bg-[#1a1b1e] hover:text-white"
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
// FORMULARIO PLAN
// ======================================================

function PlanForm({
  plan,
  pendiente,
  error,
  cancelar,
  guardar,
  textoBoton,
}: {
  plan?:
    Plan;

  pendiente:
    boolean;

  error:
    string;

  cancelar:
    () => void;

  guardar:
    (
      formData:
        FormData
    ) => void;

  textoBoton:
    string;
}) {

  function enviar(
    event:
      React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();


    const formData =
      new FormData(
        event.currentTarget
      );


    guardar(
      formData
    );

  }


  return (

    <form
      onSubmit={
        enviar
      }
    >


      {error && (

        <div className="mb-5 rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

          ⚠ {error}

        </div>

      )}


      <div className="grid gap-5 sm:grid-cols-2">


        {/* NOMBRE */}

        <div className="sm:col-span-2">

          <Label>
            Nombre del plan
          </Label>

          <input
            type="text"
            name="nombre"
            required
            defaultValue={
              plan?.nombre ??
              ""
            }
            placeholder="Ej: 3 veces por semana"
            className={campo}
          />

        </div>


        {/* DURACIÓN */}

        <div>

          <Label>
            Duración en días
          </Label>

          <input
            type="number"
            name="duracion_dias"
            min="1"
            step="1"
            required
            defaultValue={
              plan?.duracion_dias ??
              30
            }
            className={campo}
          />

        </div>


        {/* PRECIO */}

        <div>

          <Label>
            Precio CLP
          </Label>

          <input
            type="number"
            name="precio"
            min="0"
            step="1"
            required
            defaultValue={
              plan
                ? Number(
                    plan.precio
                  )
                : ""
            }
            placeholder="Ej: 25000"
            className={campo}
          />

        </div>


        {/* FRECUENCIA */}

        <div className="sm:col-span-2">

          <Label>
            Frecuencia semanal
          </Label>

          <input
            type="number"
            name="frecuencia_semanal"
            min="1"
            step="1"
            defaultValue={
              plan?.frecuencia_semanal ??
              ""
            }
            placeholder="Ej: 3 — dejar vacío si es libre"
            className={campo}
          />

        </div>


        {/* DESCRIPCIÓN */}

        <div className="sm:col-span-2">

          <Label>
            Descripción
          </Label>

          <textarea
            name="descripcion"
            rows={3}
            defaultValue={
              plan?.descripcion ??
              ""
            }
            placeholder="Ej: Hasta 3 entrenamientos semanales"
            className={`${campo} resize-none`}
          />

        </div>


      </div>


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
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-5 py-3 font-black text-black transition hover:bg-[#ffe04d] disabled:cursor-not-allowed disabled:opacity-50"
        >

          <Save
            size={18}
          />

          {pendiente
            ? "GUARDANDO..."
            : textoBoton}

        </button>


      </div>


    </form>

  );

}


// ======================================================
// TARJETA RESUMEN
// ======================================================

function ResumenCard({
  titulo,
  valor,
  icon,
  tono,
}: {
  titulo:
    string;

  valor:
    number;

  icon:
    React.ReactNode;

  tono:
    | "yellow"
    | "green"
    | "gray";
}) {

  const estilos = {

    yellow:
      "border-[#FFD400] text-[#FFD400] bg-[#FFD400]/10",

    green:
      "border-lime-500 text-lime-400 bg-lime-500/10",

    gray:
      "border-gray-600 text-gray-400 bg-gray-500/10",

  };


  return (

    <div className="rounded-xl border border-[#292a2f] bg-[#0d0e11] p-5">

      <div className="flex items-center gap-4">


        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 ${estilos[tono]}`}
        >

          {icon}

        </div>


        <div>

          <p className="text-xs font-black uppercase tracking-wide text-gray-400">

            {titulo}

          </p>

          <p className="mt-1 text-3xl font-black text-white">

            {valor}

          </p>

        </div>


      </div>

    </div>

  );

}


// ======================================================
// INPUTS
// ======================================================

const campo =
  "w-full rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30";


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
// MONEDA
// ======================================================

function formatearPrecio(
  valor:
    number | string
) {

  return new Intl.NumberFormat(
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
    Number(valor)
  );

}