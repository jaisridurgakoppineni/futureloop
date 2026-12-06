// Data models shared by every page, the decision engine and both storage modes.

export const CATEGORIES = [
  "Electronics",
  "Mobile Phones",
  "Laptops",
  "Furniture",
  "Books",
  "Clothes",
  "Home Appliances",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CONDITIONS = ["Excellent", "Good", "Fair", "Poor", "Not Working"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const STATUSES = [
  "Added",
  "Analysed",
  "Listed",
  "Under Repair",
  "Sold",
  "Donated",
  "Recycled",
] as const;
export type ProductStatus = (typeof STATUSES)[number];

export interface Product {
  id: string;
  shareId: string;
  name: string;
  category: Category;
  brand: string;
  model: string;
  purchaseYear: number | null;
  purchaseDate: string | null;
  ageYears: number;
  condition: Condition;
  visibleDamage: string;
  isWorking: boolean;
  needsRepair: boolean;
  repairCost: number;
  resaleValue: number;
  location: string;
  hasWarranty: boolean;
  warrantyDetails: string;
  hasBill: boolean;
  imageUrl: string | null;
  status: ProductStatus;
  isDraft: boolean;
  isSample: boolean;
  recommendation: string | null;
  recommendationScore: number | null;
  recommendationSavedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const RECORD_TYPES = ["service", "repair", "condition", "receipt", "ownership"] as const;
export type RecordType = (typeof RECORD_TYPES)[number];

export interface PassportRecord {
  id: string;
  productId: string;
  type: RecordType;
  title: string;
  details: string;
  cost: number | null;
  recordDate: string;
  filePath: string | null;
  fileName: string | null;
  /** Only trusted server code can set this. Everything a member enters stays unverified. */
  verified: boolean;
  createdAt: string;
}

export const LISTING_TYPES = ["sale", "donation", "rent"] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export interface Listing {
  id: string;
  userId: string | null;
  productId: string | null;
  shareId: string | null;
  type: ListingType;
  name: string;
  category: Category;
  description: string;
  price: number;
  condition: Condition;
  location: string;
  imageUrl: string | null;
  sellerName: string;
  hasPassport: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface ListingMessage {
  id: string;
  listingId: string;
  listingName: string;
  kind: "offer" | "message";
  amount: number | null;
  message: string;
  createdAt: string;
}

export type RequestKind = "repair_quote" | "donation" | "recycling";
export const REQUEST_STATUSES = ["Submitted", "In review", "Scheduled", "Completed", "Cancelled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface ServiceRequest {
  id: string;
  kind: RequestKind;
  providerId: string;
  providerName: string;
  productId: string | null;
  productName: string;
  details: string;
  preferredDate: string | null;
  contactPhone: string;
  status: RequestStatus;
  createdAt: string;
}

export type ActivityType =
  | "added"
  | "analysed"
  | "recommendation"
  | "record"
  | "listed"
  | "status"
  | "request"
  | "deleted";

export interface Activity {
  id: string;
  type: ActivityType;
  productId: string | null;
  productName: string;
  message: string;
  createdAt: string;
}

export interface SavedListing {
  id: string;
  listingId: string;
  createdAt: string;
}

export interface Profile {
  id: string;
  fullName: string;
  location: string;
  avatarUrl: string | null;
  notifyRecommendations: boolean;
  notifyMarketplace: boolean;
  notifyRequests: boolean;
  publicPassports: boolean;
  showLocation: boolean;
}

export function newId(): string {
  return crypto.randomUUID();
}

export function blankProduct(): Product {
  const now = new Date().toISOString();
  return {
    id: newId(),
    shareId: newId(),
    name: "",
    category: "Electronics",
    brand: "",
    model: "",
    purchaseYear: null,
    purchaseDate: null,
    ageYears: 0,
    condition: "Good",
    visibleDamage: "",
    isWorking: true,
    needsRepair: false,
    repairCost: 0,
    resaleValue: 0,
    location: "",
    hasWarranty: false,
    warrantyDetails: "",
    hasBill: false,
    imageUrl: null,
    status: "Added",
    isDraft: false,
    isSample: false,
    recommendation: null,
    recommendationScore: null,
    recommendationSavedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
