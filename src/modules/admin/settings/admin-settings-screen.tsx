"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AppImage as Image } from "@/components/app-image";
import {
  ImagePlus,
  Link2,
  Loader2,
  Save,
  Settings,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminStatusNotice } from "@/components/common/admin-notice";
import { HeaderAdmin } from "@/components/common/header-admin";
import { NavMovil } from "@/components/common/nav-movil";
import { AppSidebar } from "@/components/common/app-sidebar";
import {
  isImageFileTooLarge,
  MAX_IMAGE_SIZE_LABEL,
} from "@/lib/image-upload";
import {
  saveAdminSettings,
  type AdminSettingsData,
  type AdminStoreSettings,
} from "./actions";

interface BannerSettings {
  image: string;
  imageFile: File | null;
  badge: string;
  title: string;
  description: string;
  primaryAction: string;
  primaryHref: string;
  secondaryAction: string;
  secondaryHref: string;
  visible: boolean;
}

export function AdminSettingsScreen({
  initialData,
}: {
  initialData: AdminSettingsData;
}) {
  const [settings, setSettings] = useState<AdminStoreSettings>(
    initialData.settings,
  );
  const [banner, setBanner] = useState<BannerSettings>(() => ({
    ...initialData.banner,
    imageFile: null,
  }));
  const [notice, setNotice] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const imagePreviewUrl = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (imagePreviewUrl.current) {
        URL.revokeObjectURL(imagePreviewUrl.current);
      }
    },
    [],
  );

  function updateSetting(field: keyof AdminStoreSettings, value: string) {
    setSettings((current) => ({ ...current, [field]: value }));
    setNotice("");
    setSubmitError("");
  }

  function updateBanner(
    field: keyof Omit<BannerSettings, "image" | "imageFile" | "visible">,
    value: string,
  ) {
    setBanner((current) => ({ ...current, [field]: value }));
    setNotice("");
    setSubmitError("");
  }

  function toggleBannerVisibility() {
    setBanner((current) => ({ ...current, visible: !current.visible }));
    setNotice("");
    setSubmitError("");
  }

  function handleBannerImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setBannerError("Selecciona un archivo de imagen válido.");
      event.target.value = "";
      return;
    }

    if (isImageFileTooLarge(file)) {
      setBannerError(`La imagen no puede superar ${MAX_IMAGE_SIZE_LABEL}.`);
      event.target.value = "";
      return;
    }

    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
    }

    const previewUrl = URL.createObjectURL(file);
    imagePreviewUrl.current = previewUrl;
    setBanner((current) => ({
      ...current,
      image: previewUrl,
      imageFile: file,
    }));
    setBannerError("");
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    setNotice("");
    setSubmitError("");
    setBannerError("");
    setIsSaving(true);

    try {
      const formData = new FormData();
      formData.append(
        "payload",
        JSON.stringify({
          settings,
          banner: {
            badge: banner.badge,
            title: banner.title,
            description: banner.description,
            primaryAction: banner.primaryAction,
            primaryHref: banner.primaryHref,
            secondaryAction: banner.secondaryAction,
            secondaryHref: banner.secondaryHref,
            visible: banner.visible,
          },
        }),
      );
      if (banner.imageFile) {
        formData.append("banner_image", banner.imageFile);
      }

      const result = await saveAdminSettings(formData);

      if ("error" in result) {
        setSubmitError(result.error);
        return;
      }

      if (banner.imageFile) {
        if (imagePreviewUrl.current) {
          URL.revokeObjectURL(imagePreviewUrl.current);
          imagePreviewUrl.current = null;
        }
        setBanner((current) => ({
          ...current,
          image: result.bannerImage,
          imageFile: null,
        }));
      }

      setNotice(
        "Cambios guardados correctamente. La tienda ya muestra la configuración actualizada.",
      );
    } catch {
      setSubmitError(
        "No se pudieron guardar los cambios. Revisa tu conexión e inténtalo de nuevo.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#f7f6f3] text-stone-900">
      <div className="flex h-full overflow-hidden">
        <AppSidebar />

        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <HeaderAdmin icon={<Settings size={18} aria-hidden="true" />} title="Configuración" />

          <NavMovil />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-7 sm:py-8">
              <div className="mb-6">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a0002e]">
                  Tu negocio
                </p>
                <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                  Configuración de la tienda
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-stone-500">
                  Administra la información de contacto, entrega y el banner
                  principal de tu tienda.
                </p>
              </div>

              {initialData.error && (
                <p
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  No se pudo cargar todo desde Supabase ({initialData.error}).
                  Se muestran valores por defecto.
                </p>
              )}

              {submitError && (
                <p
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {submitError}
                </p>
              )}

              {notice && (
                <AdminStatusNotice onDismiss={() => setNotice("")}>
                  {notice}
                </AdminStatusNotice>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <Card className="gap-0 rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-6">
                  <div className="mb-5">
                    <h3 className="font-heading text-lg font-bold">
                      Banner principal
                    </h3>
                    <p className="mt-1 text-sm text-stone-500">
                      Personaliza la imagen y el contenido destacado de la página
                      de inicio.
                    </p>
                  </div>

                  <label className="mb-5 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-stone-200 px-4 py-3">
                    <span>
                      <span className="block text-sm font-semibold text-stone-800">
                        Mostrar banner en la tienda
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-500">
                        {banner.visible
                          ? "Visible en la página de inicio."
                          : "Oculto en la página de inicio."}
                      </span>
                    </span>
                    <Input
                      type="checkbox"
                      name="bannerVisible"
                      checked={banner.visible}
                      onChange={toggleBannerVisibility}
                      className="size-5 accent-[#b80035]"
                    />
                  </label>

                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
                    <div className="space-y-4">
                      <label className="block text-sm font-semibold text-stone-700">
                        Etiqueta promocional
                        <Input
                          type="text"
                          name="bannerBadge"
                          value={banner.badge}
                          onChange={(event) =>
                            updateBanner("badge", event.target.value)
                          }
                          placeholder="NUEVO STOCK · HASTA -25%"
                          className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                        />
                      </label>

                      <label className="block text-sm font-semibold text-stone-700">
                        Título
                        <Input
                          type="text"
                          name="bannerTitle"
                          required
                          value={banner.title}
                          onChange={(event) =>
                            updateBanner("title", event.target.value)
                          }
                          className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                        />
                      </label>

                      <label className="block text-sm font-semibold text-stone-700">
                        Descripción
                        <Textarea
                          name="bannerDescription"
                          rows={3}
                          required
                          value={banner.description}
                          onChange={(event) =>
                            updateBanner("description", event.target.value)
                          }
                          className="mt-2 w-full resize-y rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                        />
                      </label>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-stone-700">
                        Imagen del banner
                      </p>
                      <div className="relative min-h-48 overflow-hidden rounded-2xl bg-stone-100 sm:aspect-[16/10]">
                        <Image
                          src={banner.image}
                          alt="Vista previa del banner principal"
                          fill
                          loading="eager"
                          unoptimized
                          sizes="(max-width: 1023px) 100vw, 40vw"
                          className="object-cover"
                        />
                      </div>
                      <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50">
                        <ImagePlus size={16} aria-hidden="true" />
                        Elegir imagen
                        <Input
                          type="file"
                          name="bannerImage"
                          accept="image/*"
                          onChange={handleBannerImageChange}
                          className="sr-only"
                        />
                      </label>
                      <p className="text-xs text-stone-500">
                        Formatos de imagen permitidos, máximo{" "}
                        {MAX_IMAGE_SIZE_LABEL}. Si no eliges una nueva, se
                        conserva la imagen actual.
                      </p>
                      {bannerError && (
                        <p role="alert" className="text-xs font-medium text-red-700">
                          {bannerError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 border-t border-stone-100 pt-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-stone-700">
                      Texto del botón principal
                      <Input
                        type="text"
                        name="bannerPrimaryAction"
                        required
                        value={banner.primaryAction}
                        onChange={(event) =>
                          updateBanner("primaryAction", event.target.value)
                        }
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-stone-700">
                      Enlace del botón principal
                      <Input
                        type="text"
                        name="bannerPrimaryHref"
                        required
                        value={banner.primaryHref}
                        onChange={(event) =>
                          updateBanner("primaryHref", event.target.value)
                        }
                        placeholder="/catalogo"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-stone-700">
                      Texto del botón secundario
                      <Input
                        type="text"
                        name="bannerSecondaryAction"
                        value={banner.secondaryAction}
                        onChange={(event) =>
                          updateBanner("secondaryAction", event.target.value)
                        }
                        placeholder="Opcional"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-stone-700">
                      Enlace del botón secundario
                      <Input
                        type="text"
                        name="bannerSecondaryHref"
                        value={banner.secondaryHref}
                        onChange={(event) =>
                          updateBanner("secondaryHref", event.target.value)
                        }
                        placeholder="Opcional, p. ej. /#como-pedir"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                  </div>
                </Card>

                <Card className="gap-0 rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-6">
                  <div className="mb-5">
                    <h3 className="font-heading text-lg font-bold">
                      Información del negocio
                    </h3>
                    <p className="mt-1 text-sm text-stone-500">
                      Datos básicos para identificar tu tienda y recibir consultas.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-stone-700">
                      Nombre de la tienda
                      <Input
                        type="text"
                        name="storeName"
                        autoComplete="organization"
                        required
                        value={settings.storeName}
                        onChange={(event) =>
                          updateSetting("storeName", event.target.value)
                        }
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>

                    <label className="block text-sm font-semibold text-stone-700">
                      WhatsApp de contacto
                      <Input
                        type="tel"
                        name="whatsappNumber"
                        autoComplete="tel"
                        required
                        value={settings.whatsappNumber}
                        onChange={(event) =>
                          updateSetting("whatsappNumber", event.target.value)
                        }
                        placeholder="+53 5XXX XXXX"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                      <span className="mt-1.5 block text-xs font-normal text-stone-500">
                        Incluye el código de país para que tus clientes puedan
                        escribirte.
                      </span>
                    </label>

                    <label className="block text-sm font-semibold text-stone-700 md:col-span-2">
                      Información de entrega
                      <Textarea
                        name="deliveryInfo"
                        rows={4}
                        value={settings.deliveryInfo}
                        onChange={(event) =>
                          updateSetting("deliveryInfo", event.target.value)
                        }
                        placeholder="Describe las zonas, horarios o condiciones de entrega."
                        className="mt-2 w-full resize-y rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                  </div>
                </Card>

                <Card className="gap-0 rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-6">
                  <div className="mb-5">
                    <h3 className="font-heading text-lg font-bold">
                      Redes sociales
                    </h3>
                    <p className="mt-1 text-sm text-stone-500">
                      Añade los perfiles que quieres compartir desde tu catálogo.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-stone-700">
                      <span className="flex items-center gap-2">
                        <Link2 size={16} aria-hidden="true" />
                        Instagram
                      </span>
                      <Input
                        type="url"
                        name="instagramUrl"
                        autoComplete="url"
                        value={settings.instagramUrl}
                        onChange={(event) =>
                          updateSetting("instagramUrl", event.target.value)
                        }
                        placeholder="https://instagram.com/tu-tienda"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>

                    <label className="block text-sm font-semibold text-stone-700">
                      <span className="flex items-center gap-2">
                        <Link2 size={16} aria-hidden="true" />
                        Facebook
                      </span>
                      <Input
                        type="url"
                        name="facebookUrl"
                        value={settings.facebookUrl}
                        onChange={(event) =>
                          updateSetting("facebookUrl", event.target.value)
                        }
                        placeholder="https://facebook.com/tu-tienda"
                        className="mt-2 h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b80035] focus:ring-2 focus:ring-[#b80035]/10"
                      />
                    </label>
                  </div>
                </Card>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="h-11 rounded-xl bg-[#b80035] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#9d002c]"
                  >
                    {isSaving ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Save size={17} aria-hidden="true" />
                    )}
                    {isSaving ? "Guardando…" : "Guardar cambios"}
                  </Button>
                </div>
              </form>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

