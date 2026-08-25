import { redirect } from "next/navigation";

import {
  createClient,
} from "@/lib/supabase/server";


export const instant = false;


export default async function Home() {

  const supabase =
    await createClient();


  const {
    data: {
      user,
    },
  } =
    await supabase.auth.getUser();


  // Si ya inició sesión → Inicio
  if (user) {

    redirect(
      "/protected"
    );

  }


  // Si no inició sesión → Login
  redirect(
    "/auth/login"
  );

}