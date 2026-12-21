
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { Field, FieldLabel } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const supabase = createClient();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error("Error al iniciar sesión en el panel administrativo", error);
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "El correo o la contraseña no son correctos."
            : "No se pudo iniciar sesión. Inténtalo de nuevo.",
        );
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id_user", data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Error al verificar el rol administrativo", profileError);
        await supabase.auth.signOut();
        setErrorMessage(
          "No se pudo verificar el permiso de esta cuenta. Comprueba su perfil en Supabase.",
        );
        return;
      }

      if (profile?.role !== "admin" && profile?.role !== "staff") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Esta cuenta no tiene permisos para acceder al panel administrativo.",
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      console.error("Error inesperado durante el inicio de sesión", error);
      setErrorMessage("Ocurrió un error inesperado. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f7f6f3] px-4 py-8 text-stone-900 sm:px-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl shadow-stone-900/5">
        <div className="grid min-h-[620px] lg:grid-cols-[1fr_1.05fr]">
          <section className="relative hidden flex-col justify-between overflow-hidden bg-[#a90032] p-10 text-white lg:flex xl:p-14">
            <div
              aria-hidden="true"
              className="absolute -right-28 -top-20 size-96 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-48 -left-20 size-[440px] rounded-full border border-white/10"
            />

            <div className="relative flex items-center gap-3">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white p-2">
                <FarmasiLogo width={44} height={44} />
              </span>
              <div>
                <p className="font-heading text-lg font-bold tracking-wide">
                  FARMASI
                </p>
                <p className="text-sm text-white/75">Cuba</p>
              </div>
            </div>

            <div className="relative max-w-md">
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-white/10">
                <ShieldCheck size={24} aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
                Panel de administración
              </p>
              <h1 className="mt-4 font-heading text-4xl font-bold leading-tight xl:text-5xl">
                Tu tienda, bajo tu cuidado.
              </h1>
              <p className="mt-5 max-w-sm leading-relaxed text-white/75">
                Administra productos, categorías y ofertas de Farmasi Cuba
                desde un solo lugar.
              </p>
            </div>

            <p className="relative text-xs text-white/60">
              FARMASI Cuba · Belleza y cuidado personal
            </p>
          </section>

          <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
            <div className="mx-auto w-full max-w-md">
              <Link
                href="/"
                className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition-colors hover:text-[#a90032]"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Volver a la tienda
              </Link>

              <div className="mb-8 lg:hidden">
                <FarmasiLogo width={52} height={52} />
              </div>

              <p className="text-sm font-semibold text-[#a90032]">
                Bienvenido de nuevo
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight">
                Iniciar sesión
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">
                Ingresa tus credenciales para acceder al panel de administración.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <Field>
                  <FieldLabel htmlFor="admin-email">
                    Correo electrónico
                  </FieldLabel>
                  <Input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nombre@ejemplo.com"
                    className="h-12 rounded-xl border-stone-200 bg-white px-4"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="admin-password">
                    Contraseña
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      name="password"
                      type={passwordVisible ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Escribe tu contraseña"
                      className="h-12 rounded-xl border-stone-200 bg-white px-4 pr-12"
                    />
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setPasswordVisible((visible) => !visible)}
                      aria-label={
                        passwordVisible
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-stone-400 transition-colors hover:text-stone-700"
                    >
                      {passwordVisible ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </Field>

                {errorMessage && (
                  <p
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
                  >
                    {errorMessage}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-xl bg-[#a90032] text-base font-semibold text-white hover:bg-[#8e002a]"
                >
                  <LockKeyhole size={17} aria-hidden="true" />
                  {isSubmitting ? "Iniciando sesión…" : "Iniciar sesión"}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs leading-relaxed text-stone-400">
                Si no tienes credenciales, contacta al administrador de la tienda.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
