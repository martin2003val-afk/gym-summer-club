import Link from "next/link";

import {
  Home,
  Users,
  Dumbbell,
  CalendarClock,
} from "lucide-react";

import type {
  ReactNode,
} from "react";


type Props = {
  active:
    | "inicio"
    | "clientes"
    | "planes"
    | "vencimientos";
};


export default function GymSidebar({
  active,
}: Props) {

  return (
    <>
      {/* ============================================ */}
      {/* SIDEBAR ESCRITORIO */}
      {/* ============================================ */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-[#2a2414] bg-[#050607] md:flex">


        {/* LOGO */}

        <div className="flex flex-col items-center border-b border-[#1f2024] px-6 pb-7 pt-7">

          <img
            src="/logo-summer-club.jpeg"
            alt="GYM SUMMER CLUB"
            className="h-36 w-36 object-contain"
          />

          <p className="mt-3 text-center text-lg font-black tracking-[0.12em] text-[#FFD400]">
            GYM
          </p>

          <p className="text-center text-xs font-bold tracking-[0.3em] text-gray-300">
            SUMMER CLUB
          </p>

        </div>


        {/* NAVEGACIÓN */}

        <nav className="flex-1 space-y-2 px-3 py-7">

          <SidebarLink
            href="/protected"
            label="Inicio"
            icon={<Home size={20} />}
            activo={active === "inicio"}
          />


          <SidebarLink
            href="/clientes"
            label="Clientes"
            icon={<Users size={20} />}
            activo={active === "clientes"}
          />


          <SidebarLink
            href="/planes"
            label="Planes"
            icon={<Dumbbell size={20} />}
            activo={active === "planes"}
          />


          <SidebarLink
            href="/clientes?filtro=por_vencer"
            label="Próximos vencimientos"
            icon={
              <CalendarClock
                size={20}
              />
            }
            activo={
              active ===
              "vencimientos"
            }
          />

        </nav>


        {/* PARTE INFERIOR */}

        <div className="m-4 rounded-xl border border-[#2a2b30] bg-[#0d0e10] p-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFD400] text-sm font-black text-[#FFD400]">
              SC
            </div>

            <div>

              <p className="text-sm font-bold text-white">
                SUMMER CLUB
              </p>

              <p className="text-xs text-[#FFD400]">
                Sistema de gestión
              </p>

            </div>

          </div>

        </div>

      </aside>


      {/* ============================================ */}
      {/* NAVEGACIÓN MÓVIL */}
      {/* ============================================ */}

      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#25262b] bg-[#08090b] px-4 py-3 md:hidden">

        <div className="flex items-center gap-2">

          <img
            src="/logo-summer-club.jpeg"
            alt="Summer Club"
            className="h-10 w-10 object-contain"
          />

          <span className="font-black text-[#FFD400]">
            SUMMER CLUB
          </span>

        </div>


        <div className="flex gap-2">

          <Link
            href="/protected"
            className="rounded-lg border border-[#303136] px-3 py-2 text-xs font-bold text-white"
          >
            Inicio
          </Link>

          <Link
            href="/clientes"
            className="rounded-lg border border-[#303136] px-3 py-2 text-xs font-bold text-white"
          >
            Clientes
          </Link>

          <Link
            href="/planes"
            className="rounded-lg border border-[#303136] px-3 py-2 text-xs font-bold text-white"
          >
            Planes
          </Link>

        </div>

      </div>
    </>
  );
}


function SidebarLink({
  href,
  label,
  icon,
  activo,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  activo: boolean;
}) {

  return (
    <Link
      href={href}
      className={`
        flex items-center gap-4 rounded-lg px-4 py-3
        text-sm font-bold transition

        ${
          activo
            ? "bg-[#FFD400] text-black shadow-[0_0_20px_rgba(255,212,0,0.15)]"
            : "text-gray-300 hover:bg-[#151619] hover:text-white"
        }
      `}
    >

      {icon}

      <span>
        {label}
      </span>

    </Link>
  );
}