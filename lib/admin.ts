import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Restaurant } from "@/lib/types";

export async function getOwnerContext() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, restaurant: null, supabase };

  const { data: membership } = await supabase
    .from("members")
    .select("restaurant_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) return { user, restaurant: null, supabase };

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("id", membership.restaurant_id)
    .maybeSingle();

  return { user, restaurant: (restaurant as Restaurant) ?? null, supabase };
}
