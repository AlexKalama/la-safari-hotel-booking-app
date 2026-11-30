// Seeds starter rooms and packages into Firestore (only if the collections are empty),
// and can promote an account to admin.
//   node --env-file=.env.local scripts/seed-firestore.mjs
//   node --env-file=.env.local scripts/seed-firestore.mjs --admin you@example.com
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is missing (see .env.local)");
const sa = JSON.parse(raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8"));
initializeApp({ credential: cert(sa), projectId: sa.project_id });
const db = getFirestore();
const now = new Date().toISOString();

const adminIdx = process.argv.indexOf("--admin");
if (adminIdx > -1) {
  const email = process.argv[adminIdx + 1];
  const u = await getAuth().getUserByEmail(email);
  await db.collection("users").doc(u.uid).set({ email, role: "admin" }, { merge: true });
  console.log(`${email} is now an admin`);
  process.exit(0);
}

const rooms = [
  ["Garden Deluxe", "Calm and bright, opening onto the gardens. A king bed, soft linen and a rain shower.", 14500, 2, ["King bed", "Garden view", "Rain shower", "Wi-Fi", "Air conditioning"], "/images/room-1.jpg"],
  ["Ocean Breeze Room", "High ceilings and shutters that let the sea air in. Made for long sleeps.", 18500, 2, ["Queen bed", "Sea breeze", "Balcony", "Wi-Fi", "Mini bar"], "/images/room-2.jpg"],
  ["Swahili Suite", "Carved wood, a lounge corner and a deep bath. Old-coast style with every comfort.", 26000, 3, ["King bed", "Lounge", "Soaking tub", "Wi-Fi", "Room service"], "/images/room-3.jpg"],
  ["Family Retreat", "Two bedrooms around a shared living space, so everyone has room to unwind.", 32000, 5, ["Two bedrooms", "Living room", "Kids welcome", "Wi-Fi", "Air conditioning"], "/images/room-4.jpg"],
  ["Pool Terrace Room", "Step straight from your terrace to the water. Sun all afternoon.", 21000, 2, ["Pool access", "Private terrace", "Queen bed", "Wi-Fi", "Mini bar"], "/images/room-5.jpg"],
  ["Villa Penthouse", "The top floor, the widest views and a private terrace for sundowners.", 45000, 4, ["Panoramic views", "Private terrace", "King bed", "Butler service", "Wi-Fi"], "/images/room-6.jpg"],
];
const packages = [
  ["Room only", "Just the room. Eat wherever the day takes you.", 0],
  ["Bed & breakfast", "A full coastal breakfast every morning.", 2500],
  ["Half board", "Breakfast and a three-course dinner each day.", 6000],
  ["Full board", "Breakfast, lunch and dinner, all taken care of.", 9500],
];

if ((await db.collection("rooms").limit(1).get()).empty) {
  for (const [name, description, price, capacity, amenities, image_url] of rooms)
    await db.collection("rooms").add({ name, description, price, capacity, amenities, image_url, created_at: now, updated_at: now });
  console.log(`seeded ${rooms.length} rooms`);
} else console.log("rooms already present, left as they are");

if ((await db.collection("packages").limit(1).get()).empty) {
  for (const [name, description, price_addon] of packages) await db.collection("packages").add({ name, description, price_addon, created_at: now, updated_at: now });
  console.log(`seeded ${packages.length} packages`);
} else console.log("packages already present, left as they are");
