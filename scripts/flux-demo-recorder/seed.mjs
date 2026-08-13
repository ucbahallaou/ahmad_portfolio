// Seed the Bluebonnet Auto Group demo tenant with realistic FAKE data.
// Everything here is invented: names, VINs, prices, tracking numbers.
import pg from "pg";
import { randomUUID as uid } from "node:crypto";

const client = new pg.Client("postgresql://flux@127.0.0.1:54329/flux_demo");
await client.connect();
const q = (text, vals) => client.query(text, vals);

// ── tenant + users ──────────────────────────────────────────────────────────
const { rows: [tenant] } = await q(`select id, settings from dealerships where name='Bluebonnet Auto Group'`);
const D = tenant.id;
const { rows: [maria] } = await q(`select id, password_hash from profiles where email='maria@bluebonnetauto.com'`);

// Feature flags: export + integrations on (aiParts defaults on).
await q(`update dealerships set settings = settings || '{"features":{"export":true,"integrations":true}}'::jsonb where id=$1`, [D]);

// Give the export division a workflow so its board tab renders nicely.
await q(`update dealerships set settings = jsonb_set(settings, '{workflows,export}', $2::jsonb) where id=$1`,
  [D, JSON.stringify([
    { key: "purchased", label: "Purchased", color: "#7C53E8" },
    { key: "at_port", label: "At port", color: "#2563EB" },
    { key: "shipped", label: "Shipped", color: "#B5740C" },
    { key: "sold", label: "Sold", color: "#15924F" },
  ])]);

// Rename the abandoned scout/test tenants into believable sibling dealerships
// (they appear only in the platform-admin console shot).
await q(`update dealerships set name='Rio Grande Motors' where name='scout''s Dealership'`);
await q(`update dealerships set name='Gulf Coast Auto Exchange' where name='jordan''s Dealership'`);
await q(`update dealerships set name='Hill Country Cars' where name like 'alex''s Dealership%'`);
await q(`update profiles set full_name='Maria Delgado' where id=$1`, [maria.id]);

// Second team member + the platform operator (same demo password hash).
const luis = uid();
await q(`insert into profiles (id, dealership_id, role, full_name, email, is_superuser, password_hash)
         values ($1,$2,'admin','Luis Herrera','luis@bluebonnetauto.com',false,$3)
         on conflict (id) do nothing`, [luis, D, maria.password_hash]);
const ops = uid();
await q(`insert into profiles (id, dealership_id, role, full_name, email, is_superuser, password_hash)
         values ($1,null,'admin','Platform Operator','ops@fluxauto.dev',true,$2)
         on conflict (id) do nothing`, [ops, maria.password_hash]);

// welcomed_at lives outside schema.ts (phase14) — add it so login-path raw SQL stops erroring.
await q(`alter table profiles add column if not exists welcomed_at timestamptz`);
await q(`update profiles set welcomed_at = now()`);

// ── reference lists ─────────────────────────────────────────────────────────
const vendor = {};
for (const name of ["Gulf Coast Transport", "Precision Auto Care", "H-Town Detail Co", "Bayou City Glass"]) {
  const id = uid();
  await q(`insert into vendors (id, dealership_id, name) values ($1,$2,$3)`, [id, D, name]);
  vendor[name] = id;
}
for (const name of ["Texas Direct Wholesale", "Baytown Motors LLC", "Katy Auto Traders"]) {
  await q(`insert into wholesale_buyers (id, dealership_id, name) values ($1,$2,$3)`, [uid(), D, name]);
}
const partnerId = uid();
await q(`insert into partners (id, dealership_id, name, country, contact_name, contact_email, default_split_percentage)
         values ($1,$2,'Atlas Overseas Trading','AE','Samir Haddad','samir@atlasoverseas.example','50')`, [partnerId, D]);

const shipCo = uid();
await q(`insert into shipping_companies (id, dealership_id, name, email, phone)
         values ($1,$2,'Blue Anchor Shipping LLC','dispatch@blueanchor.example','(281) 555-0177')`, [shipCo, D]);
const loc = uid();
await q(`insert into export_locations (id, dealership_id, name, country) values ($1,$2,'Jebel Ali','AE')`, [loc, D]);
const exAddr = uid();
await q(`insert into export_addresses (id, dealership_id, location_id, name, address, phone)
         values ($1,$2,$3,'Atlas Overseas Trading FZE','Warehouse 14, Jebel Ali Free Zone South, Dubai, UAE','+971 4 555 0134')`, [exAddr, D, loc]);

// Customers (all invented).
const customers = {};
for (const c of [
  { name: "Marcus Bell", email: "marcus.bell@example.com", cell: "(713) 555-0163", street: "8114 Braes Meadow Dr", city: "Houston", zip: "77071", county: "Harris", dl: "24118635", dob: "1988-04-19", occupation: "Electrician" },
  { name: "Sofia Tran", email: "sofia.tran@example.com", cell: "(832) 555-0142", street: "1522 Wirt Rd", city: "Houston", zip: "77055", county: "Harris", dl: "31562208", dob: "1993-11-02", occupation: "Nurse" },
  { name: "Devon Whitfield", email: "devon.w@example.com", cell: "(281) 555-0197", street: "911 Pineloch Dr", city: "Webster", zip: "77598", county: "Harris", dl: "19077341", dob: "1979-06-27", occupation: "Rig operator" },
]) {
  const id = uid();
  await q(`insert into customers (id, dealership_id, full_name, email, phone_cell, address_street, address_city, address_state, address_zip, county, driver_license_number, driver_license_state, dob, occupation, id_document_type, id_document_issuer)
           values ($1,$2,$3,$4,$5,$6,$7,'TX',$8,$9,$10,'TX',$11,$12,'driver_license','TX')`,
    [id, D, c.name, c.email, c.cell, c.street, c.city, c.zip, c.county, c.dl, c.dob, c.occupation]);
  customers[c.name] = id;
}

// ── vehicle factory ─────────────────────────────────────────────────────────
async function addCar(v) {
  const vehicleId = uid();
  const soldish = v.sell ? true : false;
  const closed = v.stage === "sold_closed";
  await q(
    `insert into vehicles (id, dealership_id, make, model, year, trim, vin, status, inventory_state, stage,
       division, workflow_status, title_status, mileage, color_exterior, purchase_price, purchase_date, sold_price, sold_date, notes)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
    [vehicleId, D, v.make, v.model, v.year, v.trim ?? null, v.vin,
     soldish ? "Sold" : (v.legacyStatus ?? "Ready"),
     soldish ? "sold" : "active",
     v.stage ?? (soldish ? "sold_pending_closeout" : "purchased"),
     v.division, v.wf ?? null, v.titleStatus ?? "not_received",
     v.miles ?? null, v.color ?? null,
     v.buy.vehiclePrice, v.buy.date, v.sell ? v.sell.amount : null, v.sell ? v.sell.date : null,
     v.notes ?? null]
  );

  // Buy transaction (amount = vehicle price + auction fee).
  const buyId = uid();
  const buyAmount = v.buy.vehiclePrice + (v.buy.fee ?? 0);
  await q(
    `insert into transactions (id, dealership_id, vehicle_id, type, transaction_date, amount, counterparty_type,
       counterparty_name, platform, payment_status, amount_settled, vehicle_price, auction_fee)
     values ($1,$2,$3,'buy',$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [buyId, D, vehicleId, v.buy.date, buyAmount,
     v.buy.counterpartyType ?? "auction", v.buy.counterparty, v.buy.platform ?? null,
     v.buy.paid ? "paid" : "unpaid", v.buy.paid ? buyAmount : 0,
     v.buy.vehiclePrice, v.buy.fee ?? 0]
  );
  if (v.buy.paid) {
    await q(
      `insert into vehicle_payments (id, dealership_id, vehicle_id, transaction_id, direction, amount, payment_date, payment_method, counterparty)
       values ($1,$2,$3,$4,'out',$5,$6,$7,$8)`,
      [uid(), D, vehicleId, buyId, buyAmount, v.buy.paidDate ?? v.buy.date, v.buy.method ?? "ach", v.buy.counterparty]
    );
  }

  // Expenses.
  for (const e of v.expenses ?? []) {
    await q(
      `insert into expenses (id, dealership_id, vehicle_id, category, description, amount, date, vendor_id, invoice_number)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [uid(), D, vehicleId, e.category, e.desc, e.amount, e.date, e.vendor ? vendor[e.vendor] : null, e.inv ?? null]
    );
  }

  // Sell transaction.
  let sellId = null;
  if (v.sell) {
    sellId = uid();
    await q(
      `insert into transactions (id, dealership_id, vehicle_id, type, transaction_date, amount, counterparty_type,
         counterparty_name, counterparty_phone, counterparty_email, customer_id, partner_id, platform, sale_type,
         destination_country, agreed_split_percentage, partner_reported_price, payment_status, amount_settled)
       values ($1,$2,$3,'sell',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [sellId, D, vehicleId, v.sell.date, v.sell.amount,
       v.sell.counterpartyType ?? (v.sell.saleType === "retail" ? "individual" : v.sell.saleType === "international" ? "partner" : "dealer"),
       v.sell.counterparty, v.sell.phone ?? null, v.sell.email ?? null,
       v.sell.customer ? customers[v.sell.customer] : null,
       v.sell.saleType === "international" ? partnerId : null,
       v.sell.platform ?? null, v.sell.saleType,
       v.sell.saleType === "international" ? "AE" : null,
       v.sell.saleType === "international" ? "50" : null,
       v.sell.partnerReported ?? null,
       v.sell.settled >= (v.sell.ourShare ?? v.sell.amount) ? "paid" : v.sell.settled > 0 ? "partial" : "unpaid",
       v.sell.settled]
    );
    if (v.sell.settled > 0) {
      await q(
        `insert into vehicle_payments (id, dealership_id, vehicle_id, transaction_id, direction, amount, payment_date, payment_method, counterparty)
         values ($1,$2,$3,$4,'in',$5,$6,$7,$8)`,
        [uid(), D, vehicleId, sellId, v.sell.settled, v.sell.settledDate ?? v.sell.date, v.sell.method ?? "wire", v.sell.counterparty]
      );
    }
  }

  // Title record (+ optional events).
  if (v.title) {
    const t = v.title;
    const trId = uid();
    await q(
      `insert into title_records (id, dealership_id, vehicle_id, title_number, title_state, custody,
         inbound_status, inbound_source, promised_within, inbound_due_date, inbound_received_at,
         outbound_channel, outbound_status, outbound_recipient_type, outbound_recipient_name,
         outbound_carrier, outbound_tracking, outbound_due_date, outbound_sent_at,
         dmv_stage, dmv_deadline, dmv_submitted_at,
         provider_slug, provider_inbound_raw, provider_outbound_raw, in_dispute, on_hold, hold_reason)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)`,
      [trId, D, vehicleId, t.number ?? null, t.state ?? (t.number ? "TX" : null), t.custody ?? "unknown",
       t.inboundStatus ?? "awaiting", t.inboundSource ?? "auction", t.promisedWithin ?? null,
       t.inboundDue ?? null, t.inboundReceived ?? null,
       t.outboundChannel ?? null, t.outboundStatus ?? "not_due", t.recipientType ?? null, t.recipient ?? null,
       t.carrier ?? null, t.tracking ?? null, t.outboundDue ?? null, t.outboundSent ?? null,
       t.dmvStage ?? "not_started", t.dmvDeadline ?? null, t.dmvSubmitted ?? null,
       t.provider ?? null, t.providerInRaw ?? null, t.providerOutRaw ?? null,
       t.dispute ?? false, t.onHold ?? false, t.holdReason ?? null]
    );
    for (const ev of t.events ?? []) {
      await q(
        `insert into title_events (id, title_record_id, dealership_id, author_id, source, kind, from_state, to_state, carrier, tracking, note, occurred_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [uid(), trId, D, ev.system ? null : maria.id, ev.source ?? "user", ev.kind ?? "note",
         ev.from ?? null, ev.to ?? null, ev.carrier ?? null, ev.tracking ?? null, ev.note ?? null, ev.at]
      );
    }
  }

  return { vehicleId, buyId, sellId };
}

// ── the fleet ───────────────────────────────────────────────────────────────
// (VINs are fabricated. Dates are relative to "today" = 2026-08-12.)

// R-series: retail in stock
await addCar({
  make: "Toyota", model: "Camry", year: 2019, trim: "SE", vin: "4T1B11HK5KU218467",
  division: "retail", wf: "ready", legacyStatus: "Ready", miles: 61342, color: "Celestial Silver",
  buy: { vehiclePrice: 14200, fee: 425, date: "2026-07-14", counterparty: "ADESA Houston", platform: "ADESA", paid: true },
  expenses: [
    { category: "Transport", desc: "Auction to lot", amount: 350, date: "2026-07-16", vendor: "Gulf Coast Transport", inv: "GCT-4482" },
    { category: "Repair", desc: "Front brake pads + rotors", amount: 480, date: "2026-07-21", vendor: "Precision Auto Care", inv: "PA-10981" },
  ],
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-07-19", number: "10387244551", state: "TX",
    events: [{ kind: "custody", to: "in_hand", note: "Title received from ADESA", at: "2026-07-19T15:00:00Z" }] },
});

await addCar({
  make: "Honda", model: "CR-V", year: 2020, trim: "EX", vin: "2HKRW2H85LH412093",
  division: "retail", wf: "at_mechanic", legacyStatus: "Repair", miles: 44210, color: "Modern Steel",
  buy: { vehiclePrice: 19400, fee: 495, date: "2026-08-04", counterparty: "Manheim Texas Hobby", platform: "Manheim", paid: true },
  expenses: [
    { category: "Transport", desc: "Auction to lot", amount: 400, date: "2026-08-05", vendor: "Gulf Coast Transport", inv: "GCT-4519" },
    { category: "Repair", desc: "A/C compressor replacement", amount: 850, date: "2026-08-10", vendor: "Precision Auto Care", inv: "PA-11042" },
  ],
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_present", inboundDue: "2026-08-14",
    provider: "manheim", providerInRaw: "Title Present" },
});

await addCar({
  make: "Ford", model: "F-150", year: 2017, trim: "XLT", vin: "1FTEW1EP4HFA82311",
  division: "retail", wf: "repair", legacyStatus: "Repair", miles: 88450, color: "Oxford White",
  buy: { vehiclePrice: 17800, fee: 390, date: "2026-07-01", counterparty: "ACV Auctions", platform: "ACV", paid: false },
  expenses: [{ category: "Transport", desc: "ACV Transport", amount: 520, date: "2026-07-03", vendor: "Gulf Coast Transport", inv: "GCT-4470" }],
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_absent", inboundDue: "2026-07-31",
    provider: "acv", providerInRaw: "Title Absent",
    events: [
      { kind: "provider_report", source: "integration:acv", system: true, note: "ACV reported: Title Absent — 30-day clock", at: "2026-07-01T18:00:00Z" },
    ] },
  notes: "Driver door won't open from the outside — intermittent no-start reported by transport driver.",
});

await addCar({
  make: "Hyundai", model: "Sonata", year: 2021, trim: "SEL", vin: "5NPEL4JA7MH367820",
  division: "retail", wf: "transport", legacyStatus: "Transport", miles: 37882, color: "Hampton Gray",
  buy: { vehiclePrice: 16900, fee: 350, date: "2026-08-08", counterparty: "OPENLANE", platform: "OpenLane", paid: true },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_present", inboundDue: "2026-08-13",
    provider: "openlane", providerInRaw: "Title at auction — ETA Aug 13" },
});

await addCar({
  make: "Nissan", model: "Altima", year: 2018, trim: "SV", vin: "1N4AL3AP2JC287154",
  division: "retail", wf: "purchased", legacyStatus: "Purchased", miles: 72519, color: "Gun Metallic",
  buy: { vehiclePrice: 11300, fee: 295, date: "2026-08-10", counterparty: "EdgePipeline", platform: "EdgePipeline", paid: false },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_absent", inboundDue: "2026-09-09" },
});

const bmw = await addCar({
  make: "BMW", model: "328i", year: 2016, trim: "Sport Line", vin: "WBA8E9G52GNT44780",
  division: "retail", wf: "ready", legacyStatus: "Ready", miles: 67240, color: "Alpine White",
  buy: { vehiclePrice: 13500, fee: 0, date: "2026-07-25", counterparty: "Private seller — R. Okafor", counterpartyType: "individual", platform: "Private seller", paid: true, method: "check" },
  expenses: [{ category: "Detail", desc: "Full interior + exterior detail", amount: 220, date: "2026-07-28", vendor: "H-Town Detail Co", inv: "HTD-2211" }],
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundSource: "seller", inboundReceived: "2026-07-25", number: "09955120843", state: "TX" },
});

// W-series: wholesale in stock
await addCar({
  make: "Chevrolet", model: "Silverado 1500", year: 2015, trim: "LT", vin: "3GCUKREC5FG166902",
  division: "wholesale", wf: "ready", legacyStatus: "Ready", miles: 104330, color: "Deep Ocean Blue",
  buy: { vehiclePrice: 12600, fee: 380, date: "2026-07-18", counterparty: "ADESA Houston", platform: "ADESA", paid: true },
  expenses: [{ category: "Transport", desc: "Auction to lot", amount: 300, date: "2026-07-20", vendor: "Gulf Coast Transport" }],
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-07-23", number: "10442876310", state: "TX" },
});

await addCar({
  make: "Ram", model: "1500", year: 2019, trim: "Big Horn", vin: "1C6RR7GG3KS532418",
  division: "wholesale", wf: "transport", legacyStatus: "Transport", miles: 78114, color: "Granite Crystal",
  buy: { vehiclePrice: 21200, fee: 520, date: "2026-08-06", counterparty: "Manheim Texas Hobby", platform: "Manheim", paid: false },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_absent", inboundDue: "2026-09-05",
    provider: "manheim", providerInRaw: "Title Absent" },
});

await addCar({
  make: "Kia", model: "Sorento", year: 2018, trim: "LX", vin: "5XYPG4A38JG412357",
  division: "wholesale", wf: "purchased", legacyStatus: "Purchased", miles: 91520, color: "Ebony Black",
  buy: { vehiclePrice: 9800, fee: 310, date: "2026-08-03", counterparty: "ACV Auctions", platform: "ACV", paid: true },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_present", inboundDue: "2026-08-06",
    provider: "acv", providerInRaw: "Title Present",
    events: [{ kind: "provider_report", source: "integration:acv", system: true, note: "ACV reported: Title Present — 3-business-day clock", at: "2026-08-03T16:00:00Z" }] },
});

await addCar({
  make: "GMC", model: "Yukon", year: 2017, trim: "SLT", vin: "1GKS2BKC4HR334215",
  division: "wholesale", wf: "ready", legacyStatus: "Ready", miles: 96702, color: "Onyx Black",
  buy: { vehiclePrice: 23400, fee: 540, date: "2026-07-30", counterparty: "ADESA Houston", platform: "ADESA", paid: false },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_absent", inboundDue: "2026-08-29",
    provider: "adesa", providerInRaw: "Seller holds title" },
});

await addCar({
  make: "Toyota", model: "Corolla", year: 2020, trim: "LE", vin: "5YFEPRAE1LP103446",
  division: "wholesale", wf: "ready", legacyStatus: "Ready", miles: 51230, color: "Classic Silver",
  buy: { vehiclePrice: 13100, fee: 405, date: "2026-07-22", counterparty: "Manheim Texas Hobby", platform: "Manheim", paid: true },
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-07-28", number: "10501298466", state: "TX" },
});

await addCar({
  make: "Honda", model: "Accord", year: 2014, trim: "EX-L", vin: "1HGCR2F83EA204518",
  division: "wholesale", wf: "purchased", legacyStatus: "Purchased", miles: 118240, color: "Champagne Frost",
  buy: { vehiclePrice: 7200, fee: 0, date: "2026-08-09", counterparty: "Trade-in — S. Nguyen", counterpartyType: "individual", platform: "Trade-in", paid: true, method: "check" },
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundSource: "seller", inboundReceived: "2026-08-09" },
});

// E-series: export in stock
const lexus = await addCar({
  make: "Lexus", model: "RX 350", year: 2019, trim: "Premium", vin: "2T2ZZMCA8KC118824",
  division: "export", wf: "at_port", legacyStatus: "Ready", miles: 58110, color: "Eminent White",
  buy: { vehiclePrice: 27900, fee: 610, date: "2026-07-08", counterparty: "Manheim Texas Hobby", platform: "Manheim", paid: true },
  expenses: [{ category: "Transport", desc: "Lot to port drayage", amount: 480, date: "2026-08-06", vendor: "Gulf Coast Transport", inv: "GCT-4527" }],
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-07-15", number: "10476220997", state: "TX",
    outboundChannel: "export", outboundStatus: "pending", recipientType: "shipper", recipient: "Blue Anchor Shipping LLC", outboundDue: "2026-08-16" },
});
await q(`insert into export_shipments (id, dealership_id, vehicle_id, export_address_id, shipping_company_id, booking_ref, sail_date)
         values ($1,$2,$3,$4,$5,'BA-88412','2026-08-19')`, [uid(), D, lexus.vehicleId, exAddr, shipCo]);

await addCar({
  make: "Mercedes-Benz", model: "GLE 350", year: 2018, trim: "4MATIC", vin: "4JGDA5HB1JB105562",
  division: "export", wf: "purchased", legacyStatus: "Transport", miles: 71833, color: "Iridium Silver",
  buy: { vehiclePrice: 24600, fee: 580, date: "2026-07-05", counterparty: "ADESA Houston", platform: "ADESA", paid: false },
  title: { custody: "expected", inboundStatus: "awaiting", promisedWithin: "title_absent", inboundDue: "2026-08-04",
    provider: "adesa", providerInRaw: "Seller holds title",
    events: [{ kind: "provider_report", source: "integration:adesa", system: true, note: "ADESA reported: seller still holds title", at: "2026-08-01T14:00:00Z" }] },
});

// S-series: sold, pending closeout
const rav4 = await addCar({
  make: "Toyota", model: "RAV4", year: 2018, trim: "XLE", vin: "2T3W1RFV0JW438016",
  division: "retail", wf: "sold", stage: "sold_pending_closeout", miles: 66120, color: "Magnetic Gray",
  buy: { vehiclePrice: 15100, fee: 430, date: "2026-05-19", counterparty: "Manheim Texas Hobby", platform: "Manheim", paid: true },
  expenses: [
    { category: "Transport", desc: "Auction to lot", amount: 350, date: "2026-05-21", vendor: "Gulf Coast Transport" },
    { category: "Repair", desc: "Windshield replacement", amount: 380, date: "2026-05-28", vendor: "Bayou City Glass", inv: "BCG-7719" },
    { category: "Detail", desc: "Front-line detail", amount: 170, date: "2026-06-02", vendor: "H-Town Detail Co" },
  ],
  sell: { amount: 19200, date: "2026-08-03", saleType: "retail", counterparty: "Marcus Bell", customer: "Marcus Bell",
    phone: "(713) 555-0163", email: "marcus.bell@example.com", settled: 12000, settledDate: "2026-08-03", method: "cash" },
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-05-26", number: "10455118209", state: "TX",
    outboundChannel: "retail", outboundStatus: "pending", recipientType: "county", recipient: "Harris County Tax Office",
    dmvStage: "prepared", dmvDeadline: "2026-09-02",
    events: [{ kind: "dmv", to: "prepared", note: "130-U prepared from the deal record", at: "2026-08-05T16:30:00Z" }] },
});

const explorer = await addCar({
  make: "Ford", model: "Explorer", year: 2016, trim: "XLT", vin: "1FM5K7D84GGA61250",
  division: "wholesale", wf: "sold", stage: "sold_pending_closeout", miles: 99310, color: "Shadow Black",
  buy: { vehiclePrice: 10900, fee: 340, date: "2026-06-12", counterparty: "ADESA Houston", platform: "ADESA", paid: true },
  expenses: [{ category: "Transport", desc: "Auction to lot", amount: 320, date: "2026-06-14", vendor: "Gulf Coast Transport" }],
  sell: { amount: 13400, date: "2026-07-28", saleType: "wholesale", counterparty: "Baytown Motors LLC", settled: 0 },
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-06-20", number: "10460339871", state: "TX",
    outboundChannel: "wholesale", outboundStatus: "pending", recipientType: "dealer", recipient: "Baytown Motors LLC", outboundDue: "2026-08-04" },
});

const civic = await addCar({
  make: "Honda", model: "Civic", year: 2020, trim: "LX", vin: "19XFC2F69LE219034",
  division: "wholesale", wf: "sold", stage: "sold_pending_closeout", miles: 41180, color: "Aegean Blue",
  buy: { vehiclePrice: 14100, fee: 385, date: "2026-06-25", counterparty: "ACV Auctions", platform: "ACV", paid: true },
  sell: { amount: 16750, date: "2026-08-06", saleType: "wholesale", counterparty: "ACV Auctions", platform: "ACV",
    counterpartyType: "dealer", settled: 16750, settledDate: "2026-08-09", method: "ach" },
  titleStatus: "sent_to_buyer",
  title: { custody: "in_transit_out", inboundStatus: "received", inboundReceived: "2026-07-01", number: "10488210646", state: "TX",
    outboundChannel: "wholesale", outboundStatus: "in_transit", recipientType: "platform", recipient: "ACV Auctions",
    carrier: "FedEx", tracking: "771234567890", outboundSent: "2026-08-08",
    provider: "acv", providerOutRaw: "Awaiting receipt of title from seller", dispute: true,
    events: [
      { kind: "custody", from: "in_hand", to: "in_transit_out", carrier: "FedEx", tracking: "771234567890", note: "Sent to ACV", at: "2026-08-08T15:20:00Z" },
      { kind: "provider_report", source: "integration:acv", system: true, note: "ACV reported: Awaiting receipt of title from seller", at: "2026-08-11T09:00:00Z" },
      { kind: "conflict", source: "system", system: true, note: "Recorded as sent Aug 8 (FedEx 771234567890) but ACV still reports title not received — flagged for review", at: "2026-08-11T09:00:01Z" },
    ] },
});

await addCar({
  make: "Subaru", model: "Outback", year: 2019, trim: "Limited", vin: "4S4BSANC8K3352617",
  division: "export", wf: "sold", stage: "sold_pending_closeout", miles: 62710, color: "Crystal White",
  buy: { vehiclePrice: 17600, fee: 460, date: "2026-05-28", counterparty: "OPENLANE", platform: "OpenLane", paid: true },
  expenses: [{ category: "Transport", desc: "Lot to port drayage", amount: 450, date: "2026-06-18", vendor: "Gulf Coast Transport" }],
  sell: { amount: 42000, date: "2026-06-30", saleType: "international", counterparty: "Atlas Overseas Trading",
    partnerReported: 42000, ourShare: 21000, settled: 6000, settledDate: "2026-07-20", method: "wire" },
  titleStatus: "sent_international",
  title: { custody: "delivered", inboundStatus: "received", inboundReceived: "2026-06-05", number: "10471055230", state: "TX",
    outboundChannel: "export", outboundStatus: "delivered", recipientType: "shipper", recipient: "Blue Anchor Shipping LLC",
    carrier: "FedEx", tracking: "770998812345", outboundSent: "2026-06-24" },
});

const tahoe = await addCar({
  make: "Chevrolet", model: "Tahoe", year: 2017, trim: "LT", vin: "1GNSCBKC3HR228901",
  division: "retail", wf: "sold", stage: "sold_pending_closeout", miles: 87215, color: "Summit White",
  buy: { vehiclePrice: 21100, fee: 505, date: "2026-06-08", counterparty: "ADESA Houston", platform: "ADESA", paid: true },
  expenses: [
    { category: "Transport", desc: "Auction to lot", amount: 340, date: "2026-06-10", vendor: "Gulf Coast Transport" },
    { category: "Repair", desc: "Rear main seal", amount: 1150, date: "2026-06-19", vendor: "Precision Auto Care", inv: "PA-10877" },
  ],
  sell: { amount: 24900, date: "2026-08-09", saleType: "retail", counterparty: "Sofia Tran", customer: "Sofia Tran",
    phone: "(832) 555-0142", email: "sofia.tran@example.com", settled: 24900, settledDate: "2026-08-09", method: "cashier_check" },
  titleStatus: "received",
  title: { custody: "in_hand", inboundStatus: "received", inboundReceived: "2026-06-15", number: "10463321180", state: "TX",
    outboundChannel: "retail", outboundStatus: "pending", recipientType: "county", recipient: "Harris County Tax Office",
    dmvStage: "not_started", dmvDeadline: "2026-09-08" },
});

// C-series: sold + fully closed (Feb → Jul, feeds the profit chart)
const closedDeals = [
  { make: "Toyota", model: "Camry", year: 2015, trim: "LE", vin: "4T1BF1FK9FU924810", miles: 112400,
    buy: { vehiclePrice: 9400, fee: 320, date: "2026-02-12", counterparty: "ADESA Houston", platform: "ADESA" },
    exp: 610, sell: { amount: 11900, date: "2026-03-02", saleType: "retail", counterparty: "Devon Whitfield", customer: "Devon Whitfield" } },
  { make: "Honda", model: "Pilot", year: 2017, trim: "EX-L", vin: "5FNYF6H57HB210335", miles: 84120,
    buy: { vehiclePrice: 16200, fee: 450, date: "2026-02-20", counterparty: "Manheim Texas Hobby", platform: "Manheim" },
    exp: 720, sell: { amount: 19400, date: "2026-03-18", saleType: "wholesale", counterparty: "Texas Direct Wholesale" } },
  { make: "Nissan", model: "Rogue", year: 2016, trim: "SV", vin: "KNMAT2MV1GP677204", miles: 95210,
    buy: { vehiclePrice: 10100, fee: 330, date: "2026-03-05", counterparty: "ACV Auctions", platform: "ACV" },
    exp: 480, sell: { amount: 12300, date: "2026-04-02", saleType: "retail", counterparty: "Alicia Romero" } },
  { make: "Ford", model: "Fusion", year: 2018, trim: "SE", vin: "3FA6P0HD8JR184427", miles: 77630,
    buy: { vehiclePrice: 11800, fee: 360, date: "2026-03-22", counterparty: "ADESA Houston", platform: "ADESA" },
    exp: 520, sell: { amount: 13900, date: "2026-04-20", saleType: "wholesale", counterparty: "Katy Auto Traders" } },
  { make: "Chevrolet", model: "Malibu", year: 2019, trim: "LT", vin: "1G1ZD5ST4KF190552", miles: 58940,
    buy: { vehiclePrice: 13600, fee: 410, date: "2026-04-08", counterparty: "Manheim Texas Hobby", platform: "Manheim" },
    exp: 590, sell: { amount: 15850, date: "2026-05-06", saleType: "retail", counterparty: "James Okoro" } },
  { make: "Toyota", model: "Highlander", year: 2017, trim: "XLE", vin: "5TDJZRFH2HS410226", miles: 89320,
    buy: { vehiclePrice: 19200, fee: 480, date: "2026-04-25", counterparty: "ADESA Houston", platform: "ADESA" },
    exp: 1100, sell: { amount: 44500, date: "2026-05-30", saleType: "international", counterparty: "Atlas Overseas Trading", partnerReported: 44500, ourShare: 22250 } },
  { make: "Volkswagen", model: "Jetta", year: 2018, trim: "S", vin: "3VWC57BU4JM212840", miles: 66110,
    buy: { vehiclePrice: 9900, fee: 300, date: "2026-05-14", counterparty: "ACV Auctions", platform: "ACV" },
    exp: 410, sell: { amount: 12050, date: "2026-06-10", saleType: "wholesale", counterparty: "Texas Direct Wholesale" }, arbWon: 1500 },
  { make: "Mazda", model: "CX-5", year: 2020, trim: "Touring", vin: "JM3KFBCM2L1735529", miles: 47320,
    buy: { vehiclePrice: 17300, fee: 465, date: "2026-06-02", counterparty: "Manheim Texas Hobby", platform: "Manheim" },
    exp: 640, sell: { amount: 20900, date: "2026-07-01", saleType: "retail", counterparty: "Priya Natarajan" } },
  { make: "Honda", model: "Odyssey", year: 2016, trim: "EX", vin: "5FNRL5H68GB114208", miles: 101250,
    buy: { vehiclePrice: 12400, fee: 375, date: "2026-06-18", counterparty: "ADESA Houston", platform: "ADESA" },
    exp: 700, sell: { amount: 14700, date: "2026-07-22", saleType: "wholesale", counterparty: "Baytown Motors LLC" }, arbLost: 900 },
];

for (const d of closedDeals) {
  const ourShare = d.sell.ourShare ?? d.sell.amount;
  const res = await addCar({
    make: d.make, model: d.model, year: d.year, trim: d.trim, vin: d.vin, miles: d.miles,
    division: d.sell.saleType === "international" ? "export" : d.sell.saleType === "wholesale" ? "wholesale" : "retail",
    wf: "sold", stage: "sold_closed",
    buy: { ...d.buy, paid: true },
    expenses: [{ category: "Recon", desc: "Transport + reconditioning", amount: d.exp, date: d.buy.date, vendor: "Precision Auto Care" }],
    sell: { ...d.sell, settled: ourShare, settledDate: d.sell.date, method: "wire" },
    titleStatus: d.sell.saleType === "international" ? "sent_international" : "sent_to_buyer",
    title: { custody: "delivered", inboundStatus: "received", inboundReceived: d.buy.date,
      outboundChannel: d.sell.saleType === "international" ? "export" : d.sell.saleType, outboundStatus: "delivered",
      recipientType: d.sell.saleType === "retail" ? "customer" : d.sell.saleType === "international" ? "shipper" : "dealer",
      recipient: d.sell.counterparty, outboundSent: d.sell.date },
  });

  if (d.arbWon) {
    const arbId = uid();
    await q(`insert into arbitrations (id, dealership_id, vehicle_id, transaction_id, side, outcome, status, amount, fee, case_number, reason, event_date, deadline_date, resolved_date)
             values ($1,$2,$3,$4,'purchase','price_reduction','won',$5,150,'ACV-29917','Undisclosed transmission slip found at intake','2026-05-16','2026-05-23','2026-05-21')`,
      [arbId, D, res.vehicleId, res.buyId, d.arbWon]);
    await q(`insert into expenses (id, dealership_id, vehicle_id, category, description, amount, date, arbitration_id)
             values ($1,$2,$3,'Arbitration','Arbitration filing fee — case ACV-29917',150,'2026-05-16',$4)`, [uid(), D, res.vehicleId, arbId]);
    await q(`insert into arbitration_notes (id, arbitration_id, dealership_id, author_id, note, created_at)
             values ($1,$2,$3,$4,'ACV approved the claim — $1,500 credit applied to the buy','2026-05-21T17:00:00Z')`, [uid(), arbId, D, maria.id]);
  }
  if (d.arbLost) {
    const arbId = uid();
    await q(`insert into arbitrations (id, dealership_id, vehicle_id, transaction_id, side, outcome, status, amount, fee, case_number, reason, event_date, deadline_date, resolved_date)
             values ($1,$2,$3,$4,'purchase','price_reduction','lost',$5,125,'AD-55302','Odometer discrepancy claim — could not substantiate','2026-06-24','2026-07-01','2026-06-30')`,
      [arbId, D, res.vehicleId, res.buyId, d.arbLost]);
    await q(`insert into expenses (id, dealership_id, vehicle_id, category, description, amount, date, arbitration_id)
             values ($1,$2,$3,'Arbitration','Arbitration filing fee — case AD-55302',125,'2026-06-24',$4)`, [uid(), D, res.vehicleId, arbId]);
  }
}

// Open arbitration on the BMW (bought from a private seller — frame damage).
const bmwArb = uid();
await q(`insert into arbitrations (id, dealership_id, vehicle_id, transaction_id, side, outcome, status, amount, fee, case_number, reason, event_date, deadline_date)
         values ($1,$2,$3,$4,'purchase','price_reduction','open',2300,0,'PS-1108','Prior frame repair not disclosed at sale — repair quote attached','2026-08-08','2026-08-15')`,
  [bmwArb, D, bmw.vehicleId, bmw.buyId]);
await q(`insert into arbitration_notes (id, arbitration_id, dealership_id, author_id, note, created_at) values
         ($1,$2,$3,$4,'Called the seller — disputes the claim, asked for the body-shop quote','2026-08-09T15:00:00Z'),
         ($5,$2,$3,$4,'Sent frame-machine measurements and the quote by email','2026-08-11T18:30:00Z')`,
  [uid(), bmwArb, D, maria.id, uid()]);

// Deal details for the RAV4 retail sale (feeds the Buyer's Order) + Form 8300 draft.
await q(`insert into deal_details (id, dealership_id, transaction_id, vehicle_id, salesperson, payment_method,
           vehicle_price, sales_tax, title_reg_fee, documentary_fee, total_due, deposit, balance_due)
         values ($1,$2,$3,$4,'Maria Delgado','cash', 19200, 1200, 33, 150, 20583, 12000, 8583)`,
  [uid(), D, rav4.sellId, rav4.vehicleId]);
await q(`insert into form_8300_filings (id, dealership_id, customer_id, transaction_id, vehicle_id, status,
           date_cash_received, total_cash_received, total_sale_price, us_currency, hundreds, instruments, customer_name, customer_address, vehicle_desc)
         values ($1,$2,$3,$4,$5,'draft','2026-08-03', 12000, 20583, 12000, 96, '[]'::jsonb,
                 'Marcus Bell','8114 Braes Meadow Dr, Houston, TX 77071','2018 Toyota RAV4 XLE — VIN 2T3W1RFV0JW438016')`,
  [uid(), D, customers["Marcus Bell"], rav4.sellId, rav4.vehicleId]);

// Integration connection (EdgePipeline) + a healthy sync history.
const conn = uid();
await q(`insert into integration_connections (id, dealership_id, provider, status, account_identifier, backfill_days, sync_interval_minutes, auto_sync_enabled, cursor, last_sync_at, next_sync_at)
         values ($1,$2,'edgepipeline','connected','purchasing@bluebonnetauto.com',30,720,true,'2026-08-12','2026-08-12T13:05:00Z','2026-08-13T01:05:00Z')`, [conn, D]);
await q(`insert into integration_sub_accounts (id, connection_id, dealership_id, external_id, name, group_name, purchase_count, selected)
         values ($1,$2,$3,'BB1042','BB1042','Bluebonnet Auto Group',24,true), ($4,$2,$3,'BB2210','BB2210','Bluebonnet Auto Group',9,true)`,
  [uid(), conn, D, uid()]);
for (const [start, created, seen] of [["2026-08-12T13:05:00Z", 1, 12], ["2026-08-12T01:04:00Z", 0, 11], ["2026-08-11T13:04:00Z", 2, 13]]) {
  await q(`insert into integration_sync_runs (id, connection_id, dealership_id, provider, trigger, status, records_seen, records_created, records_skipped, started_at, finished_at)
           values ($1,$2,$3,'edgepipeline','scheduled','success',$4,$5,$6,$7,$7)`,
    [uid(), conn, D, seen, created, seen - created, start]);
}

const { rows: counts } = await q(`select
  (select count(*) from vehicles where dealership_id=$1) vehicles,
  (select count(*) from transactions where dealership_id=$1) txns,
  (select count(*) from title_records where dealership_id=$1) titles,
  (select count(*) from arbitrations where dealership_id=$1) arbs,
  (select count(*) from expenses where dealership_id=$1) expenses`, [D]);
console.log("SEEDED:", counts[0]);
await client.end();
