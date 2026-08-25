"use client";

import {
  useState,
} from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react";

import Link from "next/link";

import {
  useRouter,
} from "next/navigation";

import {
  createClient,
} from "@/lib/supabase/client";

import {
  cn,
} from "@/lib/utils";


export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {

  const router =
    useRouter();


  const [
    email,
    setEmail,
  ] =
    useState("");


  const [
    password,
    setPassword,
  ] =
    useState("");


  const [
    mostrarPassword,
    setMostrarPassword,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null
    );


  const [
    isLoading,
    setIsLoading,
  ] =
    useState(false);


  // ======================================================
  // LOGIN
  // ======================================================

  const handleLogin =
    async (
      e:
        React.FormEvent
    ) => {

      e.preventDefault();


      const supabase =
        createClient();


      setIsLoading(true);

      setError(null);


      try {

        const {
          error,
        } =
          await supabase.auth
            .signInWithPassword({

              email,

              password,

            });


        if (error) {
          throw error;
        }


        // ================================================
        // LOGIN CORRECTO → INICIO
        // ================================================

        router.push(
          "/protected"
        );

        router.refresh();


      } catch (
        error:
          unknown
      ) {

        if (
          error instanceof
          Error
        ) {

          const mensaje =
            error.message
              .toLowerCase();


          if (
            mensaje.includes(
              "invalid login credentials"
            )
          ) {

            setError(
              "Correo o contraseña incorrectos."
            );

          } else {

            setError(
              error.message
            );

          }

        } else {

          setError(
            "No fue posible iniciar sesión."
          );

        }


      } finally {

        setIsLoading(false);

      }

    };


  // ======================================================
  // UI
  // ======================================================

  return (

    <div
      className={cn(
        "flex flex-col",
        className
      )}
      {...props}
    >

      <form
        onSubmit={
          handleLogin
        }
        className="space-y-5"
      >


        {/* ================================================= */}
        {/* CORREO */}
        {/* ================================================= */}

        <div>

          <label
            htmlFor="email"
            className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-400"
          >

            Correo electrónico

          </label>


          <div className="relative">


            <Mail
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />


            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="correo@ejemplo.cl"
              required
              value={
                email
              }
              onChange={
                (
                  e
                ) =>
                  setEmail(
                    e.target.value
                  )
              }
              className="
                h-12 w-full
                rounded-lg
                border border-[#34353a]
                bg-[#141518]
                py-3 pl-11 pr-4
                text-sm text-white
                outline-none
                transition
                placeholder:text-gray-600
                focus:border-[#FFD400]
                focus:ring-1
                focus:ring-[#FFD400]/30
              "
            />


          </div>

        </div>


        {/* ================================================= */}
        {/* CONTRASEÑA */}
        {/* ================================================= */}

        <div>


          <div className="mb-2 flex items-center justify-between">


            <label
              htmlFor="password"
              className="block text-xs font-black uppercase tracking-wide text-gray-400"
            >

              Contraseña

            </label>


            <Link
              href="/auth/forgot-password"
              className="text-xs font-semibold text-gray-500 transition hover:text-[#FFD400]"
            >

              ¿Olvidaste tu contraseña?

            </Link>


          </div>


          <div className="relative">


            <LockKeyhole
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />


            <input
              id="password"
              type={
                mostrarPassword
                  ? "text"
                  : "password"
              }
              autoComplete="current-password"
              required
              value={
                password
              }
              onChange={
                (
                  e
                ) =>
                  setPassword(
                    e.target.value
                  )
              }
              placeholder="Ingresa tu contraseña"
              className="
                h-12 w-full
                rounded-lg
                border border-[#34353a]
                bg-[#141518]
                py-3 pl-11 pr-12
                text-sm text-white
                outline-none
                transition
                placeholder:text-gray-600
                focus:border-[#FFD400]
                focus:ring-1
                focus:ring-[#FFD400]/30
              "
            />


            {/* MOSTRAR / OCULTAR */}

            <button
              type="button"
              onClick={
                () =>
                  setMostrarPassword(
                    (
                      valor
                    ) =>
                      !valor
                  )
              }
              title={
                mostrarPassword
                  ? "Ocultar contraseña"
                  : "Mostrar contraseña"
              }
              className="
                absolute right-3 top-1/2
                -translate-y-1/2
                rounded-md p-1.5
                text-gray-500
                transition
                hover:bg-[#202125]
                hover:text-[#FFD400]
              "
            >

              {mostrarPassword ? (

                <EyeOff
                  size={18}
                />

              ) : (

                <Eye
                  size={18}
                />

              )}

            </button>


          </div>

        </div>


        {/* ================================================= */}
        {/* ERROR */}
        {/* ================================================= */}

        {error && (

          <div className="rounded-lg border border-red-900/70 bg-red-950/30 px-4 py-3">

            <p className="text-sm font-semibold text-red-400">

              ⚠ {error}

            </p>

          </div>

        )}


        {/* ================================================= */}
        {/* BOTÓN LOGIN */}
        {/* ================================================= */}

        <button
          type="submit"
          disabled={
            isLoading
          }
          className="
            inline-flex h-12 w-full
            items-center justify-center gap-2
            rounded-lg
            bg-[#FFD400]
            px-5
            text-sm font-black
            text-black
            shadow-[0_0_22px_rgba(255,212,0,0.16)]
            transition
            hover:bg-[#ffe04d]
            hover:shadow-[0_0_28px_rgba(255,212,0,0.25)]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >

          <LogIn
            size={18}
          />


          {isLoading
            ? "INGRESANDO..."
            : "INICIAR SESIÓN"}

        </button>


        {/* ================================================= */}
        {/* INFORMACIÓN */}
        {/* ================================================= */}

        <div className="border-t border-[#292a2f] pt-5 text-center">

          <div className="inline-flex items-center gap-2 text-xs text-gray-600">

            <span className="h-1.5 w-1.5 rounded-full bg-lime-500" />

            Acceso exclusivo para personal autorizado

          </div>

        </div>


      </form>

    </div>

  );

}