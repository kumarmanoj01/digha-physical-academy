
import { requireAdmin } from "@/lib/security/require-admin";
import AdminLogoutButton from "@/app/admin/logout-button";

export const dynamic = "force-dynamic";

const modules = [
  {
    title: "Students",
    description: "Student records and management",
  },
  {
    title: "Applications",
    description: "Registration and admission applications",
  },
  {
    title: "Programs",
    description: "Academy programs and courses",
  },
  {
    title: "Staff",
    description: "Trainer and staff management",
  },
  {
    title: "Analytics",
    description: "Website and academy insights",
  },
  {
    title: "Settings",
    description: "Website and admin configuration",
  },
];

export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#8A6800]">
              Digha Physical Academy
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#263D2D]">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Welcome to the academy management portal.
            </p>
          </div>

          <AdminLogoutButton />
        </header>

        <section>
          <h2 className="mb-5 text-xl font-semibold text-[#263D2D]">
            Management Modules
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
              <article
                key={module.title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-[#263D2D]">
                  {module.title}
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                  {module.description}
                </p>

                <p className="mt-4 text-xs font-semibold text-[#8A6800]">
                  MODULE SETUP PENDING
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
