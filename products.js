"use strict";
/* Ընդհանուր տվյալներ՝ օգտագործվում են index.html-ում և camera.html-ում */
/* Ապրանքներ — նմուշային տվյալներ, փոխարինիր իրականով */
const CATS = { all:"Բոլորը", sweater:"Սվիտերներ", tshirt:"Շապիկներ", hoodie:"Հուդիներ", jacket:"Բաճկոններ", pants:"Տաբատներ", dress:"Զգեստներ" };
const C = { blue:["Կապույտ","#2E5AA8"], orange:["Նարնջագույն","#E8582A"], black:["Սև","#222222"], green:["Կանաչ","#2F6B4F"],
            beige:["Բեժ","#C8B49A"], cream:["Կաթնագույն","#EDE7D6"], burgundy:["Բալագույն","#7A2E2E"], white:["Սպիտակ","#F2F0EC"], grey:["Մոխրագույն","#8A8D93"], red:["Կարմիր","#B3262E"], denim:["Ջինս","#4A6A8F"] };
const PRODUCTS = [
  { id:1, name:"Բրդյա սվիտեր",            cat:"sweater", price:18900,                 colors:["blue","orange","black","green"], sizes:["S","M","L","XL"], isNew:true,  desc:"Փափուկ բրդյա խառնուրդ, տաք և թեթև։ Կլոր օձիք, ազատ ձև։" },
  { id:2, name:"Բամբակյա շապիկ",          cat:"tshirt",  price:6900,                  colors:["white","black","grey"],          sizes:["XS","S","M","L","XL"], isNew:false, desc:"100% բամբակ, ամենօրյա կրելու համար։ Չի կծկվում լվանալուց հետո։" },
  { id:3, name:"Oversize հուդի",           cat:"hoodie",  price:16500, oldPrice:21000, colors:["grey","black","beige"],          sizes:["S","M","L","XL","XXL"], isNew:false, desc:"Ներսից թավշյա, գլխարկով և առջևի գրպանով։" },
  { id:4, name:"Ջինսե տաբատ",             cat:"pants",   price:14900,                 colors:["denim","black"],                 sizes:["28","30","32","34","36"], isNew:true,  desc:"Ուղիղ ձև, ամուր ջինս, հարմարավետ ամեն օր։" },
  { id:5, name:"Միդի զգեստ",              cat:"dress",   price:19900,                 colors:["red","black","green"],           sizes:["XS","S","M","L"], isNew:true,  desc:"Հոսող գործվածք, միջին երկարություն։ Հարմար է և՛ օրվա, և՛ երեկոյի համար։" },
  { id:6, name:"Թեթև բաճկոն",             cat:"jacket",  price:27900, oldPrice:32900, colors:["beige","black","green"],         sizes:["S","M","L","XL"], isNew:false, desc:"Քամուց պաշտպանող, կայծակաճարմանդով։ Գարնան և աշնան համար։" },
  { id:7, name:"Կոպիտ գործվածքով սվիտեր", cat:"sweater", price:22500,                 colors:["beige","white","grey"],          sizes:["S","M","L"], isNew:false, desc:"Խոշոր հյուսվածք, բարձր օձիք։ Ձմռան ամենացուրտ օրերի համար։" },
  { id:8, name:"Սպորտային շապիկ",         cat:"tshirt",  price:7900,                  colors:["orange","black","blue"],         sizes:["S","M","L","XL"], isNew:true,  desc:"Արագ չորացող գործվածք՝ մարզումների և ակտիվ օրվա համար։" },
  { id:9, name:"Կլասիկ տաբատ",            cat:"pants",   price:17900,                 colors:["black","grey","beige"],          sizes:["28","30","32","34","36"], isNew:false, desc:"Նեղացող ձև, արդուկված ծալքով։ Գրասենյակի և հանդիպումների համար։" },
  { id:10,name:"Ամառային զգեստ",          cat:"dress",   price:12900, oldPrice:15900, colors:["white","orange","blue"],         sizes:["XS","S","M","L"], isNew:false, desc:"Թեթև բամբակ, բարակ ուսակապերով։ Շոգ օրերի համար։" },
  { id:11,name:"Զիփով հուդի",             cat:"hoodie",  price:17900,                 colors:["green","black","red"],           sizes:["S","M","L","XL"], isNew:true,  desc:"Կայծակաճարմանդով և գլխարկով, կողային գրպաններով։" },
  { id:12,name:"Ձմեռային բաճկոն",         cat:"jacket",  price:44900,                 colors:["blue","black","grey"],           sizes:["S","M","L","XL","XXL"], isNew:true,  desc:"Տաքացված լցոնով, ջրակայուն վերին շերտով։ Մինչև −15°։" },
  /* Իրական լուսանկարներով ապրանքներ.
     tryon՝ կենդանի վիրտուալ փորձարկման տվյալներ (Decart).
       kind   — "top" | "bottoms" | "dress" | "outerwear"
       desc   — կարճ նկարագրություն անգլերենով (միայն այն, ինչ երևում է նկարում)
       images — գույն → 1024×1024 նկար սպիտակ ֆոնի վրա (npm run garment -- <նկար> <անուն>)
      photos-ում՝ գույն → նկար (garments/ թղթապանակից)։ Գները փոխիր իրականով */
  { id:13,name:"Կիսազիփ գործված սվիտեր",  cat:"sweater", price:24900,                 colors:["cream"],    sizes:["S","M","L","XL"], isNew:true, photos:{ cream:"garments/13-cream.png" },
    tryon:{ kind:"top", desc:"a cream chunky ribbed knit half-zip sweater with a stand-up collar, zipper closed, relaxed fit, long sleeves", images:{ cream:"garments/tryon/13-cream.jpg" } },
       desc:"Խոշոր ռեբրիկ գործվածք, կանգուն օձիք կիսազիփով։ Ազատ ձև։" },
  { id:14,name:"Բարձր օձիքով սվիտեր",     cat:"sweater", price:22900,                 colors:["burgundy"], sizes:["S","M","L","XL"], isNew:true, photos:{ burgundy:"garments/14-burgundy.png" },
    tryon:{ kind:"top", desc:"a burgundy fine ribbed knit turtleneck sweater with a folded high collar, slim fit, long sleeves", images:{ burgundy:"garments/tryon/14-burgundy.jpg" } },
    desc:"Նուրբ ռեբրիկ գործվածք, բարձր ծալովի օձիք։ Նեղ ձև։" },
  { id:15,name:"Ռեբրիկ գոլֆ",              cat:"sweater", price:21900,                 colors:["orange"],   sizes:["S","M","L","XL"], isNew:true, photos:{ orange:"garments/15-orange.png" },
    tryon:{ kind:"top", desc:"an orange ribbed knit turtleneck sweater, slim fit, long sleeves", images:{ orange:"garments/tryon/15-orange.jpg" } },
       desc:"Խոշոր ռեբրիկ, բարձր օձիք, մարմնին նստող ձև։" },
];

const shade = "rgba(0,0,0,.18)";
const SHAPES = {
  sweater: c => `<path d="M84 18 L60 26 L22 58 L44 98 L62 86 L62 206 L178 206 L178 86 L196 98 L218 58 L180 26 L156 18 Q120 44 84 18 Z" fill="${c}"/><path d="M84 18 Q120 44 156 18 Q120 34 84 18 Z" fill="${shade}"/><path d="M62 196 H178 M62 200 H178" stroke="${shade}" stroke-width="3"/>`,
  tshirt:  c => `<path d="M84 18 L60 26 L22 54 L42 88 L66 76 L66 206 L174 206 L174 76 L198 88 L218 54 L180 26 L156 18 Q120 40 84 18 Z" fill="${c}"/><path d="M84 18 Q120 40 156 18 Q120 30 84 18 Z" fill="${shade}"/>`,
  hoodie:  c => `<path d="M84 22 L60 30 L22 62 L44 102 L62 90 L62 206 L178 206 L178 90 L196 102 L218 62 L180 30 L156 22 Z" fill="${c}"/><path d="M80 24 Q120 -10 160 24 Q156 58 120 62 Q84 58 80 24 Z" fill="${c}"/><path d="M92 28 Q120 6 148 28 Q144 50 120 52 Q96 50 92 28 Z" fill="${shade}"/><path d="M86 150 H154 L146 182 H94 Z" fill="${shade}"/><path d="M112 62 V96 M128 62 V96" stroke="rgba(255,255,255,.55)" stroke-width="2.5"/>`,
  jacket:  c => `<path d="M84 18 L58 28 L24 64 L44 104 L62 92 L62 206 L178 206 L178 92 L196 104 L216 64 L182 28 L156 18 L120 46 Z" fill="${c}"/><path d="M84 18 L120 46 L104 70 L90 30 Z M156 18 L120 46 L136 70 L150 30 Z" fill="${shade}"/><path d="M120 46 V206" stroke="rgba(0,0,0,.3)" stroke-width="3"/><path d="M74 140 H104 M136 140 H166" stroke="${shade}" stroke-width="4"/>`,
  pants:   c => `<path d="M70 14 H170 L188 206 H134 L120 80 L106 206 H52 Z" fill="${c}"/><path d="M70 14 H170 V30 H70 Z" fill="${shade}"/><path d="M120 30 V80" stroke="${shade}" stroke-width="3"/>`,
  dress:   c => `<path d="M92 40 Q120 52 148 40 L152 66 L196 206 H44 L88 66 Z" fill="${c}"/><path d="M96 40 L98 12 M144 40 L142 12" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M88 66 Q120 78 152 66 L154 74 Q120 86 86 74 Z" fill="${shade}"/>`
};
/* Ապրանքի պատկերը. իրական լուսանկար, եթե կա, այլապես՝ նկարված ձև */
const art = (p, c) => p.photos?.[c] ? `<img src="${p.photos[c]}" alt="" loading="lazy">` : garment(p.cat, C[c][1]);
const garment = (cat, hex) => `<svg viewBox="0 0 240 220" role="img" aria-hidden="true">${SHAPES[cat](hex)}</svg>`;

/* Decart-ի prompt-ը ըստ հագուստի տեսակի (Decart VTON Prompting Guide) */
const TRYON_PROMPT = {
  top:       d => `Substitute the upper body garment with ${d}.`,
  outerwear: d => `Substitute the upper body garment with ${d}.`,
  bottoms:   d => `Substitute the lower body garment with ${d}.`,
  dress:     d => `Substitute the outfit with ${d}.`,
};
const canTryOn = (p, color) => !!(p.tryon && (color ? p.tryon.images[color] : Object.keys(p.tryon.images).length));
