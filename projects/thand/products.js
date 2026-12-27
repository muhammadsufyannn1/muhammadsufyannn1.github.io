/* Thand: every product in the shop.
   lo and hi are the temperatures (in °C) a piece is comfortable between.
   price is in rupees and usd is in US dollars. Set each one yourself: they are not converted.
   Change a name, price or size here and the whole site follows. */
const SHOP = {
  whatsapp: "",            // your number like 923001234567. Empty means WhatsApp asks who to send to.
  /* Delivery price, and how much has to be in the bag before it is free. */
  pakistan: { delivery: 250, freeOver: 5000 },   // rupees
  world: { delivery: 15, freeOver: 150 }         // US dollars
};
const TOPS = ["S", "M", "L", "XL"], WAIST = ["30", "32", "34", "36"], FEET = ["40", "41", "42", "43", "44"];

/* The four outfits in the black band on the home page. */
const LOOKS = [
  { t: 3, name: "January fog", line: "Both hands stay in your pockets. Wool next to the neck, a coat over everything.", ids: ["peacoat", "roll-neck", "dark-jeans", "cap-boots"] },
  { t: 10, name: "Cloudy", line: "Warm enough to walk to the shop. Too cold to stand outside it.", ids: ["oat-coat", "grey-hoodie", "check-trousers", "tan-boots"] },
  { t: 17, name: "Winter sun", line: "One jacket, and you will carry it by two o'clock.", ids: ["denim-jacket", "chambray-shirt", "chinos", "derby-shoes"] },
  { t: 24, name: "Nearly spring", line: "Everyone is still in a jacket out of habit. You don't have to be.", ids: ["sunglasses", "white-tee", "chinos", "canvas-shoes"] }
];

const PRODUCTS = [
  { id: "peacoat", name: "Wool peacoat", price: 12990, usd: 149, type: "Coats and jackets", lo: -2, hi: 8, sizes: TOPS, out: [], colour: "Black",
    text: "A heavy coat with a collar that stands up on its own. Room for a suit jacket underneath.", facts: ["Wool blend, fully lined", "Straight fit, ends at the hip", "Dry clean only"] },
  { id: "leather-jacket", name: "Leather zip jacket", price: 16990, was: 19990, usd: 189, usdWas: 229, type: "Coats and jackets", lo: 4, hi: 14, sizes: TOPS, out: ["S"], colour: "Chestnut brown",
    text: "Soft from the first day and better after a year. Two zip pockets on the chest, two at the waist.", facts: ["Sheep leather, cotton lining", "Regular fit", "Wipe clean, keep out of direct sun"] },
  { id: "cord-jacket", name: "Corduroy trucker jacket", price: 7490, usd: 89, type: "Coats and jackets", lo: 8, hi: 18, sizes: TOPS, out: [], colour: "Tobacco",
    text: "The shape of a denim jacket in thick corduroy. Warmer, and quieter to look at.", facts: ["Cotton corduroy", "Regular fit, ends at the belt", "Wash cold, inside out"] },
  { id: "oat-coat", name: "Loose wool coat", price: 9990, usd: 119, type: "Coats and jackets", lo: 6, hi: 15, sizes: TOPS, out: ["XL"], colour: "Oat",
    text: "Unlined, so it hangs like a shirt. Big enough to go over any hoodie on this page.", facts: ["Open-weave wool and cotton", "Loose fit, mid thigh", "Dry clean only"] },
  { id: "denim-jacket", name: "Fleece-lined denim jacket", price: 5990, usd: 79, type: "Coats and jackets", lo: 5, hi: 18, sizes: TOPS, out: ["S"], colour: "Mid blue",
    text: "Looks like a denim jacket, feels like a blanket. Made for people who ride a 125 to work.", facts: ["Cotton denim, fleece lining", "Regular fit, ends at the belt", "Wash cold, inside out"] },
  { id: "suit", name: "Navy check suit", price: 24990, usd: 279, type: "Tailoring", lo: 8, hi: 24, sizes: ["38", "40", "42", "44"], out: ["44"], colour: "Navy with a fine check",
    text: "From far away it is plain navy. Up close there is a check. Jacket and trousers, sold together.", facts: ["Wool blend, half lined", "Slim fit, two buttons", "Dry clean only"] },
  { id: "grey-waistcoat", name: "Four-button waistcoat", price: 4490, usd: 59, type: "Tailoring", lo: 8, hi: 22, sizes: TOPS, out: [], colour: "Mid grey",
    text: "For a wedding with a dark jacket, or for the office without one.", facts: ["Wool-touch blend, satin back", "Slim fit with a back strap", "Dry clean only"] },
  { id: "roll-neck", name: "Fine roll-neck", price: 4990, usd: 59, type: "Knitwear", lo: -2, hi: 12, sizes: TOPS, out: ["M"], colour: "Charcoal",
    text: "Thin enough for under a coat. You can leave the scarf at home.", facts: ["Merino and cotton", "Close fit", "Hand wash, dry flat"] },
  { id: "snap-vest", name: "Snap-front knit vest", price: 4290, was: 5490, usd: 49, usdWas: 65, type: "Knitwear", lo: 8, hi: 18, sizes: TOPS, out: [], colour: "Charcoal",
    text: "Warm in the middle, free at the arms. Brass snaps and two deep pockets.", facts: ["Heavy cotton knit", "Regular fit", "Wash cold, dry flat"] },
  { id: "stone-hoodie", name: "Heavy hoodie", price: 4790, usd: 55, type: "Knitwear", lo: 6, hi: 16, sizes: TOPS, out: [], colour: "Stone",
    text: "Thick cotton with a hood that holds its shape. No strings to lose in the wash.", facts: ["Brushed cotton fleece", "Loose fit", "Machine wash at 30°"] },
  { id: "grey-hoodie", name: "Grey marl hoodie", price: 4290, usd: 49, type: "Knitwear", lo: 6, hi: 16, sizes: TOPS, out: ["L"], colour: "Light grey marl",
    text: "The one you will reach for on every day off.", facts: ["Brushed cotton fleece", "Loose fit, dropped shoulder", "Machine wash at 30°"] },
  { id: "chambray-shirt", name: "Chambray work shirt", price: 2990, usd: 39, type: "Shirts and tees", lo: 14, hi: 26, sizes: TOPS, out: ["L"], colour: "Washed blue",
    text: "Button-down collar, one pocket, and sleeves that stay rolled up.", facts: ["Slub cotton chambray", "Regular fit", "Machine wash at 30°"] },
  { id: "sand-tee", name: "Plain heavy tee", price: 1690, usd: 19, type: "Shirts and tees", lo: 18, hi: 26, sizes: TOPS, out: [], colour: "Sand",
    text: "No logo and no slogan. The collar stays flat.", facts: ["100% cotton jersey", "Regular fit", "Machine wash at 30°"] },
  { id: "white-tee", name: "Everyday white tee", price: 1490, usd: 17, type: "Shirts and tees", lo: 18, hi: 26, sizes: TOPS, out: [], colour: "White",
    text: "The layer under all the other layers. Buy two.", facts: ["100% cotton jersey", "Straight fit", "Machine wash at 30°"] },
  { id: "dark-jeans", name: "Dark rinse jeans", price: 4490, usd: 55, type: "Trousers", lo: -2, hi: 20, sizes: WAIST, out: [], colour: "Dark indigo",
    text: "Straight, dark and stiff for the first week. After that they are yours.", facts: ["Cotton with 1% stretch", "Straight fit, mid rise", "Wash cold, inside out"] },
  { id: "chinos", name: "Cuffed chinos", price: 3490, usd: 45, type: "Trousers", lo: 12, hi: 26, sizes: WAIST, out: ["36"], colour: "Khaki",
    text: "Chinos at the waist, cuffed at the ankle. Nobody at work will notice.", facts: ["Stretch cotton twill", "Tapered fit with ribbed cuffs", "Machine wash at 30°"] },
  { id: "check-trousers", name: "Micro-check trousers", price: 3790, usd: 49, type: "Trousers", lo: -2, hi: 14, sizes: WAIST, out: ["30"], colour: "Grey check",
    text: "Grey from far away. Up close there is a check, and a line of red stitching at the pocket.", facts: ["Wool-touch blend", "Tapered fit", "Dry clean, or wash cold"] },
  { id: "cap-boots", name: "Cap-toe boots", price: 11990, usd: 139, type: "Shoes", lo: -2, hi: 14, sizes: FEET, out: ["40"], colour: "Russet",
    text: "Stitched across the toe and laced to the ankle. They can be resoled, so they are not a one-winter boot.", facts: ["Full leather, rubber sole", "True to size", "Polish once a month"] },
  { id: "tan-boots", name: "Lace-up ankle boots", price: 8990, usd: 109, type: "Shoes", lo: -2, hi: 16, sizes: FEET, out: ["44"], colour: "Tan",
    text: "Lighter than they look, with a ridged sole for wet streets.", facts: ["Leather upper, rubber sole", "True to size", "Polish once a month"] },
  { id: "derby-shoes", name: "Brown derby shoes", price: 7990, was: 9490, usd: 95, usdWas: 115, type: "Shoes", lo: 6, hi: 26, sizes: FEET, out: [], colour: "Burnished brown",
    text: "Darker at the sides and lighter at the toe. Good with the navy suit, and with jeans too.", facts: ["Leather upper and lining", "Order half a size down", "Brush, then polish"] },
  { id: "canvas-shoes", name: "Canvas lace-ups", price: 3290, usd: 39, type: "Shoes", lo: 15, hi: 26, sizes: FEET, out: ["43"], colour: "Navy with rust laces",
    text: "For the warm end of winter. The laces are half the point.", facts: ["Cotton canvas, rubber sole", "True to size", "Wipe with a damp cloth"] },
  { id: "belt", name: "Wide leather belt", price: 1890, usd: 25, type: "Extras", lo: -2, hi: 26, sizes: ["32", "34", "36", "38"], out: [], colour: "Brown",
    text: "One thick strap and a buckle that won't bend.", facts: ["Full leather, 4 cm wide", "Order your trouser size", "Wipe with a dry cloth"] },
  { id: "watch", name: "Black dial watch", price: 5490, usd: 69, type: "Extras", lo: -2, hi: 26, sizes: ["One size"], out: [], colour: "Black", one: true,
    text: "Three hands and no numbers. You learn to read it in a day.", facts: ["Steel case, fabric strap", "40 mm across, 8 mm thick", "Safe in rain, not for swimming"] },
  { id: "sunglasses", name: "Round sunglasses", price: 1690, usd: 19, type: "Extras", lo: 14, hi: 26, sizes: ["One size"], out: [], colour: "Black",
    text: "For low winter sun on the GT Road. Comes with the tan case.", facts: ["Dark tinted lenses", "Metal bridge and hinges", "Tan case included"] }
];
