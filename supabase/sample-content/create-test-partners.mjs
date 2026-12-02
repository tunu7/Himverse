/**
 * Creates 10 test partner user accounts and links them to the 10 sample providers.
 *
 * Run AFTER apply.sql (the sample providers must exist first).
 * Safe to re-run: skips users whose email already exists.
 *
 * Requirements:
 *   SUPABASE_URL and SUPABASE_SECRET_KEY must be set in the environment.
 *   Install deps once:  npm install @supabase/supabase-js
 *
 * Usage:
 *   SUPABASE_URL=https://xxx.supabase.co \
 *   SUPABASE_SECRET_KEY=service_role_key_here \
 *   node supabase/sample-content/create-test-partners.mjs
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

/** Change BASE_EMAIL to any Gmail you control. The + tags all land in the same inbox. */
const BASE_EMAIL = "tunudoley7@gmail.com";
const PASSWORD = "HimverseTest2026!";

const PARTNERS = [
  {
    tag: "p1.tawang.monastery",
    displayName: "Tawang Monastery Tours",
    providerSlug: "sample-tawang-monastery-tours",
    legalName: "Tawang Monastery Tours (Sample)",
  },
  {
    tag: "p2.sela.adventures",
    displayName: "Sela Adventures",
    providerSlug: "sample-sela-adventures",
    legalName: "Sela Adventures (Sample)",
  },
  {
    tag: "p3.ziro.valley.hosts",
    displayName: "Ziro Valley Hosts",
    providerSlug: "sample-ziro-valley-hosts",
    legalName: "Ziro Valley Hosts (Sample)",
  },
  {
    tag: "p4.ziro.trails",
    displayName: "Ziro Trails",
    providerSlug: "sample-ziro-trails",
    legalName: "Ziro Trails (Sample)",
  },
  {
    tag: "p5.dirang.valley",
    displayName: "Dirang Valley Walks",
    providerSlug: "sample-dirang-valley-walks",
    legalName: "Dirang Valley Walks (Sample)",
  },
  {
    tag: "p6.bomdila.ridge",
    displayName: "Bomdila Ridge Guides",
    providerSlug: "sample-bomdila-ridge-guides",
    legalName: "Bomdila Ridge Guides (Sample)",
  },
  {
    tag: "p7.siang.river",
    displayName: "Siang River Co.",
    providerSlug: "sample-siang-river-co",
    legalName: "Siang River Co. (Sample)",
  },
  {
    tag: "p8.namdapha.wild",
    displayName: "Namdapha Wild",
    providerSlug: "sample-namdapha-wild",
    legalName: "Namdapha Wild (Sample)",
  },
  {
    tag: "p9.mechuka.valley",
    displayName: "Mechuka Valley Treks",
    providerSlug: "sample-mechuka-valley-treks",
    legalName: "Mechuka Valley Treks (Sample)",
  },
  {
    tag: "p10.mayodia.roads",
    displayName: "Mayodia Roads",
    providerSlug: "sample-mayodia-roads",
    legalName: "Mayodia Roads (Sample)",
  },
];

async function main() {
  console.log("Creating 10 test partner accounts…\n");

  // Build email → tag map for the base address
  const [localPart, domain] = BASE_EMAIL.split("@");

  const results = [];

  for (const p of PARTNERS) {
    const email = `${localPart}+${p.tag}@${domain}`;

    // 1. Create the auth user (skip if already exists)
    let userId;
    const { data: createData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password: PASSWORD,
      email_confirm: true, // skip confirmation email
      user_metadata: {
        account_type: "partner",
        display_name: p.displayName,
      },
    });

    if (userError) {
      if (userError.message?.includes("already been registered")) {
        console.log(`  ⚠  ${email} already exists — looking up existing user`);
        const { data: list } = await supabase.auth.admin.listUsers({ perPage: 1000 });
        const existing = list?.users?.find((u) => u.email === email);
        if (!existing) {
          console.error(`     Could not find existing user for ${email}`);
          results.push({ ...p, email, userId: null, status: "error" });
          continue;
        }
        userId = existing.id;
      } else {
        console.error(`  ✗  ${email}: ${userError.message}`);
        results.push({ ...p, email, userId: null, status: "error" });
        continue;
      }
    } else {
      userId = createData.user.id;
    }

    // 2. Look up the sample provider id
    const { data: provider, error: provError } = await supabase
      .from("providers")
      .select("id")
      .eq("slug", p.providerSlug)
      .maybeSingle();

    if (provError || !provider) {
      console.error(`  ✗  Provider ${p.providerSlug} not found — did you run apply.sql first?`);
      results.push({ ...p, email, userId, status: "no-provider" });
      continue;
    }

    // 3. Link user → provider (upsert: safe to re-run)
    const { error: memberError } = await supabase
      .from("provider_members")
      .upsert({ provider_id: provider.id, user_id: userId, member_role: "owner" });

    if (memberError) {
      console.error(`  ✗  provider_members insert failed: ${memberError.message}`);
      results.push({ ...p, email, userId, status: "error" });
      continue;
    }

    // 4. Add private details so the business profile page shows data (safe to re-run)
    await supabase.from("provider_private_details").upsert({
      provider_id: provider.id,
      legal_name: p.legalName,
      contact_email: email,
      contact_phone: "+91 00000 00000",
    });

    console.log(`  ✓  ${email}  →  ${p.providerSlug}`);
    results.push({ ...p, email, userId, status: "ok" });
  }

  // Summary table
  console.log("\n────────────────────────────────────────────────────────────────────────");
  console.log("TEST PARTNER CREDENTIALS");
  console.log("────────────────────────────────────────────────────────────────────────");
  console.log(`Password (all accounts): ${PASSWORD}`);
  console.log("────────────────────────────────────────────────────────────────────────");
  for (const r of results) {
    const icon = r.status === "ok" ? "✓" : "✗";
    console.log(`${icon}  ${r.email.padEnd(50)}  ${r.displayName}`);
  }
  console.log("────────────────────────────────────────────────────────────────────────");
  console.log("\nNOTE: Partners must set up TOTP (two-step login) on their first sign-in.");
  console.log("      They will be redirected to /mfa/setup automatically.\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
