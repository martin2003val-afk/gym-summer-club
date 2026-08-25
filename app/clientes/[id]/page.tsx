import Link from "next/link";
import OperacionesCliente from "./operaciones-cliente";
import {
  redirect,
} from "next/navigation";


import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Mail,
  Phone,
  User,
} from "lucide-react";

import {
  createClient,
} from "@/lib/supabase/server";

import GymSidebar from "@/components/gym-sidebar";

import ClienteActions from "./cliente-actions";

import MembresiaActions from "./membresia/membresia-actions";

import PagoActions from "./pago/pago-actions";

export const instant = false;

type PageProps = {

  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    mensaje?: string;
    error?: string;
  }>;

};


export default async function ClientePage({
  params,
  searchParams,
}: PageProps) {



  const supabase =
    await createClient();


  // ======================================================
  // AUTENTICACIÓN
  // ======================================================

  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {
    redirect("/auth/login");
  }


  const {
    id,
  } =
    await params;


  const parametros =
    await searchParams;


  const clienteId =
    Number(id);


  if (
    !Number.isInteger(
      clienteId
    ) ||
    clienteId <= 0
  ) {

    redirect(
      "/clientes"
    );

  }


  // ======================================================
  // CLIENTE
  // ======================================================

  const {
    data: cliente,
    error,
  } =
    await supabase
      .from("clientes")
      .select(`
        id,
        nombre,
        apellido,
        rut,
        telefono,
        email,
        fecha_nacimiento,
        fecha_registro,
        estado,
        observaciones,

        membresias (
          id,
          plan_id,
          fecha_inicio,
          fecha_vencimiento,
          precio_acordado,
          estado,
          observaciones,

          plan:planes (
            id,
            nombre
          ),

          pagos (
            id,
            monto,
            fecha_pago
          )
        ),

        pagos (
          id,
          membresia_id,
          monto,
          fecha_pago,
          metodo_pago,
          numero_comprobante,
          observaciones
        )
      `)
      .eq(
        "id",
        clienteId
      )
      .single();


  if (
    error ||
    !cliente
  ) {

    redirect(
      "/clientes"
    );

  }

const {
  data: planesData,
  error: planesError,
} =
  await supabase
    .from("planes")
    .select(`
      id,
      nombre,
      duracion_dias,
      precio,
      activo
    `)
    .order(
      "nombre",
      {
        ascending: true,
      }
    );


const todosLosPlanes =
  planesData ?? [];


const planesDisponibles =
  todosLosPlanes.filter(
    (plan) =>
      plan.activo
  );


if (planesError) {

  console.error(
    "Error al cargar planes:",
    planesError.message
  );

}
  await supabase
    .from("planes")
    .select(`
      id,
      nombre,
      duracion_dias,
      precio
    `)
    .eq(
      "activo",
      true
    )
    .order(
      "nombre",
      {
        ascending: true,
      }
    );


if (planesError) {

  console.error(
    "Error al cargar planes:",
    planesError.message
  );

}



  const hoy =
    obtenerFechaChile();


  // ======================================================
  // MEMBRESÍAS
  // ======================================================

  const membresias =
  (
    cliente.membresias ??
    []
  )
    .filter(
      (membresia) =>
        membresia.estado !==
        "cancelada"
    )
    .sort(
      (a, b) =>
        b.fecha_inicio.localeCompare(
          a.fecha_inicio
        )
    );


const membresiasParaOperaciones =
  membresias.map(
    (membresia) => {

      const plan =
        obtenerRelacion(
          membresia.plan
        );


      return {

        id:
          membresia.id,

        plan_id:
          membresia.plan_id,

        plan_nombre:
          plan?.nombre ??
          "Membresía",

        precio_acordado:
          membresia.precio_acordado,

        fecha_inicio:
          membresia.fecha_inicio,

        fecha_vencimiento:
          membresia.fecha_vencimiento,

        estado:
          membresia.estado,

      };

    }
  );


  const membresiaActual =
    membresias.find(
      (membresia) =>
        membresia.fecha_inicio <=
          hoy &&
        membresia.fecha_vencimiento >=
          hoy
    ) ??
    null;


  const membresiasFuturas =
    membresias
      .filter(
        (membresia) =>
          membresia.fecha_inicio >
          hoy
      )
      .sort(
        (a, b) =>
          a.fecha_inicio.localeCompare(
            b.fecha_inicio
          )
      );


  const membresiaProxima =
    membresiasFuturas[0] ??
    null;


  const membresiaDestacada =
    membresiaActual ??
    membresiaProxima ??
    null;


  // ======================================================
  // PAGOS
  // ======================================================

  const pagos =
    (
      cliente.pagos ??
      []
    )
      .sort(
        (a, b) =>
          b.fecha_pago.localeCompare(
            a.fecha_pago
          )
      );


  // ======================================================
  // INICIALES
  // ======================================================

  const iniciales =
    obtenerIniciales(
      cliente.nombre,
      cliente.apellido
    );


  // ======================================================
  // UI
  // ======================================================

  return (

    <div className="min-h-screen bg-[#07090c]">

      <GymSidebar
        active="clientes"
      />


      <main className="min-h-screen bg-[#07090c] text-white md:pl-[260px]">

        <div className="mx-auto max-w-[1600px] p-5 md:p-8 xl:p-10">


          {/* ========================================= */}
          {/* VOLVER */}
          {/* ========================================= */}

          <Link
            href="/clientes"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#FFD400]"
          >

            <ArrowLeft
              size={17}
            />

            Volver a clientes

          </Link>


          {/* ========================================= */}
          {/* ENCABEZADO CLIENTE */}
          {/* ========================================= */}

          <section className="mb-6 rounded-xl border border-[#292a2f] bg-[#0d0e11] p-6">


            <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">


              <div className="flex items-center gap-5">


                {/* AVATAR */}

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#FFD400] bg-[#FFD400]/5 text-2xl font-black text-[#FFD400] shadow-[0_0_25px_rgba(255,212,0,0.08)]">

                  {iniciales}

                </div>


                {/* NOMBRE */}

                <div>

                  <div className="flex flex-wrap items-center gap-3">

                    <h1 className="text-3xl font-black text-white md:text-4xl">

                      {cliente.nombre}{" "}

                      {cliente.apellido ??
                        ""}

                    </h1>


                    {cliente.estado ===
                    "activo" ? (

                      <span className="rounded-full border border-lime-800/60 bg-lime-500/10 px-3 py-1 text-xs font-black text-lime-400">
                        ● ACTIVO
                      </span>

                    ) : (

                      <span className="rounded-full border border-gray-700 bg-gray-500/10 px-3 py-1 text-xs font-black text-gray-400">
                        ● INACTIVO
                      </span>

                    )}


                  </div>


                  <p className="mt-2 text-sm text-gray-500">

                    Cliente N° {cliente.id}

                    {" · "}

                    Registrado el{" "}

                    {formatearFecha(
                      cliente.fecha_registro
                    )}

                  </p>

                </div>


              </div>


              {/* ACCIONES */}

             <ClienteActions
  clienteId={
    cliente.id
  }
  estadoActual={
    cliente.estado
  }
  nombre={
    cliente.nombre
  }
  apellido={
    cliente.apellido
  }
  rut={
    cliente.rut
  }
  telefono={
    cliente.telefono
  }
  email={
    cliente.email
  }
  fechaNacimiento={
    cliente.fecha_nacimiento
  }
  observaciones={
    cliente.observaciones
  }
/>


            </div>

          </section>


          {/* ========================================= */}
          {/* MENSAJES */}
          {/* ========================================= */}

          {parametros.mensaje && (

            <div className="mb-6 rounded-lg border border-green-900 bg-green-950/30 px-4 py-3 text-sm font-semibold text-green-300">

              ✓ {parametros.mensaje}

            </div>

          )}


          {parametros.error && (

            <div className="mb-6 rounded-lg border border-red-900 bg-red-950/30 px-4 py-3 text-sm font-semibold text-red-300">

              ⚠ {parametros.error}

            </div>

          )}


          {/* ========================================= */}
          {/* ACCIONES OPERATIVAS */}
          {/* ========================================= */}

          <OperacionesCliente
  clienteId={cliente.id}
  planes={planesDisponibles}
  membresias={membresiasParaOperaciones}
  hoy={hoy}
/>


          {/* ========================================= */}
          {/* INFORMACIÓN + PLAN */}
          {/* ========================================= */}

          <section className="mb-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">


            {/* ===================================== */}
            {/* INFORMACIÓN PERSONAL */}
            {/* ===================================== */}

            <div className="rounded-xl border border-[#292a2f] bg-[#0d0e11]">


              <div className="border-b border-[#292a2f] px-6 py-5">

                <h2 className="font-black italic text-[#FFD400]">
                  INFORMACIÓN PERSONAL
                </h2>

              </div>


              <div className="grid gap-5 p-6 sm:grid-cols-2">


                <Dato
                  icon={
                    <User
                      size={18}
                    />
                  }
                  titulo="RUT"
                  valor={
                    cliente.rut ||
                    "No registrado"
                  }
                />


                <Dato
                  icon={
                    <Phone
                      size={18}
                    />
                  }
                  titulo="Teléfono"
                  valor={
                    cliente.telefono ||
                    "No registrado"
                  }
                />


                <Dato
                  icon={
                    <Mail
                      size={18}
                    />
                  }
                  titulo="Email"
                  valor={
                    cliente.email ||
                    "No registrado"
                  }
                />


                <Dato
                  icon={
                    <CalendarDays
                      size={18}
                    />
                  }
                  titulo="Nacimiento"
                  valor={
                    cliente.fecha_nacimiento
                      ? formatearFecha(
                          cliente.fecha_nacimiento
                        )
                      : "No registrado"
                  }
                />


              </div>


              {cliente.observaciones && (

                <div className="border-t border-[#292a2f] px-6 py-5">

                  <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                    Observaciones
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {cliente.observaciones}
                  </p>

                </div>

              )}


            </div>


            {/* ===================================== */}
            {/* PLAN ACTUAL */}
            {/* ===================================== */}

            <div className="rounded-xl border border-[#292a2f] bg-[#0d0e11]">


              <div className="flex items-center justify-between border-b border-[#292a2f] px-6 py-5">

                <h2 className="font-black italic text-[#FFD400]">

                  {membresiaActual
                    ? "PLAN ACTUAL"
                    : membresiaProxima
                      ? "PRÓXIMA MEMBRESÍA"
                      : "PLAN ACTUAL"}

                </h2>


                {membresiaDestacada && (

                  <EstadoMembresiaBadge
                    membresia={
                      membresiaDestacada
                    }
                    hoy={
                      hoy
                    }
                  />

                )}

              </div>


              {!membresiaDestacada ? (

                <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">

                  <CreditCard
                    size={40}
                    className="text-[#FFD400]"
                  />

                  <p className="mt-4 font-bold text-white">
                    Sin membresía
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Este cliente todavía no tiene una membresía registrada.
                  </p>


                  

                </div>

              ) : (

                <PlanActual
                  membresia={
                    membresiaDestacada
                  }
                  hoy={
                    hoy
                  }
                />

              )}


            </div>


          </section>


          {/* ========================================= */}
          {/* HISTORIAL MEMBRESÍAS */}
          {/* ========================================= */}

          <section className="mb-6 overflow-hidden rounded-xl border border-[#292a2f] bg-[#0d0e11]">


            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292a2f] px-6 py-5">

              <div>

                <h2 className="font-black italic text-[#FFD400]">
                  HISTORIAL DE MEMBRESÍAS
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {membresias.length} membresía
                  {membresias.length !==
                  1
                    ? "s"
                    : ""} registrada
                  {membresias.length !==
                  1
                    ? "s"
                    : ""}
                </p>

              </div>


             

            </div>


            {membresias.length ===
            0 ? (

              <div className="p-8 text-center text-sm text-gray-500">
                No hay membresías registradas.
              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[900px] text-left text-sm">


                  <thead className="bg-[#121316] text-xs font-black uppercase tracking-wide text-[#FFD400]">

                    <tr>

                      <th className="px-5 py-4">
                        Plan
                      </th>

                      <th className="px-5 py-4">
                        Inicio
                      </th>

                      <th className="px-5 py-4">
                        Término
                      </th>

                      <th className="px-5 py-4">
                        Valor
                      </th>

                      <th className="px-5 py-4">
                        Pago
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


                    {membresias.map(
                      (membresia) => {

                        const plan =
                          obtenerRelacion(
                            membresia.plan
                          );


                        return (

                          <tr
                            key={
                              membresia.id
                            }
                            className="transition hover:bg-[#151619]"
                          >

                            <td className="px-5 py-4 font-bold text-white">

                              {plan?.nombre ??
                                "—"}

                            </td>


                            <td className="px-5 py-4 text-gray-300">

                              {formatearFecha(
                                membresia.fecha_inicio
                              )}

                            </td>


                            <td className="px-5 py-4 text-gray-300">

                              {formatearFecha(
                                membresia.fecha_vencimiento
                              )}

                            </td>


                            <td className="px-5 py-4 font-bold text-gray-200">

                              {formatearPrecio(
                                membresia.precio_acordado
                              )}

                            </td>


                            <td className="px-5 py-4">

                              <PagoMembresiaBadge
                                membresia={
                                  membresia
                                }
                              />

                            </td>


                            <td className="px-5 py-4">

                              <EstadoMembresiaBadge
                                membresia={
                                  membresia
                                }
                                hoy={
                                  hoy
                                }
                              />

                            </td>


                            <td className="px-5 py-4">

                              <MembresiaActions
  clienteId={
    cliente.id
  }
  membresia={{
    id:
      membresia.id,

    plan_id:
      membresia.plan_id,

    plan_nombre:
      plan?.nombre ??
      "Membresía",

    fecha_inicio:
      membresia.fecha_inicio,

    fecha_vencimiento:
      membresia.fecha_vencimiento,

    precio_acordado:
      membresia.precio_acordado,

    estado:
      membresia.estado,

    observaciones:
      membresia.observaciones,
  }}
 planes={
  todosLosPlanes.map(
    (plan) => ({
      id:
        plan.id,

      nombre:
        plan.nombre,

      activo:
        plan.activo,

      precio:
        plan.precio,
    })
  )
}
/>

                            </td>


                          </tr>

                        );

                      }
                    )}


                  </tbody>


                </table>

              </div>

            )}


          </section>


          {/* ========================================= */}
          {/* HISTORIAL PAGOS */}
          {/* ========================================= */}

          <section className="overflow-hidden rounded-xl border border-[#292a2f] bg-[#0d0e11]">


            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292a2f] px-6 py-5">


              <div>

                <h2 className="font-black italic text-[#FFD400]">
                  HISTORIAL DE PAGOS
                </h2>

                <p className="mt-1 text-xs text-gray-500">

                  {pagos.length} pago
                  {pagos.length !==
                  1
                    ? "s"
                    : ""} registrado
                  {pagos.length !==
                  1
                    ? "s"
                    : ""}

                </p>

              </div>


              


            </div>


            {pagos.length ===
            0 ? (

              <div className="p-8 text-center text-sm text-gray-500">
                No hay pagos registrados.
              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[900px] text-left text-sm">


                  <thead className="bg-[#121316] text-xs font-black uppercase tracking-wide text-[#FFD400]">

                    <tr>

                      <th className="px-5 py-4">
                        Fecha
                      </th>

                      <th className="px-5 py-4">
                        Monto
                      </th>

                      <th className="px-5 py-4">
                        Medio
                      </th>

                      <th className="px-5 py-4">
                        Comprobante
                      </th>

                      <th className="px-5 py-4">
                        Observaciones
                      </th>

                      <th className="px-5 py-4">
                        Acciones
                      </th>

                    </tr>

                  </thead>


                  <tbody className="divide-y divide-[#25262a]">


                    {pagos.map(
                      (pago) => (

                        <tr
                          key={
                            pago.id
                          }
                          className="transition hover:bg-[#151619]"
                        >


                          <td className="px-5 py-4 text-gray-300">

                            {formatearFecha(
                              pago.fecha_pago
                            )}

                          </td>


                          <td className="px-5 py-4 font-black text-lime-400">

                            {formatearPrecio(
                              pago.monto
                            )}

                          </td>


                          <td className="px-5 py-4 text-gray-300">

                            {formatearMetodoPago(
                              pago.metodo_pago
                            )}

                          </td>


                          <td className="px-5 py-4 text-gray-400">

                            {pago.numero_comprobante ||
                              "—"}

                          </td>


                          <td className="max-w-xs px-5 py-4 text-gray-400">

                            <span className="line-clamp-2">

                              {pago.observaciones ||
                                "—"}

                            </span>

                          </td>


                          <td className="px-5 py-4">

                           <PagoActions
  clienteId={
    cliente.id
  }
  pago={{
    id:
      pago.id,

    membresia_id:
      pago.membresia_id,

    monto:
      pago.monto,

    fecha_pago:
      pago.fecha_pago,

    metodo_pago:
      pago.metodo_pago,

    numero_comprobante:
      pago.numero_comprobante,

    observaciones:
      pago.observaciones,
  }}
  membresias={
    membresias.map(
      (membresia) => {

        const plan =
          obtenerRelacion(
            membresia.plan
          );


        return {

          id:
            membresia.id,

          plan_nombre:
            plan?.nombre ??
            "Membresía",

          fecha_inicio:
            membresia.fecha_inicio,

          fecha_vencimiento:
            membresia.fecha_vencimiento,

        };

      }
    )
  }
/>

                          </td>


                        </tr>

                      )
                    )}


                  </tbody>

                </table>

              </div>

            )}


          </section>


        </div>

      </main>

    </div>

  );
}


// ======================================================
// DATO PERSONAL
// ======================================================

function Dato({
  icon,
  titulo,
  valor,
}: {
  icon:
    React.ReactNode;
  titulo: string;
  valor: string;
}) {

  return (

    <div className="flex gap-3">


      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#34353a] bg-[#151619] text-[#FFD400]">

        {icon}

      </div>


      <div className="min-w-0">

        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
          {titulo}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-gray-200">
          {valor}
        </p>

      </div>


    </div>

  );
}


// ======================================================
// PLAN ACTUAL
// ======================================================

function PlanActual({
  membresia,
  hoy,
}: {
  membresia:
    any;
  hoy: string;
}) {

  const plan =
    obtenerRelacion(
      membresia.plan
    );


  const totalPagado =
    obtenerTotalPagado(
      membresia
    );


  const valor =
    Number(
      membresia.precio_acordado
    );


  const porcentaje =
    valor > 0
      ? Math.min(
          (
            totalPagado /
            valor
          ) *
            100,
          100
        )
      : 0;


  const dias =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  return (

    <div className="p-6">


      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">


        <div>

          <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
            Membresía
          </p>

          <p className="mt-2 text-2xl font-black text-white">

            {plan?.nombre ??
              "—"}

          </p>

        </div>


        <div className="sm:text-right">

          <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
            Valor
          </p>

          <p className="mt-2 text-2xl font-black text-[#FFD400]">

            {formatearPrecio(
              membresia.precio_acordado
            )}

          </p>

        </div>


      </div>


      <div className="mt-6 grid gap-4 sm:grid-cols-3">


        <MiniDato
          titulo="Inicio"
          valor={
            formatearFecha(
              membresia.fecha_inicio
            )
          }
        />


        <MiniDato
          titulo="Término"
          valor={
            formatearFecha(
              membresia.fecha_vencimiento
            )
          }
        />


        <MiniDato
          titulo="Restante"
          valor={
            membresia.fecha_inicio >
            hoy
              ? "Próxima"
              : dias >= 0
                ? `${dias} día${dias === 1 ? "" : "s"}`
                : "Vencida"
          }
        />


      </div>


      {/* PAGO */}

      <div className="mt-6 border-t border-[#292a2f] pt-5">


        <div className="mb-3 flex items-center justify-between gap-3">

          <p className="text-sm font-bold text-gray-300">
            Estado de pago
          </p>

          <p className="text-sm font-black text-white">

            {formatearPrecio(
              totalPagado
            )}

            {" / "}

            {formatearPrecio(
              valor
            )}

          </p>

        </div>


        <div className="h-2 overflow-hidden rounded-full bg-[#292a2f]">

          <div
            className={
              porcentaje >= 100
                ? "h-full rounded-full bg-lime-500"
                : "h-full rounded-full bg-[#FFD400]"
            }
            style={{
              width:
                `${porcentaje}%`,
            }}
          />

        </div>


        <div className="mt-3">

          <PagoMembresiaBadge
            membresia={
              membresia
            }
          />

        </div>


      </div>


    </div>

  );
}


// ======================================================
// MINI DATO
// ======================================================

function MiniDato({
  titulo,
  valor,
}: {
  titulo: string;
  valor: string;
}) {

  return (

    <div className="rounded-lg border border-[#292a2f] bg-[#121316] p-4">

      <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
        {titulo}
      </p>

      <p className="mt-2 font-black text-gray-200">
        {valor}
      </p>

    </div>

  );
}


// ======================================================
// BADGE PAGO
// ======================================================

function PagoMembresiaBadge({
  membresia,
}: {
  membresia:
    any;
}) {

  const valor =
    Number(
      membresia.precio_acordado
    );


  const pagado =
    obtenerTotalPagado(
      membresia
    );


  if (
    pagado >= valor
  ) {

    return (

      <span className="inline-flex rounded-full border border-lime-800/60 bg-lime-500/10 px-3 py-1 text-xs font-black text-lime-400">
        ● PAGADO
      </span>

    );

  }


  if (
    pagado > 0
  ) {

    return (

      <span className="inline-flex rounded-full border border-yellow-800/60 bg-yellow-500/10 px-3 py-1 text-xs font-black text-yellow-400">
        ● PARCIAL
      </span>

    );

  }


  return (

    <span className="inline-flex rounded-full border border-orange-800/60 bg-orange-500/10 px-3 py-1 text-xs font-black text-orange-400">
      ● PENDIENTE
    </span>

  );

}


// ======================================================
// ESTADO MEMBRESÍA
// ======================================================

function EstadoMembresiaBadge({
  membresia,
  hoy,
}: {
  membresia:
    any;
  hoy: string;
}) {

  if (
    membresia.estado ===
    "congelada"
  ) {

    return (
      <span className="rounded-full border border-cyan-800/60 bg-cyan-500/10 px-3 py-1 text-xs font-black text-cyan-400">
        ● CONGELADA
      </span>
    );

  }


  if (
    membresia.fecha_inicio >
    hoy
  ) {

    return (
      <span className="rounded-full border border-blue-800/60 bg-blue-500/10 px-3 py-1 text-xs font-black text-blue-400">
        ● PRÓXIMA
      </span>
    );

  }


  if (
    membresia.fecha_vencimiento <
    hoy
  ) {

    return (
      <span className="rounded-full border border-red-800/60 bg-red-500/10 px-3 py-1 text-xs font-black text-red-400">
        ● VENCIDA
      </span>
    );

  }


  const dias =
    diferenciaDias(
      hoy,
      membresia.fecha_vencimiento
    );


  if (
    dias <= 3
  ) {

    return (
      <span className="rounded-full border border-orange-800/60 bg-orange-500/10 px-3 py-1 text-xs font-black text-orange-400">
        ● POR VENCER
      </span>
    );

  }


  if (
    dias <= 7
  ) {

    return (
      <span className="rounded-full border border-yellow-800/60 bg-yellow-500/10 px-3 py-1 text-xs font-black text-yellow-400">
        ● PRÓXIMA A VENCER
      </span>
    );

  }


  return (

    <span className="rounded-full border border-lime-800/60 bg-lime-500/10 px-3 py-1 text-xs font-black text-lime-400">
      ● ACTIVA
    </span>

  );

}


// ======================================================
// TOTAL PAGADO
// ======================================================

function obtenerTotalPagado(
  membresia:
    any
) {

  return (
    membresia.pagos ??
    []
  ).reduce(
    (
      total: number,
      pago: any
    ) =>
      total +
      Number(
        pago.monto
      ),
    0
  );

}


// ======================================================
// RELACIÓN
// ======================================================

function obtenerRelacion(
  relacion:
    any
) {

  if (!relacion) {
    return null;
  }


  if (
    Array.isArray(
      relacion
    )
  ) {

    return (
      relacion[0] ??
      null
    );

  }


  return relacion;

}


// ======================================================
// INICIALES
// ======================================================

function obtenerIniciales(
  nombre: string,
  apellido:
    string | null
) {

  const inicialNombre =
    nombre
      ?.trim()
      .charAt(0) ??
    "";


  const inicialApellido =
    apellido
      ?.trim()
      .charAt(0) ??
    "";


  return (
    inicialNombre +
    inicialApellido
  ).toUpperCase();

}


// ======================================================
// MÉTODO PAGO
// ======================================================

function formatearMetodoPago(
  metodo:
    string
) {

  const nombres:
    Record<
      string,
      string
    > = {

      efectivo:
        "Efectivo",

      transferencia:
        "Transferencia",

      debito:
        "Débito",

      credito:
        "Crédito",

      otro:
        "Otro",

    };


  return (
    nombres[metodo] ??
    metodo
  );

}


// ======================================================
// FECHA CHILE
// ======================================================

function obtenerFechaChile() {

  const partes =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "America/Santiago",

        year:
          "numeric",

        month:
          "2-digit",

        day:
          "2-digit",
      }
    ).formatToParts(
      new Date()
    );


  const anio =
    partes.find(
      (parte) =>
        parte.type ===
        "year"
    )?.value;


  const mes =
    partes.find(
      (parte) =>
        parte.type ===
        "month"
    )?.value;


  const dia =
    partes.find(
      (parte) =>
        parte.type ===
        "day"
    )?.value;


  return `${anio}-${mes}-${dia}`;

}


// ======================================================
// DÍAS
// ======================================================

function diferenciaDias(
  inicio: string,
  termino: string
) {

  const fechaInicio =
    new Date(
      `${inicio}T00:00:00Z`
    );


  const fechaTermino =
    new Date(
      `${termino}T00:00:00Z`
    );


  return Math.floor(
    (
      fechaTermino.getTime() -
      fechaInicio.getTime()
    ) /
      86400000
  );

}


// ======================================================
// FECHA
// ======================================================

function formatearFecha(
  fecha:
    string
) {

  if (!fecha) {
    return "—";
  }


  const partes =
    fecha.split("-");


  return `${partes[2]}-${partes[1]}-${partes[0]}`;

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
    Number(
      valor
    )
  );

}