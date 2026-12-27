/* Thand: every product in the shop.
   lo and hi are the temperatures (in °C) a piece is comfortable between.
   Change a name, price or size here and the whole site follows. */
const SHOP = {
  whatsapp: "",            // your number like 923001234567. Empty means WhatsApp asks who to send to.
  delivery: 250,
  freeOver: 5000
};
const CLOTHES = ["S", "M", "L", "XL"], WAIST = ["28", "30", "32", "34", "36"], MENS = ["40", "41", "42", "43", "44"], LADIES = ["36", "37", "38", "39", "40"];
const PRODUCTS = [
  { id: "shawl", name: "Potohar shawl", price: 4490, who: ["women", "men"], type: "Jackets", layer: "outer", lo: -2, hi: 4, sizes: ["One size"], out: [], colour: "Brown, cream and black stripe",
    text: "A heavy woven shawl, two metres long. Big enough to share, though nobody ever does.", facts: ["Wool and acrylic, 70/30", "200 × 95 cm with a raw fringe", "Dry clean, or air it in the sun"] },
  { id: "trench", name: "Rust trench coat", price: 9990, was: 12990, who: ["women"], type: "Jackets", layer: "outer", lo: 5, hi: 12, sizes: CLOTHES, out: ["XL"], colour: "Rust",
    text: "Mid-weight, belted, with proper shoulder tabs. The colour does most of the work.", facts: ["Brushed cotton twill, lined", "Falls below the knee", "Dry clean only"] },
  { id: "denim-jacket", name: "Fleece-lined denim jacket", price: 5990, who: ["men"], type: "Jackets", layer: "outer", lo: 5, hi: 18, sizes: CLOTHES, out: ["S"], colour: "Mid blue",
    text: "Looks like a denim jacket. Feels like a blanket. Made for people who ride a 125 to work.", facts: ["Cotton denim, fleece lining", "Regular fit, ends at the belt", "Wash cold, inside out"] },
  { id: "field-jacket", name: "Four-pocket field jacket", price: 7490, who: ["women"], type: "Jackets", layer: "outer", lo: 13, hi: 18, sizes: CLOTHES, out: [], colour: "Olive",
    text: "Four pockets, and all of them open. Phone, keys, chapstick, and one spare.", facts: ["Washed cotton canvas", "Relaxed fit with a drawcord waist", "Wash cold, dry flat"] },
  { id: "rib-jumper", name: "Fisherman rib jumper", price: 5290, who: ["women"], type: "Knitwear", layer: "top", lo: -2, hi: 8, sizes: CLOTHES, out: ["M"], colour: "Oat",
    text: "The thickest thing we knit. Wear it alone at home, or under the shawl everywhere else.", facts: ["Chunky wool blend", "Loose fit, long sleeves", "Hand wash, never hang"] },
  { id: "grey-jumper", name: "V-neck jumper", price: 4490, who: ["men"], type: "Knitwear", layer: "top", lo: -2, hi: 9, sizes: CLOTHES, out: [], colour: "Grey marl",
    text: "Leaves room for a collar and a tie. Smart enough for the office, warm enough for the walk there.", facts: ["Soft lambswool blend", "Regular fit", "Hand wash, dry flat"] },
  { id: "camel-cardigan", name: "Pocket cardigan", price: 4790, who: ["women"], type: "Knitwear", layer: "top", lo: 9, hi: 13, sizes: CLOTHES, out: ["S"], colour: "Camel",
    text: "Long, open and soft, with two pockets for cold hands.", facts: ["Cotton and wool", "Relaxed fit, hip length", "Hand wash, dry flat"] },
  { id: "marl-cardigan", name: "Marl cardigan", price: 4990, was: 5990, who: ["women"], type: "Knitwear", layer: "top", lo: 14, hi: 18, sizes: CLOTHES, out: [], colour: "Black and white",
    text: "An open knit with half sleeves, for the weeks when it can't decide.", facts: ["Cotton knit", "Open front, wide sleeves", "Wash cold in a bag"] },
  { id: "sweatshirt", name: "Plain sweatshirt", price: 2990, who: ["men"], type: "Tops", layer: "top", lo: 10, hi: 15, sizes: CLOTHES, out: [], colour: "Chalk",
    text: "No logo, no slogan. A wide neck and a soft inside.", facts: ["Brushed cotton jersey", "Regular fit", "Machine wash at 30°"] },
  { id: "chambray-shirt", name: "Chambray work shirt", price: 2990, who: ["men"], type: "Tops", layer: "top", lo: 16, hi: 26, sizes: CLOTHES, out: ["L"], colour: "Washed blue",
    text: "Button-down collar and one pocket. Sleeves that stay rolled up.", facts: ["Slub cotton chambray", "Regular fit", "Machine wash at 30°"] },
  { id: "slub-tee", name: "Slub tee", price: 1490, who: ["women"], type: "Tops", layer: "top", lo: 23, hi: 26, sizes: CLOTHES, out: [], colour: "White", one: true,
    text: "The layer under all the other layers.", facts: ["100% slub cotton", "Straight fit with a curved hem", "Machine wash at 30°"] },
  { id: "ruffle-top", name: "Ruffle top", price: 2790, was: 3490, who: ["women"], type: "Tops", layer: "top", lo: 19, hi: 22, sizes: CLOTHES, out: ["XL"], colour: "Blush",
    text: "One big ruffle, off centre. Goes under the trench until spring turns up.", facts: ["Light crepe", "Easy fit", "Hand wash, cool iron"] },
  { id: "check-trousers", name: "Micro-check trousers", price: 3790, who: ["men"], type: "Bottoms", layer: "bottom", lo: -2, hi: 11, sizes: WAIST, out: ["28"], colour: "Grey check",
    text: "Grey from far away. Up close there's a check, and a line of red stitching at the pocket.", facts: ["Wool-touch blend", "Tapered fit", "Dry clean, or wash cold"] },
  { id: "indigo-jeans", name: "Slim indigo jeans", price: 3990, who: ["women"], type: "Bottoms", layer: "bottom", lo: -2, hi: 12, sizes: WAIST, out: [], colour: "Dark indigo",
    text: "Dark, slim and long enough to turn up. The denim is thick, so give it a week.", facts: ["Cotton with 2% stretch", "Slim fit, mid rise", "Wash cold, inside out"] },
  { id: "joggers", name: "Cuffed chinos", price: 3490, who: ["men"], type: "Bottoms", layer: "bottom", lo: 12, hi: 26, sizes: WAIST, out: ["36"], colour: "Khaki",
    text: "Chino at the waist, cuffed at the ankle. Nobody at work will notice.", facts: ["Stretch cotton twill", "Tapered fit with ribbed cuffs", "Machine wash at 30°"] },
  { id: "light-jeans", name: "Light wash jeans", price: 3990, who: ["women"], type: "Bottoms", layer: "bottom", lo: 13, hi: 18, sizes: WAIST, out: ["30"], colour: "Light blue",
    text: "Straight leg, soft from the first day.", facts: ["100% cotton denim", "Straight fit, high rise", "Wash cold, inside out"] },
  { id: "ripped-jeans", name: "Torn boyfriend jeans", price: 3490, was: 4290, who: ["women"], type: "Bottoms", layer: "bottom", lo: 19, hi: 26, sizes: WAIST, out: [], colour: "Mid blue",
    text: "Already torn, so you can't ruin them. Best worn with the hem rolled twice.", facts: ["100% cotton denim", "Loose fit, turned-up hem", "Wash cold, inside out"] },
  { id: "lace-boots", name: "Lace-up boots", price: 8990, who: ["men"], type: "Shoes", layer: "feet", lo: -2, hi: 14, sizes: MENS, out: ["44"], colour: "Tan",
    text: "Tan leather that goes darker every winter. The sole is ridged for wet streets.", facts: ["Leather upper, rubber sole", "True to size", "Polish once a month"] },
  { id: "chelsea-boots", name: "Pull-on ankle boots", price: 7990, who: ["women"], type: "Shoes", layer: "feet", lo: -2, hi: 26, sizes: LADIES, out: ["36"], colour: "Brown",
    text: "No laces, no zip. Pull them on and leave.", facts: ["Oiled leather, stacked heel", "True to size", "Brush, then polish"] },
  { id: "deck-shoes", name: "Suede deck shoes", price: 5490, who: ["men"], type: "Shoes", layer: "feet", lo: 15, hi: 26, sizes: MENS, out: [], colour: "Sand",
    text: "For the warm end of winter. They look better once they've been worn in.", facts: ["Suede upper, crepe sole", "Order half a size down", "Brush when dry"] },
  { id: "belt", name: "Wide leather belt", price: 1890, who: ["men"], type: "Extras", layer: "extra", lo: -2, hi: 26, sizes: ["32", "34", "36", "38"], out: [], colour: "Brown",
    text: "One thick strap and a buckle that won't bend.", facts: ["Full leather, 4 cm wide", "Order your trouser size", "Wipe with a dry cloth"] },
  { id: "sunglasses", name: "Round sunglasses", price: 1690, who: ["men", "women"], type: "Extras", layer: "outer", lo: 19, hi: 26, sizes: ["One size"], out: [], colour: "Black",
    text: "For low winter sun on the GT Road. Comes with the tan case.", facts: ["Dark tinted lenses", "Metal bridge and hinges", "Tan case included"] }
];
