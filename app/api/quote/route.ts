
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const allowedBudgets = [
  "Menos de RD$5,000",
  "RD$5,000 – RD$10,000",
  "RD$10,000 – RD$25,000",
  "RD$25,000 – RD$50,000",
  "Más de RD$50,000",
  "Aún no lo he definido",
];

export async function POST(request: Request) {
  try {
    if (
  !supabaseUrl ||
  !supabaseKey ||
  !process.env.TURNSTILE_SECRET_KEY
) {
      return NextResponse.json(
        { error: "Configuración del servidor incompleta." },
        { status: 500 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Solicitud inválida." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Datos inválidos." },
        { status: 400 }
      );
    }
const turnstileToken =
  typeof body.turnstileToken === "string"
    ? body.turnstileToken
    : "";

if (!turnstileToken) {
  return NextResponse.json(
    { error: "Completa la verificación de seguridad." },
    { status: 400 }
  );
}

const verificationData = new FormData();

verificationData.append(
  "secret",
  process.env.TURNSTILE_SECRET_KEY!
);

verificationData.append("response", turnstileToken);

const verificationResponse = await fetch(
  "https://challenges.cloudflare.com/turnstile/v0/siteverify",
  {
    method: "POST",
    body: verificationData,
    cache: "no-store",
  }
);

if (!verificationResponse.ok) {
  return NextResponse.json(
    { error: "No se pudo verificar la seguridad." },
    { status: 502 }
  );
}

const verification = await verificationResponse.json();

if (
  !verification.success ||
 verification.hostname !== process.env.TURNSTILE_HOSTNAME
) {
  return NextResponse.json(
    {
      error:
        "La verificación de seguridad ha fallado. Inténtalo nuevamente.",
    },
    { status: 403 }
  );
}
    const quoteData = {
      full_name:
        typeof body.full_name === "string"
          ? body.full_name.trim()
          : "",
      email:
        typeof body.email === "string"
          ? body.email.trim()
          : "",
      business_name:
        typeof body.business_name === "string"
          ? body.business_name.trim()
          : "",
      service:
        typeof body.service === "string"
          ? body.service.trim()
          : "",
      budget:
        typeof body.budget === "string"
          ? body.budget.trim()
          : "",
      project_description:
        typeof body.project_description === "string"
          ? body.project_description.trim()
          : "",
    };

    if (
      !quoteData.full_name ||
      !quoteData.email ||
      !quoteData.service ||
      !quoteData.project_description
    ) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 }
      );
    }

    if (!emailRegex.test(quoteData.email)) {
      return NextResponse.json(
        { error: "Correo electrónico inválido." },
        { status: 400 }
      );
    }

    if (
      quoteData.full_name.length > 100 ||
      quoteData.email.length > 254 ||
      quoteData.business_name.length > 150 ||
      quoteData.service.length > 150 ||
      quoteData.project_description.length > 3000
    ) {
      return NextResponse.json(
        { error: "Uno o más campos superan la longitud permitida." },
        { status: 400 }
      );
    }

    if (
      quoteData.budget &&
      !allowedBudgets.includes(quoteData.budget)
    ) {
      return NextResponse.json(
        { error: "El presupuesto seleccionado no es válido." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );

    const { error } = await supabase
      .from("quote_requests")
      .insert({
        full_name: quoteData.full_name,
        email: quoteData.email,
        business_name: quoteData.business_name || null,
        service: quoteData.service,
        budget: quoteData.budget || null,
        project_description: quoteData.project_description,
      });

    if (error) {
      return NextResponse.json(
        { error: "No se pudo registrar la solicitud." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Ocurrió un error al procesar la solicitud." },
      { status: 500 }
    );
  }
}
