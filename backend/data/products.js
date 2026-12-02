
const products = [
  // ==================== RINGS ====================
  {
    name: "Golden Solitaire Ring",
    slug: "golden-solitaire-ring",
    description: "An elegant 18K gold ring featuring a beautiful green gemstone and a graceful polished finish.",
    category: "Rings",
    price: 50000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Green Gemstone",
    sku: "JC-RING-005",
    isFeatured: true,
    imageFiles: [
      "product-images/rings/ring-1/front.jpeg",
      "product-images/rings/ring-1/alternate-angle.jpeg",
      "product-images/rings/ring-1/side.jpeg",
      "product-images/rings/ring-1/closeup.jpeg"
    ]
  },
  {
    name: "Golden Crossover Sparkle Ring",
    slug: "golden-crossover-sparkle-ring",
    description: "A striking 18K gold ring featuring a crossover design with sparkling Cubic Zirconia stones.",
    category: "Rings",
    price: 70000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Cubic Zirconia",
    sku: "JC-RING-002",
    isFeatured: true,
    imageFiles: [
      "product-images/rings/ring-2/front.png",
      "product-images/rings/ring-2/side.png",
      "product-images/rings/ring-2/closeup.png",
      "product-images/rings/ring-2/lifestyle.png"
    ]
  },
  {
    name: "Royal Pink Radiance Ring",
    slug: "royal-pink-radiance-ring",
    description: "An ornate 18K gold ring featuring white Cubic Zirconia stones and pink stones of unspecified type.",
    category: "Rings",
    price: 85000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Cubic Zirconia and pink stones (type unspecified)",
    sku: "JC-RING-003",
    isFeatured: true,
    imageFiles: [
      "product-images/rings/ring-3/front.png",
      "product-images/rings/ring-3/side.png"
    ]
  },
  {
    name: "Golden Whisper Solitaire Ring",
    slug: "golden-whisper-solitaire-ring",
    description: "A sophisticated 18K gold solitaire ring featuring an elegant diamond centre and a refined finish.",
    category: "Rings",
    price: 145000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Diamond",
    sku: "JC-RING-004",
    isFeatured: true,
    imageFiles: [
      "product-images/rings/ring-4/front.jpg",
      "product-images/rings/ring-4/side.jpg",
      "product-images/rings/ring-4/closeup.jpg",
      "product-images/rings/ring-4/lifestyle.jpg"
    ]
  },

  // ==================== NECKLACES ====================
  {
    name: "Pearl Drop Elegance Necklace",
    slug: "pearl-drop-elegance-necklace",
    description: "An elegant 22K gold necklace featuring an emerald centre accent and a graceful traditional design.",
    category: "Necklaces",
    price: 200000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Emerald",
    sku: "JC-NECK-001",
    isFeatured: true,
    imageFiles: [
      "product-images/necklaces/necklace-1/front.jpg",
      "product-images/necklaces/necklace-1/full-set.jpg",
      "product-images/necklaces/necklace-1/lifestyle.jpg"
    ]
  },
  {
    name: "Royal Heritage Gold Choker Set",
    slug: "royal-heritage-gold-choker-set",
    description: "A traditional 22K gold choker featuring a ruby centre accent, an elegant hanging drop and matching earrings.",
    category: "Necklaces",
    price: 175000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Ruby",
    sku: "JC-NECK-002",
    isFeatured: true,
    imageFiles: [
      "product-images/necklaces/necklace-2/front.jpg",
      "product-images/necklaces/necklace-2/full-set.jpg",
      "product-images/necklaces/necklace-2/lifestyle.jpg"
    ]
  },
  {
    name: "Golden Temple Radiance Necklace Set",
    slug: "golden-temple-radiance-necklace-set",
    description: "A traditional 22K gold necklace featuring intricate floral detailing and a circular pendant, accompanied by matching earrings.",
    category: "Necklaces",
    price: 200000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Not specified",
    sku: "JC-NECK-003",
    isFeatured: true,
    imageFiles: [
      "product-images/necklaces/necklace-3/front.jpg",
      "product-images/necklaces/necklace-3/full-set.jpg",
      "product-images/necklaces/necklace-3/lifestyle.jpg"
    ]
  },
  {
    name: "Emerald Majesty Royal Necklace Set",
    slug: "emerald-majesty-royal-necklace-set",
    description: "An exquisite 22K gold necklace featuring emerald gemstones surrounded by diamonds, with matching earrings.",
    category: "Necklaces",
    price: 300000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Emerald and Diamond",
    sku: "JC-NECK-004",
    isFeatured: true,
    imageFiles: [
      "product-images/necklaces/necklace-4/front.jpeg",
      "product-images/necklaces/necklace-4/full-set.jpeg",
      "product-images/necklaces/necklace-4/lifestyle.jpeg"
    ]
  },

  // ==================== EARRINGS ====================
  {
    name: "Golden Floral Charm Earrings",
    slug: "golden-floral-charm-earrings",
    description: "Elegant 22K gold drop earrings featuring an intricate floral design and sparkling Cubic Zirconia detailing.",
    category: "Earrings",
    price: 50000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Cubic Zirconia",
    sku: "JC-EAR-001",
    isFeatured: true,
    imageFiles: [
      "product-images/earrings/earrings-1/front.jpg",
      "product-images/earrings/earrings-1/lifestyle.jpg"
    ]
  },
  {
    name: "Royal Golden Jhumka Drops",
    slug: "royal-golden-jhumka-drops",
    description: "Traditional 22K gold hanging earrings featuring an elongated design and sparkling Cubic Zirconia accents.",
    category: "Earrings",
    price: 30000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Cubic Zirconia",
    sku: "JC-EAR-002",
    isFeatured: true,
    imageFiles: [
      "product-images/earrings/earrings-2/front.jpg",
      "product-images/earrings/earrings-2/lifestyle.jpg"
    ]
  },
  {
    name: "Royal Multicolor Cascade Earrings",
    slug: "royal-multicolor-cascade-earrings",
    description: "Elegant 22K gold cascading earrings featuring vibrant emerald and ruby accents with traditional detailing.",
    category: "Earrings",
    price: 40000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Emerald and Ruby",
    sku: "JC-EAR-003",
    isFeatured: true,
    imageFiles: [
      "product-images/earrings/earrings-3/front.jpg",
      "product-images/earrings/earrings-3/lifestyle.jpg"
    ]
  },
  {
    name: "Emerald Pearl Grace Earrings",
    slug: "emerald-pearl-grace-earrings",
    description: "Elegant 22K gold drop earrings featuring emerald accents and a graceful curved design.",
    category: "Earrings",
    price: 70000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Emerald",
    sku: "JC-EAR-004",
    isFeatured: true,
    imageFiles: [
      "product-images/earrings/earrings-4/front.jpg",
      "product-images/earrings/earrings-4/lifestyle.jpg"
    ]
  },

  // ==================== BRACELETS ====================
  {
    name: "Golden Blossom Charm Bracelet",
    slug: "golden-blossom-charm-bracelet",
    description: "A delicate 18K gold bracelet featuring decorative accents and sparkling Cubic Zirconia stones along a fine chain.",
    category: "Bracelets",
    price: 30000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Cubic Zirconia",
    sku: "JC-BRAC-001",
    isFeatured: true,
    imageFiles: [
      "product-images/bracelets/bracelet-1/front.jpg",
      "product-images/bracelets/bracelet-1/side.jpg",
      "product-images/bracelets/bracelet-1/closeup.jpg",
      "product-images/bracelets/bracelet-1/lifestyle.jpg"
    ]
  },
  {
    name: "Lavender Sparkle Chain Bracelet",
    slug: "lavender-sparkle-chain-bracelet",
    description: "A delicate 18K gold chain bracelet featuring subtle lavender-inspired accents and sparkling Cubic Zirconia stones.",
    category: "Bracelets",
    price: 35000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Cubic Zirconia",
    sku: "JC-BRAC-002",
    isFeatured: true,
    imageFiles: [
      "product-images/bracelets/bracelet-2/front.jpg",
      "product-images/bracelets/bracelet-2/side.jpg",
      "product-images/bracelets/bracelet-2/closeup.jpg",
      "product-images/bracelets/bracelet-2/lifestyle.jpg"
    ]
  },
  {
    name: "Golden Infinity Link Bracelet",
    slug: "golden-infinity-link-bracelet",
    description: "A timeless 18K gold bracelet featuring interconnected oval links and a polished minimalist finish.",
    category: "Bracelets",
    price: 30000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "None",
    sku: "JC-BRAC-003",
    isFeatured: true,
    imageFiles: [
      "product-images/bracelets/bracelet-3/front.jpg",
      "product-images/bracelets/bracelet-3/side.jpg",
      "product-images/bracelets/bracelet-3/closeup.jpg",
      "product-images/bracelets/bracelet-3/lifestyle.jpg"
    ]
  },
  {
    name: "Golden Serenity Link Bracelet",
    slug: "golden-serenity-link-bracelet",
    description: "An elegant 18K gold bracelet featuring polished decorative links and diamond accents.",
    category: "Bracelets",
    price: 70000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Diamond",
    sku: "JC-BRAC-004",
    isFeatured: true,
    imageFiles: [
      "product-images/bracelets/bracelet-4/front.jpg",
      "product-images/bracelets/bracelet-4/side.jpg",
      "product-images/bracelets/bracelet-4/closeup.jpg",
      "product-images/bracelets/bracelet-4/lifestyle.jpg"
    ]
  },

  // ==================== PENDANTS ====================
  {
    name: "Golden Heritage Charm Pendant",
    slug: "golden-heritage-charm-pendant",
    description: "A beautiful 22K gold pendant featuring an intricate openwork design and a traditional motif, paired with a matching chain.",
    category: "Pendants",
    price: 30000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "None",
    sku: "JC-PEND-001",
    isFeatured: true,
    imageFiles: [
      "product-images/pendants/pendant-1/front.jpg",
      "product-images/pendants/pendant-1/side.jpg",
      "product-images/pendants/pendant-1/lifestyle.jpg"
    ]
  },
  {
    name: "Golden Leaf Radiance Pendant",
    slug: "golden-leaf-radiance-pendant",
    description: "An elegant 22K gold pendant featuring a graceful leaf-inspired design and sparkling Cubic Zirconia detailing, paired with a chain.",
    category: "Pendants",
    price: 20000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Cubic Zirconia",
    sku: "JC-PEND-002",
    isFeatured: true,
    imageFiles: [
      "product-images/pendants/pendant-2/front.jpg",
      "product-images/pendants/pendant-2/side.jpg",
      "product-images/pendants/pendant-2/lifestyle.jpg"
    ]
  },
  {
    name: "Ruby Royal Filigree Pendant",
    slug: "ruby-royal-filigree-pendant",
    description: "A graceful 22K gold pendant featuring an intricate circular filigree design with a ruby centrepiece and matching chain.",
    category: "Pendants",
    price: 25000,
    metalType: "Gold",
    purity: "22K",
    gemstone: "Ruby",
    sku: "JC-PEND-003",
    isFeatured: true,
    imageFiles: [
      "product-images/pendants/pendant-3/front.jpg",
      "product-images/pendants/pendant-3/side.jpg",
      "product-images/pendants/pendant-3/lifestyle.jpg"
    ]
  },
  {
    name: "Golden Dewdrop Solitaire Pendant",
    slug: "golden-dewdrop-solitaire-pendant",
    description: "A delicate 18K gold pendant featuring a graceful vertical drop design with a sparkling diamond accent and matching chain.",
    category: "Pendants",
    price: 40000,
    metalType: "Gold",
    purity: "18K",
    gemstone: "Diamond",
    sku: "JC-PEND-004",
    isFeatured: true,
    imageFiles: [
      "product-images/pendants/pendant-4/front.jpg",
      "product-images/pendants/pendant-4/side.jpg",
      "product-images/pendants/pendant-4/lifestyle.jpg"
    ]
  }
];

// Demo inventory: 10 units for each catalogue product
products.forEach((product) => {
  product.stock = 10;
});

export default products;
