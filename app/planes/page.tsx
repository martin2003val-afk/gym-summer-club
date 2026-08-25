import {
  redirect,
} from "next/navigation";


import {
  createClient,
} from "@/lib/supabase/server";

import GymSidebar from "@/components/gym-sidebar";

import PlanesPanel from "./planes-panel";

export const instant = false;

export default async function PlanesPage() {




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

    redirect(
      "/auth/login"
    );

  }


  // ======================================================
  // PLANES
  // ======================================================

  const {
    data: planes,
    error,
  } =
    await supabase
      .from("planes")
      .select(`
        id,
        nombre,
        descripcion,
        duracion_dias,
        precio,
        frecuencia_semanal,
        activo
      `)
      .order(
        "id",
        {
          ascending: true,
        }
      );


  if (error) {

    return (

      <div className="min-h-screen bg-[#07090c]">

        <GymSidebar
          active="planes"
        />


        <main className="min-h-screen bg-[#07090c] p-8 text-white md:pl-[292px]">

          <div className="rounded-xl border border-red-900 bg-red-950/30 p-6">

            <h1 className="font-bold text-red-400">
              Error al cargar planes
            </h1>

            <p className="mt-2 text-red-300">
              {error.message}
            </p>

          </div>

        </main>

      </div>

    );

  }


  return (

    <div className="min-h-screen bg-[#07090c]">

      <GymSidebar
        active="planes"
      />


      <main className="min-h-screen bg-[#07090c] text-white md:pl-[260px]">

        <div className="mx-auto max-w-[1700px] p-5 md:p-8 xl:p-10">

          <PlanesPanel
            planes={
              planes ??
              []
            }
          />

        </div>

      </main>

    </div>

  );

}