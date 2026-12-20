
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { FarmasiLogo } from "@/components/logo-farmasi";
import { LoginForm } from "@/modules/admin/auth/login-form";

export function AdminLoginScreen() {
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

              <LoginForm />

              <p className="mt-6 text-center text-xs leading-relaxed text-stone-400">
                Solo las cuentas autorizadas como administradoras o personal
                pueden acceder al panel.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
