import { createClient } from "@/lib/supabase/server";
import LocationsManager from "./LocationsManager";
import { PickupLocation } from "@/types";

export default async function AdminLocationsPage() {
  const supabase = await createClient();
  
  // ดึงข้อมูลจุดนัดรับทั้งหมด
  const { data: locations, error } = await supabase
    .from("pickup_locations_tb")
    .select("*")
    .order("locationId", { ascending: true });

  if (error) {
    console.error("Error fetching locations:", error);
  }

  return (
    <div className="max-w-5xl mx-auto">
      <LocationsManager initialLocations={(locations || []) as PickupLocation[]} />
    </div>
  );
}