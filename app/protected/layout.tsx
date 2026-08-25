import {
  Suspense,
} from "react";


export default function ProtectedLayout({
  children,
}: {
  children:
    React.ReactNode;
}) {

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#07090c]">

          <div className="text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#333] border-t-[#FFD400]" />

            <p className="mt-4 font-bold text-[#FFD400]">
              Cargando SUMMER CLUB...
            </p>

          </div>

        </div>
      }
    >
      {children}
    </Suspense>
  );
}