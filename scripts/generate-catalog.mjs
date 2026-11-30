// Generates backend/src/main/resources/seed/catalog.json - 60 water-purifier products in 6 categories.
// Run: node scripts/generate-catalog.mjs
// imageUrl starts empty; scripts/generate-product-images.mjs fills it with Cloudinary URLs.
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'backend/src/main/resources/seed/catalog.json');
// productId -> Cloudinary URL, written by scripts/generate-product-images.mjs
const imagesFile = join(root, 'scripts/product-images.json');
const images = existsSync(imagesFile) ? JSON.parse(readFileSync(imagesFile, 'utf8')) : {};

const categories = [
  { id: 'ro-purifiers', name: 'RO Purifiers', description: 'Reverse osmosis purifiers for hard & borewell water', sortOrder: 1 },
  { id: 'uv-uf-purifiers', name: 'UV & UF Purifiers', description: 'Chemical-free purifiers for municipal water', sortOrder: 2 },
  { id: 'water-dispensers', name: 'Dispensers', description: 'Hot, cold & normal water dispensers', sortOrder: 3 },
  { id: 'pumps', name: 'Pumps', description: 'Booster, RO and pressure pumps', sortOrder: 4 },
  { id: 'filters', name: 'Filters', description: 'Membranes, cartridges & filter kits', sortOrder: 5 },
  { id: 'spares', name: 'Spares', description: 'Valves, adapters, taps & fittings', sortOrder: 6 },
];

// Studio-photo prompt per product. scripts/generate-product-images.mjs turns it into a real image
// (Hugging Face FLUX) and uploads it to Cloudinary, then writes imageUrl back into this catalog.
const prompt = (subject) =>
  `professional ecommerce product photo of ${subject}, centered, isolated on pure white background, soft studio lighting, photorealistic, sharp focus, no text, no watermark`;

const round99 = (n) => Math.max(99, Math.round(n / 100) * 100 - 1);

// [id, name, category, retailPrice, stock, dealerMinQty, short, subject-for-image, specs, features, tags]
const P = [
  // ---------------- RO purifiers (14)
  ['WP001', 'AquaNova Pro RO+UV+UF 8L', 'ro-purifiers', 14999, 25, 5, '7-stage RO+UV+UF purifier with mineral guard', 'a sleek black wall-mounted RO water purifier with transparent 8 litre tank window and chrome tap', { Technology: 'RO + UV + UF + TDS control', Capacity: '8 L', 'Purification rate': '15 L/hr', 'Max input TDS': '2000 ppm', Installation: 'Wall / counter' }, ['7-stage purification', 'Mineral guard retains calcium & magnesium', 'UV in tank keeps stored water pure', 'Smart LED filter-life indicator'], ['bestseller', 'ro', 'uv']],
  ['WP002', 'AquaNova Crystal RO 7L', 'ro-purifiers', 9999, 40, 5, 'Compact RO purifier for small families', 'a compact white and blue RO water purifier with 7 litre transparent tank', { Technology: 'RO + TDS control', Capacity: '7 L', 'Purification rate': '12 L/hr', 'Max input TDS': '1500 ppm', Installation: 'Wall mounted' }, ['Transparent tank', 'Saves up to 50% water', 'Food-grade ABS body'], ['ro', 'budget']],
  ['WP003', 'AquaNova Alkaline RO 9L', 'ro-purifiers', 18499, 18, 4, 'RO+UV with alkaline & copper boost', 'a premium silver and black RO water purifier with copper accent panel and digital display', { Technology: 'RO + UV + Alkaline + Copper', Capacity: '9 L', 'Purification rate': '18 L/hr', 'pH boost': 'Up to 8.5', Installation: 'Wall / counter' }, ['Alkaline pH 8+ water', 'Copper infusion', 'Digital TDS display', 'Auto flush'], ['premium', 'alkaline']],
  ['WP004', 'AquaNova Smart IoT RO 10L', 'ro-purifiers', 22999, 12, 3, 'Wi-Fi purifier with app alerts', 'a modern matte grey smart RO water purifier with touch display panel and blue LED ring', { Technology: 'RO + UV-LED + UF', Capacity: '10 L', Connectivity: 'Wi-Fi + app', 'Purification rate': '20 L/hr' }, ['Filter life on your phone', 'Real-time TDS monitoring', 'Voice assistant support'], ['smart', 'premium']],
  ['WP005', 'PureFlow Classic RO 8L', 'ro-purifiers', 8499, 60, 6, 'Reliable everyday RO purifier', 'a white classic RO water purifier with blue front panel and 8 litre tank', { Technology: 'RO', Capacity: '8 L', 'Purification rate': '12 L/hr', 'Max input TDS': '1200 ppm' }, ['Pre-sediment filter', 'Auto shut-off', 'Low maintenance'], ['budget', 'ro']],
  ['WP006', 'PureFlow Under-Sink RO', 'ro-purifiers', 16999, 15, 3, 'Hidden under-sink RO with designer faucet', 'an under-sink RO water purification system with three filter canisters, pressure tank and a chrome kitchen faucet', { Technology: 'RO + UV', Capacity: '11 L tank', Faucet: 'Stainless steel', 'Purification rate': '25 L/hr' }, ['Frees counter space', 'Designer gooseneck faucet', 'High flow'], ['under-sink']],
  ['WP007', 'HydroMax Commercial RO 25 LPH', 'ro-purifiers', 28999, 8, 2, 'High-capacity RO for offices & shops', 'a commercial stainless steel RO water purifier with large 25 litre storage tank', { Technology: 'RO + UV', Capacity: '25 L', 'Purification rate': '25 L/hr', Body: 'Stainless steel' }, ['Ideal for 20-40 people', 'SS 304 body', 'Twin taps'], ['commercial']],
  ['WP008', 'HydroMax Industrial RO 100 LPH', 'ro-purifiers', 64999, 4, 1, 'Industrial RO plant for schools & factories', 'an industrial RO water treatment plant on a steel frame with blue membrane housings and pressure gauges', { Technology: 'RO', Output: '100 L/hr', Frame: 'Powder-coated MS', Membranes: '2 x 4040' }, ['Skid-mounted', 'Pressure gauges', 'Auto flushing'], ['commercial', 'industrial']],
  ['WP009', 'AquaNova Copper RO 8L', 'ro-purifiers', 13499, 22, 5, 'RO with copper vessel goodness', 'a white and copper coloured RO water purifier with glossy front and 8 litre tank', { Technology: 'RO + UV + Copper', Capacity: '8 L', 'Purification rate': '15 L/hr' }, ['Copper-infused water', 'UV disinfection', 'Water level indicator'], ['copper']],
  ['WP010', 'AquaNova Hot & Ambient RO', 'ro-purifiers', 24999, 10, 3, 'RO purifier that also dispenses hot water', 'a tall white RO water purifier with two taps for hot and normal water and a touch panel', { Technology: 'RO + UV', Capacity: '6 L', 'Hot water': '45/60/80°C' }, ['Instant hot water for tea', 'Child lock', 'Energy saving'], ['premium', 'hot']],
  ['WP011', 'PureFlow Zero-Waste RO', 'ro-purifiers', 17999, 14, 3, 'Recovers up to 70% water', 'a modern white RO water purifier with green leaf accent and slim design', { Technology: 'RO + UV + UF', Recovery: 'Up to 70%', Capacity: '8 L' }, ['Eco recovery mode', 'Less reject water', 'Silent pump'], ['eco']],
  ['WP012', 'AquaNova Mini RO 5L', 'ro-purifiers', 7499, 45, 6, 'Space-saving RO for bachelors & couples', 'a small compact white RO water purifier with 5 litre tank and blue tap', { Technology: 'RO', Capacity: '5 L', 'Purification rate': '10 L/hr' }, ['Compact footprint', 'Easy DIY filter change'], ['budget', 'compact']],
  ['WP013', 'AquaNova Elite Glass RO 9L', 'ro-purifiers', 19999, 9, 3, 'Tempered-glass front, premium RO', 'a luxury RO water purifier with black tempered glass front panel and ambient light', { Technology: 'RO + UV + UF + Mineral', Capacity: '9 L', Panel: 'Tempered glass' }, ['Premium glass finish', 'UV-LED tank', 'Smart alerts'], ['premium']],
  ['WP014', 'HydroMax Borewell RO 12L', 'ro-purifiers', 15999, 16, 4, 'Built for very hard borewell water', 'a rugged white and dark blue RO water purifier with 12 litre tank', { Technology: 'RO + UV + Anti-scalant', Capacity: '12 L', 'Max input TDS': '3000 ppm' }, ['Handles TDS up to 3000', 'Anti-scalant cartridge', 'Large tank'], ['ro', 'borewell']],

  // ---------------- UV / UF (8)
  ['WP015', 'AquaNova UV+UF 7L', 'uv-uf-purifiers', 7999, 30, 6, 'Chemical-free purifier for municipal water', 'a white UV water purifier with blue lid and transparent 7 litre tank', { Technology: 'UV + UF', Capacity: '7 L', 'Recommended TDS': 'Below 300 ppm' }, ['No water wastage', 'Kills 99.99% germs'], ['uv']],
  ['WP016', 'PureFlow Gravity UF 20L', 'uv-uf-purifiers', 2499, 70, 10, 'No electricity needed', 'a gravity based water purifier with two stacked transparent 20 litre containers and a tap', { Technology: 'UF (gravity)', Capacity: '20 L', Electricity: 'Not required' }, ['Works without power', 'Removes bacteria & cysts'], ['budget', 'gravity']],
  ['WP017', 'AquaNova UV Inline Purifier', 'uv-uf-purifiers', 5499, 35, 6, 'Inline UV for direct-flow taps', 'an inline UV water sterilizer with stainless steel chamber and small power adapter', { Technology: 'UV', Flow: '1 GPM', Chamber: 'SS 304' }, ['Direct flow', 'Lamp life indicator'], ['uv']],
  ['WP018', 'PureFlow UV Table-Top', 'uv-uf-purifiers', 6499, 28, 6, 'Counter-top UV purifier', 'a compact white table-top UV water purifier with blue accents and tap', { Technology: 'UV + Carbon', Capacity: '6 L' }, ['Counter-top design', 'Activated carbon taste filter'], ['uv']],
  ['WP019', 'HydroMax Whole-House UF', 'uv-uf-purifiers', 12999, 10, 3, 'Filters water for the entire home', 'a whole house water filter system with a tall blue filter vessel and valves', { Technology: 'UF hollow fibre', Flow: '1500 L/hr', Inlet: '1 inch' }, ['Protects geysers & taps', 'Backwash cleaning'], ['whole-house']],
  ['WP020', 'AquaNova UV-LED Bottle', 'uv-uf-purifiers', 1999, 80, 12, 'Self-cleaning UV-LED smart bottle', 'a stainless steel insulated water bottle with a UV-LED cap glowing blue', { Technology: 'UV-C LED', Capacity: '500 ml', Body: 'Double-wall steel' }, ['Purifies in 60 seconds', 'USB-C charging'], ['portable']],
  ['WP021', 'PureFlow Gravity Steel 18L', 'uv-uf-purifiers', 3499, 40, 8, 'Stainless steel gravity purifier', 'a stainless steel gravity water purifier with two stacked chambers and chrome tap', { Technology: 'Ceramic + Carbon', Capacity: '18 L', Body: 'Stainless steel' }, ['Rust-proof steel body', 'Washable ceramic candle'], ['gravity']],
  ['WP022', 'AquaNova Faucet Filter', 'uv-uf-purifiers', 1499, 90, 12, 'Clip-on tap water filter', 'a white faucet-mounted water filter attached to a chrome kitchen tap', { Technology: 'Carbon block', Life: '900 L' }, ['Fits most taps', '2 spray modes'], ['budget']],

  // ---------------- Dispensers (8)
  ['WD001', 'AquaNova Hot & Cold Floor Dispenser', 'water-dispensers', 11999, 20, 4, 'Floor-standing hot, cold & normal', 'a floor standing white water dispenser with blue and red taps and a 20 litre water bottle on top', { Taps: 'Hot / Cold / Normal', Cooling: 'Compressor', 'Bottle size': '20 L' }, ['Child safety lock', 'Storage cabinet'], ['dispenser']],
  ['WD002', 'AquaNova Table-Top Dispenser', 'water-dispensers', 6499, 30, 6, 'Compact hot & cold dispenser', 'a compact table top white water dispenser with two taps', { Taps: 'Hot / Cold', Cooling: 'Electronic' }, ['Space saving', 'Removable drip tray'], ['dispenser', 'compact']],
  ['WD003', 'PureFlow Bottom-Load Dispenser', 'water-dispensers', 15999, 12, 3, 'No lifting heavy bottles', 'a modern black stainless steel bottom loading water dispenser with three taps', { Taps: 'Hot / Cold / Normal', Loading: 'Bottom load', Cooling: 'Compressor' }, ['Bottom loading', 'Empty bottle alert', 'Night light'], ['premium', 'dispenser']],
  ['WD004', 'HydroMax Office Dispenser with RO', 'water-dispensers', 26999, 7, 2, 'Bottle-free dispenser with built-in RO', 'a tall stainless steel office water dispenser with built-in purifier and three taps', { Technology: 'RO + UV', Taps: '3', Capacity: '15 L' }, ['No bottles needed', 'Hot, cold & ambient'], ['commercial', 'dispenser']],
  ['WD005', 'AquaNova Water Cooler 80L', 'water-dispensers', 32999, 5, 2, 'Stainless steel water cooler for offices', 'a large stainless steel commercial water cooler with two push taps', { Capacity: '80 L', Cooling: '40 L/hr', Body: 'SS 304' }, ['Fast cooling', 'Food-grade tank'], ['commercial']],
  ['WD006', 'PureFlow Mini Dispenser', 'water-dispensers', 2999, 50, 8, 'Normal-water dispenser for bottles', 'a small white plastic water dispenser stand with a single tap', { Taps: 'Normal', Material: 'ABS' }, ['Fits 20 L jars', 'Easy to clean'], ['budget']],
  ['WD007', 'AquaNova Electric Jar Pump', 'water-dispensers', 799, 120, 20, 'Rechargeable pump for 20L jars', 'a white rechargeable electric water pump dispenser on top of a large water jar', { Battery: '1200 mAh', Charging: 'USB' }, ['One-touch dispensing', '40 jars per charge'], ['budget', 'accessory']],
  ['WD008', 'AquaNova Smart Touch Dispenser', 'water-dispensers', 18999, 9, 3, 'Touch-screen instant hot dispenser', 'a sleek white smart water dispenser with touch screen and temperature presets', { Temperatures: '6 presets', Heating: 'Instant 3 s' }, ['Tea, coffee & baby-milk presets', 'Energy efficient'], ['smart', 'dispenser']],

  // ---------------- Pumps (8)
  ['PM001', 'AquaNova RO Booster Pump 100 GPD', 'pumps', 1899, 80, 10, 'Diaphragm booster pump for RO', 'a black diaphragm RO booster pump with white housing and blue fittings', { Capacity: '100 GPD', Voltage: '24 V DC', Pressure: '80 psi' }, ['Silent operation', 'Long life motor'], ['ro-pump']],
  ['PM002', 'AquaNova RO Booster Pump 75 GPD', 'pumps', 1599, 90, 10, 'Standard RO pump', 'a compact RO booster pump with grey body', { Capacity: '75 GPD', Voltage: '24 V DC' }, ['Fits most domestic RO'], ['ro-pump']],
  ['PM003', 'HydroMax Pressure Booster Pump 0.5HP', 'pumps', 7499, 20, 4, 'Household water pressure booster', 'a blue automatic water pressure booster pump with pressure tank', { Power: '0.5 HP', 'Max head': '30 m', Type: 'Automatic' }, ['Auto on/off', 'Copper winding'], ['booster']],
  ['PM004', 'HydroMax Self-Priming Pump 1HP', 'pumps', 5999, 25, 4, 'Self-priming monoblock pump', 'a blue self priming monoblock water pump with metal body', { Power: '1 HP', 'Max head': '35 m' }, ['Thermal overload protection'], ['monoblock']],
  ['PM005', 'AquaNova Commercial RO Pump 400 GPD', 'pumps', 4499, 30, 4, 'High-output RO pump', 'a large heavy-duty RO booster pump with black motor', { Capacity: '400 GPD', Voltage: '24 V DC' }, ['For 25-50 LPH plants'], ['ro-pump', 'commercial']],
  ['PM006', 'HydroMax Submersible Pump 1HP', 'pumps', 9999, 12, 2, 'Borewell submersible pump', 'a long stainless steel submersible borewell water pump', { Power: '1 HP', Stages: '10', Outlet: '1.25 inch' }, ['Stainless steel body', 'High efficiency'], ['submersible']],
  ['PM007', 'AquaNova Pressure Pump 24V Kit', 'pumps', 2399, 45, 6, 'Pump + SMPS + fittings kit', 'an RO booster pump kit with power adapter and blue connector pipes laid out neatly', { Includes: 'Pump, 24V SMPS, fittings' }, ['Ready-to-install kit'], ['kit']],
  ['PM008', 'HydroMax Inline Shower Booster', 'pumps', 3999, 22, 4, 'Booster for low shower pressure', 'a compact silver inline shower water booster pump', { Power: '120 W', Flow: '20 L/min' }, ['Flow-sensor auto start', 'Quiet'], ['booster']],

  // ---------------- Filters (12)
  ['FL001', 'RO Membrane 80 GPD', 'filters', 1299, 150, 20, 'High-rejection RO membrane', 'a white cylindrical RO membrane filter cartridge with blue end caps', { Capacity: '80 GPD', Rejection: '96%+' }, ['Fits standard housings'], ['membrane']],
  ['FL002', 'RO Membrane 100 GPD', 'filters', 1599, 120, 20, 'High-flow RO membrane', 'a white RO membrane cartridge in clear packaging', { Capacity: '100 GPD', Rejection: '97%' }, ['Higher output'], ['membrane']],
  ['FL003', 'Sediment Filter Cartridge 10"', 'filters', 249, 300, 50, 'Spun 5 micron pre-filter', 'a white spun polypropylene sediment water filter cartridge 10 inch', { Size: '10 inch', Rating: '5 micron' }, ['Removes mud & rust'], ['pre-filter']],
  ['FL004', 'Carbon Block Filter 10"', 'filters', 399, 250, 40, 'Removes chlorine & odour', 'a black carbon block water filter cartridge with white end caps', { Size: '10 inch', Media: 'Activated carbon' }, ['Better taste & smell'], ['carbon']],
  ['FL005', 'Inline Post-Carbon Filter', 'filters', 299, 260, 40, 'Taste polishing post filter', 'a white inline post carbon water filter with push fit connectors', { Type: 'Inline T33' }, ['Final taste polishing'], ['carbon']],
  ['FL006', 'Mineral Cartridge', 'filters', 449, 180, 30, 'Adds essential minerals', 'a white inline mineral water filter cartridge with green label band', { Adds: 'Ca, Mg, K' }, ['Balances taste after RO'], ['mineral']],
  ['FL007', 'Alkaline Cartridge', 'filters', 549, 160, 30, 'Raises pH to 8+', 'a transparent inline alkaline water filter cartridge showing white mineral balls', { 'pH boost': '7.5 - 8.5' }, ['Alkaline water'], ['alkaline']],
  ['FL008', 'Copper Cartridge', 'filters', 599, 140, 30, 'Copper-infused filter', 'an inline water filter cartridge with copper coloured band', { Infusion: 'Copper' }, ['Ayurvedic copper benefits'], ['copper']],
  ['FL009', 'UF Membrane Cartridge', 'filters', 699, 130, 25, 'Hollow-fibre UF cartridge', 'a white UF hollow fibre membrane water cartridge', { Pore: '0.01 micron' }, ['Removes bacteria & cysts'], ['uf']],
  ['FL010', 'Complete RO Service Kit', 'filters', 1999, 90, 15, 'Yearly service kit - 5 filters', 'a complete RO water purifier service kit with membrane and four filter cartridges arranged on white surface', { Includes: 'Membrane, sediment, carbon, post-carbon, mineral' }, ['Everything for annual service'], ['kit', 'bestseller']],
  ['FL011', 'Pre-Filter Housing 10" Set', 'filters', 899, 110, 15, 'Transparent housing with spanner', 'a transparent 10 inch water filter housing with blue cap and a spanner', { Size: '10 inch', Includes: 'Housing, spanner, bracket' }, ['See dirt build-up'], ['housing']],
  ['FL012', 'Gravity Purifier Candle', 'filters', 349, 200, 30, 'Replacement ceramic candle', 'a white ceramic water filter candle for gravity purifier', { Type: 'Ceramic + carbon' }, ['Washable & reusable'], ['gravity']],

  // ---------------- Spares (10)
  ['SP001', 'SMPS Adapter 24V 2.5A', 'spares', 649, 200, 30, 'Power supply for RO pumps', 'a black SMPS power adapter 24V with cable', { Output: '24 V / 2.5 A' }, ['Short-circuit protection'], ['electrical']],
  ['SP002', 'Solenoid Valve 24V', 'spares', 349, 220, 40, 'Inlet solenoid valve', 'a white RO solenoid valve with blue push fit connectors and wires', { Voltage: '24 V DC' }, ['Stops water when tank is full'], ['valve']],
  ['SP003', 'Float Valve Assembly', 'spares', 199, 240, 40, 'Tank float valve', 'a white plastic float valve assembly for water purifier tank', { Fit: 'Universal' }, ['Prevents overflow'], ['valve']],
  ['SP004', 'Swan-Neck Purifier Tap', 'spares', 299, 180, 30, 'Replacement tap', 'a white plastic swan neck water purifier tap', { Material: 'Food-grade ABS' }, ['Easy click fit'], ['tap']],
  ['SP005', 'Stainless Steel Faucet', 'spares', 899, 100, 15, 'Chrome RO faucet', 'a chrome stainless steel kitchen RO water faucet', { Material: 'SS 304' }, ['Designer finish'], ['tap']],
  ['SP006', 'UV Lamp 11W', 'spares', 499, 150, 25, 'Replacement UV lamp', 'a slim UV lamp tube 11 watt with connector', { Power: '11 W', Life: '8000 hrs' }, ['Germicidal UV-C'], ['uv']],
  ['SP007', 'RO Pipe 1/4" - 10 m', 'spares', 249, 300, 50, 'Food-grade tubing', 'a coil of white quarter inch RO water pipe', { Size: '1/4 inch', Length: '10 m' }, ['Food-grade'], ['fitting']],
  ['SP008', 'Push-Fit Connector Set (20 pcs)', 'spares', 399, 160, 25, 'Elbows, tees & straights', 'a set of blue and white RO push fit pipe connectors laid out neatly', { Pieces: '20' }, ['Tool-free fitting'], ['fitting']],
  ['SP009', 'Auto Flush Valve', 'spares', 449, 140, 25, 'Automatic membrane flush', 'a white auto flush valve for RO purifier with electronic module', { Voltage: '24 V' }, ['Extends membrane life'], ['valve']],
  ['SP010', 'TDS Meter Digital', 'spares', 399, 260, 40, 'Pocket TDS tester', 'a digital pen style TDS water tester meter with LCD display', { Range: '0-9990 ppm', Accuracy: '±2%' }, ['Check your water instantly'], ['tool', 'bestseller']],
];

const products = P.map(([productId, name, category, retailPrice, stock, dealerMinQty, shortDescription, subject, specs, features, tags], i) => {
  const mrp = round99(retailPrice * 1.28);
  let dealerPrice = round99(retailPrice * 0.78);
  if (dealerPrice >= retailPrice) dealerPrice = Math.round(retailPrice * 0.78);
  const isMachine = ['ro-purifiers', 'uv-uf-purifiers', 'water-dispensers', 'pumps'].includes(category);
  const rating = Math.round((4.0 + ((i * 37) % 9) / 10) * 10) / 10;
  return {
    productId,
    name,
    category,
    brand: name.split(' ')[0] === 'RO' || !/^(AquaNova|PureFlow|HydroMax)/.test(name) ? 'AquaNova' : name.split(' ')[0],
    shortDescription,
    description: `${name} - ${shortDescription.toLowerCase()}. ${features.join('. ')}. Backed by AquaNova service network with doorstep installation and genuine spares.`,
    features,
    specs,
    mrp,
    retailPrice,
    dealerPrice,
    dealerMinQty,
    stock,
    imageUrl: images[productId] ?? null,
    imagePrompt: prompt(subject),
    images: [],
    rating,
    reviewCount: 40 + ((i * 53) % 900),
    warrantyMonths: isMachine ? 12 : 6,
    tags,
  };
});

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ categories, products }, null, 2));
console.log(`Wrote ${products.length} products in ${categories.length} categories -> ${out}`);
