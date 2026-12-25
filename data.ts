export const campaigns = [
  "SaaS Founders · US",
  "Growth Leaders · UK",
  "Series A Startups",
  "Product Managers · EU",
  "Agency Owners · India",
];
export const stages = [
  "Invites sent",
  "Accepted",
  "Replied",
  "Meetings booked",
];
const totals = [
  [820, 392, 143, 23],
  [640, 286, 88, 14],
  [482, 229, 82, 12],
  [356, 118, 29, 4],
  [186, 62, 14, 3],
];
const first =
  "Maya Noah Priya Leo Ana Rohan Avery Arjun Mia Zoe James Isha Nora Jay Ella Omar Henry Aditya Lily Kai Sophie Isla Finn Max Ben Nina Sarah Ethan Eva Ryan Tara Sam Hugo Theo Elena June Oliver Grace Leah Danny".split(
    " ",
  );
const last =
  "Chen Patel Shah Wilson Singh Lopez Rivera Kim Brown Rao Ellis Gupta Jones Miller Ross Roy Zhang Park Das Lee Lewis Allen Ali Fox Roberts Wu Lin Davis Cruz Nguyen Wang Cole Johnson Khan Bose Clark Taylor Harris Reed Kapoor Stone Bell Scott King Shahid White Ahmed Morgan Baker Hill Cooper Walker Bailey Mills Gray Campbell Clarke Hall Reedman Nair Thomas Jackson Woods Mason".split(
    " ",
  );
const companies =
  "Forma Orbit Luma Tandem Prism Haven Alto Cobalt Capsule Atlas Nook Pine Relay Layer Quarry Mosaic Finch Vertex Beacon".split(
    " ",
  );
export const leads = totals.flatMap((counts, c) =>
  Array.from({ length: counts[0] }, (_, i) => {
    const id = i * 5 + c;
    const n = (id * 7919) % (first.length * last.length);
    const stage = counts.filter((x) => i < x).length - 1;
    return {
      id,
      c,
      stage,
      name: first[n % first.length] + " " + last[Math.floor(n / first.length)],
      company: companies[(id * 13) % companies.length],
      age: (i * 17 + c * 7 + Math.floor(i / 31) * 3) % 30,
    };
  }),
);
export type Lead = (typeof leads)[number];
export const count = (rows: Lead[]) =>
  stages.map((_, i) => rows.filter((x) => x.stage >= i).length);
export const num = (n: number) => n.toLocaleString("en-US");
export const rate = (a: number, b: number) =>
  b ? ((100 * a) / b).toFixed(1) + "%" : "—";
