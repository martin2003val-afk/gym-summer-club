import Link from "next/link";

import {
  notFound,
  redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { actualizarCliente } from "./actions";
export const instant = false

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};


export default async function EditarClientePage({
  params,
  searchParams,
}: PageProps) {
  const supabase =
    await createClient();


  const {
    data: { user },
  } =
    await supabase.auth.getUser();


  if (!user) {
    redirect("/auth/login");
  }


  const { id } =
    await params;

  const parametros =
    await searchParams;


  const {
    data: cliente,
    error,
  } = await supabase
    .from("clientes")
    .select(`
      id,
      nombre,
      apellido,
      rut,
      telefono,
      email,
      fecha_nacimiento,
      observaciones
    `)
    .eq("id", id)
    .single();


  if (
    error ||
    !cliente
  ) {
    notFound();
  }


  const actualizar =
    actualizarCliente.bind(
      null,
      Number(id)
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
            Editar cliente
          </h1>

          <p className="mt-1 text-gray-500">
            Modifica los datos personales
            del socio.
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

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Nombre *
              </label>

              <input
                name="nombre"
                required
                defaultValue={
                  cliente.nombre
                }
                className={
                  inputClass
                }
              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold">
                Apellido
              </label>

              <input
                name="apellido"
                defaultValue={
                  cliente.apellido ??
                  ""
                }
                className={
                  inputClass
                }
              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold">
                RUT
              </label>

              <input
                name="rut"
                defaultValue={
                  cliente.rut ?? ""
                }
                className={
                  inputClass
                }
              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold">
                Teléfono
              </label>

              <input
                name="telefono"
                defaultValue={
                  cliente.telefono ??
                  ""
                }
                className={
                  inputClass
                }
              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold">
                Email{" "}
                <span className="font-normal text-gray-500">
                  (opcional)
                </span>
              </label>

              <input
                name="email"
                type="email"
                defaultValue={
                  cliente.email ??
                  ""
                }
                className={
                  inputClass
                }
              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold">
                Fecha de nacimiento
              </label>

              <input
                name="fecha_nacimiento"
                type="date"
                defaultValue={
                  cliente.fecha_nacimiento ??
                  ""
                }
                className={
                  inputClass
                }
              />

            </div>

          </div>


          <div className="mt-6">

            <label className="mb-2 block text-sm font-semibold">
              Observaciones
            </label>

            <textarea
              name="observaciones"
              rows={4}
              defaultValue={
                cliente.observaciones ??
                ""
              }
              className={
                inputClass
              }
            />

          </div>


          <div className="mt-8 flex justify-end gap-3">

            <Link
              href={`/clientes/${cliente.id}`}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold hover:bg-gray-100"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
            >
              Guardar cambios
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}