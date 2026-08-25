"use client";

import {
  useMemo,
  useState,
  useTransition,
} from "react";

import {
  X,
  RefreshCw,
  WalletCards,
  Plus,
  CreditCard,
  Save,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import {
  crearMembresiaModal,
  registrarPagoModal,
  renovarMembresiaModal,
} from "./operaciones-actions";


// ======================================================
// TIPOS
// ======================================================

type Plan = {
  id: number;
  nombre: string;
  duracion_dias: number;
  precio: number | string;
};


type Membresia = {
  id: number;
  plan_id: number;
  plan_nombre: string;
  precio_acordado: number | string;
  fecha_inicio: string;
  fecha_vencimiento: string;
  estado: string;
};


type TipoModal =
  | "renovar"
  | "pago"
  | "membresia"
  | null;


type Props = {

  clienteId: number;

  planes: Plan[];

  membresias:
    Membresia[];

  hoy: string;

};


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OperacionesCliente({
  clienteId,
  planes,
  membresias,
  hoy,
}: Props) {

  const [
    modal,
    setModal,
  ] =
    useState<TipoModal>(
      null
    );


  function cerrar() {
    setModal(null);
  }

const tieneMembresiaActual =
  membresias.some(
    (membresia) =>
      membresia.fecha_inicio <=
        hoy &&
      membresia.fecha_vencimiento >=
        hoy &&
      membresia.estado !==
        "cancelada"
  );


  return (
    <>

      {/* ============================================ */}
      {/* BOTONES */}
      {/* ============================================ */}

      <section className="mb-6 flex flex-wrap gap-3">


      <button
  type="button"
  disabled={
    !tieneMembresiaActual
  }
  title={
    tieneMembresiaActual
      ? "Renovar membresía"
      : "El cliente no tiene una membresía actual para renovar"
  }
  onClick={
    () => {

      if (
        tieneMembresiaActual
      ) {

        setModal(
          "renovar"
        );

      }

    }
  }
  className="
    inline-flex items-center gap-2
    rounded-lg bg-[#FFD400]
    px-5 py-3
    text-sm font-black text-black
    transition hover:bg-[#ffe04d]

    disabled:cursor-not-allowed
    disabled:border
    disabled:border-[#34353a]
    disabled:bg-[#151619]
    disabled:text-gray-600
    disabled:opacity-60
  "
>

  <RefreshCw
    size={18}
  />

  RENOVAR

</button>


        <button
          type="button"
          onClick={
            () =>
              setModal(
                "pago"
              )
          }
          disabled={
            membresias.length ===
            0
          }
          className="inline-flex items-center gap-2 rounded-lg border border-lime-700 bg-lime-500/10 px-5 py-3 text-sm font-black text-lime-400 transition hover:bg-lime-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >

          <WalletCards
            size={18}
          />

          REGISTRAR PAGO

        </button>


        <button
          type="button"
          onClick={
            () =>
              setModal(
                "membresia"
              )
          }
          className="inline-flex items-center gap-2 rounded-lg border border-[#3a3b40] bg-[#111216] px-5 py-3 text-sm font-black text-white transition hover:border-[#FFD400] hover:text-[#FFD400]"
        >

          <Plus
            size={18}
          />

          NUEVA MEMBRESÍA

        </button>


      </section>


      {/* ============================================ */}
      {/* RENOVAR */}
      {/* ============================================ */}

      {modal ===
        "renovar" && (

        <Modal
          titulo="RENOVAR MEMBRESÍA"
          subtitulo="Crea la siguiente membresía y registra el pago en una sola operación."
          cerrar={
            cerrar
          }
        >

          <RenovarForm
            clienteId={
              clienteId
            }
            planes={
              planes
            }
            membresias={
              membresias
            }
            hoy={
              hoy
            }
            finalizar={
              cerrar
            }
          />

        </Modal>

      )}


      {/* ============================================ */}
      {/* REGISTRAR PAGO */}
      {/* ============================================ */}

      {modal ===
        "pago" && (

        <Modal
          titulo="REGISTRAR PAGO"
          subtitulo="Registra un abono o pago de una membresía."
          cerrar={
            cerrar
          }
        >

          <PagoForm
            clienteId={
              clienteId
            }
            membresias={
              membresias
            }
            hoy={
              hoy
            }
            finalizar={
              cerrar
            }
          />

        </Modal>

      )}


      {/* ============================================ */}
      {/* NUEVA MEMBRESÍA */}
      {/* ============================================ */}

      {modal ===
        "membresia" && (

        <Modal
          titulo="NUEVA MEMBRESÍA"
          subtitulo="Asigna un nuevo plan al cliente."
          cerrar={
            cerrar
          }
        >

          <NuevaMembresiaForm
            clienteId={
              clienteId
            }
            planes={
              planes
            }
            hoy={
              hoy
            }
            finalizar={
              cerrar
            }
          />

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
  children,
}: {
  titulo: string;
  subtitulo: string;
  cerrar: () => void;
  children:
    React.ReactNode;
}) {

  return (

    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={
        cerrar
      }
    >

      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#FFD400]/70 bg-[#0c0d0f] shadow-[0_0_50px_rgba(255,212,0,0.15)]"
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

            <X size={22} />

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
// NUEVA MEMBRESÍA
// ======================================================

function NuevaMembresiaForm({
  clienteId,
  planes,
  hoy,
  finalizar,
}: {
  clienteId: number;
  planes: Plan[];
  hoy: string;
  finalizar:
    () => void;
}) {

  const router =
    useRouter();


  const [
    pendiente,
    iniciar
  ] =
    useTransition();


  const [
    error,
    setError
  ] =
    useState("");


  const [
    planId,
    setPlanId
  ] =
    useState(
      planes[0]?.id ??
      0
    );


  const [
    fechaInicio,
    setFechaInicio
  ] =
    useState(hoy);


  const plan =
    planes.find(
      (item) =>
        item.id ===
        planId
    ) ??
    null;


  const fechaTermino =
    useMemo(
      () => {

        if (
          !plan ||
          !fechaInicio
        ) {
          return "";
        }


        return sumarDias(
          fechaInicio,
          plan.duracion_dias
        );

      },
      [
        plan,
        fechaInicio,
      ]
    );


  function enviar(
    formData: FormData
  ) {

    setError("");


    iniciar(
      async () => {

        const resultado =
          await crearMembresiaModal(
            clienteId,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible crear la membresía."
          );

          return;
        }


        finalizar();

        router.refresh();

      }
    );

  }


  if (
    planes.length === 0
  ) {

    return (

      <div className="rounded-lg border border-orange-900 bg-orange-950/30 p-5 text-orange-300">

        No existen planes activos.

      </div>

    );

  }


  return (

    <form
      action={enviar}
      className="space-y-5"
    >


      <MensajeError
        error={error}
      />


      <div>

        <Label>
          Plan
        </Label>

        <select
          name="plan_id"
          value={planId}
          onChange={
            (
              event
            ) =>
              setPlanId(
                Number(
                  event.target.value
                )
              )
          }
          className={campo}
        >

          {planes.map(
            (plan) => (

              <option
                key={plan.id}
                value={plan.id}
              >
                {plan.nombre}
              </option>

            )
          )}

        </select>

      </div>


      {plan && (

        <div className="rounded-xl border border-[#35363b] bg-[#121316] p-5">

          <p className="text-xs font-bold uppercase text-gray-500">
            Valor del plan
          </p>

          <p className="mt-1 text-2xl font-black text-[#FFD400]">

            {formatearPrecio(
              plan.precio
            )}

          </p>

        </div>

      )}


      <div className="grid gap-5 sm:grid-cols-2">

        <div>

          <Label>
            Fecha de inicio
          </Label>

          <input
            type="date"
            name="fecha_inicio"
            value={
              fechaInicio
            }
            onChange={
              (
                event
              ) =>
                setFechaInicio(
                  event.target.value
                )
            }
            required
            className={campo}
          />

        </div>


        <div>

          <Label>
            Fecha de término
          </Label>

          <input
            value={
              fechaTermino
            }
            readOnly
            className={`${campo} text-gray-400`}
          />

        </div>

      </div>


      <Botones
        pendiente={
          pendiente
        }
        texto="GUARDAR MEMBRESÍA"
        cancelar={
          finalizar
        }
      />


    </form>

  );
}


// ======================================================
// REGISTRAR PAGO
// ======================================================

function PagoForm({
  clienteId,
  membresias,
  hoy,
  finalizar,
}: {
  clienteId: number;
  membresias:
    Membresia[];
  hoy: string;
  finalizar:
    () => void;
}) {

  const router =
    useRouter();


  const [
    pendiente,
    iniciar
  ] =
    useTransition();


  const [
    error,
    setError
  ] =
    useState("");


  const membresiaInicial =
    membresias.find(
      (item) =>
        item.fecha_inicio <=
          hoy &&
        item.fecha_vencimiento >=
          hoy
    ) ??
    membresias[0];


  const [
    membresiaId,
    setMembresiaId
  ] =
    useState(
      membresiaInicial?.id ??
      0
    );


  const membresia =
    membresias.find(
      (item) =>
        item.id ===
        membresiaId
    ) ??
    null;


  const [
    monto,
    setMonto
  ] =
    useState(
      membresia
        ? String(
            Number(
              membresia
                .precio_acordado
            )
          )
        : ""
    );


  function cambiarMembresia(
    id: number
  ) {

    setMembresiaId(id);


    const seleccionada =
      membresias.find(
        (item) =>
          item.id === id
      );


    if (seleccionada) {

      setMonto(
        String(
          Number(
            seleccionada
              .precio_acordado
          )
        )
      );

    }

  }


  function enviar(
    formData: FormData
  ) {

    setError("");


    iniciar(
      async () => {

        const resultado =
          await registrarPagoModal(
            clienteId,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible registrar el pago."
          );

          return;
        }


        finalizar();

        router.refresh();

      }
    );

  }


  return (

    <form
      action={enviar}
      className="space-y-5"
    >


      <MensajeError
        error={error}
      />


      <div>

        <Label>
          Membresía
        </Label>

        <select
          name="membresia_id"
          value={
            membresiaId
          }
          onChange={
            (
              event
            ) =>
              cambiarMembresia(
                Number(
                  event.target.value
                )
              )
          }
          className={campo}
        >

          {membresias.map(
            (item) => (

              <option
                key={item.id}
                value={item.id}
              >

                {item.plan_nombre}

                {" — "}

                {item.fecha_inicio}

                {" → "}

                {item.fecha_vencimiento}

              </option>

            )
          )}

        </select>

      </div>


      <div className="grid gap-5 sm:grid-cols-2">


        <div>

          <Label>
            Monto
          </Label>

          <input
            type="number"
            name="monto"
            min="1"
            step="1"
            value={
              monto
            }
            onChange={
              (
                event
              ) =>
                setMonto(
                  event.target.value
                )
            }
            required
            className={campo}
          />

        </div>


        <div>

          <Label>
            Fecha de pago
          </Label>

          <input
            type="date"
            name="fecha_pago"
            defaultValue={
              hoy
            }
            required
            className={campo}
          />

        </div>


      </div>


      <div>

        <Label>
          Medio de pago
        </Label>

        <select
          name="metodo_pago"
          defaultValue="transferencia"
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


      <div>

        <Label>
          Comprobante
        </Label>

        <input
          type="text"
          name="numero_comprobante"
          placeholder="Opcional"
          className={campo}
        />

      </div>


      <div>

        <Label>
          Observaciones
        </Label>

        <textarea
          name="observaciones"
          rows={3}
          placeholder="Opcional"
          className={campo}
        />

      </div>


      <Botones
        pendiente={
          pendiente
        }
        texto="REGISTRAR PAGO"
        cancelar={
          finalizar
        }
      />


    </form>

  );
}


// ======================================================
// RENOVAR
// ======================================================

function RenovarForm({
  clienteId,
  planes,
  membresias,
  hoy,
  finalizar,
}: {
  clienteId: number;
  planes: Plan[];
  membresias:
    Membresia[];
  hoy: string;
  finalizar:
    () => void;
}) {

  const router =
    useRouter();


  const [
    pendiente,
    iniciar
  ] =
    useTransition();


  const [
    error,
    setError
  ] =
    useState("");


  const referencia =
    obtenerMembresiaReferencia(
      membresias,
      hoy
    );


  const planInicial =
    planes.some(
      (item) =>
        item.id ===
        referencia?.plan_id
    )
      ? referencia?.plan_id ??
        planes[0]?.id ??
        0
      : planes[0]?.id ??
        0;


  const fechaInicial =
    referencia &&
    referencia.fecha_vencimiento >=
      hoy
      ? sumarDias(
          referencia.fecha_vencimiento,
          1
        )
      : hoy;


  const [
    planId,
    setPlanId
  ] =
    useState(
      planInicial
    );


  const [
    fechaInicio,
    setFechaInicio
  ] =
    useState(
      fechaInicial
    );


  const plan =
    planes.find(
      (item) =>
        item.id ===
        planId
    ) ??
    null;


  const [
    monto,
    setMonto
  ] =
    useState(
      plan
        ? String(
            Number(
              plan.precio
            )
          )
        : ""
    );


  const fechaTermino =
    useMemo(
      () => {

        if (
          !plan ||
          !fechaInicio
        ) {
          return "";
        }


        return sumarDias(
          fechaInicio,
          plan.duracion_dias
        );

      },
      [
        plan,
        fechaInicio,
      ]
    );


  function cambiarPlan(
    id: number
  ) {

    setPlanId(id);


    const seleccionado =
      planes.find(
        (item) =>
          item.id === id
      );


    if (seleccionado) {

      setMonto(
        String(
          Number(
            seleccionado.precio
          )
        )
      );

    }

  }


  function enviar(
    formData: FormData
  ) {

    setError("");


    iniciar(
      async () => {

        const resultado =
          await renovarMembresiaModal(
            clienteId,
            formData
          );


        if (
          !resultado.ok
        ) {

          setError(
            resultado.error ??
            "No fue posible renovar."
          );

          return;
        }


        finalizar();

        router.refresh();

      }
    );

  }


  if (
    planes.length ===
    0
  ) {

    return (
      <div className="text-orange-400">
        No existen planes activos.
      </div>
    );

  }


  return (

    <form
      action={enviar}
      className="space-y-5"
    >


      <MensajeError
        error={error}
      />


      {referencia && (

        <div className="rounded-xl border border-[#35363b] bg-[#121316] p-4">

          <p className="text-xs font-bold uppercase text-gray-500">
            Membresía anterior
          </p>

          <p className="mt-1 font-black text-white">
            {referencia.plan_nombre}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Termina el{" "}
            {formatearFecha(
              referencia
                .fecha_vencimiento
            )}
          </p>

        </div>

      )}


      <div>

        <Label>
          Nuevo plan
        </Label>

        <select
          name="plan_id"
          value={
            planId
          }
          onChange={
            (
              event
            ) =>
              cambiarPlan(
                Number(
                  event.target.value
                )
              )
          }
          className={campo}
        >

          {planes.map(
            (item) => (

              <option
                key={item.id}
                value={item.id}
              >
                {item.nombre}
              </option>

            )
          )}

        </select>

      </div>


      <div className="grid gap-5 sm:grid-cols-2">


        <div>

          <Label>
            Inicio
          </Label>

          <input
            type="date"
            name="fecha_inicio"
            value={
              fechaInicio
            }
            onChange={
              (
                event
              ) =>
                setFechaInicio(
                  event.target.value
                )
            }
            required
            className={campo}
          />

        </div>


        <div>

          <Label>
            Término
          </Label>

          <input
            value={
              fechaTermino
            }
            readOnly
            className={`${campo} text-gray-400`}
          />

        </div>


      </div>


      <div className="border-t border-[#292a2f] pt-5">

        <p className="font-black italic text-[#FFD400]">
          PAGO
        </p>

      </div>


      <div className="grid gap-5 sm:grid-cols-2">


        <div>

          <Label>
            Monto pagado
          </Label>

          <input
            type="number"
            name="monto_pago"
            min="0"
            value={
              monto
            }
            onChange={
              (
                event
              ) =>
                setMonto(
                  event.target.value
                )
            }
            className={campo}
          />

        </div>


        <div>

          <Label>
            Fecha de pago
          </Label>

          <input
            type="date"
            name="fecha_pago"
            defaultValue={
              hoy
            }
            required
            className={campo}
          />

        </div>


      </div>


      <div>

        <Label>
          Medio de pago
        </Label>

        <select
          name="metodo_pago"
          defaultValue="transferencia"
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


      <div>

        <Label>
          Comprobante
        </Label>

        <input
          type="text"
          name="numero_comprobante"
          placeholder="Opcional"
          className={campo}
        />

      </div>


      <div>

        <Label>
          Observaciones
        </Label>

        <textarea
          name="observaciones"
          rows={3}
          placeholder="Opcional"
          className={campo}
        />

      </div>


      <Botones
        pendiente={
          pendiente
        }
        texto="CONFIRMAR RENOVACIÓN"
        cancelar={
          finalizar
        }
      />


    </form>

  );
}


// ======================================================
// ELEMENTOS REUTILIZABLES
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


function MensajeError({
  error,
}: {
  error: string;
}) {

  if (!error) {
    return null;
  }


  return (

    <div className="rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-300">

      ⚠ {error}

    </div>

  );
}


function Botones({
  pendiente,
  texto,
  cancelar,
}: {
  pendiente: boolean;
  texto: string;
  cancelar:
    () => void;
}) {

  return (

    <div className="grid gap-3 border-t border-[#292a2f] pt-6 sm:grid-cols-2">


      <button
        type="button"
        onClick={
          cancelar
        }
        disabled={
          pendiente
        }
        className="rounded-lg border border-[#3c3d43] bg-[#141518] px-5 py-3 font-black text-gray-200 transition hover:bg-[#1d1e22]"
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

        <Save size={18} />

        {pendiente
          ? "GUARDANDO..."
          : texto}

      </button>


    </div>

  );
}


// ======================================================
// MEMBRESÍA REFERENCIA
// ======================================================

function obtenerMembresiaReferencia(
  membresias:
    Membresia[],
  hoy: string
) {

  const ordenadas =
    [...membresias]
      .sort(
        (a, b) =>
          b.fecha_inicio.localeCompare(
            a.fecha_inicio
          )
      );


  const actual =
    ordenadas.find(
      (item) =>
        item.fecha_inicio <=
          hoy &&
        item.fecha_vencimiento >=
          hoy
    );


  if (actual) {
    return actual;
  }


  return (
    ordenadas[0] ??
    null
  );
}


// ======================================================
// SUMAR DÍAS
// ======================================================

function sumarDias(
  fecha: string,
  dias: number
) {

  const resultado =
    new Date(
      `${fecha}T00:00:00Z`
    );


  resultado.setUTCDate(
    resultado.getUTCDate() +
      dias
  );


  return resultado
    .toISOString()
    .slice(
      0,
      10
    );
}


// ======================================================
// FORMATO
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


function formatearFecha(
  fecha: string
) {

  const partes =
    fecha.split("-");


  return `${partes[2]}-${partes[1]}-${partes[0]}`;
}