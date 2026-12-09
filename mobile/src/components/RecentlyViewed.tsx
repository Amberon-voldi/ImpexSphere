import { FlatList } from "react-native";
import { useApi } from "@/lib/query";
import { useSaved } from "@/lib/saved";
import type { CardListing } from "@/lib/types";
import { ListingCard } from "./market";
import { SectionHeader } from "./ui";

/** Listings opened recently on this device. */
export function RecentlyViewed() {
  const { recent } = useSaved();
  const { data } = useApi<{ listings: CardListing[] }>(recent.length ? "/api/m/listings" : null);
  const items = data ? recent.map((slug) => data.listings.find((l) => l.slug === slug)).filter((l): l is CardListing => !!l) : [];
  if (!items.length) return null;
  return (
    <>
      <SectionHeader title="Recently viewed" />
      <FlatList
        horizontal
        data={items}
        keyExtractor={(l) => l.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item }) => <ListingCard item={item} compact />}
      />
    </>
  );
}
