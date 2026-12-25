import { Suspense } from "react";
import AdminShopDetail from "./AdminShopDetail";

export default function Page() {
  return (
    <Suspense>
      <AdminShopDetail />
    </Suspense>
  );
}
