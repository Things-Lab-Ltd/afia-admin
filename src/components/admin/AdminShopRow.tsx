import Link from "next/link";
import { Camera, Globe, MapPin } from "lucide-react";
import { localPhone, locationLine, relativeDay } from "@/lib/format";
import type { AdminShopRow as Row, ShopStatus } from "@/lib/types";
import { Avatar, Badge } from "@/components/ui/Display";

export const STATUS_TONE: Record<ShopStatus, "green" | "amber" | "red"> = { VERIFIED: "green", UNVERIFIED: "amber", SUSPENDED: "red" };
export const STATUS_LABEL: Record<ShopStatus, string> = { VERIFIED: "Verified", UNVERIFIED: "Unverified", SUSPENDED: "Suspended" };

export default function AdminShopRow({ shop }: { shop: Row }) {
  return (
    <Link href={`/shops/${shop.id}`} className="flex items-center gap-3 p-4 transition hover:bg-stone-50">
      <Avatar name={shop.name} src={shop.logoUrl} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate font-semibold">
          <span className="truncate">{shop.name}</span>
          {shop.type === "ONLINE" ? <Globe className="size-4 shrink-0 text-sky-600" /> : <MapPin className="size-4 shrink-0 text-stone-400" />}
          {shop.type === "PHYSICAL" && shop.shopFrontUrl && <Camera className="size-4 shrink-0 text-brand-600" aria-label="Has shop-front photo" />}
        </p>
        <p className="truncate text-sm text-stone-500">
          {[shop.owner.name, shop.owner.phone ? localPhone(shop.owner.phone) : shop.owner.email, shop.type === "PHYSICAL" ? locationLine(shop) : "Online store"].filter(Boolean).join(" · ")}
        </p>
        {shop.rejectionReason && shop.status === "UNVERIFIED" && <p className="truncate text-xs font-semibold text-marigold-700">Declined: {shop.rejectionReason}</p>}
      </div>
      <div className="hidden w-28 shrink-0 text-right text-sm text-stone-500 sm:block">
        <p className="tabular">{shop._count.products} products</p>
        <p>{relativeDay(shop.createdAt)}</p>
      </div>
      {/* Fixed width, so the columns line up whatever the status says. */}
      <div className="flex w-24 shrink-0 justify-end">
        <Badge tone={STATUS_TONE[shop.status]}>{STATUS_LABEL[shop.status]}</Badge>
      </div>
    </Link>
  );
}
