import { LoginForm } from "@/components/login-form";


export default function Page() {

  return (

    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07090c] px-4 py-10 text-white">


      {/* ============================================== */}
      {/* DECORACIÓN DE FONDO */}
      {/* ============================================== */}

      <div className="pointer-events-none absolute inset-0">


        {/* RESPLANDOR AMARILLO SUPERIOR */}

        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#FFD400]/10 blur-[140px]" />


        {/* RESPLANDOR INFERIOR */}

        <div className="absolute -bottom-48 -right-32 h-[500px] w-[500px] rounded-full bg-[#FFD400]/5 blur-[150px]" />


        {/* LÍNEA */}

        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-transparent via-[#FFD400] to-transparent opacity-70" />


      </div>


      {/* ============================================== */}
      {/* CONTENIDO */}
      {/* ============================================== */}

      <div className="relative z-10 w-full max-w-md">


        {/* ============================================ */}
        {/* IDENTIDAD */}
        {/* ============================================ */}

        <div className="mb-8 text-center">


          {/* LOGO */}

          <div className="mx-auto mb-5 flex h-36 w-36 items-center justify-center overflow-hidden rounded-full">

            <img
              src="/logo-summer-club.png"
              alt="Summer Club"
              className="h-full w-full object-contain"
            />

          </div>


          {/* MARCA */}

          <div className="flex items-center justify-center gap-3">


            <div className="flex gap-1">

              <span className="h-8 w-2 skew-x-[-18deg] bg-[#FFD400]" />

              <span className="h-8 w-2 skew-x-[-18deg] bg-[#FFD400]" />

              <span className="h-8 w-2 skew-x-[-18deg] bg-[#FFD400]" />

            </div>


            <h1 className="text-3xl font-black italic tracking-tight text-[#FFD400]">

              SUMMER CLUB

            </h1>


          </div>


          <p className="mt-3 text-sm font-medium tracking-wide text-gray-400">

            SISTEMA DE GESTIÓN

          </p>


        </div>


        {/* ============================================ */}
        {/* TARJETA LOGIN */}
        {/* ============================================ */}

        <div className="rounded-2xl border border-[#2d2e33] bg-[#0d0e11]/95 p-6 shadow-[0_0_45px_rgba(0,0,0,0.55)] backdrop-blur md:p-8">


          <div className="mb-6">

            <h2 className="text-2xl font-black text-white">

              Iniciar sesión

            </h2>


            <p className="mt-2 text-sm text-gray-500">

              Ingresa tus credenciales para acceder al sistema.

            </p>

          </div>


          <LoginForm />


        </div>


        {/* ============================================ */}
        {/* PIE */}
        {/* ============================================ */}

        <div className="mt-6 text-center">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-600">

            Acceso administrativo

          </p>


          <p className="mt-2 text-xs text-gray-700">

            GYM SUMMER CLUB

          </p>

        </div>


      </div>


    </main>

  );

}