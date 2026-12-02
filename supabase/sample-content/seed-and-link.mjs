/**
 * Seeds sample providers/destinations/experiences and links test partner accounts.
 * Idempotent — safe to re-run.
 * Usage: SUPABASE_URL=... SUPABASE_SECRET_KEY=... node supabase/sample-content/seed-and-link.mjs
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set.");
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PROVIDERS = [
  {
    slug: "sample-tawang-monastery-tours",
    display_name: "Tawang Monastery Tours (sample)",
    description:
      "Sample partner: monastery visits, village walks and a quiet day of yoga around Tawang.",
    district: "Tawang",
    status: "verified",
  },
  {
    slug: "sample-sela-adventures",
    display_name: "Sela Adventures (sample)",
    description: "Sample partner: day trips over the Sela Pass.",
    district: "Tawang",
    status: "verified",
  },
  {
    slug: "sample-ziro-valley-hosts",
    display_name: "Ziro Valley Hosts (sample)",
    description: "Sample partner: Apatani village walks and home-cooked meals.",
    district: "Lower Subansiri",
    status: "verified",
  },
  {
    slug: "sample-ziro-trails",
    display_name: "Ziro Trails (sample)",
    description: "Sample partner: forest treks above the Ziro valley.",
    district: "Lower Subansiri",
    status: "verified",
  },
  {
    slug: "sample-dirang-valley-walks",
    display_name: "Dirang Valley Walks (sample)",
    description: "Sample partner: hot springs, the old dzong and birding in the Sangti valley.",
    district: "West Kameng",
    status: "verified",
  },
  {
    slug: "sample-bomdila-ridge-guides",
    display_name: "Bomdila Ridge Guides (sample)",
    description: "Sample partner: town walks and ridge treks from Bomdila.",
    district: "West Kameng",
    status: "verified",
  },
  {
    slug: "sample-siang-river-co",
    display_name: "Siang River Co. (sample)",
    description: "Sample partner: rafting on the Siang and Adi village homestays.",
    district: "East Siang",
    status: "verified",
  },
  {
    slug: "sample-namdapha-wild",
    display_name: "Namdapha Wild (sample)",
    description: "Sample partner: guided rainforest walks in Namdapha National Park.",
    district: "Changlang",
    status: "verified",
  },
  {
    slug: "sample-mechuka-valley-treks",
    display_name: "Mechuka Valley Treks (sample)",
    description: "Sample partner: valley and monastery walks in Mechuka.",
    district: "Shi Yomi",
    status: "verified",
  },
  {
    slug: "sample-mayodia-roads",
    display_name: "Mayodia Roads (sample)",
    description: "Sample partner: mountain drives to the Mayodia Pass.",
    district: "Lower Dibang Valley",
    status: "verified",
  },
];

const DESTINATIONS = [
  {
    slug: "tawang",
    name: "Tawang",
    district: "Tawang",
    summary: "High-altitude monastery town near the Sela Pass.",
    description:
      "Tawang sits at around 3,000 m in the far west of Arunachal Pradesh. It is known for its large Buddhist monastery, mountain lakes and the drive over the Sela Pass. Nights are cold for most of the year.",
    is_published: true,
  },
  {
    slug: "ziro",
    name: "Ziro Valley",
    district: "Lower Subansiri",
    summary: "Pine-ringed valley of Apatani villages and rice fields.",
    description:
      "A broad valley at about 1,500 m, home to the Apatani people, whose terraced rice-and-fish farming is admired across the region. Easy walking between villages, bamboo groves and pine hills.",
    is_published: true,
  },
  {
    slug: "dirang",
    name: "Dirang",
    district: "West Kameng",
    summary: "River valley with hot springs, orchards and birdlife.",
    description:
      "A gentle stop on the road to Tawang, with an old stone dzong, apple and kiwi orchards, hot springs and the Sangti valley, a winter home for migratory birds.",
    is_published: true,
  },
  {
    slug: "bomdila",
    name: "Bomdila",
    district: "West Kameng",
    summary: "Hill town with monasteries and Himalayan views.",
    description:
      "A hill town at about 2,400 m with monasteries, a lively market and ridge walks with views of the eastern Himalaya on clear days.",
    is_published: true,
  },
  {
    slug: "pasighat",
    name: "Pasighat",
    district: "East Siang",
    summary: "Riverside town where the Siang leaves the hills.",
    description:
      "One of the oldest towns in the state, on the banks of the Siang. A base for river trips, Adi villages and the plains-edge forests of East Siang.",
    is_published: true,
  },
  {
    slug: "namdapha",
    name: "Namdapha",
    district: "Changlang",
    summary: "Vast rainforest national park in the far east.",
    description:
      "Namdapha National Park spans lowland rainforest to high mountains. Known for hornbills, gibbons and rich plant life. Access is by road to Miao, then on foot or by jeep track.",
    is_published: true,
  },
  {
    slug: "mechuka",
    name: "Mechuka",
    district: "Shi Yomi",
    summary: "Remote high valley close to the border.",
    description:
      "A wide, quiet valley at around 1,900 m along the Siyom river, surrounded by snow peaks, with an old monastery above the town. Journeys here take time; plan rest days.",
    is_published: true,
  },
  {
    slug: "roing",
    name: "Roing",
    district: "Lower Dibang Valley",
    summary: "Gateway to the Dibang valley and Mayodia Pass.",
    description:
      "A green foothill town of the Idu Mishmi people, with lakes, river views and the road up to Mayodia Pass, which often sees snow in winter.",
    is_published: true,
  },
];

const EXPERIENCES_RAW = [
  {
    partner: "sample-tawang-monastery-tours",
    dest: "tawang",
    slug: "sample-tawang-monastery-morning",
    title: "Tawang Monastery morning visit",
    summary:
      "Early visit to the monastery during morning prayers, with time in the courtyard and museum.",
    description:
      "Arrive as the monastery wakes up, listen to morning prayers and explore the library and museum with a local guide. Dress warmly and modestly.",
    category: "culture",
    minutes: 180,
    price: 80000,
  },
  {
    partner: "sample-tawang-monastery-tours",
    dest: "tawang",
    slug: "sample-tawang-village-walk",
    title: "Monpa village walk",
    summary: "Gentle walk through Monpa villages, prayer wheels and fields around Tawang.",
    description:
      "A half-day walk on village paths with a local host, stopping at homes, prayer wheels and a small gompa.",
    category: "culture",
    minutes: 210,
    price: 120000,
  },
  {
    partner: "sample-tawang-monastery-tours",
    dest: "tawang",
    slug: "sample-tawang-yoga-day",
    title: "Mountain yoga and meditation day",
    summary: "A calm day of yoga, breathing and meditation with mountain views.",
    description: "Gentle sessions suitable for beginners, with a simple vegetarian lunch.",
    category: "wellness",
    minutes: 360,
    price: 200000,
  },
  {
    partner: "sample-sela-adventures",
    dest: "tawang",
    slug: "sample-sela-pass-day-trip",
    title: "Sela Pass and lake day trip",
    summary: "Full-day drive to the high pass and its lake, with stops for views and tea.",
    description:
      "A long scenic drive to one of the highest motorable passes in the region, with time at the lake. Weather can close the road; carry warm layers.",
    category: "adventure",
    minutes: 540,
    price: 450000,
  },
  {
    partner: "sample-ziro-valley-hosts",
    dest: "ziro",
    slug: "sample-ziro-apatani-villages",
    title: "Apatani villages and rice fields",
    summary: "Walk between Apatani villages and learn how rice and fish are farmed together.",
    description:
      "A guided walk through traditional villages and terraced fields. Learn about Apatani farming, crafts and daily life from local hosts.",
    category: "culture",
    minutes: 240,
    price: 150000,
  },
  {
    partner: "sample-ziro-valley-hosts",
    dest: "ziro",
    slug: "sample-ziro-food-trail",
    title: "Apatani home kitchen lunch",
    summary: "Cook and share a traditional lunch with an Apatani family.",
    description:
      "Help prepare a home-style meal of local greens, rice and smoked dishes, then eat together. Vegetarian options on request.",
    category: "food_and_drink",
    minutes: 150,
    price: 90000,
  },
  {
    partner: "sample-ziro-trails",
    dest: "ziro",
    slug: "sample-ziro-pine-hills-trek",
    title: "Ziro pine hills trek",
    summary: "Half-day trek through pine and bamboo forest above the valley.",
    description:
      "A moderate trek on forest trails with views over the valley floor. Suitable for most walkers with reasonable fitness.",
    category: "trekking",
    minutes: 300,
    price: 180000,
  },
  {
    partner: "sample-dirang-valley-walks",
    dest: "dirang",
    slug: "sample-dirang-hot-springs",
    title: "Hot springs and dzong half day",
    summary: "Soak in natural hot springs and visit the old stone dzong.",
    description:
      "Relax at the hot springs by the river, then walk to the historic dzong and village nearby.",
    category: "wellness",
    minutes: 240,
    price: 70000,
  },
  {
    partner: "sample-dirang-valley-walks",
    dest: "dirang",
    slug: "sample-sangti-valley-birding",
    title: "Sangti valley birding morning",
    summary: "Early birding walk in a quiet valley known for winter migrants.",
    description:
      "A slow morning walk with binoculars along the river and fields. Best from November to March.",
    category: "wildlife",
    minutes: 300,
    price: 200000,
  },
  {
    partner: "sample-bomdila-ridge-guides",
    dest: "bomdila",
    slug: "sample-bomdila-monastery-market",
    title: "Monastery and market stroll",
    summary: "Visit the monastery and wander the town market with a local guide.",
    description:
      "An easy half day combining the monastery with the bazaar, local snacks and handicraft shops.",
    category: "culture",
    minutes: 210,
    price: 60000,
  },
  {
    partner: "sample-bomdila-ridge-guides",
    dest: "bomdila",
    slug: "sample-bomdila-dirang-trek",
    title: "Bomdila to Dirang ridge trek",
    summary: "Two-day trek along ridges and through villages, overnight in a homestay.",
    description:
      "A two-day trek with a night in a village homestay. Moderate to demanding; porters and meals included in the indicative price.",
    category: "trekking",
    minutes: 2880,
    price: 900000,
  },
  {
    partner: "sample-siang-river-co",
    dest: "pasighat",
    slug: "sample-siang-river-rafting",
    title: "Siang river rafting",
    summary: "A day on the Siang with a professional rafting crew.",
    description:
      "Rafting on a stretch of the Siang suited to first-timers and experienced paddlers, depending on the season and water level.",
    category: "adventure",
    minutes: 360,
    price: 350000,
  },
  {
    partner: "sample-siang-river-co",
    dest: "pasighat",
    slug: "sample-adi-village-homestay",
    title: "Adi village homestay night",
    summary: "Spend a night with an Adi family, with dinner and stories by the fire.",
    description:
      "Stay overnight in a bamboo house, share meals and learn about Adi traditions and crafts.",
    category: "culture",
    minutes: 1440,
    price: 280000,
  },
  {
    partner: "sample-namdapha-wild",
    dest: "namdapha",
    slug: "sample-namdapha-jungle-walk",
    title: "Namdapha rainforest walk",
    summary: "Guided day walk in the rainforest, looking for hornbills and gibbons.",
    description:
      "A long day on forest trails with an experienced guide. Leeches are common in wet months; good shoes essential.",
    category: "wildlife",
    minutes: 480,
    price: 400000,
  },
  {
    partner: "sample-mechuka-valley-treks",
    dest: "mechuka",
    slug: "sample-mechuka-valley-walk",
    title: "Mechuka valley and monastery walk",
    summary: "Walk the valley floor and climb to the old monastery above town.",
    description:
      "An easy-to-moderate day walk with wide views of the valley and surrounding peaks.",
    category: "nature",
    minutes: 300,
    price: 150000,
  },
  {
    partner: "sample-mayodia-roads",
    dest: "roing",
    slug: "sample-mayodia-pass-drive",
    title: "Mayodia Pass day trip",
    summary: "Drive up to the pass for views and, in winter, snow.",
    description:
      "A winding mountain drive with stops at viewpoints. Road conditions change quickly in winter.",
    category: "nature",
    minutes: 480,
    price: 300000,
  },
];

const TEST_PARTNERS = [
  {
    email: "tunudoley7+p1.tawang.monastery@gmail.com",
    providerSlug: "sample-tawang-monastery-tours",
    legalName: "Tawang Monastery Tours (Sample)",
  },
  {
    email: "tunudoley7+p2.sela.adventures@gmail.com",
    providerSlug: "sample-sela-adventures",
    legalName: "Sela Adventures (Sample)",
  },
  {
    email: "tunudoley7+p3.ziro.valley.hosts@gmail.com",
    providerSlug: "sample-ziro-valley-hosts",
    legalName: "Ziro Valley Hosts (Sample)",
  },
  {
    email: "tunudoley7+p4.ziro.trails@gmail.com",
    providerSlug: "sample-ziro-trails",
    legalName: "Ziro Trails (Sample)",
  },
  {
    email: "tunudoley7+p5.dirang.valley@gmail.com",
    providerSlug: "sample-dirang-valley-walks",
    legalName: "Dirang Valley Walks (Sample)",
  },
  {
    email: "tunudoley7+p6.bomdila.ridge@gmail.com",
    providerSlug: "sample-bomdila-ridge-guides",
    legalName: "Bomdila Ridge Guides (Sample)",
  },
  {
    email: "tunudoley7+p7.siang.river@gmail.com",
    providerSlug: "sample-siang-river-co",
    legalName: "Siang River Co. (Sample)",
  },
  {
    email: "tunudoley7+p8.namdapha.wild@gmail.com",
    providerSlug: "sample-namdapha-wild",
    legalName: "Namdapha Wild (Sample)",
  },
  {
    email: "tunudoley7+p9.mechuka.valley@gmail.com",
    providerSlug: "sample-mechuka-valley-treks",
    legalName: "Mechuka Valley Treks (Sample)",
  },
  {
    email: "tunudoley7+p10.mayodia.roads@gmail.com",
    providerSlug: "sample-mayodia-roads",
    legalName: "Mayodia Roads (Sample)",
  },
];

async function main() {
  // Step 1: Providers
  console.log("Step 1/5 — Upserting 10 sample providers…");
  const { error: e1 } = await sb.from("providers").upsert(
    PROVIDERS.map((p) => ({ ...p, verified_at: new Date().toISOString() })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (e1) {
    console.error("  ✗", e1.message);
    process.exit(1);
  }
  console.log("  ✓ done");

  // Step 2: Destinations
  console.log("Step 2/5 — Upserting 8 destinations…");
  const { error: e2 } = await sb
    .from("destinations")
    .upsert(DESTINATIONS, { onConflict: "slug", ignoreDuplicates: true });
  if (e2) {
    console.error("  ✗", e2.message);
    process.exit(1);
  }
  console.log("  ✓ done");

  // Step 3: Experiences
  console.log("Step 3/5 — Upserting 16 experiences…");
  const { data: provRows, error: pe } = await sb
    .from("providers")
    .select("id,slug")
    .in(
      "slug",
      PROVIDERS.map((p) => p.slug),
    );
  const { data: destRows, error: de } = await sb
    .from("destinations")
    .select("id,slug")
    .in(
      "slug",
      DESTINATIONS.map((d) => d.slug),
    );
  if (pe || de) {
    console.error("  ✗ lookup failed", pe?.message ?? de?.message);
    process.exit(1);
  }
  const provMap = Object.fromEntries(provRows.map((r) => [r.slug, r.id]));
  const destMap = Object.fromEntries(destRows.map((r) => [r.slug, r.id]));

  const expRows = EXPERIENCES_RAW.map((e) => ({
    provider_id: provMap[e.partner],
    destination_id: destMap[e.dest],
    slug: e.slug,
    title: e.title,
    summary: e.summary,
    description: e.description,
    category: e.category,
    duration_minutes: e.minutes,
    price_from_minor: e.price,
    status: "published",
    accepts_bookings: true,
    listing_type: "experience",
  }));
  const { error: e3 } = await sb
    .from("experiences")
    .upsert(expRows, { onConflict: "slug", ignoreDuplicates: false });
  if (e3) {
    console.error("  ✗", e3.message);
    process.exit(1);
  }
  console.log("  ✓ done");

  // Step 4: Availability slots (60 days × 10 seats)
  console.log("Step 4/5 — Creating availability slots (60 days)…");
  const { data: expIds } = await sb
    .from("experiences")
    .select("id")
    .in(
      "slug",
      EXPERIENCES_RAW.map((e) => e.slug),
    );
  const today = new Date();
  const slots = [];
  for (const { id } of expIds) {
    for (let d = 1; d <= 60; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() + d);
      slots.push({ experience_id: id, starts_on: date.toISOString().slice(0, 10), capacity: 10 });
    }
  }
  for (let i = 0; i < slots.length; i += 500) {
    const { error: e4 } = await sb.from("availability_slots").insert(slots.slice(i, i + 500));
    // 23505 = unique_violation (slot already exists) — safe to ignore on re-run
    if (e4 && e4.code !== "23505") {
      console.error("  ✗ slots batch:", e4.message);
      process.exit(1);
    }
  }
  console.log(`  ✓ ${slots.length} slots ready`);

  // Step 5: Link test partner users
  console.log("Step 5/5 — Linking test partner accounts…");
  const {
    data: { users },
  } = await sb.auth.admin.listUsers({ perPage: 1000 });
  const usersByEmail = Object.fromEntries(users.map((u) => [u.email, u.id]));
  let linked = 0;
  for (const tp of TEST_PARTNERS) {
    const userId = usersByEmail[tp.email];
    const providerId = provMap[tp.providerSlug];
    if (!userId) {
      console.error(`  ✗ user not found: ${tp.email}`);
      continue;
    }
    if (!providerId) {
      console.error(`  ✗ provider not found: ${tp.providerSlug}`);
      continue;
    }
    const { error: me } = await sb
      .from("provider_members")
      .upsert(
        { provider_id: providerId, user_id: userId, member_role: "owner" },
        { onConflict: "provider_id,user_id", ignoreDuplicates: true },
      );
    if (me) {
      console.error(`  ✗ link failed: ${me.message}`);
      continue;
    }
    await sb.from("provider_private_details").upsert(
      {
        provider_id: providerId,
        legal_name: tp.legalName,
        contact_email: tp.email,
        contact_phone: "+91 00000 00000",
      },
      { onConflict: "provider_id", ignoreDuplicates: true },
    );
    console.log(`  ✓ ${tp.email}  →  ${tp.providerSlug}`);
    linked++;
  }

  console.log(`\n${"─".repeat(72)}`);
  console.log(`All done. ${linked}/10 partner accounts linked.`);
  console.log(`Password for all accounts: HimverseTest2026!`);
  console.log(`${"─".repeat(72)}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
