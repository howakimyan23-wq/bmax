// Հագուստի նկարը պատրաստում է վիրտուալ փորձարկման համար.
//   1) հեռացնում է ֆոնը (անվճար, բաց կոդով մոդել, աշխատում է քո համակարգչում)
//   2) կտրում է դատարկ եզրերը
//   3) դնում է կենտրոնում՝ 1024×1024 սպիտակ ֆոնի վրա
//   4) պահպանում է garments/tryon/<անուն>.jpg
//
// Օգտագործում (bmax պանակից).
//   npm run garment -- photo.jpg 16-black
//   npm run garment -- garments/14-burgundy.png 14-burgundy --keep-bg   (ֆոնն արդեն հեռացված է)
//
// Կարևոր. լավագույն արդյունքի համար նկարում պետք է լինի միայն հագուստը (առանց մարդու)։
// Եթե նկարում մարդ կա, ֆոնը կհեռացվի, բայց մարդը կմնա, դրա համար նախ կտրիր միայն հագուստի մասը։
import { readFile, mkdir } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [input, name, ...flags] = process.argv.slice(2);
if (!input || !name || !/^[a-z0-9-]+$/i.test(name)){
  console.error("Օգտագործում. npm run garment -- <նկար> <անուն, օր. 16-black> [--keep-bg]");
  process.exit(1);
}
const SIZE = 1024, PAD = 0.08;
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "garments", "tryon", `${name}.jpg`);

let png = await readFile(resolve(process.cwd(), input));
if (!flags.includes("--keep-bg")){
  console.log("Ֆոնը հեռացվում է… (առաջին անգամ մոդելը ներբեռնվում է, մի քանի րոպե)");
  const { removeBackground } = await import("@imgly/background-removal-node");
  const publicPath = "file://" + join(dirname(fileURLToPath(import.meta.url)), "node_modules/@imgly/background-removal-node/dist/");
  const blob = await removeBackground(new Blob([png], { type: "image/png" }), { publicPath, output: { format: "image/png" } });
  png = Buffer.from(await blob.arrayBuffer());
}

// sharp-ը բեռնում ենք ֆոնը հեռացնելուց հետո, այլապես նրա և onnxruntime-ի գրադարանները բախվում են
const { default: sharp } = await import("sharp");

// Կտրում ենք թափանցիկ եզրերը, որ հագուստը զբաղեցնի ամբողջ տարածքը
const trimmed = await sharp(png).ensureAlpha().trim({ threshold: 10 }).png().toBuffer();
const inner = Math.round(SIZE * (1 - PAD * 2));
const garment = await sharp(trimmed).resize(inner, inner, { fit: "inside", kernel: "lanczos3" }).png().toBuffer();
await mkdir(dirname(out), { recursive: true });
await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#FFFFFF" } })
  .composite([{ input: garment, gravity: "center" }])
  .jpeg({ quality: 90 })
  .toFile(out);

console.log(`Պատրաստ է → garments/tryon/${name}.jpg`);
console.log(`products.js-ում ավելացրու ապրանքին.
  tryon:{ kind:"top", desc:"<անգլերեն կարճ նկարագրություն>", images:{ <գույն>:"garments/tryon/${name}.jpg" } }`);
