export type Role = "OWNER" | "ADMIN";
export type ShopStatus = "UNVERIFIED" | "VERIFIED" | "SUSPENDED";
export type StoreType = "PHYSICAL" | "ONLINE";
/** Role of the signed-in user in one shop. */
export type ShopRole = "OWNER" | "MANAGER" | "STAFF";
export type MemberRole = "MANAGER" | "STAFF";
export type MemberStatus = "INVITED" | "ACTIVE" | "SUSPENDED";
export type Permission =
  | "shop.view" | "shop.edit" | "shop.delete" | "shop.status" | "staff.manage"
  | "product.view" | "product.edit" | "product.cost" | "stock.adjust"
  | "sale.create" | "sale.pay" | "sale.cancel" | "sale.viewAll" | "sale.discount" | "sale.confirmTransfer" | "day.close" | "stock.count" | "shift.clock" | "expense.record" | "expense.manage" | "purchase.manage" | "order.manage" | "promo.manage" | "question.answer" | "review.reply"
  | "customer.view" | "reports.view" | "activity.view" | "approvals.decide";
export type PriceMode = "SHOWN" | "CALL_FOR_PRICE";
export type Day = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Hours = Partial<Record<Day, { open: string; close: string } | null>>;

// Logs in with any of: phone (SMS code), email (password, or an emailed code), Google.
export interface User {
  id: string;
  phone: string | null;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  role: Role;
  hasPassword: boolean;
  google: boolean;
}

// Which ways to log in the server has switched on.
export interface AuthOptions {
  google: { clientId: string } | null;
  emailCodes: boolean;
  // Phone login by SMS code. Off until an SMS provider is set up.
  phoneCodes?: boolean;
}

// What every login answers with. passwordRemoved: an unconfirmed account's password was removed
// because someone just proved they own its email (see the API's provenEmailAccount).
export interface Session {
  accessToken: string;
  user: User;
  passwordRemoved?: boolean;
}

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface Category extends CategoryRef {
  children: CategoryRef[];
}

export interface Shop {
  id: string;
  type: StoreType;
  name: string;
  slug: string;
  subdomain: string | null;
  categoryId: string | null;
  category?: CategoryRef | null;
  description: string | null;
  phone: string;
  whatsapp: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  shopFrontUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  addressLine: string | null;
  building: string | null;
  floor: string | null;
  line: string | null;
  shopNumber: string | null;
  landmark: string | null;
  area: string | null;
  state?: string | null;
  hours: Hours | null;
  closedUntil: string | null;
  closedNote: string | null;
  // Staff discount limit in basis points of the listed total (500 = 5%).
  staffMaxDiscountBps: number;
  status: ShopStatus;
  verifiedAt?: string | null;
  rejectionReason?: string | null;
  suspendedReason?: string | null;
  _count?: { products: number; devices?: number };
  // This session is a PIN session on the shop's shared phone.
  onShopPhone?: boolean;
  /** Present on shops returned to the signed-in seller. */
  myRole?: ShopRole;
  permissions?: Permission[];
}

export interface PriceTier {
  minQty: number;
  priceKobo: number;
}

export interface VariantOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  name: string;
  attributes: Record<string, string> | null;
  priceKobo: number | null;
  /** Hidden from sales staff and buyers. */
  barcode?: string | null;
  costKobo?: number | null;
  minPriceKobo?: number | null;
  quantity: number;
  position?: number;
  isActive?: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  position: number;
}

export interface Product {
  id: string;
  shopId: string;
  categoryId: string | null;
  category?: CategoryRef | null;
  name: string;
  description: string | null;
  priceKobo: number | null;
  priceMode: PriceMode;
  /** Hidden from sales staff. */
  barcode?: string | null;
  costKobo?: number | null;
  minPriceKobo?: number | null;
  priceTiers: PriceTier[] | null;
  quantity: number;
  isActive: boolean;
  negotiable?: boolean;
  images: ProductImage[];
  variantOptions: VariantOption[] | null;
  variants: ProductVariant[];
  priceUpdatedAt?: string;
}

export type PublicVariant = Pick<ProductVariant, "id" | "name" | "attributes" | "priceKobo" | "quantity">;

export type PublicProductSummary = Pick<Product, "id" | "name" | "description" | "priceKobo" | "priceMode" | "priceTiers" | "quantity" | "variantOptions"> & {
  // When the price was last set or confirmed by the seller.
  priceUpdatedAt?: string;
  images: { url: string }[];
  variants: PublicVariant[];
  negotiable?: boolean;
  // A flash sale running now: percent off (basis points) until endsAt.
  sale?: { percentBps: number; endsAt: string } | null;
};

export interface PublicBundle {
  id: string;
  name: string;
  description: string | null;
  priceKobo: number;
  // What the items cost bought one by one.
  separateKobo: number;
  items: { productId: string; variantId: string | null; quantity: number; name: string; image: string | null }[];
}

export interface DiscountCode {
  id: string;
  code: string;
  kind: "PERCENT" | "AMOUNT";
  percentBps: number | null;
  amountKobo: number | null;
  minSubtotalKobo: number;
  maxUses: number | null;
  usedCount: number;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
}

export interface FlashSale {
  id: string;
  name: string;
  percentBps: number;
  startsAt: string;
  endsAt: string;
  items: { product: { id: string; name: string } }[];
}

export interface Bundle {
  id: string;
  name: string;
  description: string | null;
  priceKobo: number;
  isActive: boolean;
  items: { productId: string; variantId: string | null; quantity: number; product: { name: string; isActive: boolean } }[];
}

export type OfferStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "USED" | "EXPIRED";

export interface SellerOffer {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  amountKobo: number;
  buyerName: string;
  buyerPhone: string;
  message: string | null;
  status: OfferStatus;
  expiresAt: string | null;
  createdAt: string;
  product: { id: string; name: string; priceKobo: number | null; images: { url: string }[] };
}

export interface PublicOffer {
  status: OfferStatus;
  amountKobo: number;
  quantity: number;
  variantId: string | null;
  expiresAt: string | null;
  token: string;
  product: { id: string; name: string; image: string | null };
  shop: { name: string; slug: string; subdomain: string | null; whatsapp: string | null };
}

export interface PublicShop extends Omit<Shop, "categoryId" | "_count" | "myRole" | "permissions"> {
  visitInStore: boolean;
  design: StoreDesign;
  ordering: ShopOrdering;
  verifiedSeller?: boolean;
  rating?: { average: number; count: number } | null;
  // First page only; more from /api/public/shops/:slug/products?cursor=
  products: PublicProductSummary[];
  productCount: number;
  bundles: PublicBundle[];
  nextCursor: string | null;
  featured: PublicProductSummary[];
  collections: (CategoryRef & { count: number })[];
}

export type StoreTheme = "market" | "clean" | "bold" | "soft" | "night";
export type StoreAccent = "green" | "marigold" | "red" | "blue" | "purple" | "pink" | "teal" | "brown" | "black";
export type StoreFont = "modern" | "classic" | "friendly" | "strong";
export type StoreLayout = "grid" | "boutique" | "catalog" | "menu";
export type StoreSectionType = "announcement" | "featured" | "bundles" | "collections" | "products" | "about" | "delivery" | "location" | "hours" | "socials";

export interface StoreDesign {
  theme: StoreTheme;
  accent: StoreAccent;
  font: StoreFont;
  layout: StoreLayout;
  sections: { type: StoreSectionType; visible: boolean }[];
  announcement: { text: string };
  featured: { title: string; productIds: string[] };
  about: { text: string };
  delivery: { text: string };
  socials: { instagram: string; tiktok: string; facebook: string };
}

export interface PublicProduct extends PublicProductSummary {
  category: CategoryRef | null;
  shop: Pick<
    Shop,
    | "id" | "type" | "name" | "slug" | "phone" | "whatsapp" | "latitude" | "longitude" | "building" | "floor" | "line"
    | "shopNumber" | "landmark" | "area" | "addressLine" | "status" | "closedUntil" | "closedNote" | "hours" | "logoUrl" | "subdomain"
  > & { visitInStore: boolean };
}

export interface MapShop {
  id: string;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  status: ShopStatus;
  logoUrl: string | null;
  area: string | null;
  state?: string | null;
  categorySlug: string | null;
  closedUntil?: string | null;
  distanceM?: number | null;
  landmark?: string | null;
  categoryName?: string | null;
  // Market address; only the list queries send these, not the map's pins.
  building?: string | null;
  line?: string | null;
  shopNumber?: string | null;
}

export interface SearchProduct {
  id: string;
  name: string;
  priceKobo: number | null;
  priceMode: PriceMode;
  quantity: number;
  shopId: string;
  shopName: string;
  shopSlug: string;
  shopStatus: ShopStatus;
  latitude: number;
  longitude: number;
  area: string | null;
  state?: string | null;
  distanceM: number | null;
  imageUrl: string | null;
}

export type InvoiceStatus = "UNPAID" | "PAID" | "CANCELLED";
export type PaymentMethod = "CASH" | "TRANSFER" | "POS" | "OTHER" | "ONLINE";

export interface Person {
  id: string;
  name: string | null;
  // Accounts can log in with email or Google only, so a person may have no phone.
  phone: string | null;
  email?: string | null;
}

export interface InvoiceItem {
  id: string;
  productId: string | null;
  variantId: string | null;
  description: string;
  unitPriceKobo: number;
  /** Hidden from sales staff. */
  unitCostKobo?: number | null;
  quantity: number;
  lineTotalKobo: number;
}

export interface Invoice {
  id: string;
  shopId: string;
  number: number;
  receiptNumber: number | null;
  // Numbers people see, e.g. IK7QM26121314012 and RK7QM26121314004 (given by the server).
  invoiceRef: string;
  receiptRef: string | null;
  status: InvoiceStatus;
  customerName: string | null;
  customerPhone: string | null;
  subtotalKobo: number;
  discountKobo: number;
  deliveryKobo: number;
  totalKobo: number;
  note: string | null;
  publicToken: string;
  issuedAt: string;
  dueAt: string | null;
  paidAt: string | null;
  // Sold on credit: when the customer took the goods. paidKobo is what's been paid so far.
  creditAt: string | null;
  paidKobo: number;
  remindedAt?: string | null;
  // Storefront orders only.
  source?: "POS" | "STOREFRONT";
  orderStatus?: OrderStatus | null;
  orderStatusAt?: string | null;
  fulfillment?: "PICKUP" | "DELIVERY" | null;
  deliveryZone?: string | null;
  deliveryAddress?: string | null;
  buyerNote?: string | null;
  holdUntil?: string | null;
  // Paid (or being paid) online at checkout; pay small small has a due date.
  payOnline?: boolean;
  layawayDueAt?: string | null;
  // Storefront promotions used on this order.
  discountCode?: string | null;
  offerId?: string | null;
  payments?: InvoicePayment[];
  paymentMethod: PaymentMethod | null;
  cancelledAt: string | null;
  items: InvoiceItem[];
  createdBy?: Person | null;
  paidBy?: Person | null;
  cancelledBy?: Person | null;
  approvedBy?: Person | null;
  transferConfirmedAt?: string | null;
  transferConfirmedBy?: Person | null;
  _count?: { items: number };
}

export type InvoiceListItem = Omit<Invoice, "items" | "paidBy" | "cancelledBy"> & { _count: { items: number } };

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  _count: { invoices: number };
}

export interface Summary {
  /** "mine" for sales staff: only the sales they recorded. */
  scope: "shop" | "mine";
  today: { salesKobo: number; count: number };
  week: { salesKobo: number; count: number };
  month: { salesKobo: number; count: number };
  unpaid: { salesKobo: number; count: number };
  lowStock: { id: string; name: string; quantity: number; images: { url: string }[] }[];
  lowStockAt: number;
  /** How many products are low (lowStock lists at most 5). */
  lowStockCount: number;
  productCount: number;
  recent: (Pick<Invoice, "id" | "number" | "receiptNumber" | "invoiceRef" | "receiptRef" | "status" | "totalKobo" | "customerName" | "issuedAt" | "paidAt"> & {
    /** Set when sold on credit ("owes"), as opposed to an invoice not paid yet. */
    creditAt: string | null;
    createdBy: Person | null;
  })[];
  daily: { day: string; salesKobo: number }[];
}

export type OrderStatus = "NEW" | "CONFIRMED" | "ON_THE_WAY" | "READY_FOR_PICKUP" | "COMPLETED";

export interface DeliveryZone {
  id: string;
  name: string;
  feeKobo: number;
}

export interface ShopOrdering {
  acceptsOrders: boolean;
  pickup: boolean;
  zones: DeliveryZone[];
  // Pay now online (card or bank transfer through Afia's payment provider); pay small small terms when offered.
  payOnline?: boolean;
  layaway?: { days: number; minBps: number } | null;
}

export type CheckoutPayment = "ON_DELIVERY" | "ONLINE" | "LAYAWAY";

// Where the buyer goes to pay (the payment provider's page, or the test page in development).
export interface PaymentStart {
  reference: string;
  authorizationUrl: string;
  amountKobo: number;
}

export interface PaymentResult {
  reference: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "ABANDONED";
  amountKobo: number;
  createdAt: string;
  order: {
    number: string;
    publicToken: string;
    totalKobo: number;
    paidKobo: number;
    status: InvoiceStatus;
    layawayDueAt: string | null;
    shop: { name: string; slug: string; subdomain: string | null; whatsapp: string | null };
  };
}

export type DeliveryStatus = "ASSIGNED" | "PICKED_UP" | "DELIVERED";

export interface DeliveryInfo {
  status: DeliveryStatus;
  riderName: string;
  riderPhone: string | null;
  assignedAt: string;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  // Seller only.
  riderLink?: string;
}

export interface RiderView {
  status: DeliveryStatus;
  order: string;
  shop: { name: string; phone: string; addressLine: string | null; landmark: string | null; area: string | null };
  buyer: { name: string | null; phone: string | null; address: string | null; area: string | null; note: string | null };
  items: { description: string; quantity: number }[];
  collectKobo: number;
  riderName: string;
}

export type KycStatus = "NONE" | "PENDING" | "VERIFIED" | "FAILED";

export interface PaymentSettings {
  available: boolean;
  cardPayments: boolean;
  layaway: boolean;
  layawayDays: number;
  layawayMinBps: number;
  kycStatus: KycStatus;
  /** "manual" until an ID-check partner is live: the seller asks, Afia checks by hand. */
  idChecks?: "auto" | "manual";
  lastCheck: { kind: "BVN" | "NIN" | "CAC"; status: KycStatus; idLast4: string; failureReason: string | null; createdAt: string } | null;
  // needsUpdate: saved with the payment provider Afia used before; has to be saved again.
  payout: { bankCode: string; bankName: string; accountNumber: string; accountName: string; needsUpdate: boolean } | null;
  dedicatedAccount: { accountNumber: string | null; accountName: string | null; bankName: string | null; active: boolean } | null;
  // The shop's own account number can be set up (not offered by every payment provider).
  accountNumbers: boolean;
  feeBps: number;
}

export interface IncomingTransfer {
  id: string;
  amountKobo: number;
  senderName: string | null;
  senderBank: string | null;
  narration: string | null;
  receivedAt: string;
}

export interface Review {
  id: string;
  rating: number;
  body: string | null;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
  author: string;
  hidden?: boolean;
}

export type DisputeStatus = "OPEN" | "SELLER_REPLIED" | "ESCALATED" | "RESOLVED";
export type DisputeReason = "NOT_RECEIVED" | "NOT_AS_DESCRIBED" | "DAMAGED" | "WRONG_ITEM" | "OTHER";
export type DisputeOutcome = "REFUND" | "PARTIAL_REFUND" | "REPLACEMENT" | "REJECTED" | "WITHDRAWN";

export interface Dispute {
  id: string;
  reason: DisputeReason;
  status: DisputeStatus;
  outcome: DisputeOutcome | null;
  refundKobo: number | null;
  createdAt: string;
  escalatedAt: string | null;
  resolvedAt: string | null;
  messages: { id: string; role: "BUYER" | "SELLER" | "ADMIN"; body: string; createdAt: string }[];
  refunds: { amountKobo: number; status: "PENDING" | "PROCESSED" | "FAILED"; createdAt: string }[];
  shop: { name: string; slug: string; phone: string; whatsapp: string | null };
  order: {
    number: string;
    totalKobo: number;
    paidKobo: number;
    paidAt: string | null;
    paidOnline: boolean;
    items: { description: string; quantity: number; lineTotalKobo: number }[];
    customerName?: string | null;
    customerPhone?: string | null;
    publicToken?: string;
  };
}

export interface VendorReport {
  id: string;
  reason: string;
  details: string | null;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  adminNote: string | null;
  createdAt: string;
  shop: { id: string; name: string; slug: string; status: string; reportCount: number };
  user: { name: string | null; phone: string | null } | null;
}

// What the buyer gets back after placing an order.
export interface PlacedOrder {
  number: string;
  totalKobo: number;
  discountKobo: number;
  deliveryKobo: number;
  fulfillment: "PICKUP" | "DELIVERY";
  deliveryZone: string | null;
  holdUntil: string | null;
  payOnline?: boolean;
  layawayDueAt?: string | null;
  publicToken: string;
  items: { description: string; quantity: number; lineTotalKobo: number }[];
  shop: { name: string; whatsapp: string | null; phone: string };
}

export interface PublicDocument {
  source?: "POS" | "STOREFRONT";
  orderStatus?: OrderStatus | null;
  fulfillment?: "PICKUP" | "DELIVERY" | null;
  deliveryZone?: string | null;
  holdUntil?: string | null;
  number: number;
  receiptNumber: number | null;
  // Numbers people see, e.g. IK7QM26121314012 and RK7QM26121314004 (given by the server).
  invoiceRef: string;
  receiptRef: string | null;
  status: InvoiceStatus;
  customerName: string | null;
  customerPhone: string | null;
  subtotalKobo: number;
  discountKobo: number;
  deliveryKobo: number;
  totalKobo: number;
  note: string | null;
  issuedAt: string;
  dueAt: string | null;
  paidAt: string | null;
  paymentMethod: PaymentMethod | null;
  cancelledAt: string | null;
  creditAt?: string | null;
  paidKobo?: number;
  payOnline?: boolean;
  layawayDueAt?: string | null;
  delivery?: DeliveryInfo | null;
  payments?: { amountKobo: number; method: PaymentMethod; receivedAt: string }[];
  items: Pick<InvoiceItem, "description" | "unitPriceKobo" | "quantity" | "lineTotalKobo">[];
  shop: Pick<Shop, "name" | "slug" | "type" | "phone" | "whatsapp" | "logoUrl" | "addressLine" | "building" | "floor" | "line" | "shopNumber" | "area" | "landmark">;
  servedBy: string | null;
}

export interface ShopMember {
  id: string;
  name: string;
  phone: string;
  role: MemberRole;
  status: MemberStatus;
  joinedAt: string | null;
  createdAt: string;
  user: { id: string; name: string | null } | null;
}

export interface ActivityEntry {
  id: string;
  shopId: string | null;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  summary: string;
  data: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminStats {
  users: number;
  shops: { total: number; physical: number; online: number; verified: number; unverified: number; suspended: number };
  newShopsThisWeek: number;
  products: number;
  activeStaff: number;
  verificationQueue: number;
  sales: Record<"today" | "week" | "allTime", { salesKobo: number; count: number }>;
}

export interface AdminShopRow {
  id: string;
  name: string;
  slug: string;
  type: StoreType;
  status: ShopStatus;
  rejectionReason: string | null;
  suspendedAt: string | null;
  suspendedReason: string | null;
  area: string | null;
  building: string | null;
  line: string | null;
  shopNumber: string | null;
  logoUrl: string | null;
  shopFrontUrl: string | null;
  createdAt: string;
  verifiedAt: string | null;
  owner: Person;
  category: { name: string } | null;
  _count: { products: number; invoices: number; members: number };
}

export interface AdminShopDetail extends Shop {
  createdAt: string;
  owner: Person & { createdAt: string };
  members: Pick<ShopMember, "id" | "name" | "phone" | "role" | "status">[];
  _count: { products: number; invoices: number; reports?: number; disputes?: number };
  activity: ActivityEntry[];
  paidSales: { salesKobo: number; count: number };
  kycStatus?: KycStatus;
  cardPayments?: boolean;
  kycChecks?: { kind: "BVN" | "NIN" | "CAC"; status: KycStatus; idLast4: string; nameOnRecord: string | null; failureReason: string | null; createdAt: string }[];
}

export type ApprovalType = "SALE" | "CANCEL_SALE" | "STOCK_CHANGE";
export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  status: ApprovalStatus;
  requestedBy: Person | null;
  requestedByName: string;
  reasons: string[];
  summary: string;
  note: string | null;
  amountKobo: number | null;
  invoice: { id: string; number: number; receiptNumber: number | null; invoiceRef: string; receiptRef: string | null; status: InvoiceStatus; totalKobo: number } | null;
  product: { id: string; name: string } | null;
  decidedBy: Person | null;
  decidedAt: string | null;
  decisionNote: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  shopId: string | null;
  type: string;
  title: string;
  body: string;
  url: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface DayExpected {
  cashSalesKobo: number;
  cashRefundsKobo: number;
  // Cash taken from the drawer for expenses that day.
  cashExpensesKobo: number;
  // Cash paid to suppliers from the drawer that day.
  cashSuppliersKobo: number;
  transferKobo: number;
  posKobo: number;
  otherKobo: number;
  salesCount: number;
  unconfirmedTransfers: number;
}

// Staff get only the fields they entered; owners and managers get the whole record.
export interface DayClose extends Partial<DayExpected> {
  id: string;
  businessDate: string;
  closedByName: string;
  openingCashKobo: number;
  countedCashKobo: number;
  expectedCashKobo?: number;
  differenceKobo?: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StockCountStatus = "SUBMITTED" | "APPLIED" | "DISCARDED";

export interface StockCountLine {
  id: string;
  productId: string | null;
  variantId: string | null;
  name: string;
  // Hidden from staff, who count blind.
  expectedQty?: number;
  countedQty: number;
}

export interface StockCount {
  id: string;
  status: StockCountStatus;
  countedById: string | null;
  countedByName: string;
  note: string | null;
  differences?: number;
  decidedAt: string | null;
  createdAt: string;
  lines?: StockCountLine[];
  _count?: { lines: number };
}

export interface Shift {
  id: string;
  userId: string;
  user?: Person;
  clockInAt: string;
  clockInDistanceM: number | null;
  clockInLat: number | null;
  clockOutAt: string | null;
  clockOutDistanceM: number | null;
  closedReason: string | null;
}

export interface ShopPhonePerson {
  id: string;
  name: string;
  role: ShopRole;
}

export interface ShopPhoneInfo {
  device: { id: string; name: string };
  shop: { id: string; name: string };
  people: ShopPhonePerson[];
}

export interface ShopDevice {
  id: string;
  name: string;
  lastUsedAt: string;
  createdAt: string;
  createdBy: { id: string; name: string | null } | null;
}

export interface StaffBoardRow {
  userId: string;
  name: string;
  role: ShopRole;
  salesKobo: number;
  count: number;
}

export interface InvoicePayment {
  id: string;
  amountKobo: number;
  method: PaymentMethod;
  receivedAt: string;
  note?: string | null;
  receivedBy?: Person | null;
}

export interface Debtor {
  customer: { id: string | null; name: string; phone: string | null };
  owedKobo: number;
  invoices: number;
  oldestAt: string;
  lastRemindedAt: string | null;
}

export interface DebtorInvoice {
  id: string;
  number: number;
  invoiceRef: string;
  totalKobo: number;
  paidKobo: number;
  creditAt: string;
  dueAt: string | null;
  remindedAt: string | null;
  publicToken: string;
  _count: { items: number };
  payments: Pick<InvoicePayment, "id" | "amountKobo" | "method" | "receivedAt">[];
}

export type ExpenseCategory = "STOCK_TRANSPORT" | "RENT" | "STAFF_PAY" | "POWER" | "LEVY" | "PHONE_DATA" | "SHOP_SUPPLIES" | "FOOD" | "OTHER";

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amountKobo: number;
  method: PaymentMethod;
  note: string | null;
  spentAt: string;
  createdAt: string;
  createdBy: Person | null;
}

export interface ProfitReport {
  from: string;
  to: string;
  salesCount: number;
  salesKobo: number;
  discountKobo: number;
  deliveryKobo: number;
  costKobo: number;
  grossProfitKobo: number;
  expensesKobo: number;
  netProfitKobo: number;
  expenses: { category: ExpenseCategory; amountKobo: number }[];
  linesWithoutCost: number;
  salesWithoutCostKobo: number;
  topProducts: { productId: string; name: string; quantity: number; salesKobo: number; profitKobo: number }[];
}

export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  note: string | null;
  owedKobo?: number;
}

export interface Purchase {
  id: string;
  number: number;
  supplierId: string | null;
  supplierName: string | null;
  supplier?: Pick<Supplier, "id" | "name" | "phone"> | null;
  totalKobo: number;
  paidKobo: number;
  note: string | null;
  purchasedAt: string;
  createdBy?: Person | null;
  items?: { id: string; productId: string | null; variantId: string | null; name: string; quantity: number; unitCostKobo: number; lineTotalKobo: number }[];
  payments?: { id: string; amountKobo: number; method: PaymentMethod; paidAt: string; note: string | null; paidBy: Person | null }[];
  _count?: { items: number };
}

// A signed-in buyer's sale or order, from any shop (by their phone number).
export interface BuyerOrder {
  createdAt: string;
  number: number;
  receiptNumber: number | null;
  // Numbers people see, e.g. IK7QM26121314012 and RK7QM26121314004 (given by the server).
  invoiceRef: string;
  receiptRef: string | null;
  status: "UNPAID" | "PAID" | "CANCELLED";
  source: "POS" | "STOREFRONT";
  orderStatus: OrderStatus | null;
  fulfillment: "PICKUP" | "DELIVERY" | null;
  totalKobo: number;
  paidAt: string | null;
  publicToken: string;
  itemCount: number;
  shop: { name: string; slug: string; subdomain: string | null; logoUrl: string | null };
}

export interface SavedShopRow {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  logoUrl: string | null;
  type: "PHYSICAL" | "ONLINE";
  area: string | null;
  follow: boolean;
}

export interface WishlistRow {
  product: PublicProductSummary;
  shop: { id: string; name: string; slug: string; subdomain: string | null; logoUrl: string | null };
  available: boolean;
}

// Phase 5
export interface PostPlan {
  active: boolean;
  mode: "FIXED" | "ROTATE";
  productIds: string[];
  minuteOfDay: number;
  days: number[];
  captionTemplate: string;
}
export interface DailyPost {
  id: string;
  day: string;
  code: string;
  caption: string;
  sharedAt: string | null;
  link: string;
  imageUrl: string;
  product: { id: string; name: string; priceKobo: string | null; image: string | null } | null;
  visits: number;
  orders: number;
}
export interface LoyaltySettings {
  enabled: boolean;
  every: number | null;
  rewardBps: number | null;
  minKobo: number;
  startedAt: string | null;
  birthdayMessage: string | null;
}
export interface CustomerCard {
  customer: { id: string; name: string; phone: string | null; birthMonth: number | null; birthDay: number | null };
  loyalty: LoyaltySettings & { stamps: number; ready: boolean; rewardsUsed: number };
}
export interface Birthday {
  id: string;
  name: string;
  phone: string | null;
  birthMonth: number;
  birthDay: number;
  inDays: number;
  message: string;
}
export interface MarketResponse {
  id: string;
  message: string;
  priceKobo: number | null;
  createdAt: string;
  shop: { id: string; name: string; slug: string; area: string | null; phone: string; whatsapp: string | null; verified: boolean };
  product: { id: string; name: string; image: string | null } | null;
}
export interface MarketRequest {
  id: string;
  text: string;
  area: string | null;
  maxPriceKobo: number | null;
  status: "OPEN" | "CLOSED";
  notified: number;
  expiresAt: string;
  createdAt: string;
  responses: MarketResponse[];
  answered?: boolean;
}
export interface AgentSummary {
  isAgent: boolean;
  agent?: { area: string | null; commissionKobo: number; active: boolean };
  totals?: { shops: number; qualified: number; earnedKobo: number; paidKobo: number; owedKobo: number };
  areas?: { area: string; count: number }[];
  shops?: { id: string; name: string; slug: string; area: string | null; status: string; latitude: number | null; longitude: number | null; createdAt: string; sales: number; commission: { amountKobo: number; status: "EARNED" | "PAID" } | null }[];
}

// The search results page (/search): products from walk-in shops and online stores.
export interface CatalogShop {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  type: StoreType;
  status: ShopStatus;
  area: string | null;
  state?: string | null;
  // Where to find a walk-in shop: market or plaza, line, shop number.
  building: string | null;
  line: string | null;
  shopNumber: string | null;
  logoUrl: string | null;
  closedUntil: string | null;
}
export interface CatalogProduct {
  id: string;
  name: string;
  priceMode: PriceMode;
  // What it costs now: the lowest option, after any flash sale. Null when the shop asks buyers to call.
  priceKobo: number | null;
  // Before the sale (null when there's no sale).
  wasKobo: number | null;
  priceVaries: boolean;
  sale: { percentBps: number; endsAt: string } | null;
  quantity: number;
  hasVariants: boolean;
  negotiable: boolean;
  imageUrl: string | null;
  // Null for online stores, or when the buyer hasn't shared where they are.
  distanceM: number | null;
  shop: CatalogShop & { acceptsOrders: boolean };
}
export interface CatalogShopResult extends CatalogShop {
  categoryName: string | null;
  distanceM: number | null;
  productCount: number;
}
export interface CatalogResults {
  products: CatalogProduct[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  shops: CatalogShopResult[];
  related: CatalogProduct[];
}
