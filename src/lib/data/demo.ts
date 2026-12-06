// Sample directory content. None of these sellers, shops or organisations are real partners:
// every card built from this file is labelled "Sample" in the interface.

import booksAsset from "@/assets/books.jpg.asset.json";
import chairAsset from "@/assets/chair.jpg.asset.json";
import clothesAsset from "@/assets/clothes.jpg.asset.json";
import laptopAsset from "@/assets/laptop.jpg.asset.json";
import mixerAsset from "@/assets/mixer.jpg.asset.json";
import phoneAsset from "@/assets/phone.jpg.asset.json";
import tableAsset from "@/assets/table.jpg.asset.json";
import type { Category, Listing } from "@/lib/models";

const demoListing = (l: Omit<Listing, "userId" | "productId" | "shareId" | "isDemo" | "createdAt" | "hasPassport">): Listing => ({
  ...l,
  userId: null,
  productId: null,
  shareId: null,
  hasPassport: false,
  isDemo: true,
  createdAt: "2026-11-20T09:00:00.000Z",
});

export const DEMO_LISTINGS: Listing[] = [
  demoListing({ id: "demo-laptop", type: "sale", name: "15-inch laptop, 8 GB RAM", category: "Laptops", description: "Used for college work for three years. New battery fitted this year. Charger included.", price: 14500, condition: "Good", location: "Hyderabad", imageUrl: laptopAsset.url, sellerName: "Sample seller · Anika" }),
  demoListing({ id: "demo-phone", type: "sale", name: "Android smartphone, 128 GB", category: "Mobile Phones", description: "Works well, light scratches on the back. Comes with box and cable.", price: 6500, condition: "Good", location: "Bengaluru", imageUrl: phoneAsset.url, sellerName: "Sample seller · Rohan" }),
  demoListing({ id: "demo-table", type: "sale", name: "Teak study table with drawer", category: "Furniture", description: "Solid wood table, 4 ft wide. A few surface scratches.", price: 1800, condition: "Good", location: "Vijayawada", imageUrl: tableAsset.url, sellerName: "Sample seller · Meera" }),
  demoListing({ id: "demo-books", type: "donation", name: "Class 12 science textbooks", category: "Books", description: "Full set, some pencil notes. Free to a student who needs them.", price: 0, condition: "Good", location: "Vijayawada", imageUrl: booksAsset.url, sellerName: "Sample donor · Kiran" }),
  demoListing({ id: "demo-chair", type: "rent", name: "Mesh office chair", category: "Furniture", description: "Adjustable height and armrests. Available month to month.", price: 250, condition: "Good", location: "Hyderabad", imageUrl: chairAsset.url, sellerName: "Sample owner · Farah" }),
  demoListing({ id: "demo-mixer", type: "sale", name: "Mixer grinder, 500 W", category: "Home Appliances", description: "One steel jar. Motor serviced last year, runs fine.", price: 900, condition: "Fair", location: "Chennai", imageUrl: mixerAsset.url, sellerName: "Sample seller · Lakshmi" }),
  demoListing({ id: "demo-clothes", type: "donation", name: "Cotton kurtas and shirts (bundle of 8)", category: "Clothes", description: "Washed and folded, sizes M and L.", price: 0, condition: "Good", location: "Bengaluru", imageUrl: clothesAsset.url, sellerName: "Sample donor · Dev" }),
];

export interface Provider {
  id: string;
  name: string;
  /** Product categories this sample provider is shown for. Not a confirmed acceptance list. */
  categories: Category[];
  location: string;
  area: string;
  services: string[];
  priceNote: string | null;
  hours: string;
}

export const DEMO_REPAIR_SHOPS: Provider[] = [
  { id: "repair-1", name: "GreenFix Laptop & PC Care", categories: ["Laptops", "Electronics"], location: "Hyderabad", area: "Ameerpet", services: ["Battery replacement", "Keyboard replacement", "Screen repair", "Software clean-up"], priceNote: "Battery replacement from about ₹1,200", hours: "Mon–Sat, 10 am – 8 pm" },
  { id: "repair-2", name: "PhoneRevive Service Point", categories: ["Mobile Phones"], location: "Hyderabad", area: "Kukatpally", services: ["Charging port repair", "Screen replacement", "Battery replacement"], priceNote: "Charging port repair from about ₹400", hours: "Every day, 10 am – 9 pm" },
  { id: "repair-3", name: "Sri Woodworks & Polish", categories: ["Furniture"], location: "Vijayawada", area: "Benz Circle", services: ["Joint tightening", "Handle and hinge replacement", "Sanding and polish"], priceNote: "Small fixes from about ₹250", hours: "Mon–Sat, 9 am – 6 pm" },
  { id: "repair-4", name: "HomeSpark Appliance Repairs", categories: ["Home Appliances", "Electronics"], location: "Bengaluru", area: "Jayanagar", services: ["Irons and mixers", "Cord and plug replacement", "Motor servicing"], priceNote: null, hours: "Mon–Sat, 10 am – 7 pm" },
  { id: "repair-5", name: "StitchBack Tailoring", categories: ["Clothes"], location: "Chennai", area: "T. Nagar", services: ["Alterations", "Zip and button replacement", "Darning"], priceNote: "Alterations from about ₹80", hours: "Tue–Sun, 10 am – 8 pm" },
  { id: "repair-6", name: "CircuitCare Electronics", categories: ["Electronics", "Home Appliances", "Mobile Phones"], location: "Chennai", area: "Anna Nagar", services: ["Diagnostics", "Board-level repair", "Speaker and TV repair"], priceNote: "Diagnosis fee about ₹150", hours: "Mon–Sat, 10 am – 7 pm" },
];

export const DEMO_DONATION_ORGS: Provider[] = [
  { id: "donate-1", name: "Vidya Book Bank", categories: ["Books"], location: "Vijayawada", area: "Governorpet", services: ["School and college textbooks", "Story books", "Stationery"], priceNote: null, hours: "Drop-off: Sat–Sun, 10 am – 4 pm" },
  { id: "donate-2", name: "Second Home Furniture Share", categories: ["Furniture", "Home Appliances"], location: "Hyderabad", area: "Secunderabad", services: ["Tables and chairs", "Beds and shelves", "Working small appliances"], priceNote: null, hours: "Pickup by appointment" },
  { id: "donate-3", name: "Warm Threads Clothing Drive", categories: ["Clothes"], location: "Bengaluru", area: "Indiranagar", services: ["Washed everyday clothing", "Woollens", "School uniforms"], priceNote: null, hours: "Drop-off: every day, 9 am – 6 pm" },
  { id: "donate-4", name: "Digital Bridge Device Donations", categories: ["Laptops", "Mobile Phones", "Electronics"], location: "Chennai", area: "Adyar", services: ["Working laptops", "Working smartphones", "Chargers and accessories"], priceNote: null, hours: "Drop-off: Mon–Fri, 10 am – 5 pm" },
];

export const DEMO_RECYCLERS: Provider[] = [
  { id: "recycle-1", name: "EcoCircuit E-Waste Collection", categories: ["Electronics", "Mobile Phones", "Laptops", "Home Appliances"], location: "Hyderabad", area: "Madhapur", services: ["Small appliances", "Phones and laptops", "Cables and chargers", "Batteries"], priceNote: null, hours: "Doorstep collection: Tue and Sat" },
  { id: "recycle-2", name: "PaperLoop Recyclers", categories: ["Books"], location: "Vijayawada", area: "Auto Nagar", services: ["Books and notebooks", "Newspaper", "Cardboard"], priceNote: null, hours: "Drop-off: Mon–Sat, 9 am – 5 pm" },
  { id: "recycle-3", name: "ReWood Materials Yard", categories: ["Furniture", "Other"], location: "Bengaluru", area: "Peenya", services: ["Wood and board", "Metal frames", "Mixed household items"], priceNote: null, hours: "Collection by appointment" },
  { id: "recycle-4", name: "FibreCycle Textile Recovery", categories: ["Clothes"], location: "Chennai", area: "Guindy", services: ["Cotton and blends", "Worn-out garments", "Household linen"], priceNote: null, hours: "Drop-off: Mon–Fri, 10 am – 4 pm" },
];

export const CITIES = ["Hyderabad", "Vijayawada", "Bengaluru", "Chennai"] as const;
