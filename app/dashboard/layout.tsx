import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pt-8 pb-16 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
