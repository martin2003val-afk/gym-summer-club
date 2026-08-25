"use client";

import {
  useEffect,
  useState,
  useTransition,
} from "react";

import {
  Plus,
  X,
  UserPlus,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import {
  crearClienteModal,
} from "./actions";


export default function NuevoClienteModal() {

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
    guardando,
    iniciarTransicion,
  ] =
    useTransition();


  // ============================================
  // CERRAR CON ESC
  // ============================================

  useEffect(
    () => {

      function cerrarConEscape(
        event: KeyboardEvent
      ) {

        if (
          event.key ===
          "Escape"
        ) {
          setAbierto(false);
        }

      }


      if (abierto) {

        document.addEventListener(
          "keydown",
          cerrarConEscape
        );

        document.body.style.overflow =
          "hidden";

      }


      return () => {

        document.removeEventListener(
          "keydown",
          cerrarConEscape
        );

        document.body.style.overflow =
          "";

      };

    },
    [abierto]
  );


  // ============================================
  // GUARDAR
  // ============================================

  function guardarCliente(
    formData: FormData
  ) {

    setError("");


    iniciarTransicion(
      async () => {

        const resultado =
          await crearClienteModal(
            formData
          );


        if (!resultado.ok) {

          setError(
            resultado.error ??
              "No fue posible guardar el cliente."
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

      {/* ======================================== */}
      {/* BOTÓN */}
      {/* ======================================== */}

      <button
        type="button"
        onClick={
          () => {
            setError("");
            setAbierto(true);
          }
        }
        className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-6 text-sm font-black text-black shadow-[0_0_20px_rgba(255,212,0,0.12)] transition hover:bg-[#ffe04d]"
      >

        <Plus size={19} />

        NUEVO CLIENTE

      </button>


      {/* ======================================== */}
      {/* MODAL */}
      {/* ======================================== */}

      {abierto && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={
            () =>
              setAbierto(false)
          }
        >

          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#FFD400]/70 bg-[#0c0d0f] shadow-[0_0_50px_rgba(255,212,0,0.14)]"
            onMouseDown={
              (
                event
              ) =>
                event.stopPropagation()
            }
          >


            {/* ==================================== */}
            {/* CABECERA */}
            {/* ==================================== */}

            <div className="flex items-start justify-between border-b border-[#292a2f] px-6 py-5">


              <div>

                <div className="flex items-center gap-3">

                  <div className="flex gap-1">

                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />
                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />
                    <span className="h-6 w-1.5 skew-x-[-18deg] bg-[#FFD400]" />

                  </div>

                  <h2 className="text-2xl font-black italic text-[#FFD400]">
                    NUEVO CLIENTE
                  </h2>

                </div>


                <p className="mt-2 text-sm text-gray-400">
                  Ingresa los datos del nuevo socio.
                </p>

              </div>


              <button
                type="button"
                onClick={
                  () =>
                    setAbierto(false)
                }
                className="rounded-lg p-2 text-gray-400 transition hover:bg-[#1a1b1e] hover:text-white"
              >
                <X size={22} />
              </button>


            </div>


            {/* ==================================== */}
            {/* FORMULARIO */}
            {/* ==================================== */}

            <form
              action={
                guardarCliente
              }
              className="p-6"
            >


              {/* ERROR */}

              {error && (

                <div className="mb-5 rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

                  ⚠ {error}

                </div>

              )}


              <div className="grid gap-5 md:grid-cols-2">


                {/* NOMBRE */}

                <Campo
                  label="Nombre"
                  name="nombre"
                  placeholder="Ej: Carlos"
                  required
                />


                {/* APELLIDO */}

                <Campo
                  label="Apellido"
                  name="apellido"
                  placeholder="Ej: Martínez"
                />


                {/* RUT */}

                <Campo
                  label="RUT"
                  name="rut"
                  placeholder="Ej: 12.345.678-9"
                />


                {/* TELÉFONO */}

                <Campo
                  label="Teléfono"
                  name="telefono"
                  placeholder="Ej: +56 9 1234 5678"
                />


                {/* EMAIL */}

                <Campo
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="Ej: cliente@email.com"
                />


                {/* FECHA NACIMIENTO */}

                <div>

                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">
                    Fecha de nacimiento
                  </label>

                  <input
                    type="date"
                    name="fecha_nacimiento"
                    className="w-full rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30"
                  />

                </div>


              </div>


              {/* OBSERVACIONES */}

              <div className="mt-5">

                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">
                  Observaciones
                  <span className="ml-1 normal-case text-gray-600">
                    (opcional)
                  </span>
                </label>

                <textarea
                  name="observaciones"
                  rows={3}
                  placeholder="Información adicional del cliente..."
                  className="w-full resize-none rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30"
                />

              </div>


              {/* ==================================== */}
              {/* BOTONES */}
              {/* ==================================== */}

              <div className="mt-7 grid gap-3 sm:grid-cols-2">


                <button
                  type="button"
                  disabled={
                    guardando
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
                    guardando
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFD400] px-5 py-3 font-black text-black transition hover:bg-[#ffe04d] disabled:cursor-not-allowed disabled:opacity-50"
                >

                  <UserPlus size={18} />

                  {guardando
                    ? "GUARDANDO..."
                    : "GUARDAR CLIENTE"}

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
// CAMPO
// ======================================================

function Campo({
  label,
  name,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
  required?: boolean;
}) {

  return (

    <div>

      <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">
        {label}
      </label>

      <input
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-lg border border-[#34353a] bg-[#141518] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/30"
      />

    </div>

  );
}