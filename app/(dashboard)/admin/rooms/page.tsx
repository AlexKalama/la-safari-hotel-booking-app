import { getRooms } from "@/lib/rooms";
import { RoomsEditor } from "@/components/admin/editors";

export const dynamic = "force-dynamic";

export default async function AdminRooms() {
  const rooms = await getRooms();
  return (
    <div>
      <h1 className="font-serif text-5xl text-navy-900">Rooms</h1>
      <div className="mt-8">
        <RoomsEditor rooms={rooms} />
      </div>
    </div>
  );
}
