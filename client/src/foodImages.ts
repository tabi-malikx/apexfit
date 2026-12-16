// Distinct real photo per meal/recipe, sourced via image-search and owned
// as local bytes under assets/food/. Provenance URLs are in DATA-PLAN.md.

import f0 from "./assets/food/pakistan-anda-paratha-chai.jpg";
import f1 from "./assets/food/pakistan-oats-boiled-eggs-banana.jpg";
import f2 from "./assets/food/pakistan-chana-chaat-bowl.jpg";
import f3 from "./assets/food/pakistan-daal-2-roti-salad.jpg";
import f4 from "./assets/food/pakistan-chicken-karahi-roti.jpg";
import f5 from "./assets/food/pakistan-chicken-biryani-1-plate.jpg";
import f6 from "./assets/food/pakistan-grilled-chicken-tikka-roti.jpg";
import f7 from "./assets/food/pakistan-beef-keema-matar-roti.jpg";
import f8 from "./assets/food/pakistan-daal-sabzi-1-roti.jpg";
import f9 from "./assets/food/pakistan-roasted-chana-1-cup.jpg";
import f10 from "./assets/food/pakistan-greek-yogurt-dahi-bowl.jpg";
import f11 from "./assets/food/pakistan-fruit-chaat.jpg";
import f12 from "./assets/food/indonesia-bubur-ayam.jpg";
import f13 from "./assets/food/indonesia-nasi-goreng-telur.jpg";
import f14 from "./assets/food/indonesia-telur-rebus-roti-pisang.jpg";
import f15 from "./assets/food/indonesia-ayam-geprek-nasi.jpg";
import f16 from "./assets/food/indonesia-rendang-sapi-nasi.jpg";
import f17 from "./assets/food/indonesia-soto-ayam-nasi.jpg";
import f18 from "./assets/food/indonesia-ikan-bakar-nasi-sambal.jpg";
import f19 from "./assets/food/indonesia-ayam-bakar-nasi-merah.jpg";
import f20 from "./assets/food/indonesia-tempe-orek-nasi-telur.jpg";
import f21 from "./assets/food/indonesia-pisang-goreng-2-pcs.jpg";
import f22 from "./assets/food/indonesia-kacang-rebus.jpg";
import f23 from "./assets/food/indonesia-es-buah-fruit-cup.jpg";
import f24 from "./assets/food/malaysia-nasi-lemak-telur.jpg";
import f25 from "./assets/food/malaysia-roti-canai-dhal.jpg";
import f26 from "./assets/food/malaysia-mee-goreng-mamak-small.jpg";
import f27 from "./assets/food/malaysia-nasi-ayam.jpg";
import f28 from "./assets/food/malaysia-ayam-masak-merah-nasi.jpg";
import f29 from "./assets/food/malaysia-ikan-asam-pedas-nasi.jpg";
import f30 from "./assets/food/malaysia-satay-ayam-8-sticks-nasi-impit.jpg";
import f31 from "./assets/food/malaysia-sup-ayam-nasi.jpg";
import f32 from "./assets/food/malaysia-tauhu-sayur-goreng-nasi.jpg";
import f33 from "./assets/food/malaysia-kuih-2-pcs.jpg";
import f34 from "./assets/food/malaysia-jagung-rebus.jpg";
import f35 from "./assets/food/malaysia-buah-potong.jpg";
import f36 from "./assets/food/bangladesh-paratha-dim-bhaji.jpg";
import f37 from "./assets/food/bangladesh-khichuri-dim.jpg";
import f38 from "./assets/food/bangladesh-chola-muri.jpg";
import f39 from "./assets/food/bangladesh-bhaat-daal-murgi.jpg";
import f40 from "./assets/food/bangladesh-ilish-rui-mach-bhaat.jpg";
import f41 from "./assets/food/bangladesh-beef-bhuna-bhaat.jpg";
import f42 from "./assets/food/bangladesh-ruti-murgi-jhol.jpg";
import f43 from "./assets/food/bangladesh-daal-shobji-ruti.jpg";
import f44 from "./assets/food/bangladesh-dim-curry-bhaat-small.jpg";
import f45 from "./assets/food/bangladesh-jhal-muri.jpg";
import f46 from "./assets/food/bangladesh-singara-2-pcs.jpg";
import f47 from "./assets/food/bangladesh-tok-doi-cup.jpg";
import f48 from "./assets/food/turkey-menemen-ekmek.jpg";
import f49 from "./assets/food/turkey-kahvalt-plate-light.jpg";
import f50 from "./assets/food/turkey-yulaf-yo-urt-meyve.jpg";
import f51 from "./assets/food/turkey-tavuk-i-pilav.jpg";
import f52 from "./assets/food/turkey-kuru-fasulye-pilav.jpg";
import f53 from "./assets/food/turkey-adana-kebab-lava.jpg";
import f54 from "./assets/food/turkey-izgara-k-fte-salata.jpg";
import f55 from "./assets/food/turkey-mercimek-orbas-ekmek.jpg";
import f56 from "./assets/food/turkey-bal-k-zgara-roka.jpg";
import f57 from "./assets/food/turkey-ayran-simit-half.jpg";
import f58 from "./assets/food/turkey-kavrulmu-nohut.jpg";
import f59 from "./assets/food/turkey-meyve-ceviz.jpg";
import f60 from "./assets/food/saudi-uae-foul-tamees.jpg";
import f61 from "./assets/food/saudi-uae-shakshuka-khubz.jpg";
import f62 from "./assets/food/saudi-uae-labneh-eggs-khubz.jpg";
import f63 from "./assets/food/saudi-uae-chicken-mandi.jpg";
import f64 from "./assets/food/saudi-uae-chicken-shawarma-plate.jpg";
import f65 from "./assets/food/saudi-uae-machboos-laham.jpg";
import f66 from "./assets/food/saudi-uae-grilled-hammour-rice.jpg";
import f67 from "./assets/food/saudi-uae-chicken-tikka-khubz.jpg";
import f68 from "./assets/food/saudi-uae-lentil-soup-salad-khubz.jpg";
import f69 from "./assets/food/saudi-uae-dates-5-laban.jpg";
import f70 from "./assets/food/saudi-uae-hummus-cucumber.jpg";
import f71 from "./assets/food/saudi-uae-mixed-nuts-small-handful.jpg";
import f72 from "./assets/food/india-poha-peanuts.jpg";
import f73 from "./assets/food/india-idli-sambar-4-pcs.jpg";
import f74 from "./assets/food/india-egg-bhurji-toast.jpg";
import f75 from "./assets/food/india-rajma-chawal.jpg";
import f76 from "./assets/food/india-chicken-curry-roti.jpg";
import f77 from "./assets/food/india-chole-jeera-rice.jpg";
import f78 from "./assets/food/india-paneer-bhurji-roti.jpg";
import f79 from "./assets/food/india-dal-tadka-sabzi-roti.jpg";
import f80 from "./assets/food/india-fish-curry-rice-small.jpg";
import f81 from "./assets/food/india-roasted-makhana.jpg";
import f82 from "./assets/food/india-sprout-chaat.jpg";
import f83 from "./assets/food/india-masala-chai-biscuits-2.jpg";
import f84 from "./assets/food/egypt-foul-medames-baladi-bread.jpg";
import f85 from "./assets/food/egypt-ta-ameya-sandwich.jpg";
import f86 from "./assets/food/egypt-eggs-gibna-bread.jpg";
import f87 from "./assets/food/egypt-koshari-medium.jpg";
import f88 from "./assets/food/egypt-grilled-chicken-rice.jpg";
import f89 from "./assets/food/egypt-molokhia-chicken-rice.jpg";
import f90 from "./assets/food/egypt-kofta-baladi-bread-salad.jpg";
import f91 from "./assets/food/egypt-lentil-soup-bread.jpg";
import f92 from "./assets/food/egypt-tuna-salad-plate.jpg";
import f93 from "./assets/food/egypt-roasted-corn.jpg";
import f94 from "./assets/food/egypt-termis-lupini-beans.jpg";
import f95 from "./assets/food/egypt-fruit-salad.jpg";
import f96 from "./assets/food/morocco-msemen-honey-mint-tea.jpg";
import f97 from "./assets/food/morocco-bissara-bread.jpg";
import f98 from "./assets/food/morocco-eggs-olives-khobz.jpg";
import f99 from "./assets/food/morocco-chicken-tagine-bread.jpg";
import f100 from "./assets/food/morocco-couscous-vegetables-chicken.jpg";
import f101 from "./assets/food/morocco-harira-dates-egg.jpg";
import f102 from "./assets/food/morocco-grilled-sardines-salad.jpg";
import f103 from "./assets/food/morocco-beef-kefta-tagine.jpg";
import f104 from "./assets/food/morocco-vegetable-tagine-bread.jpg";
import f105 from "./assets/food/morocco-roasted-almonds-small.jpg";
import f106 from "./assets/food/morocco-orange-cinnamon.jpg";
import f107 from "./assets/food/morocco-raib-yogurt-cup.jpg";
import f108 from "./assets/food/recipe-high-protein-chicken-karahi.jpg";
import f109 from "./assets/food/recipe-air-fryer-chapli-kabab.jpg";
import f110 from "./assets/food/recipe-light-daal-tadka.jpg";
import f111 from "./assets/food/recipe-ayam-geprek-sambal-bawang.jpg";
import f112 from "./assets/food/recipe-soto-ayam-bening.jpg";
import f113 from "./assets/food/recipe-ikan-asam-pedas.jpg";
import f114 from "./assets/food/recipe-beef-bhuna-light-oil.jpg";
import f115 from "./assets/food/recipe-adana-style-chicken-kebab.jpg";
import f116 from "./assets/food/recipe-chicken-shawarma-plate-home.jpg";
import f117 from "./assets/food/recipe-egg-bhurji-masala.jpg";
import f118 from "./assets/food/recipe-koshari-protein-boosted.jpg";
import f119 from "./assets/food/recipe-chicken-tagine-preserved-lemon.jpg";
import f120 from "./assets/food/recipe-chicken-tikka-masala-light.jpg";
import f121 from "./assets/food/recipe-spicy-palak-chicken.jpg";
import f122 from "./assets/food/recipe-ayam-bakar-madu.jpg";
import f123 from "./assets/food/recipe-gado-gado-protein-bowl.jpg";
import f124 from "./assets/food/recipe-ayam-percik.jpg";
import f125 from "./assets/food/recipe-tom-yam-ayam.jpg";
import f126 from "./assets/food/recipe-chicken-rezala-light.jpg";
import f127 from "./assets/food/recipe-shorshe-ilish.jpg";
import f128 from "./assets/food/recipe-tavuk-sote.jpg";
import f129 from "./assets/food/recipe-lahmacun-light.jpg";
import f130 from "./assets/food/recipe-chicken-kabsa.jpg";
import f131 from "./assets/food/recipe-fattoush-grilled-chicken.jpg";
import f132 from "./assets/food/recipe-chicken-chettinad.jpg";
import f133 from "./assets/food/recipe-palak-paneer.jpg";
import f134 from "./assets/food/recipe-chicken-fattah-light.jpg";
import f135 from "./assets/food/recipe-kofta-tahini-plate.jpg";
import f136 from "./assets/food/recipe-harira-soup.jpg";
import f137 from "./assets/food/recipe-fish-chermoula.jpg";

export const MEAL_IMAGES: Record<string, string> = {
  "Pakistan|Anda paratha + chai": f0,
  "Pakistan|Oats + boiled eggs + banana": f1,
  "Pakistan|Chana chaat bowl": f2,
  "Pakistan|Daal + 2 roti + salad": f3,
  "Pakistan|Chicken karahi + roti": f4,
  "Pakistan|Chicken biryani (1 plate)": f5,
  "Pakistan|Grilled chicken tikka + roti": f6,
  "Pakistan|Beef keema + matar + roti": f7,
  "Pakistan|Daal + sabzi + 1 roti": f8,
  "Pakistan|Roasted chana (1 cup)": f9,
  "Pakistan|Greek yogurt / dahi bowl": f10,
  "Pakistan|Fruit chaat": f11,
  "Indonesia|Bubur ayam": f12,
  "Indonesia|Nasi goreng telur": f13,
  "Indonesia|Telur rebus + roti + pisang": f14,
  "Indonesia|Ayam geprek + nasi": f15,
  "Indonesia|Rendang sapi + nasi": f16,
  "Indonesia|Soto ayam + nasi": f17,
  "Indonesia|Ikan bakar + nasi + sambal": f18,
  "Indonesia|Ayam bakar + nasi merah": f19,
  "Indonesia|Tempe orek + nasi + telur": f20,
  "Indonesia|Pisang goreng (2 pcs)": f21,
  "Indonesia|Kacang rebus": f22,
  "Indonesia|Es buah / fruit cup": f23,
  "Malaysia|Nasi lemak + telur": f24,
  "Malaysia|Roti canai + dhal": f25,
  "Malaysia|Mee goreng mamak (small)": f26,
  "Malaysia|Nasi ayam": f27,
  "Malaysia|Ayam masak merah + nasi": f28,
  "Malaysia|Ikan asam pedas + nasi": f29,
  "Malaysia|Satay ayam (8 sticks) + nasi impit": f30,
  "Malaysia|Sup ayam + nasi": f31,
  "Malaysia|Tauhu + sayur goreng + nasi": f32,
  "Malaysia|Kuih (2 pcs)": f33,
  "Malaysia|Jagung rebus": f34,
  "Malaysia|Buah potong": f35,
  "Bangladesh|Paratha + dim bhaji": f36,
  "Bangladesh|Khichuri + dim": f37,
  "Bangladesh|Chola + muri": f38,
  "Bangladesh|Bhaat + daal + murgi": f39,
  "Bangladesh|Ilish / rui mach + bhaat": f40,
  "Bangladesh|Beef bhuna + bhaat": f41,
  "Bangladesh|Ruti + murgi jhol": f42,
  "Bangladesh|Daal + shobji + ruti": f43,
  "Bangladesh|Dim curry + bhaat (small)": f44,
  "Bangladesh|Jhal muri": f45,
  "Bangladesh|Singara (2 pcs)": f46,
  "Bangladesh|Tok doi cup": f47,
  "Turkey|Menemen + ekmek": f48,
  "Turkey|Kahvalt\u0131 plate (light)": f49,
  "Turkey|Yulaf + yo\u011furt + meyve": f50,
  "Turkey|Tavuk \u015fi\u015f + pilav": f51,
  "Turkey|Kuru fasulye + pilav": f52,
  "Turkey|Adana kebab + lava\u015f": f53,
  "Turkey|Izgara k\u00f6fte + salata": f54,
  "Turkey|Mercimek \u00e7orbas\u0131 + ekmek": f55,
  "Turkey|Bal\u0131k \u0131zgara + roka": f56,
  "Turkey|Ayran + simit (half)": f57,
  "Turkey|Kavrulmu\u015f nohut": f58,
  "Turkey|Meyve + ceviz": f59,
  "Saudi / UAE|Foul + tamees": f60,
  "Saudi / UAE|Shakshuka + khubz": f61,
  "Saudi / UAE|Labneh + eggs + khubz": f62,
  "Saudi / UAE|Chicken mandi": f63,
  "Saudi / UAE|Chicken shawarma plate": f64,
  "Saudi / UAE|Machboos laham": f65,
  "Saudi / UAE|Grilled hammour + rice": f66,
  "Saudi / UAE|Chicken tikka + khubz": f67,
  "Saudi / UAE|Lentil soup + salad + khubz": f68,
  "Saudi / UAE|Dates (5) + laban": f69,
  "Saudi / UAE|Hummus + cucumber": f70,
  "Saudi / UAE|Mixed nuts (small handful)": f71,
  "India|Poha + peanuts": f72,
  "India|Idli sambar (4 pcs)": f73,
  "India|Egg bhurji + toast": f74,
  "India|Rajma chawal": f75,
  "India|Chicken curry + roti": f76,
  "India|Chole + jeera rice": f77,
  "India|Paneer bhurji + roti": f78,
  "India|Dal tadka + sabzi + roti": f79,
  "India|Fish curry + rice (small)": f80,
  "India|Roasted makhana": f81,
  "India|Sprout chaat": f82,
  "India|Masala chai + biscuits (2)": f83,
  "Egypt|Foul medames + baladi bread": f84,
  "Egypt|Ta'ameya sandwich": f85,
  "Egypt|Eggs + gibna + bread": f86,
  "Egypt|Koshari (medium)": f87,
  "Egypt|Grilled chicken + rice": f88,
  "Egypt|Molokhia + chicken + rice": f89,
  "Egypt|Kofta + baladi bread + salad": f90,
  "Egypt|Lentil soup + bread": f91,
  "Egypt|Tuna salad plate": f92,
  "Egypt|Roasted corn": f93,
  "Egypt|Termis (lupini beans)": f94,
  "Egypt|Fruit salad": f95,
  "Morocco|Msemen + honey + mint tea": f96,
  "Morocco|Bissara + bread": f97,
  "Morocco|Eggs + olives + khobz": f98,
  "Morocco|Chicken tagine + bread": f99,
  "Morocco|Couscous + vegetables + chicken": f100,
  "Morocco|Harira + dates + egg": f101,
  "Morocco|Grilled sardines + salad": f102,
  "Morocco|Beef kefta tagine": f103,
  "Morocco|Vegetable tagine + bread": f104,
  "Morocco|Roasted almonds (small)": f105,
  "Morocco|Orange + cinnamon": f106,
  "Morocco|Raib yogurt cup": f107,
};

export const RECIPE_IMAGES: Record<string, string> = {
  "High-Protein Chicken Karahi": f108,
  "Air-Fryer Chapli Kabab": f109,
  "Light Daal Tadka": f110,
  "Ayam Geprek Sambal Bawang": f111,
  "Soto Ayam Bening": f112,
  "Ikan Asam Pedas": f113,
  "Beef Bhuna (Light Oil)": f114,
  "Adana-Style Chicken Kebab": f115,
  "Chicken Shawarma Plate (Home)": f116,
  "Egg Bhurji Masala": f117,
  "Koshari, Protein-Boosted": f118,
  "Chicken Tagine, Preserved Lemon": f119,
  "Chicken Tikka Masala (Light)": f120,
  "Spicy Palak Chicken": f121,
  "Ayam Bakar Madu": f122,
  "Gado-Gado Protein Bowl": f123,
  "Ayam Percik": f124,
  "Tom Yam Ayam": f125,
  "Chicken Rezala (Light)": f126,
  "Shorshe Ilish": f127,
  "Tavuk Sote": f128,
  "Lahmacun (Light)": f129,
  "Chicken Kabsa": f130,
  "Fattoush + Grilled Chicken": f131,
  "Chicken Chettinad": f132,
  "Palak Paneer": f133,
  "Chicken Fattah (Light)": f134,
  "Kofta + Tahini Plate": f135,
  "Harira Soup": f136,
  "Fish Chermoula": f137,
};
