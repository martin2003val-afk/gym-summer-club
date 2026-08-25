import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse(
      "No autorizado",
      {
        status: 401,
      }
    );
  }

  const {
    data: clientes,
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
      fecha_registro,
      estado,
      observaciones
    `)
    .order("id", {
      ascending: true,
    });

  if (error) {
    return new NextResponse(
      error.message,
      {
        status: 500,
      }
    );
  }

  const encabezados = [
    "ID",
    "Nombre",
    "Apellido",
    "RUT",
    "Telefono",
    "Email",
    "Fecha nacimiento",
    "Fecha registro",
    "Estado",
    "Observaciones",
  ];

  const filas =
    (clientes ?? []).map(
      (cliente) => [
        cliente.id,
        cliente.nombre,
        cliente.apellido ?? "",
        cliente.rut ?? "",
        cliente.telefono ?? "",
        cliente.email ?? "",
        cliente.fecha_nacimiento ?? "",
        cliente.fecha_registro ?? "",
        cliente.estado ?? "",
        cliente.observaciones ?? "",
      ]
    );

  const csv = [
    encabezados,
    ...filas,
  ]
    .map((fila) =>
      fila
        .map((valor) =>
          escaparCSV(String(valor))
        )
        .join(";")
    )
    .join("\n");

  const contenido =
    "\uFEFF" + csv;

  return new NextResponse(
    contenido,
    {
      headers: {
        "Content-Type":
          "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="clientes-gym-summer-club.csv"',
      },
    }
  );
}

function escaparCSV(
  valor: string
) {
  const limpio =
    valor.replace(
      /"/g,
      '""'
    );

  return `"${limpio}"`;
}