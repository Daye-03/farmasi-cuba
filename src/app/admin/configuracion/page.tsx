import { AdminSettingsScreen } from "@/modules/admin/settings/admin-settings-screen";
import { getAdminSettingsData } from "@/modules/admin/settings/actions";

export const metadata = {
  title: "Configuración de la tienda | Farmasi Cuba",
};

export default async function AdminSettingsPage() {
  const initialData = await getAdminSettingsData();

  return <AdminSettingsScreen initialData={initialData} />;
}
