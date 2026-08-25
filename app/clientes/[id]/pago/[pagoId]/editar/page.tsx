import Link from "next/link";
import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { actualizarPago } from "./actions";
export const instant = false;

type PageProps = {
  params: Promise<{
    id: string;
    pagoId: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function EditarPagoPage({
  params,
  searchParams,
}: PageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { id, pagoId } = await params;
  const parametros = await searchParams;

  // Cliente
  const { data: cliente } =
    await supabase
      .from("clientes")
      .select("id, nombre, apellido")
      .eq("id", id)
      .single();

  if (!cliente) {
    notFound();
  }

  // Pago
  const {
    data: pago,
    error: pagoError,
  } = await supabase
    .from("pagos")
    .select(`
      id,
      membresia_id,
      monto,
      fecha_pago,
      metodo_pago,
      numero_comprobante,
      observaciones
    `)
    .eq("id", pagoId)
    .eq("cliente_id", cliente.id)
    .single();

  if (pagoError || !pago) {
    notFound();
  }

  // Membresías disponibles
  const { data: membresias } =
    await supabase
      .from("membresias")
      .select(`
        id,
        fecha_inicio,
        fecha_vencimiento,
        plan:planes (
          nombre
        )
      `)
      .eq("cliente_id", cliente.id)
      .order("fecha_inicio", {
        ascending: false,
      });

  const actualizar =
    actualizarPago.bind(
      null,
      cliente.id,
      pago.id
    );

  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300/20";

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-900 md:p-10">

      <div className="mx-auto max-w-3xl">

        <Link
          href={`/clientes/${cliente.id}`}
          className="text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          ← Volver a la ficha
        </Link>

        <div className="mb-8 mt-6">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">
            GYM SUMMER CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Editar pago
          </h1>

          <p className="mt-1 text-gray-500">
            {cliente.nombre}{" "}
            {cliente.apellido ?? ""}
          </p>

        </div>

        {parametros.error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            ⚠ {parametros.error}
          </div>
        )}

        <form
          action={actualizar}
          className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
        >

          <div className="grid gap-6 md:grid-cols-2">

            {/* MEMBRESÍA */}
            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-semibold">
                Membresía *
              </label>

              <select
                name="membresia_id"
                required
                defaultValue={String(
                  pago.membresia_id
                )}
                className={inputClass}
              >
                {(membresias ?? []).map(
                  (membresia) => (
                    <option
                      key={membresia.id}
                      value={membresia.id}
                    >
                      {obtenerNombrePlan(
                        membresia.plan
                      )}{" "}
                      |{" "}
                      {formatearFecha(
                        membresia.fecha_inicio
                      )}{" "}
                      →{" "}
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

              <label className="mb-2 block text-sm font-semibold">
                Monto *
              </label>

              <input
                name="monto"
                type="number"
                min="1"
                required
                defaultValue={Number(
                  pago.monto
                )}
                className={inputClass}
              />

            </div>

            {/* FECHA */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Fecha de pago *
              </label>

              <input
                name="fecha_pago"
                type="date"
                required
                defaultValue={
                  pago.fecha_pago
                }
                className={inputClass}
              />

            </div>

            {/* MEDIO */}
            <div>

              <label className="mb-2 block text-sm font-semibold">
                Medio de pago *
              </label>

              <select
                name="metodo_pago"
                required
                defaultValue={
                  pago.metodo_pago
                }
                className={inputClass}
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
            <div>

              <label className="mb-2 block text-sm font-semibold">
                N° comprobante
              </label>

              <input
                name="numero_comprobante"
                defaultValue={
                  pago.numero_comprobante ??
                  ""
                }
                className={inputClass}
              />

            </div>

          </div>

          {/* OBSERVACIONES */}
          <div className="mt-6">

            <label className="mb-2 block text-sm font-semibold">
              Observaciones
            </label>

            <textarea
              name="observaciones"
              rows={3}
              defaultValue={
                pago.observaciones ??
                ""
              }
              className={inputClass}
            />

          </div>

          {/* BOTONES */}
          <div className="mt-8 flex justify-end gap-3">

            <Link
              href={`/clientes/${cliente.id}`}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold hover:bg-gray-100"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700"
            >
              Guardar cambios
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}


function obtenerNombrePlan(
  plan:
    | { nombre?: string }
    | { nombre?: string }[]
    | null
) {
  if (!plan) {
    return "Plan";
  }

  if (Array.isArray(plan)) {
    return plan[0]?.nombre ?? "Plan";
  }

  return plan.nombre ?? "Plan";
}


function formatearFecha(
  fecha: string
) {
  const [anio, mes, dia] =
    fecha.split("-").map(Number);

  return `${String(dia).padStart(
    2,
    "0"
  )}-${String(mes).padStart(
    2,
    "0"
  )}-${anio}`;
}