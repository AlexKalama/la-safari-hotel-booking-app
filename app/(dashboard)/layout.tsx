import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";

// Admins only, checked on the server for every dashboard page.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await getProfile();
  if (!me) redirect("/sign-in?next=/admin");
  if (me.role !== "admin")
    return (
      <div className="paper grid min-h-[70svh] place-items-center px-6 text-center text-navy-900">
        <div>
          <p className="font-serif text-5xl">Staff only.</p>
          <p className="mt-3 text-navy-700/75">This area is for La Safari admins. Your account doesn&apos;t have access.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-navy-900 px-6 py-3 font-semibold text-sand-50">
            Back to the site
          </Link>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-screen bg-sand-100">
      <DashboardSidebar />
      <div className="flex-1 p-8">{children}</div>
    </div>
  );
}
