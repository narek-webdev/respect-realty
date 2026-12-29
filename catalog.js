// Snapshot of the public developer directory, project pages and filter options, 2026-12-27.
export const developers = [
  ["arm-construct", "ARM Construct", "svg"],
  ["cbs", "CBS", "png"],
  ["arcada", "Arcada", "svg"],
  ["art-residence", "Art Residence", "svg"],
  ["artcompany", "ARTCOMPANY", "png"],
  ["founder", "Founder", "svg"],
].map(([id, title, ext]) => ({ id, title, logo: id + "." + ext }));
export const moreProjects = [
  [
    "address",
    "The Address",
    "arm-construct",
    "Երևան",
    "Ծիծեռնակաբերդի խճուղի 33/3",
    2031,
    "webp",
  ],
  ["malkhasyants", "Մալխասյանց 8", "cbs", "Երևան", "Մալխասյանց 8", 2028],
  ["ardy", "Արդի", "arcada", "Երևան", "Դավիթ Անհաղթ 11/3"],
  ["shunch", "Շունչ", "arcada", "Երևան", "Կոմիտասի պողոտա 38/9"],
  ["neo", "Նեո", "arcada", "Երևան", "Քըրք Քըրքորյան 23/22"],
  [
    "dilijan",
    "Դիլիջան Արարատ հյուրանոց",
    "artcompany",
    "Դիլիջան",
    "Մաքսիմ Գորկու 29/44",
  ],
  [
    "tichina",
    "Տիչինա 5",
    "founder",
    "Երևան",
    "Տիչինայի 3-րդ նրբանցք 4/1",
    2031,
    "webp",
  ],
  [
    "millennium",
    "Միլլեննիում պարկ",
    "founder",
    "Երևան",
    "Ծիծեռնակաբերդի խճուղի 15",
    2031,
    "webp",
  ],
  [
    "fuchik",
    "Ֆուչիկ",
    "founder",
    "Երևան",
    "Ֆուչիկի 27/18, 27/19 և 29/4",
    2031,
    "webp",
  ],
].map(([id, title, developer, place, address, year, ext = "jpg"]) => {
  const img = id + "." + ext;
  return {
    id,
    title,
    developer,
    place,
    address,
    verifiedAddress: address,
    year,
    img,
    pics: [img],
    type: 0,
  };
});
export const projectNames = [
  "Ֆիրդուս Փրայմ",
  "Գյուրջյան Կասկադ",
  "Անտառ",
  "Անի պրեմիում բնակելի համալիր",
  "ՔլաբՀաուս",
  "Գոգոլ 24",
  "Գարուն բնակելի համալիր",
  "Ղափանցյան բնակելի համալիր",
  "Էմբեր համալիր",
  "Ուրմիա բնակելի համալիր",
  "Գրիբոյեդով պարկ",
  "Գրինվիլ բնակելի համալիր",
  "Արտհաուս բնակելի համալիր",
  "Մալխասյանց 8",
  "Մալխասյանց 6/1",
  "OPUS Residences",
  "The Address",
  "Five towers",
  "Atlantis Prime",
  "Կոմիտաս 60",
  "Զորավար Անդրանիկ 121/6",
  "Դավիթ Բեկ 290",
  "Սլավիկ Չիլոյան 17",
  "Garun Hills",
  "Sunday Towers",
  "Tichina 5",
  "Millennium park",
  "Fuchik",
  "Արդի",
  "Շունչ",
  "Նեո",
  "Դիլիջան Արարատ հյուրանոց",
];
export const aliases = {
  "Tichina 5": "Տիչինա 5",
  "Millennium park": "Միլլեննիում պարկ",
  Fuchik: "Ֆուչիկ",
};
export const regions = {
  Երևան: [
    "Աջափնյակ",
    "Արաբկիր",
    "Ավան",
    "Դավթաշեն",
    "Էրեբունի",
    "Քանաքեռ-Զեյթուն",
    "Կենտրոն",
    "Մալաթիա–Սեբաստիա",
    "Նոր Նորք",
    "Նորք–Մարաշ",
    "Նուբարաշեն",
    "Շենգավիթ",
  ],
  Կոտայք: [
    "Աբովյան",
    "Հրազդան",
    "Ծաղկաձոր",
    "Զովունի",
    "Քանաքեռավան",
    "Նոր Հաճն",
  ],
  Արագածոտն: ["Աշտարակ", "Ապարան", "Թալին"],
  "Արարատի մարզ": ["Արարատ", "Արտաշատ", "Մասիս"],
  "Արմավիրի մարզ": ["Արմավիր", "Վաղարշապատ"],
  Գեղարքունիք: ["Գավառ", "Սևան"],
  Լոռի: ["Վանաձոր", "Ալավերդի", "Սպիտակ"],
  Շիրակ: ["Գյումրի", "Արթիկ", "Ախուրյան"],
  Սյունիք: ["Կապան", "Գորիս", "Սիսիան"],
  Տավուշ: ["Դիլիջան", "Իջևան", "Նոյեմբերյան"],
  "Վայոց ձոր": ["Եղեգնաձոր", "Վայք"],
};
export const choices = {
  developer: developers.map((d) => d.title),
  year: ["2028", "2031"],
  kind: [
    "Բնակարան",
    "Առանձնատուն",
    "Կոմերցիոն",
    "Թաունհաուս",
    "Հողատարածք",
    "Պենտհաուս",
  ],
  place: Object.entries(regions).flatMap(([name, items]) => [name, ...items]),
  project: projectNames,
  rooms: ["1", "2", "3", "4", "5+"],
  building: [
    "Քարե",
    "Պանելային",
    "Մոնոլիտ",
    "Նորակառույց",
    "Աղյուսե",
    "Կասետային",
    "Փայտե",
  ],
  condition: [
    "Մասնակի վերանորոգված",
    "Կոսմետիկ վերանորոգված",
    "Զրոյական",
    "Չվերանորոգված",
    "Կապիտալ վերանորոգված",
    "Եվրովերանորոգված",
    "Նորմալ վիճակ",
    "Դիզայներական",
    "Հին վերանորոգում",
    "Պետական վիճակ",
  ],
  baths: ["1", "2", "11"],
  fresh: ["Այո", "Ոչ"],
  balcony: ["Այո", "Ոչ"],
};
export const labels = {
  developer: "Կառուցապատող",
  year: "Հանձնման տարի",
  floor: "Հարկ",
  floors: "Շենքի հարկերի քանակ",
  kind: "Գույքի տեսակ",
  place: "Տարածաշրջան",
  project: "Նախագիծ",
  rooms: "Սենյակներ",
  building: "Շինության տիպ",
  condition: "Վերանորոգում",
  baths: "Սանհանգույցներ",
  fresh: "Նորակառույց",
  balcony: "Պատշգամբ",
  min: "Նվազագույն գին",
  max: "Առավելագույն գին",
  area: "Նվազագույն մակերես, մ²",
  areaMax: "Առավելագույն մակերես, մ²",
  code: "Գույքի կոդ",
};
export const values = (v) =>
  String(v ?? "")
    .split("|")
    .filter(Boolean);
export function covers(a, b) {
  return a === b || (Object.hasOwn(regions, a) && regions[a].includes(b));
}
export function choose(list, key, item) {
  if (["fresh", "balcony"].includes(key)) return list === item ? "" : item;
  const old = values(list);
  return (
    old.includes(item)
      ? old.filter((v) => v !== item)
      : [
          ...old.filter(
            (v) => key !== "place" || (!covers(v, item) && !covers(item, v)),
          ),
          item,
        ]
  ).join("|");
}
export function rangeError(f) {
  if (f.code?.trim()) return "";
  for (const k of ["min", "max", "area", "areaMax"])
    if (f[k] !== "" && f[k] != null && (!Number.isFinite(+f[k]) || +f[k] < 0))
      return "Մուտքագրեք զրո կամ դրական թիվ։";
  if (f.min && f.max && +f.min > +f.max)
    return "Նվազագույն գինը չի կարող գերազանցել առավելագույնը։";
  if (f.area && f.areaMax && +f.area > +f.areaMax)
    return "Նվազագույն մակերեսը չի կարող գերազանցել առավելագույնը։";
  return "";
}
