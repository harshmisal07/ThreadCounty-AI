/**
 * ThreadCounty — Built-in Textile Knowledge Base
 *
 * Provides natural, varied chatbot responses without Gemini.
 * Activated automatically when Gemini is unavailable.
 */

// ─── Knowledge Base ──────────────────────────────────────────────────────────

const KB = {
  cotton: {
    keywords: ["cotton", "100% cotton", "natural cotton", "cotton fabric", "cotton cloth"],
    responses: [
      `**Cotton** is one of the world's most versatile natural fibres.\n\n**Key properties:**\n- Breathable and moisture-absorbing — excellent for summer wear\n- Hypoallergenic — safe for sensitive skin\n- Machine washable at 30–60°C\n- Prone to shrinkage if washed in hot water\n\n**GSM range:** 120–200 for garments; 200–400 for heavy canvas\n\n**Best uses:** T-shirts, bedsheets, casual wear, baby clothing, towels.`,
      `**Cotton** is a natural seed-fibre grown from the *Gossypium* plant family.\n\n**Why it's popular:**\n- Soft hand-feel and good drape\n- Dyes easily and holds colour well\n- Biodegradable and eco-friendly\n- Available in a wide GSM range (100–450)\n\n**Care tips:** Pre-wash to prevent shrinkage. Avoid high-heat tumble drying. Iron on medium heat while slightly damp.\n\n**Types:** Combed cotton, ring-spun cotton, organic cotton, pima cotton, supima cotton.`,
      `**Cotton fabrics** are classified by their thread count and GSM.\n\n**Common grades:**\n- **Carded cotton** — standard quality, slight texture\n- **Combed cotton** — smoother, stronger, premium feel\n- **Ring-spun cotton** — softest, most durable\n- **Open-end (OE) cotton** — economical, bulkier\n\n**Thread count for cotton sheets:** 200–400 TPI is considered good quality; above 400 TPI offers a luxurious feel.\n\nWould you like to know more about cotton care, GSM, or specific cotton types?`,
    ],
  },

  denim: {
    keywords: ["denim", "jeans", "jean fabric", "denim fabric", "indigo denim"],
    responses: [
      `**Denim** is a rugged twill-woven cotton fabric with a distinctive diagonal rib pattern.\n\n**Construction:**\n- Typically woven with indigo-dyed warp and undyed weft threads\n- **GSM range:** 200–400 (heavier = more durable)\n- Warp count: 60–80 per inch; weft count: 40–60 per inch\n\n**Types:**\n- Raw / Selvedge denim — unwashed, premium\n- Stretch denim — contains 1–3% elastane/lycra\n- Acid-washed denim — chemically treated for distressed look\n\n**Care:** Wash inside-out in cold water. Air dry. Avoid frequent washing to preserve indigo dye.`,
      `**Denim** originated as workwear fabric in 19th-century America and remains one of the most popular textiles globally.\n\n**Key characteristics:**\n- Twill weave: 3×1 or 2×1 construction\n- Strong and abrasion-resistant\n- Gets softer with wear and washing\n- GSM typically 280–380 for jeans\n\n**Quality indicators:**\n- Higher warp density = stronger, longer-lasting fabric\n- Selvedge edge = traditional, tighter weave, premium quality\n- Oz per yard: 10–14 oz is standard; above 14 oz is heavyweight\n\n**Sustainability note:** Denim production is water-intensive. Look for GOTS-certified or recycled denim for eco-friendly options.`,
    ],
  },

  silk: {
    keywords: ["silk", "mulberry silk", "raw silk", "silk fabric", "pure silk", "satin silk"],
    responses: [
      `**Silk** is a natural protein fibre produced by silkworms (*Bombyx mori*), renowned for its lustre and softness.\n\n**Properties:**\n- Naturally hypoallergenic and temperature-regulating\n- High tensile strength despite its lightweight feel\n- Lustrous sheen due to triangular prism-like fibre structure\n- GSM range: 100–200 for garments\n\n**Types:**\n- **Mulberry silk** — finest, most uniform (90% of global production)\n- **Tussar silk** — coarser, golden sheen, wild variety\n- **Charmeuse** — satin-weave silk with a glossy face\n- **Dupioni** — crisp, textured, irregularly spun\n\n**Care:** Hand wash only in cool water with silk-safe detergent. Never wring. Store away from light.`,
      `**Silk** has been prized for over 5,000 years originating from ancient China.\n\n**Thread structure:**\n- A single silkworm produces 300–900 metres of continuous filament\n- Multiple filaments are twisted together (thrown) to create silk yarn\n- Momme (mm) is the weight unit for silk — 16–22mm is ideal for clothing\n\n**Quality check:**\n- Burn test: silk smells like burning hair and leaves a crushable ash\n- Rub test: genuine silk warms quickly with friction\n- Sheen: pure silk has a multicolour lustre; synthetics have a single-colour shine\n\n**Best uses:** Sarees, evening wear, blouses, luxury bedding, scarves, ties.`,
    ],
  },

  linen: {
    keywords: ["linen", "flax", "linen fabric", "linen cloth", "linen weave"],
    responses: [
      `**Linen** is made from flax plant (*Linum usitatissimum*) fibres — one of the oldest textiles in the world.\n\n**Key properties:**\n- 2–3× stronger than cotton\n- Highly breathable — ideal for hot climates\n- Moisture-wicking and dries quickly\n- Natural anti-bacterial properties\n- Gets softer with each wash\n\n**GSM range:** 130–220 for garments; 200–400 for home textiles\n\n**Weave structure:** Typically plain weave, giving it a distinctive slubbed texture.\n\n**Care:** Hand wash or gentle cycle in cool water. Lay flat to dry. Iron while damp on high setting for best results.`,
      `**Linen fabrics** are graded by their **line count** (fineness of flax fibre) and weave density.\n\n**Types of linen:**\n- **Damask linen** — decorative, woven with pattern\n- **Plain-woven linen** — standard, versatile\n- **Loosely woven linen** — lightweight, open structure for warm weather\n- **Cambric linen** — fine, tightly woven, crisp feel\n\n**Why choose linen?**\n- Eco-friendly — flax requires minimal water and pesticides\n- OEKO-TEX certified options widely available\n- Biodegradable and long-lasting (can last decades with care)\n\n**Best uses:** Summer shirts, trousers, blazers, table linens, home furnishings.`,
    ],
  },

  polyester: {
    keywords: ["polyester", "poly", "synthetic fabric", "pet fabric", "poly fabric"],
    responses: [
      `**Polyester** is a synthetic polymer fabric made from petroleum-derived ethylene glycol and terephthalic acid.\n\n**Properties:**\n- Wrinkle-resistant and shape-retaining\n- Quick-drying and moisture-wicking\n- Strong and abrasion-resistant\n- Low moisture absorption (holds less than 0.4% of its weight in water)\n\n**GSM range:** 100–300+ depending on application\n**Types:**\n- **Woven polyester** — shirts, linings, upholstery\n- **Knit polyester** — sportswear, activewear\n- **Recycled PET (rPET)** — eco-friendly, made from plastic bottles\n\n**Care:** Machine wash at 30°C. Tumble dry on low. Avoid high heat — polyester melts above 230°C.`,
      `**Polyester** dominates global textile production, accounting for over 50% of all fibre consumed.\n\n**Advantages:**\n- Cost-effective and widely available\n- Colour-fast — dyes don't fade easily\n- Blends well with natural fibres (poly-cotton, poly-rayon)\n- Resistant to mildew, moths, and most chemicals\n\n**Disadvantages:**\n- Non-breathable — traps heat and moisture\n- Sheds microplastics during washing (environmental concern)\n- Not biodegradable (takes 200+ years to decompose)\n\n**Sustainability tip:** Use a **Guppyfriend washing bag** to capture microplastics. Choose recycled polyester (rPET) where possible.`,
    ],
  },

  wool: {
    keywords: ["wool", "merino", "woolen", "woollen", "lambswool", "cashmere", "wool fabric"],
    responses: [
      `**Wool** is a natural protein fibre sheared from sheep, with **Merino wool** being the finest variety.\n\n**Properties:**\n- Natural temperature regulation — warm in cold, cool in heat\n- Moisture-wicking — absorbs up to 35% of its weight without feeling wet\n- Naturally flame-resistant and UV-protective\n- Biodegradable and renewable\n\n**GSM range:** 150–400 for garments; heavier for blankets/upholstery\n**Micron count:** Lower = finer. Merino is 15–24 microns; standard wool is 25–35 microns.\n\n**Types:** Merino, Cashmere (goat), Alpaca, Lambswool, Shetland, Tweed\n\n**Care:** Dry clean or hand wash in cool water. Lay flat to dry. Never wring or hang.`,
      `**Wool quality** is measured primarily by its **micron count** (fibre diameter):\n\n- **15–17 microns** — Ultra-fine Merino (next-to-skin comfort)\n- **18–21 microns** — Fine Merino (shirts, lightweight knitwear)\n- **22–24 microns** — Medium Merino (suits, sweaters)\n- **25–35 microns** — Standard wool (outerwear, blankets)\n- **35+ microns** — Coarse wool (rugs, upholstery)\n\n**Weave types for wool:**\n- **Worsted** — smooth, tightly spun, ideal for suits\n- **Woolen** — fluffy, loosely spun, ideal for knitwear\n\n**Sustainability:** Wool is biodegradable and carbon-neutral when responsibly sourced. Look for **RWS (Responsible Wool Standard)** certification.`,
    ],
  },

  rayon: {
    keywords: ["rayon", "viscose", "lyocell", "tencel", "modal", "bamboo rayon"],
    responses: [
      `**Rayon (Viscose)** is a semi-synthetic fibre made from regenerated cellulose (wood pulp), bridging natural and synthetic textiles.\n\n**Properties:**\n- Soft, silk-like drape and feel\n- Breathable and moisture-absorbent\n- Holds dye very well — vibrant colour options\n- Less durable when wet — loses up to 50% tensile strength\n\n**Types:**\n- **Viscose rayon** — most common; affordable\n- **Modal** — softer, more durable; from beech wood\n- **Lyocell/TENCEL™** — eco-friendly closed-loop process; strongest\n- **Bamboo rayon** — marketed as eco-friendly, but processing can be chemical-intensive\n\n**Care:** Hand wash or dry clean only. Never wring. Lay flat or hang to dry immediately.`,
    ],
  },

  canvas: {
    keywords: ["canvas", "canvas fabric", "duck canvas", "heavy canvas", "waxed canvas"],
    responses: [
      `**Canvas** is a heavy-duty plain-woven fabric traditionally made from cotton or linen, known for its strength and stiffness.\n\n**Properties:**\n- High tensile strength and abrasion resistance\n- Holds shape well — minimal stretch\n- Can be treated for water resistance\n- GSM range: 220–600 (very heavy duty)\n\n**Types:**\n- **Duck canvas** — tightly woven, numbered by weight (12-oz to 18-oz)\n- **Waxed canvas** — water-resistant, used in bags and outdoor gear\n- **Artist canvas** — primed with gesso for painting\n- **Poly-canvas** — blend for lighter weight with added durability\n\n**Best uses:** Bags, totes, shoes, upholstery, workwear, tarpaulins, sails.`,
    ],
  },

  gsm: {
    keywords: ["gsm", "grams per square metre", "grams per square meter", "fabric weight", "gsm range", "what is gsm"],
    responses: [
      `**GSM (Grams per Square Metre)** measures fabric weight and thickness.\n\n**GSM ranges by category:**\n- **Below 100 GSM** — Ultra-lightweight (sheer fabrics, chiffon, georgette)\n- **100–150 GSM** — Lightweight (silk, fine cotton, linings)\n- **150–250 GSM** — Medium weight (t-shirts, dress shirts, casual wear)\n- **250–400 GSM** — Heavy weight (denim, canvas, sweatshirts, towels)\n- **400+ GSM** — Ultra-heavy (upholstery, industrial fabric)\n\n**How to measure GSM:**\nCut a 10cm × 10cm swatch, weigh it in grams, then multiply by 100 to get GSM.\n\nHigher GSM generally means more durable, warmer, and more opaque fabric.`,
      `**GSM** is one of the most important specifications when sourcing fabric.\n\n**Fabric type vs typical GSM:**\n- Cotton T-shirt: **140–180 GSM**\n- Denim jeans: **280–380 GSM**\n- Silk blouse: **100–140 GSM**\n- Linen shirt: **140–180 GSM**\n- Wool suit: **200–280 GSM**\n- Fleece hoodie: **280–350 GSM**\n- Canvas bag: **300–500 GSM**\n\n**Why GSM matters:**\n- Determines opacity (coverage)\n- Affects warmth and insulation\n- Influences drape and hand-feel\n- Critical for garment durability and end-use suitability`,
    ],
  },

  threadCount: {
    keywords: ["thread count", "tpi", "threads per inch", "warp count", "weft count", "thread density", "thread count meaning"],
    responses: [
      `**Thread Count (TPI — Threads Per Inch)** = warp threads per inch + weft threads per inch.\n\n**For bed linen quality:**\n- **Below 200 TPI** — Budget quality; coarser texture\n- **200–400 TPI** — Good quality; soft and durable\n- **400–600 TPI** — Premium quality; very soft\n- **600–800 TPI** — Luxury; ultra-fine yarns (verify multi-ply isn't inflating count)\n\n**Important note:** Thread count alone doesn't determine quality. The **fibre quality**, **yarn twist**, and **weave type** matter equally.\n\n**For apparel fabrics,** thread count is usually given as warp × weft (e.g., 60×60 plain weave). Higher counts = finer, more tightly woven fabric.`,
      `**Warp vs Weft threads:**\n\n- **Warp threads** run lengthwise (parallel to selvedge). They're under higher tension during weaving and are typically stronger.\n- **Weft threads** run crosswise, interlaced over and under the warp.\n\n**Thread count formula:**\nTPI = Warp count + Weft count\n\n**Higher TPI effects:**\n- Finer, denser fabric\n- Less breathable but stronger\n- Better print clarity for digital printing\n- Increased cost of production\n\n**Industry standard TPI ranges:**\n- Cotton shirting: 60–120 TPI\n- Denim: 80–140 TPI (warp-heavy)\n- Silk: 100–200 TPI\n- Bed sheets: 200–600+ TPI`,
    ],
  },

  warpWeft: {
    keywords: ["warp", "weft", "warp and weft", "warp thread", "weft thread", "lengthwise", "crosswise"],
    responses: [
      `**Warp and Weft** are the two fundamental thread systems in any woven fabric.\n\n**Warp threads:**\n- Run lengthwise (parallel to selvedge edge)\n- Under high tension on the loom during weaving\n- Usually stronger and less stretchy\n- Called "ends" in industry terminology\n\n**Weft threads:**\n- Run crosswise, perpendicular to warp\n- Interlaced through warp threads using a shuttle or rapier\n- Called "picks" in industry terminology\n- Usually slightly more stretch than warp direction\n\n**Grain lines:**\n- **Straight grain** = warp direction\n- **Cross grain** = weft direction\n- **Bias** = 45° diagonal — maximum stretch\n\nUnderstanding warp/weft is essential for garment pattern placement, cutting, and drape.`,
    ],
  },

  weavePatterns: {
    keywords: ["weave", "weave pattern", "plain weave", "twill weave", "satin weave", "basket weave", "herringbone", "rib weave", "weave structure"],
    responses: [
      `**Weave Patterns** define the interlacing structure of warp and weft threads:\n\n**1. Plain Weave**\nSimplest structure — each weft alternates over/under each warp. Produces a flat, durable fabric. Used in cotton poplin, linen, muslin.\n\n**2. Twill Weave**\nDiagonal rib pattern created by offsetting the weave. Creates a stronger, more flexible fabric. Used in denim, chinos, gabardine.\n\n**3. Satin Weave**\nLong warp floats create a smooth, lustrous surface. Less durable but beautiful sheen. Used in silk satin, polyester satin, bedding.\n\n**4. Basket Weave**\nVariation of plain weave — 2×2 or 3×3 groupings. Creates a checkerboard texture. Used in monk's cloth, canvas, Oxford shirts.\n\n**5. Herringbone Weave**\nV-shaped zigzag twill pattern. Used in wool suits, tweed, coating fabrics.`,
      `**Choosing the right weave pattern:**\n\n| Weave | Durability | Drape | Breathability | Best for |\n|-------|-----------|-------|--------------|----------|\n| Plain | High | Low | High | Shirts, bags, tablecloths |\n| Twill | Very High | Medium | Medium | Jeans, chinos, workwear |\n| Satin | Low-Medium | High | Low | Luxury garments, lining |\n| Basket | High | Low-Med | High | Sportswear, casualwear |\n| Herringbone | High | Medium | Medium | Suits, coats, outerwear |\n\nThe weave structure affects how a fabric falls, stretches, and behaves during stitching and wear.`,
    ],
  },

  fabricCare: {
    keywords: ["care", "wash", "washing", "clean", "cleaning", "maintain", "maintain fabric", "care label", "laundry", "hand wash", "dry clean", "ironing", "iron fabric"],
    responses: [
      `**Fabric Care Guide:**\n\n**Care label symbols:**\n- **Tub with water** — Machine washable\n- **Hand in tub** — Hand wash only\n- **Circle** — Dry clean\n- **Square** — Tumble dry\n- **Iron** — Safe to iron\n- **Triangle** — Bleach instructions\n\n**Temperature guide:**\n- **30°C** — Delicates, colours, synthetics\n- **40°C** — Cotton, linen, everyday items\n- **60°C** — Whites, heavily soiled items\n- **90°C** — Towels, bedding (if label allows)\n\n**General rules:**\n1. Always check the care label first\n2. Sort by colour and fabric type\n3. Turn dark colours inside-out\n4. Use mesh laundry bags for delicates\n5. Air dry when in doubt`,
      `**Care tips by fabric type:**\n\n- **Cotton:** Machine wash 30–60°C. Tumble dry on medium. Iron medium-high.\n- **Denim:** Wash inside-out in cold water. Air dry. Wash infrequently.\n- **Silk:** Hand wash in cool water with pH-neutral soap. Never wring. Dry flat.\n- **Linen:** Hand wash or gentle cycle. Lay flat. Iron while damp.\n- **Wool:** Hand wash or dry clean. Lay flat to dry. Never hang wet.\n- **Polyester:** Machine wash 30°C. Tumble dry low. Avoid high heat.\n- **Rayon:** Hand wash or dry clean. Never wring. Hang or lay flat immediately.\n- **Canvas:** Spot clean or gentle machine wash. Air dry completely.`,
    ],
  },

  dyeing: {
    keywords: ["dyeing", "dye", "fabric dye", "colour", "color", "pigment", "reactive dye", "vat dye", "natural dye"],
    responses: [
      `**Fabric Dyeing Methods:**\n\n**1. Reactive Dyes** (cotton, linen, rayon)\n- Form covalent bonds with cellulose fibres\n- Excellent wash-fastness and colour brightness\n- Most widely used for natural fibres\n\n**2. Acid Dyes** (wool, silk, nylon)\n- Applied in acidic bath (acetic acid or formic acid)\n- High colour saturation and good fastness\n\n**3. Vat Dyes** (cotton, linen)\n- Reduced to a soluble form, then oxidised after application\n- Excellent light and wash fastness\n- Traditional indigo is a vat dye\n\n**4. Disperse Dyes** (polyester, nylon, acrylic)\n- Used at high temperature under pressure\n- Only method that effectively dyes polyester\n\n**5. Natural Dyes** (eco-friendly option)\n- Indigo (blue), madder (red), turmeric (yellow), woad\n- Lower environmental impact, biodegradable\n- May have lower wash fastness — mordant fixation required`,
    ],
  },

  quality: {
    keywords: ["quality", "textile quality", "fabric quality", "grade", "quality check", "quality control", "defect", "qa", "qc"],
    responses: [
      `**Textile Quality Assessment:**\n\n**Key quality parameters:**\n- **GSM** — Weight consistency per square metre\n- **Thread count (TPI)** — Fabric density\n- **Tensile strength** — Resistance to tearing (warp and weft)\n- **Pilling resistance** — Surface durability\n- **Colour fastness** — Resistance to washing, rubbing, light\n- **Shrinkage** — Dimensional change after washing\n\n**Quality grades:**\n- **A+** — Premium; zero defects; exceeds specifications\n- **A** — First quality; minor acceptable tolerances\n- **B+** — Good quality; small allowable variations\n- **B** — Standard; acceptable for most commercial use\n- **C** — Sub-standard; only for industrial/non-garment use\n\n**Common defects to check:**\n- Broken ends/picks (missing threads)\n- Float defects (misweave)\n- Pilling, staining, colour irregularity\n- Uneven selvedge or fabric width`,
    ],
  },

  sustainability: {
    keywords: ["sustainable", "sustainability", "eco", "eco-friendly", "green fabric", "organic", "recycled", "environment", "carbon footprint", "gots", "oeko-tex"],
    responses: [
      `**Sustainable Textile Practices:**\n\n**Certified eco-friendly options:**\n- **GOTS (Global Organic Textile Standard)** — organic fibres from field to finished product\n- **OEKO-TEX Standard 100** — tested free from harmful substances\n- **Bluesign** — resource-efficient manufacturing\n- **Fair Trade Certified** — ethical labour practices\n- **RWS (Responsible Wool Standard)** — humane animal welfare\n\n**Most sustainable fabrics (ranked):**\n1. **Recycled fibres** (rPET, recycled cotton)\n2. **Organic linen** — low water, minimal pesticides\n3. **TENCEL/Lyocell** — closed-loop production\n4. **Organic cotton** — no synthetic pesticides\n5. **Hemp** — soil-enriching, water-efficient\n\n**To avoid:** Conventional viscose (chemical-intensive), virgin polyester, fast-fashion blended fabrics that can't be recycled.`,
      `**Water footprint of common fabrics:**\n\n- **Cotton:** ~10,000 litres per kg (very high)\n- **Polyester:** ~17 litres per kg (very low — but fossil fuel intensive)\n- **Linen:** ~6,400 litres per kg\n- **Silk:** ~3,000 litres per kg\n- **Organic cotton:** ~2,000 litres per kg (significantly lower)\n- **Hemp:** ~300–500 litres per kg (most water-efficient)\n\n**Carbon footprint:**\n- Natural fibres generally have a lower carbon footprint during production\n- Synthetic fibres (polyester, nylon) release microplastics in every wash\n- Use a **Guppyfriend bag** to catch microplastics when washing synthetics\n\nChoosing sustainable fabrics reduces environmental impact across the entire supply chain.`,
    ],
  },

  garmentRecommendations: {
    keywords: ["recommend", "recommendation", "best fabric for", "suitable fabric", "which fabric", "fabric for shirt", "fabric for dress", "fabric for summer", "fabric for winter", "fabric for sportswear", "activewear fabric"],
    responses: [
      `**Fabric Recommendations by Application:**\n\n**Summer wear:**\n- Cotton (140–160 GSM) — breathable, moisture-absorbing\n- Linen — superior breathability, gets softer over time\n- Rayon/Viscose — lightweight drape, cool feel\n\n**Winter wear:**\n- Wool (200–300 GSM) — natural insulation\n- Fleece (200–350 GSM) — synthetic warmth\n- Heavy cotton flannel — accessible and warm\n\n**Sportswear / Activewear:**\n- Recycled polyester (130–180 GSM) — moisture-wicking\n- Nylon — abrasion-resistant, quick-dry\n- Elastane blends (5–25%) — stretch and recovery\n\n**Formal wear:**\n- Wool crepe or gabardine — structured, breathable\n- Silk — luxurious drape for women's wear\n- Poly-wool blend — affordable, wrinkle-resistant\n\n**Children's wear:**\n- Organic cotton — hypoallergenic, soft\n- Bamboo knit — ultra-soft, antibacterial`,
    ],
  },

  manufacturing: {
    keywords: ["manufacturing", "production", "weaving", "spinning", "yarn", "loom", "mill", "textile mill", "fabric production", "spinning mill"],
    responses: [
      `**Textile Manufacturing Process:**\n\n**1. Fibre preparation**\nRaw fibres (cotton bolls, wool fleece, etc.) are cleaned, carded, and combed.\n\n**2. Spinning**\nFibres are drawn and twisted into yarn. Count systems:\n- **Ne (English count)** — for cotton; higher = finer (Ne 40 is finer than Ne 20)\n- **Nm (Metric count)** — universal\n- **Denier/Tex** — for synthetic filaments; lower = finer\n\n**3. Weaving or Knitting**\n- **Weaving** — interlacing warp and weft on a loom; produces woven fabric\n- **Knitting** — interlocking loops; produces knitted fabric with more stretch\n\n**4. Finishing**\nIncludes scouring (cleaning), bleaching, dyeing, printing, and functional finishes (water-repellent, anti-wrinkle, flame-retardant).\n\n**5. Quality control**\nFabric inspected per 4-point system (defects rated 1–4 per 100 linear yards).`,
    ],
  },

  comparison: {
    keywords: ["compare", "comparison", "vs", "versus", "difference between", "cotton vs", "silk vs", "polyester vs", "linen vs", "which is better"],
    responses: [
      `**Cotton vs Polyester:**\n\n| Feature | Cotton | Polyester |\n|---------|--------|-----------|\n| Origin | Natural | Synthetic |\n| Breathability | High | Low |\n| Moisture absorption | High | Low |\n| Durability | Medium | High |\n| Wrinkle resistance | Low | High |\n| Eco-friendliness | Medium (high if organic) | Low |\n| Cost | Moderate | Low |\n\n**Best choice:** Cotton for comfort and natural wear; polyester for durability, sportswear, and budget applications.\n\nWant comparisons for other fabrics like silk vs rayon, linen vs cotton, or wool vs fleece?`,
      `**Natural vs Synthetic Fabrics:**\n\n**Natural fibres** (cotton, linen, silk, wool)\n✅ Breathable and moisture-absorbing\n✅ Biodegradable\n✅ Comfortable against skin\n❌ Higher cost, more care-intensive\n❌ More susceptible to shrinkage, mildew\n\n**Synthetic fibres** (polyester, nylon, acrylic)\n✅ Durable and shape-retaining\n✅ Affordable and widely available\n✅ Quick-drying, wrinkle-resistant\n❌ Non-breathable, traps heat\n❌ Microplastic shedding\n❌ Not biodegradable\n\n**Semi-synthetic fibres** (rayon, modal, lyocell)\nA middle ground — made from natural cellulose but processed chemically. Good drape and softness with lower cost than natural fibres.`,
    ],
  },

  greetings: {
    keywords: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "namaste", "howdy", "hiya"],
    responses: [
      `👋 Hello! I'm **ThreadCounty AI** — your built-in textile expert.\n\nI can answer questions about:\n- **Fabric types** — Cotton, Denim, Silk, Linen, Polyester, Wool, Rayon, Canvas\n- **Technical specs** — GSM, thread count (TPI), warp/weft, weave patterns\n- **Fabric care** — washing, ironing, dry cleaning\n- **Garment recommendations** — which fabric suits which application\n- **Sustainable textiles** — eco-friendly certifications and choices\n- **Quality assessment** — grades, defect detection, quality control\n\nWhat would you like to know?`,
      `Hi there! 👋 Welcome to **ThreadCounty AI**.\n\nI'm ready to help with all your textile questions. Whether you're sourcing fabric, designing a garment, or just curious about materials — I've got you covered.\n\nTry asking me: *"What is GSM?"*, *"Best fabric for summer wear?"*, or *"How do I care for silk?"*`,
    ],
  },

  thanks: {
    keywords: ["thank", "thanks", "thank you", "thx", "cheers", "great", "awesome", "helpful", "perfect"],
    responses: [
      `You're welcome! 😊 Feel free to ask if you have more textile questions — I'm always here.\n\nIs there anything else about fabrics, care, or quality you'd like to explore?`,
      `Happy to help! 🧵 Textiles are a fascinating world — don't hesitate to ask more.\n\nYou can ask me about specific fabric types, weave patterns, quality grading, or sustainable choices anytime.`,
      `Glad that was useful! If you need more information on any fabric or textile topic, just ask. 🌿`,
    ],
  },

  faq: {
    keywords: ["faq", "common question", "frequently asked", "basic question", "beginner", "basics", "introduction", "overview"],
    responses: [
      `**Common Textile FAQs:**\n\n**Q: What does GSM mean?**\nGrams per square metre — measures fabric weight. Higher GSM = heavier/thicker fabric.\n\n**Q: What is TPI or thread count?**\nThreads per inch (warp + weft). Higher count = finer, denser fabric.\n\n**Q: What is the difference between woven and knitted fabric?**\nWoven (interlaced warp/weft) is generally less stretchy and more structured. Knitted (interlocked loops) has natural stretch.\n\n**Q: How do I identify fabric quality?**\nCheck GSM, thread count, tensile strength, colour fastness, pilling resistance, and shrinkage.\n\n**Q: Which is better — natural or synthetic?**\nDepends on the use case. Natural fibres (cotton, silk) are more breathable and eco-friendly. Synthetics (polyester, nylon) are more durable and affordable.\n\n**Q: What is selvedge?**\nThe finished edge of a woven fabric that prevents unravelling — runs parallel to the warp.`,
    ],
  },
};

// ─── Fallback responses ───────────────────────────────────────────────────────

const FALLBACK_RESPONSES = [
  `That's an interesting textile question! While I may not have a specific answer for that exact topic, I can help you with:\n\n- **Fabric types** — Cotton, Silk, Denim, Linen, Polyester, Wool, Rayon, Canvas\n- **Technical specs** — GSM, thread count, weave patterns, warp/weft\n- **Fabric care** — washing, ironing, storage\n- **Garment recommendations** — fabric selection for specific uses\n- **Sustainable textiles** — eco-certifications, green choices\n\nCould you rephrase your question or choose one of these topics?`,
  `I'd love to help with that! For the most accurate answer, could you provide a bit more detail about what you're looking for? I specialize in:\n\n🧵 Fabric identification and comparison\n📐 Technical specs (GSM, TPI, weave structure)\n🧺 Care and maintenance\n🌿 Eco-friendly and sustainable textiles\n👗 Garment and end-use recommendations`,
  `Great question! I'm your built-in textile knowledge assistant. For this topic, I'd suggest asking me about a specific fabric type or property.\n\n**Popular topics:**\n- "What is GSM in fabric?"\n- "How to care for silk?"\n- "Difference between cotton and polyester?"\n- "What weave patterns exist?"\n- "Best fabric for summer wear?"\n\nJust ask away!`,
];

// ─── Engine ───────────────────────────────────────────────────────────────────

function tokenise(text) {
  return text.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);
}

function scoreEntry(tokens, keywords) {
  let score = 0;
  for (const kw of keywords) {
    const kwTokens = kw.toLowerCase().split(/\s+/);
    if (kwTokens.length === 1) {
      if (tokens.includes(kwTokens[0])) score += 2;
    } else {
      const joined = tokens.join(" ");
      if (joined.includes(kw.toLowerCase())) score += 3;
    }
  }
  return score;
}

// Track last-used response index per topic to reduce repetition
const _usedIndices = {};

function pickResponse(key, responses) {
  if (responses.length === 1) return responses[0];
  const used = _usedIndices[key] ?? -1;
  let idx;
  do {
    idx = Math.floor(Math.random() * responses.length);
  } while (idx === used && responses.length > 1);
  _usedIndices[key] = idx;
  return responses[idx];
}

/**
 * Generate a natural textile chatbot response without using Gemini.
 *
 * @param {string} userMessage — latest user message
 * @returns {string} — markdown-formatted response
 */
export function getMockChatResponse(userMessage) {
  const tokens = tokenise(userMessage);

  let bestKey = null;
  let bestScore = 0;

  for (const [key, entry] of Object.entries(KB)) {
    const score = scoreEntry(tokens, entry.keywords);
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }

  if (bestKey && bestScore > 0) {
    return pickResponse(bestKey, KB[bestKey].responses);
  }

  // No match — return a varied fallback
  const idx = Math.floor(Math.random() * FALLBACK_RESPONSES.length);
  return FALLBACK_RESPONSES[idx];
}
