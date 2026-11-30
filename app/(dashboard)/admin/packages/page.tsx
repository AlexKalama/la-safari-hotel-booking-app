import { getPackages } from "@/lib/rooms";
import { PackagesEditor } from "@/components/admin/editors";

export const dynamic = "force-dynamic";

export default async function AdminPackages() {
  const packages = await getPackages();
  return (
    <div>
      <h1 className="font-serif text-5xl text-navy-900">Packages</h1>
      <div className="mt-8">
        <PackagesEditor packages={packages} />
      </div>
    </div>
  );
}
