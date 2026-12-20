import type { Metadata } from "next";
import { AdminLoginScreen } from "@/modules/admin/auth/admin-login-screen";

export const metadata: Metadata = {
  title: "Iniciar sesión | Administración",
};

export default function AdminLoginPage() {
  return <AdminLoginScreen />;
}
