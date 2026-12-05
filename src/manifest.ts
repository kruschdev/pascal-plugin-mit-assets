/* Auto-generated clean-room metadata manifest (paths, slugs, dimensions, preview colors). MIT License. */

export type MitItemCategory =
  | 'furniture'
  | 'appliance'
  | 'bathroom'
  | 'kitchen'
  | 'outdoor'
  | 'architectural'

export type MitItemSpec = {
  readonly slug: string
  readonly catalogId: string
  readonly name: string
  readonly category: MitItemCategory
  readonly dimensions: readonly [number, number, number]
  readonly attachTo?: 'wall' | 'wall-side' | 'ceiling'
  readonly hasSurface: boolean
  readonly surfaceHeight?: number
  readonly inPublicItems: boolean
  readonly inCatalogItems: boolean
  readonly tags: readonly string[]
}

export type MitMaterialCategory =
  | 'concrete'
  | 'fabric'
  | 'flooring'
  | 'leather'
  | 'metal'
  | 'roofing'
  | 'siding'
  | 'wood'

export type MitMaterialPattern =
  | 'concrete-plate'
  | 'concrete-polished'
  | 'concrete-raw'
  | 'plaster'
  | 'drywall'
  | 'stucco'
  | 'cotton'
  | 'linen'
  | 'velvet'
  | 'suede'
  | 'wool'
  | 'boucle'
  | 'leather'
  | 'copper'
  | 'polished-metal'
  | 'brushed-metal'
  | 'roof-shingles'
  | 'roof-tiles'
  | 'board-batten'
  | 'lap-siding'
  | 'wood-fine'
  | 'wood-plank'
  | 'wood-parquet'
  | 'wood-chevron'
  | 'wood-square-parquet'
  | 'brick'
  | 'stone-wall'
  | 'terrazzo'
  | 'marble-stone'
  | 'mosaic-tile'
  | 'pool-tile'
  | 'checker-tile'
  | 'garage-panel'
  | 'earth'
  | 'terracotta-tile'
  | 'ceramic-tile'

export type MitMaterialSpec = {
  readonly id: string
  readonly category: MitMaterialCategory
  readonly pack: string
  readonly previewColor: string
  readonly pattern: MitMaterialPattern
  readonly ktx2Files: readonly string[]
  readonly webpFiles: readonly string[]
  readonly thumbFile: string
}

export type MitSfxGroup = 'ui' | 'editor' | 'architectural' | 'terrain' | 'status'

export type MitSfxSpec = {
  readonly id: string
  readonly file: string
  readonly path: string
  readonly group: MitSfxGroup
  readonly loop: boolean
}

export const MIT_HDRI_SPEC = {
  id: 'venice_sunset_1k',
  path: '/hdri/venice_sunset_1k.hdr',
  width: 1024,
  height: 512,
  description: 'Clean-room procedural Preetham-style warm sunset sky dome (Radiance RGBE .hdr)',
} as const

export const MIT_ITEM_SPECS: readonly MitItemSpec[] = [
  {
    "slug": "1967-chevrolet-camaro-moa24wsf",
    "catalogId": "1967-chevrolet-camaro-moa24wsf",
    "name": "1967 Chevrolet Camaro",
    "category": "outdoor",
    "dimensions": [
      4.09,
      1.22,
      1.89
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "car"
    ]
  },
  {
    "slug": "ac-block",
    "catalogId": "ac-block",
    "name": "AC block",
    "category": "appliance",
    "dimensions": [
      1.06,
      0.95,
      1.06
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "conditioner",
      "cooler",
      "hvac",
      "cooling",
      "appliance",
      "vent",
      "modern",
      "minimalist",
      "metal",
      "industrial",
      "white",
      "utility",
      "ventilation",
      "unit",
      "climate"
    ]
  },
  {
    "slug": "air-conditioner",
    "catalogId": "air-conditioner",
    "name": "Air Conditioner",
    "category": "appliance",
    "dimensions": [
      0.95,
      0.32,
      0.24
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "air conditioner"
    ]
  },
  {
    "slug": "air-conditioner-block",
    "catalogId": "air-conditioner-block",
    "name": "Air Conditioner Block",
    "category": "appliance",
    "dimensions": [
      0.88,
      0.72,
      0.36
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "air conditioner block"
    ]
  },
  {
    "slug": "air-conditioning",
    "catalogId": "air-conditioning",
    "name": "Air Conditioning",
    "category": "appliance",
    "dimensions": [
      1.56,
      0.6,
      0.41
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "conditioner",
      "cooling",
      "hvac",
      "appliance",
      "electronic",
      "modern",
      "minimalist",
      "white",
      "climate",
      "temperature",
      "ventilation",
      "airflow",
      "comfort",
      "sleek"
    ]
  },
  {
    "slug": "alarm-keypad",
    "catalogId": "alarm-keypad",
    "name": "Alarm Keypad",
    "category": "appliance",
    "dimensions": [
      0.18,
      0.13,
      0.03
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "alarm",
      "keypad",
      "panel",
      "security",
      "interface",
      "controller",
      "modern",
      "minimalist",
      "digital",
      "plastic",
      "white",
      "electronic",
      "safety",
      "automation",
      "smart"
    ]
  },
  {
    "slug": "ball",
    "catalogId": "ball",
    "name": "Ball",
    "category": "outdoor",
    "dimensions": [
      0.24,
      0.24,
      0.24
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "ball",
      "sphere",
      "orb",
      "globe",
      "round",
      "modern",
      "minimalist",
      "decor",
      "garden",
      "patio",
      "sculpture",
      "ornament",
      "accent",
      "circular",
      "contemporary"
    ]
  },
  {
    "slug": "barbell",
    "catalogId": "barbell",
    "name": "Barbell",
    "category": "furniture",
    "dimensions": [
      0.38,
      0.38,
      1.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "barbell",
      "weight",
      "steel",
      "iron",
      "metal",
      "gym",
      "fitness",
      "industrial",
      "workout",
      "strength",
      "training",
      "lifting",
      "chrome",
      "exercise"
    ]
  },
  {
    "slug": "barbell-stand",
    "catalogId": "barbell-stand",
    "name": "Barbell Stand",
    "category": "furniture",
    "dimensions": [
      1.34,
      1.22,
      1.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "rack",
      "stand",
      "holder",
      "storage",
      "metal",
      "steel",
      "industrial",
      "fitness",
      "gym",
      "weightlifting",
      "training",
      "minimalist",
      "black",
      "organizer"
    ]
  },
  {
    "slug": "basket-hoop",
    "catalogId": "basket-hoop",
    "name": "Basket Hoop",
    "category": "outdoor",
    "dimensions": [
      0.58,
      1.78,
      0.56
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "hoop",
      "basketball",
      "rim",
      "net",
      "goal",
      "sporty",
      "recreation",
      "outdoor",
      "metal",
      "steel",
      "athletic",
      "game",
      "play",
      "leisure",
      "activity"
    ]
  },
  {
    "slug": "bathroom-sink",
    "catalogId": "bathroom-sink",
    "name": "Bathroom Sink",
    "category": "bathroom",
    "dimensions": [
      1.83,
      0.97,
      0.63
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "sink",
      "basin",
      "lavatory",
      "washbasin",
      "vanity",
      "modern",
      "minimalist",
      "ceramic",
      "porcelain",
      "white",
      "plumbing",
      "washing",
      "bathroom",
      "hygiene"
    ]
  },
  {
    "slug": "bathtub",
    "catalogId": "bathtub",
    "name": "Bathtub",
    "category": "bathroom",
    "dimensions": [
      2.34,
      0.79,
      1.11
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "bathtub",
      "tub",
      "bath",
      "soaking",
      "modern",
      "minimalist",
      "porcelain",
      "acrylic",
      "ceramic",
      "bathroom",
      "relaxation",
      "spa"
    ]
  },
  {
    "slug": "bean-bag",
    "catalogId": "bean-bag",
    "name": "Bean Bag",
    "category": "furniture",
    "dimensions": [
      0.95,
      0.75,
      0.95
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "bean bag"
    ]
  },
  {
    "slug": "bedside-table",
    "catalogId": "bedside-table",
    "name": "Bedside Table",
    "category": "furniture",
    "dimensions": [
      0.45,
      0.48,
      0.46
    ],
    "hasSurface": true,
    "surfaceHeight": 0.48,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "nightstand",
      "table",
      "bedroom",
      "storage",
      "wood",
      "modern",
      "minimalist",
      "stand",
      "drawer",
      "furniture",
      "cabinet",
      "bedside"
    ]
  },
  {
    "slug": "books",
    "catalogId": "books",
    "name": "Books",
    "category": "furniture",
    "dimensions": [
      0.22,
      0.22,
      0.18
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "books",
      "novels",
      "literature",
      "reading",
      "vintage",
      "classic",
      "decorative",
      "paper",
      "leather",
      "library",
      "study",
      "office",
      "decor",
      "shelf",
      "antique"
    ]
  },
  {
    "slug": "bookshelf",
    "catalogId": "bookshelf",
    "name": "Bookshelf",
    "category": "furniture",
    "dimensions": [
      0.93,
      1.99,
      0.33
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "bookshelf",
      "bookcase",
      "shelving",
      "storage",
      "organizer",
      "modern",
      "minimalist",
      "wood",
      "metal",
      "industrial",
      "library",
      "office",
      "furniture",
      "display",
      "timber"
    ]
  },
  {
    "slug": "bunkbed",
    "catalogId": "bunkbed",
    "name": "Bunkbed",
    "category": "furniture",
    "dimensions": [
      1.65,
      1.55,
      0.99
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "bunkbed",
      "bed",
      "sleeper",
      "loft",
      "bedroom",
      "kids",
      "wood",
      "metal",
      "modern",
      "sleeping",
      "ladder",
      "rustic",
      "dormitory",
      "furniture"
    ]
  },
  {
    "slug": "bush",
    "catalogId": "bush",
    "name": "Bush",
    "category": "outdoor",
    "dimensions": [
      3,
      1.04,
      1.01
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "bush",
      "shrub",
      "plant",
      "greenery",
      "foliage",
      "hedge",
      "natural",
      "organic",
      "lush",
      "landscaping",
      "garden",
      "yard",
      "botanical",
      "outdoor",
      "decorative"
    ]
  },
  {
    "slug": "cactus",
    "catalogId": "cactus",
    "name": "Cactus",
    "category": "furniture",
    "dimensions": [
      0.34,
      0.39,
      0.27
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "cactus",
      "rack",
      "stand",
      "hanger",
      "sculpture",
      "decor",
      "modern",
      "contemporary",
      "pop",
      "green",
      "organizer",
      "storage",
      "sculptural"
    ]
  },
  {
    "slug": "car-toy",
    "catalogId": "car-toy",
    "name": "Car Toy",
    "category": "furniture",
    "dimensions": [
      0.31,
      0.38,
      0.6
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "car",
      "toy",
      "vehicle",
      "racer",
      "play",
      "nursery",
      "playroom",
      "wooden",
      "vintage",
      "decor",
      "kids",
      "child",
      "classic",
      "miniature",
      "hobby"
    ]
  },
  {
    "slug": "ceiling-fan",
    "catalogId": "ceiling-fan",
    "name": "Ceiling fan",
    "category": "appliance",
    "dimensions": [
      0.92,
      0.35,
      1.04
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "fan",
      "ventilator",
      "cooling",
      "airflow",
      "blades",
      "modern",
      "industrial",
      "metal",
      "wood",
      "appliance",
      "ventilation",
      "breeze",
      "climate",
      "circulation"
    ]
  },
  {
    "slug": "ceiling-lamp",
    "catalogId": "ceiling-lamp",
    "name": "Ceiling Lamp",
    "category": "furniture",
    "dimensions": [
      0.55,
      0.86,
      0.55
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "lamp",
      "light",
      "chandelier",
      "pendant",
      "luminaire",
      "fixture",
      "lighting",
      "modern",
      "minimalist",
      "glass",
      "metal",
      "indoor",
      "illumination",
      "interior"
    ]
  },
  {
    "slug": "ceiling-light",
    "catalogId": "ceiling-light",
    "name": "Ceiling Light",
    "category": "furniture",
    "dimensions": [
      0.42,
      0.14,
      0.42
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "ceiling light"
    ]
  },
  {
    "slug": "circular-ceiling-light",
    "catalogId": "circular-ceiling-light",
    "name": "Circular Ceiling Light",
    "category": "furniture",
    "dimensions": [
      0.46,
      0.1,
      0.46
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "circular ceiling light"
    ]
  },
  {
    "slug": "closet",
    "catalogId": "closet",
    "name": "Closet",
    "category": "furniture",
    "dimensions": [
      1.95,
      2.26,
      0.6
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "closet",
      "wardrobe",
      "armoire",
      "cabinet",
      "storage",
      "organization",
      "wood",
      "bedroom",
      "modern",
      "minimalist",
      "clothing",
      "apparel",
      "cupboard",
      "locker"
    ]
  },
  {
    "slug": "coat-rack",
    "catalogId": "coat-rack",
    "name": "Coat Rack",
    "category": "furniture",
    "dimensions": [
      0.33,
      1.76,
      0.33
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "coatrack",
      "rack",
      "hanger",
      "valet",
      "organizer",
      "storage",
      "entryway",
      "hallway",
      "minimalist",
      "metal",
      "wood",
      "mudroom",
      "hooks",
      "clothes"
    ]
  },
  {
    "slug": "coffee-machine",
    "catalogId": "coffee-machine",
    "name": "Coffee Machine",
    "category": "appliance",
    "dimensions": [
      0.16,
      0.24,
      0.23
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "coffee",
      "machine",
      "maker",
      "espresso",
      "brewer",
      "kitchen",
      "appliance",
      "modern",
      "metal",
      "sleek",
      "black",
      "silver",
      "beverage",
      "brewing"
    ]
  },
  {
    "slug": "coffee-table",
    "catalogId": "coffee-table",
    "name": "Coffee Table",
    "category": "furniture",
    "dimensions": [
      1.72,
      0.3,
      1.04
    ],
    "hasSurface": true,
    "surfaceHeight": 0.3,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "table",
      "cocktail",
      "wood",
      "modern",
      "minimalist",
      "furniture",
      "living",
      "lounge",
      "walnut",
      "metal",
      "glass",
      "surface",
      "decor"
    ]
  },
  {
    "slug": "column",
    "catalogId": "column",
    "name": "Column",
    "category": "furniture",
    "dimensions": [
      0.5,
      2.5,
      0.5
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "column",
      "pillar",
      "pedestal",
      "plinth",
      "stand",
      "marble",
      "stone",
      "classical",
      "roman",
      "greek",
      "decorative",
      "architectural",
      "antique",
      "support",
      "base"
    ]
  },
  {
    "slug": "computer",
    "catalogId": "computer",
    "name": "Computer",
    "category": "appliance",
    "dimensions": [
      0.68,
      0.48,
      0.19
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "computer",
      "desktop",
      "workstation",
      "monitor",
      "technology",
      "office",
      "electronics",
      "modern",
      "sleek",
      "metal",
      "silver",
      "minimalist",
      "hardware",
      "productivity"
    ]
  },
  {
    "slug": "couch-medium",
    "catalogId": "couch-medium",
    "name": "Couch Medium",
    "category": "furniture",
    "dimensions": [
      1.75,
      0.82,
      0.9
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "couch medium"
    ]
  },
  {
    "slug": "couch-small",
    "catalogId": "couch-small",
    "name": "Couch Small",
    "category": "furniture",
    "dimensions": [
      1.35,
      0.82,
      0.86
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "couch small"
    ]
  },
  {
    "slug": "cutting-board",
    "catalogId": "cutting-board",
    "name": "Cutting Board",
    "category": "kitchen",
    "dimensions": [
      0.27,
      0.07,
      0.41
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "board",
      "wood",
      "kitchen",
      "prep",
      "chopping",
      "serving",
      "block",
      "rustic",
      "culinary",
      "timber",
      "natural",
      "chef",
      "cooking"
    ]
  },
  {
    "slug": "desk",
    "catalogId": "desk",
    "name": "Desk",
    "category": "furniture",
    "dimensions": [
      1.4,
      0.75,
      0.7
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "desk"
    ]
  },
  {
    "slug": "dining-chair",
    "catalogId": "dining-chair",
    "name": "Dining Chair",
    "category": "furniture",
    "dimensions": [
      0.47,
      0.87,
      0.5
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "chair",
      "seating",
      "dining",
      "furniture",
      "modern",
      "wood",
      "upholstered",
      "kitchen",
      "seat",
      "minimalist",
      "timber",
      "bistro"
    ]
  },
  {
    "slug": "dining-table",
    "catalogId": "dining-table",
    "name": "Dining Table",
    "category": "furniture",
    "dimensions": [
      2.16,
      0.7,
      0.95
    ],
    "hasSurface": true,
    "surfaceHeight": 0.7,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "table",
      "dining",
      "furniture",
      "wood",
      "modern",
      "minimalist",
      "kitchen",
      "eating",
      "surface",
      "contemporary",
      "gathering",
      "walnut"
    ]
  },
  {
    "slug": "dining-table-mo9ms5yh",
    "catalogId": "dining-table-mo9ms5yh",
    "name": "Dining table",
    "category": "furniture",
    "dimensions": [
      2,
      0.77,
      0.91
    ],
    "hasSurface": true,
    "surfaceHeight": 0.77,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "dining",
      "table",
      "dinette",
      "wood",
      "oak",
      "modern",
      "minimalist",
      "scandinavian",
      "rectangular",
      "kitchen",
      "mealtime",
      "entertaining"
    ]
  },
  {
    "slug": "dishwasher-movn72ls",
    "catalogId": "dishwasher-movn72ls",
    "name": "Dishwasher",
    "category": "appliance",
    "dimensions": [
      0.79,
      1.01,
      0.76
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "dishwasher",
      "appliance",
      "kitchen",
      "floor"
    ]
  },
  {
    "slug": "door",
    "catalogId": "door",
    "name": "Door",
    "category": "architectural",
    "dimensions": [
      0.92,
      2.1,
      0.1
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "door"
    ]
  },
  {
    "slug": "door-bar",
    "catalogId": "door-bar",
    "name": "Door Bar",
    "category": "architectural",
    "dimensions": [
      0.96,
      2.12,
      0.12
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "door bar"
    ]
  },
  {
    "slug": "door-with-bar",
    "catalogId": "door-with-bar",
    "name": "Door With Bar",
    "category": "architectural",
    "dimensions": [
      0.96,
      2.12,
      0.12
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "door with bar"
    ]
  },
  {
    "slug": "doorway-front",
    "catalogId": "doorway-front",
    "name": "Doorway Front",
    "category": "architectural",
    "dimensions": [
      1.1,
      2.2,
      0.18
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "doorway front"
    ]
  },
  {
    "slug": "double-bed",
    "catalogId": "double-bed",
    "name": "Double Bed",
    "category": "furniture",
    "dimensions": [
      1.52,
      0.71,
      2
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "bed",
      "bedstead",
      "double",
      "frame",
      "bedroom",
      "sleeping",
      "modern",
      "minimalist",
      "upholstered",
      "wood",
      "sleep",
      "furniture",
      "contemporary"
    ]
  },
  {
    "slug": "dresser",
    "catalogId": "dresser",
    "name": "Dresser",
    "category": "furniture",
    "dimensions": [
      1.23,
      0.73,
      0.61
    ],
    "hasSurface": true,
    "surfaceHeight": 0.73,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "dresser",
      "chest",
      "bureau",
      "storage",
      "bedroom",
      "drawers",
      "wood",
      "modern",
      "organization",
      "cabinet",
      "rustic",
      "minimalist"
    ]
  },
  {
    "slug": "drying-rack",
    "catalogId": "drying-rack",
    "name": "Drying Rack",
    "category": "bathroom",
    "dimensions": [
      1.79,
      1.05,
      0.58
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "dryer",
      "rack",
      "airer",
      "laundry",
      "hanging",
      "organizer",
      "metal",
      "steel",
      "modern",
      "minimalist",
      "storage",
      "bathroom"
    ]
  },
  {
    "slug": "easel",
    "catalogId": "easel",
    "name": "Easel",
    "category": "furniture",
    "dimensions": [
      0.99,
      2.32,
      0.55
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "easel",
      "stand",
      "tripod",
      "art",
      "studio",
      "wood",
      "display",
      "canvas",
      "atelier",
      "presentation",
      "wooden",
      "sketching",
      "painting",
      "decor"
    ]
  },
  {
    "slug": "electric-panel",
    "catalogId": "electric-panel",
    "name": "Electric Panel",
    "category": "appliance",
    "dimensions": [
      0.4,
      0.98,
      0.11
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "breaker",
      "box",
      "fusebox",
      "electrical",
      "utility",
      "industrial",
      "metal",
      "steel",
      "power",
      "circuit",
      "technical",
      "maintenance",
      "energy",
      "appliance"
    ]
  },
  {
    "slug": "ev-wall-charger",
    "catalogId": "ev-wall-charger",
    "name": "Ev-wall-charger",
    "category": "appliance",
    "dimensions": [
      0.29,
      0.65,
      0.17
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "charger",
      "station",
      "electric",
      "vehicle",
      "automotive",
      "garage",
      "modern",
      "minimalist",
      "power",
      "energy",
      "appliance",
      "tech",
      "sleek",
      "plastic",
      "black"
    ]
  },
  {
    "slug": "exercise-bike",
    "catalogId": "exercise-bike",
    "name": "Exercise Bike",
    "category": "furniture",
    "dimensions": [
      0.58,
      1.24,
      1.12
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "exercise bike"
    ]
  },
  {
    "slug": "exit-sign",
    "catalogId": "exit-sign",
    "name": "Exit Sign",
    "category": "appliance",
    "dimensions": [
      0.54,
      0.27,
      0.1
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "sign",
      "signage",
      "exit",
      "emergency",
      "safety",
      "wayfinding",
      "directional",
      "lighting",
      "led",
      "commercial",
      "industrial",
      "marker",
      "egress",
      "appliance"
    ]
  },
  {
    "slug": "fence",
    "catalogId": "fence",
    "name": "Fence",
    "category": "outdoor",
    "dimensions": [
      2,
      1.2,
      0.1
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "fence"
    ]
  },
  {
    "slug": "fir-tree",
    "catalogId": "fir-tree",
    "name": "Fir",
    "category": "outdoor",
    "dimensions": [
      0.27,
      3,
      0.23
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "fir",
      "tree",
      "plant",
      "evergreen",
      "conifer",
      "foliage",
      "greenery",
      "natural",
      "garden",
      "outdoor",
      "botanical",
      "rustic",
      "alpine",
      "woodland"
    ]
  },
  {
    "slug": "fire-alarm",
    "catalogId": "fire-alarm",
    "name": "Fire Alarm",
    "category": "appliance",
    "dimensions": [
      0.14,
      0.18,
      0.06
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "fire alarm"
    ]
  },
  {
    "slug": "fire-detector",
    "catalogId": "fire-detector",
    "name": "Fire Detector",
    "category": "appliance",
    "dimensions": [
      0.12,
      0.19,
      0.07
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "detector",
      "alarm",
      "sensor",
      "smoke",
      "alert",
      "safety",
      "security",
      "protection",
      "appliance",
      "white",
      "plastic",
      "minimalist",
      "modern",
      "warning",
      "electronic"
    ]
  },
  {
    "slug": "fire-extinguisher",
    "catalogId": "fire-extinguisher",
    "name": "Fire Extinguisher",
    "category": "appliance",
    "dimensions": [
      0.2,
      0.56,
      0.2
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "fire extinguisher"
    ]
  },
  {
    "slug": "fireplace-movn1fnn",
    "catalogId": "fireplace-movn1fnn",
    "name": "Fireplace",
    "category": "furniture",
    "dimensions": [
      1,
      0.83,
      0.18
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "fireplace",
      "hearth",
      "mantel",
      "wall"
    ]
  },
  {
    "slug": "flat-screen-tv",
    "catalogId": "flat-screen-tv",
    "name": "Flat Screen Tv",
    "category": "appliance",
    "dimensions": [
      1.45,
      0.86,
      0.08
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "flat screen tv"
    ]
  },
  {
    "slug": "floor-lamp",
    "catalogId": "floor-lamp",
    "name": "Floor Lamp",
    "category": "furniture",
    "dimensions": [
      0.7,
      1.86,
      0.69
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "lamp",
      "luminaire",
      "light",
      "torchere",
      "lighting",
      "illumination",
      "metal",
      "brass",
      "modern",
      "minimalist",
      "industrial",
      "decor",
      "ambient",
      "reading",
      "sleek"
    ]
  },
  {
    "slug": "freezer",
    "catalogId": "freezer",
    "name": "Freezer",
    "category": "kitchen",
    "dimensions": [
      0.76,
      1.75,
      0.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "freezer"
    ]
  },
  {
    "slug": "fridge",
    "catalogId": "fridge",
    "name": "Fridge",
    "category": "kitchen",
    "dimensions": [
      0.7,
      1.92,
      0.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "fridge",
      "refrigerator",
      "freezer",
      "appliance",
      "kitchen",
      "storage",
      "cooling",
      "metal",
      "steel",
      "modern",
      "industrial",
      "minimalist",
      "silver",
      "sleek"
    ]
  },
  {
    "slug": "fruits",
    "catalogId": "fruits",
    "name": "Fruits",
    "category": "kitchen",
    "dimensions": [
      0.39,
      0.27,
      0.39
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "fruit",
      "produce",
      "food",
      "kitchen",
      "dining",
      "centerpiece",
      "tabletop",
      "vibrant",
      "fresh",
      "organic",
      "natural",
      "accessory",
      "decor",
      "colorful"
    ]
  },
  {
    "slug": "frying-pan",
    "catalogId": "frying-pan",
    "name": "Frying Pan",
    "category": "kitchen",
    "dimensions": [
      0.36,
      0.09,
      0.64
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "frying",
      "pan",
      "skillet",
      "cookware",
      "kitchen",
      "cooking",
      "metal",
      "steel",
      "nonstick",
      "culinary",
      "modern",
      "chef",
      "stove",
      "utensil"
    ]
  },
  {
    "slug": "glass-door",
    "catalogId": "glass-door",
    "name": "Glass Door",
    "category": "architectural",
    "dimensions": [
      0.96,
      2.12,
      0.1
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "glass door"
    ]
  },
  {
    "slug": "guitar",
    "catalogId": "guitar",
    "name": "Guitar",
    "category": "furniture",
    "dimensions": [
      0.4,
      1.18,
      0.09
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "guitar",
      "instrument",
      "musical",
      "wood",
      "acoustic",
      "vintage",
      "classic",
      "decor",
      "mahogany",
      "string",
      "art",
      "hobby"
    ]
  },
  {
    "slug": "hedge",
    "catalogId": "hedge",
    "name": "Hedge",
    "category": "outdoor",
    "dimensions": [
      2.2,
      1.1,
      0.65
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "hedge"
    ]
  },
  {
    "slug": "herman-miller-aeron-mo8x36k9",
    "catalogId": "herman-miller-aeron-mo8x36k9",
    "name": "Herman Miller Aeron",
    "category": "furniture",
    "dimensions": [
      0.67,
      1.06,
      0.66
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "office"
    ]
  },
  {
    "slug": "high-fence",
    "catalogId": "high-fence",
    "name": "High Fence",
    "category": "outdoor",
    "dimensions": [
      2,
      1.85,
      0.1
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "high fence"
    ]
  },
  {
    "slug": "hood",
    "catalogId": "hood",
    "name": "Hood",
    "category": "kitchen",
    "dimensions": [
      1.21,
      0.52,
      0.51
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "hood",
      "vent",
      "extractor",
      "ventilation",
      "kitchen",
      "cooking",
      "appliance",
      "metal",
      "steel",
      "stainless",
      "modern",
      "sleek",
      "industrial",
      "minimalist"
    ]
  },
  {
    "slug": "hydrant",
    "catalogId": "hydrant",
    "name": "Hydrant",
    "category": "appliance",
    "dimensions": [
      0.64,
      0.88,
      0.64
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "hydrant",
      "faucet",
      "spigot",
      "valve",
      "metal",
      "iron",
      "industrial",
      "vintage",
      "retro",
      "plumbing",
      "water",
      "utility",
      "outdoor",
      "garden",
      "red"
    ]
  },
  {
    "slug": "ikea-kallax-1x4-moa2y49n",
    "catalogId": "ikea-kallax-1x4-moa2y49n",
    "name": "Ikea Kallax 2x4",
    "category": "furniture",
    "dimensions": [
      1.09,
      2.06,
      0.55
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "shelf",
      "bookcase",
      "shelving",
      "storage",
      "organizer",
      "cubby",
      "cube",
      "scandinavian",
      "modern",
      "minimalist",
      "wood",
      "laminate",
      "display",
      "modular"
    ]
  },
  {
    "slug": "indoor-plant",
    "catalogId": "indoor-plant",
    "name": "Indoor Plant",
    "category": "furniture",
    "dimensions": [
      0.69,
      1.63,
      0.83
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "plant",
      "greenery",
      "botanical",
      "foliage",
      "houseplant",
      "organic",
      "natural",
      "modern",
      "minimalist",
      "tropical",
      "decor",
      "accent",
      "green",
      "ceramic"
    ]
  },
  {
    "slug": "iron",
    "catalogId": "iron",
    "name": "Iron",
    "category": "appliance",
    "dimensions": [
      0.36,
      0.24,
      0.21
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "iron",
      "steamer",
      "laundry",
      "clothing",
      "modern",
      "metal",
      "plastic",
      "ceramic",
      "garment",
      "pressing",
      "household",
      "utility",
      "appliance",
      "sleek"
    ]
  },
  {
    "slug": "ironing-board",
    "catalogId": "ironing-board",
    "name": "Ironing Board",
    "category": "furniture",
    "dimensions": [
      1.31,
      0.96,
      0.48
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "ironing",
      "board",
      "laundry",
      "foldable",
      "metal",
      "utility",
      "pressing",
      "collapsible",
      "stand",
      "table",
      "organization",
      "industrial"
    ]
  },
  {
    "slug": "kettle",
    "catalogId": "kettle",
    "name": "Kettle",
    "category": "appliance",
    "dimensions": [
      0.24,
      0.25,
      0.18
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "kettle",
      "teapot",
      "boiler",
      "electric",
      "kitchen",
      "appliance",
      "metal",
      "steel",
      "modern",
      "tea",
      "coffee",
      "boiling",
      "beverage",
      "breakfast"
    ]
  },
  {
    "slug": "kitchen",
    "catalogId": "kitchen",
    "name": "Kitchen",
    "category": "kitchen",
    "dimensions": [
      2.38,
      1.03,
      0.84
    ],
    "hasSurface": true,
    "surfaceHeight": 0.797,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "kitchen",
      "cabinetry",
      "cabinet",
      "island",
      "cooking",
      "storage",
      "modern",
      "contemporary",
      "minimalist",
      "wood",
      "marble",
      "culinary",
      "pantry"
    ]
  },
  {
    "slug": "kitchen-cabinet",
    "catalogId": "kitchen-cabinet",
    "name": "Kitchen Cabinet",
    "category": "kitchen",
    "dimensions": [
      1.65,
      1.09,
      0.77
    ],
    "hasSurface": true,
    "surfaceHeight": 1.09,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "cabinet",
      "cupboard",
      "storage",
      "kitchen",
      "shaker",
      "pantry",
      "wood",
      "timber",
      "modern",
      "contemporary",
      "minimalist",
      "organization"
    ]
  },
  {
    "slug": "kitchen-counter",
    "catalogId": "kitchen-counter",
    "name": "Kitchen Counter",
    "category": "kitchen",
    "dimensions": [
      1.96,
      0.73,
      0.63
    ],
    "hasSurface": true,
    "surfaceHeight": 0.73,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "counter",
      "countertop",
      "island",
      "surface",
      "workspace",
      "stone",
      "granite",
      "marble",
      "modern",
      "kitchen",
      "cooking",
      "prep",
      "sleek",
      "polished"
    ]
  },
  {
    "slug": "kitchen-fridge",
    "catalogId": "kitchen-fridge",
    "name": "Kitchen Fridge",
    "category": "furniture",
    "dimensions": [
      0.8,
      0.8,
      0.8
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "kitchen fridge"
    ]
  },
  {
    "slug": "kitchen-shelf",
    "catalogId": "kitchen-shelf",
    "name": "Kitchen Shelf",
    "category": "kitchen",
    "dimensions": [
      2.21,
      0.89,
      0.52
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "shelf",
      "shelving",
      "rack",
      "ledge",
      "storage",
      "organizer",
      "kitchen",
      "pantry",
      "modern",
      "minimalist",
      "industrial",
      "wood",
      "metal",
      "utility"
    ]
  },
  {
    "slug": "kitchen-utensils",
    "catalogId": "kitchen-utensils",
    "name": "Kitchen Utensils",
    "category": "kitchen",
    "dimensions": [
      0.23,
      0.49,
      0.21
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "utensils",
      "tools",
      "kitchenware",
      "cooking",
      "prep",
      "steel",
      "silicone",
      "wood",
      "modern",
      "gadgets",
      "accessories",
      "silverware",
      "chef",
      "serving",
      "baking"
    ]
  },
  {
    "slug": "laundry-bag",
    "catalogId": "laundry-bag",
    "name": "Laundry Bag",
    "category": "bathroom",
    "dimensions": [
      0.46,
      0.78,
      0.48
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "laundry",
      "bag",
      "hamper",
      "basket",
      "canvas",
      "fabric",
      "storage",
      "organization",
      "modern",
      "minimalist",
      "utility",
      "cleaning",
      "linen"
    ]
  },
  {
    "slug": "livingroom-chair",
    "catalogId": "livingroom-chair",
    "name": "Livingroom Chair",
    "category": "furniture",
    "dimensions": [
      1.1,
      0.75,
      1.07
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "chair",
      "armchair",
      "seating",
      "lounge",
      "upholstered",
      "modern",
      "fabric",
      "furniture",
      "minimalist",
      "comfort",
      "accent",
      "lounger"
    ]
  },
  {
    "slug": "lounge-chair",
    "catalogId": "lounge-chair",
    "name": "Lounge Chair",
    "category": "furniture",
    "dimensions": [
      0.68,
      1.03,
      1.26
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "chair",
      "armchair",
      "seating",
      "lounge",
      "seat",
      "modern",
      "contemporary",
      "minimalist",
      "comfort",
      "relaxation",
      "upholstered",
      "interior",
      "furniture"
    ]
  },
  {
    "slug": "low-fence",
    "catalogId": "low-fence",
    "name": "Low Fence",
    "category": "outdoor",
    "dimensions": [
      2,
      0.75,
      0.1
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "low fence"
    ]
  },
  {
    "slug": "medium-fence",
    "catalogId": "medium-fence",
    "name": "Medium Fence",
    "category": "outdoor",
    "dimensions": [
      2,
      1.25,
      0.1
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "medium fence"
    ]
  },
  {
    "slug": "microwave",
    "catalogId": "microwave",
    "name": "Microwave",
    "category": "kitchen",
    "dimensions": [
      0.52,
      0.27,
      0.41
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "microwave",
      "oven",
      "appliance",
      "kitchen",
      "cooking",
      "heating",
      "metal",
      "steel",
      "modern",
      "sleek",
      "black",
      "silver",
      "electronics",
      "glass",
      "contemporary"
    ]
  },
  {
    "slug": "my-leather-couch-modp80ha",
    "catalogId": "my-leather-couch-modp80ha",
    "name": "My leather couch",
    "category": "furniture",
    "dimensions": [
      2,
      0.67,
      0.61
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": []
  },
  {
    "slug": "office-chair",
    "catalogId": "office-chair",
    "name": "Office Chair",
    "category": "furniture",
    "dimensions": [
      0.66,
      1.16,
      0.69
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "chair",
      "seating",
      "ergonomic",
      "swivel",
      "office",
      "desk",
      "mesh",
      "leather",
      "modern",
      "task",
      "workspace",
      "professional",
      "computer"
    ]
  },
  {
    "slug": "office-table",
    "catalogId": "office-table",
    "name": "Office Table",
    "category": "furniture",
    "dimensions": [
      1.51,
      0.76,
      0.62
    ],
    "hasSurface": true,
    "surfaceHeight": 0.75,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "desk",
      "table",
      "workstation",
      "furniture",
      "office",
      "work",
      "study",
      "writing",
      "modern",
      "minimalist",
      "industrial",
      "wood",
      "metal"
    ]
  },
  {
    "slug": "outdoor-playhouse",
    "catalogId": "outdoor-playhouse",
    "name": "Outdoor Playhouse",
    "category": "outdoor",
    "dimensions": [
      0.3,
      0.47,
      0.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "playhouse",
      "cottage",
      "cabin",
      "fort",
      "wood",
      "cedar",
      "garden",
      "backyard",
      "kids",
      "children",
      "play",
      "recreation",
      "outdoor",
      "rustic",
      "timber"
    ]
  },
  {
    "slug": "palm",
    "catalogId": "palm",
    "name": "Palm",
    "category": "outdoor",
    "dimensions": [
      0.525,
      4.5,
      0.496
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "palm",
      "tree",
      "plant",
      "tropical",
      "exotic",
      "foliage",
      "greenery",
      "botanical",
      "garden",
      "patio",
      "outdoor",
      "lush",
      "organic",
      "nature"
    ]
  },
  {
    "slug": "parking-spot",
    "catalogId": "parking-spot",
    "name": "Parking Spot",
    "category": "outdoor",
    "dimensions": [
      4.95,
      0.12,
      2.28
    ],
    "hasSurface": true,
    "surfaceHeight": 0.015,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "parking",
      "space",
      "stall",
      "driveway",
      "pavement",
      "asphalt",
      "concrete",
      "urban",
      "industrial",
      "utility",
      "vehicle",
      "outdoor"
    ]
  },
  {
    "slug": "patio-umbrella",
    "catalogId": "patio-umbrella",
    "name": "Patio Umbrella",
    "category": "outdoor",
    "dimensions": [
      0.139,
      3.603,
      0.15
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "umbrella",
      "parasol",
      "shade",
      "canopy",
      "sunshade",
      "outdoor",
      "patio",
      "garden",
      "modern",
      "polyester",
      "fabric",
      "aluminum",
      "poolside",
      "protection",
      "summer"
    ]
  },
  {
    "slug": "piano",
    "catalogId": "piano",
    "name": "Piano",
    "category": "furniture",
    "dimensions": [
      1.54,
      1.44,
      0.69
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "piano",
      "instrument",
      "musical",
      "grand",
      "upright",
      "keyboard",
      "wood",
      "polished",
      "lacquer",
      "ebony",
      "classic",
      "traditional",
      "music",
      "entertainment",
      "luxury"
    ]
  },
  {
    "slug": "picture",
    "catalogId": "picture",
    "name": "Picture",
    "category": "furniture",
    "dimensions": [
      1.47,
      0.82,
      0.06
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "picture",
      "frame",
      "art",
      "artwork",
      "print",
      "canvas",
      "decor",
      "modern",
      "abstract",
      "minimalist",
      "decorative",
      "glass",
      "wood",
      "illustration",
      "portrait"
    ]
  },
  {
    "slug": "pillar",
    "catalogId": "pillar",
    "name": "Pillar",
    "category": "outdoor",
    "dimensions": [
      0.34,
      1.26,
      0.3
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "pillar",
      "column",
      "pedestal",
      "plinth",
      "stone",
      "concrete",
      "classical",
      "architectural",
      "garden",
      "ornament",
      "decoration",
      "support"
    ]
  },
  {
    "slug": "pool-table",
    "catalogId": "pool-table",
    "name": "Pool table",
    "category": "furniture",
    "dimensions": [
      2.11,
      0.98,
      3.5
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "pool",
      "billiards",
      "snooker",
      "table",
      "recreation",
      "leisure",
      "entertainment",
      "wood",
      "felt",
      "gaming",
      "traditional",
      "luxury",
      "classic",
      "hobby",
      "furniture"
    ]
  },
  {
    "slug": "power-outlet-moa09g0o",
    "catalogId": "power-outlet-moa09g0o",
    "name": "Power Outlet",
    "category": "appliance",
    "dimensions": [
      0.09,
      0.09,
      0.03
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "electric"
    ]
  },
  {
    "slug": "recessed-light",
    "catalogId": "recessed-light",
    "name": "Recessed Light",
    "category": "furniture",
    "dimensions": [
      0.23,
      0.06,
      0.23
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "recessed",
      "downlight",
      "spotlight",
      "lighting",
      "fixture",
      "modern",
      "minimalist",
      "metal",
      "aluminum",
      "luminaire",
      "ambient",
      "illumination",
      "architectural",
      "can"
    ]
  },
  {
    "slug": "rectangular-carpet",
    "catalogId": "rectangular-carpet",
    "name": "Rectangular Carpet",
    "category": "furniture",
    "dimensions": [
      2.78,
      0.04,
      1.81
    ],
    "hasSurface": true,
    "surfaceHeight": 0.03,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "carpet",
      "rug",
      "mat",
      "textile",
      "woven",
      "rectangular",
      "modern",
      "wool",
      "cotton",
      "minimalist",
      "decor",
      "plush"
    ]
  },
  {
    "slug": "rectangular-ceiling-light",
    "catalogId": "rectangular-ceiling-light",
    "name": "Rectangular Ceiling Light",
    "category": "furniture",
    "dimensions": [
      1.2,
      0.09,
      0.32
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "rectangular ceiling light"
    ]
  },
  {
    "slug": "rectangular-mirror",
    "catalogId": "rectangular-mirror",
    "name": "Rectangular Mirror",
    "category": "furniture",
    "dimensions": [
      0.68,
      1.05,
      0.04
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "rectangular mirror"
    ]
  },
  {
    "slug": "round-carpet",
    "catalogId": "round-carpet",
    "name": "Round Carpet",
    "category": "furniture",
    "dimensions": [
      1.99,
      0.05,
      1.99
    ],
    "hasSurface": true,
    "surfaceHeight": 0.04,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "carpet",
      "rug",
      "mat",
      "circular",
      "modern",
      "minimalist",
      "scandinavian",
      "textile",
      "woven",
      "decor",
      "accent",
      "wool",
      "fiber",
      "interior"
    ]
  },
  {
    "slug": "round-mirror",
    "catalogId": "round-mirror",
    "name": "Rounded Mirror",
    "category": "furniture",
    "dimensions": [
      0.57,
      0.57,
      0.05
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "mirror",
      "glass",
      "reflective",
      "circular",
      "oval",
      "modern",
      "minimalist",
      "contemporary",
      "scandinavian",
      "vanity",
      "decor",
      "curved",
      "reflection",
      "grooming"
    ]
  },
  {
    "slug": "scooter",
    "catalogId": "scooter",
    "name": "Scooter",
    "category": "outdoor",
    "dimensions": [
      0.85,
      0.85,
      0.45
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "scooter",
      "kickscooter",
      "transport",
      "mobility",
      "outdoor",
      "wheels",
      "metal",
      "aluminum",
      "modern",
      "sleek",
      "urban",
      "active",
      "travel",
      "ride",
      "commute"
    ]
  },
  {
    "slug": "sewing-machine",
    "catalogId": "sewing-machine",
    "name": "Sewing Machine",
    "category": "appliance",
    "dimensions": [
      0.83,
      0.68,
      0.32
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "sewing",
      "machine",
      "appliance",
      "tailor",
      "craft",
      "hobby",
      "textile",
      "metal",
      "plastic",
      "vintage",
      "modern",
      "industrial",
      "mending",
      "stitching"
    ]
  },
  {
    "slug": "shelf",
    "catalogId": "shelf",
    "name": "Shelf",
    "category": "furniture",
    "dimensions": [
      0.74,
      0.04,
      0.32
    ],
    "attachTo": "wall-side",
    "hasSurface": true,
    "surfaceHeight": 0.04,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "shelf",
      "shelving",
      "rack",
      "ledge",
      "storage",
      "organization",
      "display",
      "bookshelf",
      "modern",
      "minimalist",
      "furniture",
      "decor",
      "contemporary"
    ]
  },
  {
    "slug": "shower",
    "catalogId": "shower",
    "name": "Shower",
    "category": "bathroom",
    "dimensions": [
      0.92,
      2.05,
      0.92
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "shower"
    ]
  },
  {
    "slug": "shower-angle",
    "catalogId": "shower-angle",
    "name": "Angle Shower",
    "category": "bathroom",
    "dimensions": [
      0.83,
      1.81,
      0.83
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "shower",
      "enclosure",
      "cubicle",
      "modern",
      "glass",
      "corner",
      "bathroom",
      "chrome",
      "minimalist",
      "washing",
      "hygiene",
      "plumbing",
      "stall",
      "sleek"
    ]
  },
  {
    "slug": "shower-rug",
    "catalogId": "shower-rug",
    "name": "Shower Rug",
    "category": "bathroom",
    "dimensions": [
      0.77,
      0.03,
      0.48
    ],
    "hasSurface": true,
    "surfaceHeight": 0.03,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "rug",
      "mat",
      "bathmat",
      "absorbent",
      "cotton",
      "chenille",
      "modern",
      "soft",
      "minimalist",
      "spa",
      "bathroom",
      "hygiene",
      "plush",
      "microfiber",
      "woven"
    ]
  },
  {
    "slug": "shower-square",
    "catalogId": "shower-square",
    "name": "Squared Shower",
    "category": "bathroom",
    "dimensions": [
      0.81,
      1.8,
      0.81
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "large"
    ]
  },
  {
    "slug": "single-bed",
    "catalogId": "single-bed",
    "name": "Single Bed",
    "category": "furniture",
    "dimensions": [
      1.08,
      0.6,
      2.14
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "bedroom"
    ]
  },
  {
    "slug": "sink-cabinet",
    "catalogId": "sink-cabinet",
    "name": "Sink Cabinet",
    "category": "kitchen",
    "dimensions": [
      1.2,
      0.88,
      0.62
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "sink cabinet"
    ]
  },
  {
    "slug": "skate",
    "catalogId": "skate",
    "name": "Skate",
    "category": "outdoor",
    "dimensions": [
      0.86,
      0.11,
      0.2
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "leisure",
      "kids",
      "floor"
    ]
  },
  {
    "slug": "small-indoor-plant",
    "catalogId": "small-indoor-plant",
    "name": "Small Plant",
    "category": "furniture",
    "dimensions": [
      0.4,
      0.67,
      0.38
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "countertop",
      "decor",
      "vegetation"
    ]
  },
  {
    "slug": "smoke-detector",
    "catalogId": "smoke-detector",
    "name": "Smoke Detector",
    "category": "appliance",
    "dimensions": [
      0.16,
      0.05,
      0.16
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "ceiling",
      "safety"
    ]
  },
  {
    "slug": "sofa",
    "catalogId": "sofa",
    "name": "Sofa",
    "category": "furniture",
    "dimensions": [
      2.06,
      0.74,
      1.01
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "seating"
    ]
  },
  {
    "slug": "sprinkler",
    "catalogId": "sprinkler",
    "name": "Sprinkler",
    "category": "appliance",
    "dimensions": [
      0.09,
      0.04,
      0.09
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "ceiling",
      "safety"
    ]
  },
  {
    "slug": "stairs",
    "catalogId": "stairs",
    "name": "Stairs",
    "category": "architectural",
    "dimensions": [
      1.05,
      2.8,
      3.2
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "stairs"
    ]
  },
  {
    "slug": "standing-desk-mo8wgz95",
    "catalogId": "standing-desk-mo8wgz95",
    "name": "Standing Desk",
    "category": "furniture",
    "dimensions": [
      1.41,
      0.85,
      0.68
    ],
    "hasSurface": false,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "office"
    ]
  },
  {
    "slug": "stereo-speaker",
    "catalogId": "stereo-speaker",
    "name": "Stereo Speaker",
    "category": "appliance",
    "dimensions": [
      0.23,
      1,
      0.34
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "electronics"
    ]
  },
  {
    "slug": "stool",
    "catalogId": "stool",
    "name": "Stool",
    "category": "furniture",
    "dimensions": [
      0.52,
      1.16,
      0.55
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "seating"
    ]
  },
  {
    "slug": "stove",
    "catalogId": "stove",
    "name": "Stove",
    "category": "kitchen",
    "dimensions": [
      0.92,
      0.85,
      0.76
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "large"
    ]
  },
  {
    "slug": "sunbed",
    "catalogId": "sunbed",
    "name": "Sunbed",
    "category": "outdoor",
    "dimensions": [
      0.86,
      1.13,
      1.01
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "leisure",
      "seating",
      "floor"
    ]
  },
  {
    "slug": "suspended-fireplace",
    "catalogId": "suspended-fireplace",
    "name": "Suspended Fireplace",
    "category": "furniture",
    "dimensions": [
      0.92,
      2.4,
      0.92
    ],
    "attachTo": "ceiling",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "suspended fireplace"
    ]
  },
  {
    "slug": "table",
    "catalogId": "table",
    "name": "Table",
    "category": "furniture",
    "dimensions": [
      1.5,
      0.75,
      0.85
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "table"
    ]
  },
  {
    "slug": "table-lamp",
    "catalogId": "table-lamp",
    "name": "Table Lamp",
    "category": "furniture",
    "dimensions": [
      0.29,
      0.74,
      0.67
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "countertop",
      "lighting"
    ]
  },
  {
    "slug": "television",
    "catalogId": "television",
    "name": "Television",
    "category": "appliance",
    "dimensions": [
      1.62,
      1.07,
      0.38
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "electronics"
    ]
  },
  {
    "slug": "tesla",
    "catalogId": "tesla",
    "name": "Tesla Model Y",
    "category": "outdoor",
    "dimensions": [
      1.98,
      1.62,
      4.76
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "tesla",
      "car",
      "vehicle",
      "automobile",
      "electric",
      "modern",
      "minimalist",
      "sleek",
      "metal",
      "glass",
      "luxury",
      "transportation",
      "commuting"
    ]
  },
  {
    "slug": "thermostat",
    "catalogId": "thermostat",
    "name": "Thermostat",
    "category": "appliance",
    "dimensions": [
      0.1,
      0.1,
      0.01
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "wall",
      "climate",
      "electrical"
    ]
  },
  {
    "slug": "threadmill",
    "catalogId": "threadmill",
    "name": "Threadmill",
    "category": "furniture",
    "dimensions": [
      2.1,
      1.45,
      0.9
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "fitness"
    ]
  },
  {
    "slug": "toaster",
    "catalogId": "toaster",
    "name": "Toaster",
    "category": "appliance",
    "dimensions": [
      0.28,
      0.23,
      0.17
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "countertop",
      "electronics"
    ]
  },
  {
    "slug": "toilet",
    "catalogId": "toilet",
    "name": "Toilet",
    "category": "bathroom",
    "dimensions": [
      0.42,
      0.82,
      0.72
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "large"
    ]
  },
  {
    "slug": "toilet-brush",
    "catalogId": "toilet-brush",
    "name": "Toilet Brush",
    "category": "bathroom",
    "dimensions": [
      0.13,
      0.4,
      0.13
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "toilet brush"
    ]
  },
  {
    "slug": "toilet-paper",
    "catalogId": "toilet-paper",
    "name": "Toilet Paper",
    "category": "bathroom",
    "dimensions": [
      0.26,
      0.27,
      0.24
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "wall",
      "decor"
    ]
  },
  {
    "slug": "toy",
    "catalogId": "toy",
    "name": "Toy",
    "category": "furniture",
    "dimensions": [
      0.29,
      0.49,
      0.34
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "kids",
      "decor"
    ]
  },
  {
    "slug": "trash-bin",
    "catalogId": "trash-bin",
    "name": "Trash Bin",
    "category": "furniture",
    "dimensions": [
      0.35,
      0.59,
      0.42
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor"
    ]
  },
  {
    "slug": "tree",
    "catalogId": "tree",
    "name": "Tree",
    "category": "outdoor",
    "dimensions": [
      0.79,
      5,
      0.85
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "vegetation"
    ]
  },
  {
    "slug": "tub",
    "catalogId": "tub",
    "name": "Tub",
    "category": "bathroom",
    "dimensions": [
      1.75,
      0.62,
      0.85
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "tub"
    ]
  },
  {
    "slug": "tv-stand",
    "catalogId": "tv-stand",
    "name": "TV Stand",
    "category": "furniture",
    "dimensions": [
      1.86,
      0.35,
      0.32
    ],
    "hasSurface": true,
    "surfaceHeight": 0.35,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "storage"
    ]
  },
  {
    "slug": "urinal",
    "catalogId": "urinal",
    "name": "Urinal",
    "category": "bathroom",
    "dimensions": [
      0.4,
      0.65,
      0.35
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "wall",
      "bathroom",
      "urinal",
      "plumbing",
      "ceramic"
    ]
  },
  {
    "slug": "wall-art-06",
    "catalogId": "wall-art-06",
    "name": "Wall Art 06",
    "category": "furniture",
    "dimensions": [
      0.9,
      1.15,
      0.04
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "wall art 06"
    ]
  },
  {
    "slug": "wall-sink",
    "catalogId": "wall-sink",
    "name": "Wall Sink",
    "category": "bathroom",
    "dimensions": [
      0.62,
      0.34,
      0.46
    ],
    "attachTo": "wall-side",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "wall sink"
    ]
  },
  {
    "slug": "washing-machine",
    "catalogId": "washing-machine",
    "name": "Washing Machine",
    "category": "bathroom",
    "dimensions": [
      0.6,
      0.86,
      0.53
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "floor",
      "large",
      "electronics"
    ]
  },
  {
    "slug": "window-double",
    "catalogId": "window-double",
    "name": "Window Double",
    "category": "architectural",
    "dimensions": [
      1.5,
      1.35,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window double"
    ]
  },
  {
    "slug": "window-large",
    "catalogId": "window-large",
    "name": "Window Large",
    "category": "architectural",
    "dimensions": [
      2.2,
      1.55,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window large"
    ]
  },
  {
    "slug": "window-rectangle",
    "catalogId": "window-rectangle",
    "name": "Window Rectangle",
    "category": "architectural",
    "dimensions": [
      1.4,
      1.1,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window rectangle"
    ]
  },
  {
    "slug": "window-round",
    "catalogId": "window-round",
    "name": "Window Round",
    "category": "architectural",
    "dimensions": [
      0.9,
      0.9,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window round"
    ]
  },
  {
    "slug": "window-simple",
    "catalogId": "window-simple",
    "name": "Window Simple",
    "category": "architectural",
    "dimensions": [
      0.95,
      1.25,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window simple"
    ]
  },
  {
    "slug": "window-small",
    "catalogId": "window-small",
    "name": "Window Small",
    "category": "architectural",
    "dimensions": [
      0.65,
      0.75,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window small"
    ]
  },
  {
    "slug": "window-small-2",
    "catalogId": "window-small-2",
    "name": "Window Small 2",
    "category": "architectural",
    "dimensions": [
      0.65,
      0.95,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window small 2"
    ]
  },
  {
    "slug": "window-square",
    "catalogId": "window-square",
    "name": "Window Square",
    "category": "architectural",
    "dimensions": [
      1,
      1,
      0.14
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window square"
    ]
  },
  {
    "slug": "window1-black-open-1731",
    "catalogId": "window1-black-open-1731",
    "name": "Window1 Black Open 1731",
    "category": "architectural",
    "dimensions": [
      1.2,
      1.4,
      0.24
    ],
    "attachTo": "wall",
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": false,
    "tags": [
      "window1 black open 1731"
    ]
  },
  {
    "slug": "wine-bottle",
    "catalogId": "wine-bottle",
    "name": "Wine Bottle",
    "category": "kitchen",
    "dimensions": [
      0.38,
      0.35,
      0.17
    ],
    "hasSurface": false,
    "inPublicItems": true,
    "inCatalogItems": true,
    "tags": [
      "countertop",
      "decor"
    ]
  },
  {
    "slug": "wooden-kitchen-bar-moa2hhh4",
    "catalogId": "wooden-kitchen-bar-moa2hhh4",
    "name": "Kitchen Bar",
    "category": "kitchen",
    "dimensions": [
      2.5,
      1.06,
      0.96
    ],
    "hasSurface": true,
    "surfaceHeight": 1.06,
    "inPublicItems": false,
    "inCatalogItems": true,
    "tags": [
      "bar",
      "counter",
      "island",
      "breakfast",
      "modern",
      "contemporary",
      "wood",
      "stone",
      "quartz",
      "seating",
      "dining",
      "prep",
      "entertaining"
    ]
  }
] as const

export const MIT_MATERIAL_SPECS: readonly MitMaterialSpec[] = [
  {
    "id": "concrete/concrete_plate",
    "category": "concrete",
    "pack": "concrete_plate",
    "previewColor": "#ababab",
    "pattern": "concrete-plate",
    "ktx2Files": [
      "/material/concrete/concrete_plate/concrete_plate_ao_512.ktx2",
      "/material/concrete/concrete_plate/concrete_plate_basecolor_512.ktx2",
      "/material/concrete/concrete_plate/concrete_plate_normal_512.ktx2",
      "/material/concrete/concrete_plate/concrete_plate_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/concrete_plate/concrete_plate_thumb.webp"
  },
  {
    "id": "concrete/concrete_polished",
    "category": "concrete",
    "pack": "concrete_polished",
    "previewColor": "#6d6b69",
    "pattern": "concrete-polished",
    "ktx2Files": [
      "/material/concrete/concrete_polished/concrete_polished_basecolor_512.ktx2",
      "/material/concrete/concrete_polished/concrete_polished_normal_512.ktx2",
      "/material/concrete/concrete_polished/concrete_polished_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/concrete_polished/concrete_polished_thumb.webp"
  },
  {
    "id": "concrete/concrete_raw",
    "category": "concrete",
    "pack": "concrete_raw",
    "previewColor": "#a5a5a5",
    "pattern": "concrete-raw",
    "ktx2Files": [
      "/material/concrete/concrete_raw/concrete_raw_ao_512.ktx2",
      "/material/concrete/concrete_raw/concrete_raw_basecolor_512.ktx2",
      "/material/concrete/concrete_raw/concrete_raw_normal_512.ktx2",
      "/material/concrete/concrete_raw/concrete_raw_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/concrete_raw/concrete_raw_thumb.webp"
  },
  {
    "id": "concrete/plaster_painted",
    "category": "concrete",
    "pack": "plaster_painted",
    "previewColor": "#c8c5bd",
    "pattern": "plaster",
    "ktx2Files": [
      "/material/concrete/plaster_painted/plaster_painted_ao_512.ktx2",
      "/material/concrete/plaster_painted/plaster_painted_basecolor_512.ktx2",
      "/material/concrete/plaster_painted/plaster_painted_normal_512.ktx2",
      "/material/concrete/plaster_painted/plaster_painted_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/plaster_painted/plaster_painted_thumb.webp"
  },
  {
    "id": "concrete/prepared_drywall",
    "category": "concrete",
    "pack": "prepared_drywall",
    "previewColor": "#b1b1b1",
    "pattern": "drywall",
    "ktx2Files": [
      "/material/concrete/prepared_drywall/prepared_drywall_ao_512.ktx2",
      "/material/concrete/prepared_drywall/prepared_drywall_basecolor_512.ktx2",
      "/material/concrete/prepared_drywall/prepared_drywall_normal_512.ktx2",
      "/material/concrete/prepared_drywall/prepared_drywall_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/prepared_drywall/prepared_drywall_thumb.webp"
  },
  {
    "id": "concrete/white_stucco",
    "category": "concrete",
    "pack": "white_stucco",
    "previewColor": "#cccccc",
    "pattern": "stucco",
    "ktx2Files": [
      "/material/concrete/white_stucco/white_stucco_ao_512.ktx2",
      "/material/concrete/white_stucco/white_stucco_basecolor_512.ktx2",
      "/material/concrete/white_stucco/white_stucco_normal_512.ktx2",
      "/material/concrete/white_stucco/white_stucco_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/concrete/white_stucco/white_stucco_thumb.webp"
  },
  {
    "id": "fabric/blue_cotton",
    "category": "fabric",
    "pack": "blue_cotton",
    "previewColor": "#528bc1",
    "pattern": "cotton",
    "ktx2Files": [
      "/material/fabric/blue_cotton/blue_cotton_ao_512.ktx2",
      "/material/fabric/blue_cotton/blue_cotton_basecolor_512.ktx2",
      "/material/fabric/blue_cotton/blue_cotton_normal_512.ktx2",
      "/material/fabric/blue_cotton/blue_cotton_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/blue_cotton/blue_cotton_thumb.webp"
  },
  {
    "id": "fabric/linen_hikari_fabric",
    "category": "fabric",
    "pack": "linen_hikari_fabric",
    "previewColor": "#aaa49f",
    "pattern": "linen",
    "ktx2Files": [
      "/material/fabric/linen_hikari_fabric/linen_hikari_fabric_basecolor_512.ktx2",
      "/material/fabric/linen_hikari_fabric/linen_hikari_fabric_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/linen_hikari_fabric/linen_hikari_fabric_thumb.webp"
  },
  {
    "id": "fabric/red_velvet",
    "category": "fabric",
    "pack": "red_velvet",
    "previewColor": "#781113",
    "pattern": "velvet",
    "ktx2Files": [
      "/material/fabric/red_velvet/red_velvet_ao_512.ktx2",
      "/material/fabric/red_velvet/red_velvet_basecolor_512.ktx2",
      "/material/fabric/red_velvet/red_velvet_normal_512.ktx2",
      "/material/fabric/red_velvet/red_velvet_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/red_velvet/red_velvet_thumb.webp"
  },
  {
    "id": "fabric/suede",
    "category": "fabric",
    "pack": "suede",
    "previewColor": "#c8be98",
    "pattern": "suede",
    "ktx2Files": [
      "/material/fabric/suede/suede_ao_512.ktx2",
      "/material/fabric/suede/suede_basecolor_512.ktx2",
      "/material/fabric/suede/suede_normal_512.ktx2",
      "/material/fabric/suede/suede_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/suede/suede_thumb.webp"
  },
  {
    "id": "fabric/white_wool",
    "category": "fabric",
    "pack": "white_wool",
    "previewColor": "#d2d2d2",
    "pattern": "wool",
    "ktx2Files": [
      "/material/fabric/white_wool/white_wool_ao_512.ktx2",
      "/material/fabric/white_wool/white_wool_basecolor_512.ktx2",
      "/material/fabric/white_wool/white_wool_normal_512.ktx2",
      "/material/fabric/white_wool/white_wool_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/white_wool/white_wool_thumb.webp"
  },
  {
    "id": "fabric/wool_boucle",
    "category": "fabric",
    "pack": "wool_boucle",
    "previewColor": "#776d60",
    "pattern": "boucle",
    "ktx2Files": [
      "/material/fabric/wool_boucle/wool_boucle_basecolor_512.ktx2",
      "/material/fabric/wool_boucle/wool_boucle_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/fabric/wool_boucle/wool_boucle_thumb.webp"
  },
  {
    "id": "flooring/brick_wall_aged",
    "category": "flooring",
    "pack": "brick_wall_aged",
    "previewColor": "#be9877",
    "pattern": "brick",
    "ktx2Files": [
      "/material/flooring/brick_wall_aged/brick_wall_aged_ao_512.ktx2",
      "/material/flooring/brick_wall_aged/brick_wall_aged_basecolor_512.ktx2",
      "/material/flooring/brick_wall_aged/brick_wall_aged_metallic_512.ktx2",
      "/material/flooring/brick_wall_aged/brick_wall_aged_normal_512.ktx2",
      "/material/flooring/brick_wall_aged/brick_wall_aged_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/brick_wall_aged/brick_wall_aged_thumb.webp"
  },
  {
    "id": "flooring/brick_wall_rustic",
    "category": "flooring",
    "pack": "brick_wall_rustic",
    "previewColor": "#9b6f57",
    "pattern": "brick",
    "ktx2Files": [
      "/material/flooring/brick_wall_rustic/brick_wall_rustic_ao_512.ktx2",
      "/material/flooring/brick_wall_rustic/brick_wall_rustic_basecolor_512.ktx2",
      "/material/flooring/brick_wall_rustic/brick_wall_rustic_metallic_512.ktx2",
      "/material/flooring/brick_wall_rustic/brick_wall_rustic_normal_512.ktx2",
      "/material/flooring/brick_wall_rustic/brick_wall_rustic_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/brick_wall_rustic/brick_wall_rustic_thumb.webp"
  },
  {
    "id": "flooring/brick_wall_weathered",
    "category": "flooring",
    "pack": "brick_wall_weathered",
    "previewColor": "#86513c",
    "pattern": "brick",
    "ktx2Files": [
      "/material/flooring/brick_wall_weathered/brick_wall_weathered_ao_512.ktx2",
      "/material/flooring/brick_wall_weathered/brick_wall_weathered_basecolor_512.ktx2",
      "/material/flooring/brick_wall_weathered/brick_wall_weathered_normal_512.ktx2",
      "/material/flooring/brick_wall_weathered/brick_wall_weathered_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/brick_wall_weathered/brick_wall_weathered_thumb.webp"
  },
  {
    "id": "flooring/ceramic_mosaic",
    "category": "flooring",
    "pack": "ceramic_mosaic",
    "previewColor": "#b9b6ae",
    "pattern": "mosaic-tile",
    "ktx2Files": [
      "/material/flooring/ceramic_mosaic/ceramic_mosaic_ao_512.ktx2",
      "/material/flooring/ceramic_mosaic/ceramic_mosaic_basecolor_512.ktx2",
      "/material/flooring/ceramic_mosaic/ceramic_mosaic_metallic_512.ktx2",
      "/material/flooring/ceramic_mosaic/ceramic_mosaic_normal_512.ktx2",
      "/material/flooring/ceramic_mosaic/ceramic_mosaic_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/ceramic_mosaic/ceramic_mosaic_thumb.webp"
  },
  {
    "id": "flooring/dark_ceramic_grunge",
    "category": "flooring",
    "pack": "dark_ceramic_grunge",
    "previewColor": "#535351",
    "pattern": "ceramic-tile",
    "ktx2Files": [
      "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_ao_512.ktx2",
      "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_basecolor_512.ktx2",
      "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_metallic_512.ktx2",
      "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_normal_512.ktx2",
      "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/dark_ceramic_grunge/dark_ceramic_grunge_thumb.webp"
  },
  {
    "id": "flooring/garage_panel",
    "category": "flooring",
    "pack": "garage_panel",
    "previewColor": "#d7dad7",
    "pattern": "garage-panel",
    "ktx2Files": [
      "/material/flooring/garage_panel/garage_panel_ao_512.ktx2",
      "/material/flooring/garage_panel/garage_panel_basecolor_512.ktx2",
      "/material/flooring/garage_panel/garage_panel_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/garage_panel/garage_panel_thumb.webp"
  },
  {
    "id": "flooring/green_glass_quartzite",
    "category": "flooring",
    "pack": "green_glass_quartzite",
    "previewColor": "#5d6957",
    "pattern": "marble-stone",
    "ktx2Files": [
      "/material/flooring/green_glass_quartzite/green_glass_quartzite_ao_512.ktx2",
      "/material/flooring/green_glass_quartzite/green_glass_quartzite_basecolor_512.ktx2",
      "/material/flooring/green_glass_quartzite/green_glass_quartzite_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/green_glass_quartzite/green_glass_quartzite_thumb.webp"
  },
  {
    "id": "flooring/green_labradorite",
    "category": "flooring",
    "pack": "green_labradorite",
    "previewColor": "#313828",
    "pattern": "marble-stone",
    "ktx2Files": [
      "/material/flooring/green_labradorite/green_labradorite_ao_512.ktx2",
      "/material/flooring/green_labradorite/green_labradorite_basecolor_512.ktx2",
      "/material/flooring/green_labradorite/green_labradorite_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/green_labradorite/green_labradorite_thumb.webp"
  },
  {
    "id": "flooring/ground_earth",
    "category": "flooring",
    "pack": "ground_earth",
    "previewColor": "#716c62",
    "pattern": "earth",
    "ktx2Files": [
      "/material/flooring/ground_earth/ground_earth_ao_512.ktx2",
      "/material/flooring/ground_earth/ground_earth_basecolor_512.ktx2",
      "/material/flooring/ground_earth/ground_earth_metallic_512.ktx2",
      "/material/flooring/ground_earth/ground_earth_normal_512.ktx2",
      "/material/flooring/ground_earth/ground_earth_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/ground_earth/ground_earth_thumb.webp"
  },
  {
    "id": "flooring/light_ceramic_grunge",
    "category": "flooring",
    "pack": "light_ceramic_grunge",
    "previewColor": "#9c9b95",
    "pattern": "ceramic-tile",
    "ktx2Files": [
      "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_ao_512.ktx2",
      "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_basecolor_512.ktx2",
      "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_metallic_512.ktx2",
      "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_normal_512.ktx2",
      "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/light_ceramic_grunge/light_ceramic_grunge_thumb.webp"
  },
  {
    "id": "flooring/pool_tiles",
    "category": "flooring",
    "pack": "pool_tiles",
    "previewColor": "#79b4ce",
    "pattern": "pool-tile",
    "ktx2Files": [
      "/material/flooring/pool_tiles/pool_tiles_ao_512.ktx2",
      "/material/flooring/pool_tiles/pool_tiles_basecolor_512.ktx2",
      "/material/flooring/pool_tiles/pool_tiles_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/pool_tiles/pool_tiles_thumb.webp"
  },
  {
    "id": "flooring/statuaretto",
    "category": "flooring",
    "pack": "statuaretto",
    "previewColor": "#bcbec2",
    "pattern": "marble-stone",
    "ktx2Files": [
      "/material/flooring/statuaretto/statuaretto_ao_512.ktx2",
      "/material/flooring/statuaretto/statuaretto_basecolor_512.ktx2",
      "/material/flooring/statuaretto/statuaretto_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/statuaretto/statuaretto_thumb.webp"
  },
  {
    "id": "flooring/stone_wall",
    "category": "flooring",
    "pack": "stone_wall",
    "previewColor": "#b2845c",
    "pattern": "stone-wall",
    "ktx2Files": [
      "/material/flooring/stone_wall/stone_wall_ao_512.ktx2",
      "/material/flooring/stone_wall/stone_wall_basecolor_512.ktx2",
      "/material/flooring/stone_wall/stone_wall_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/stone_wall/stone_wall_ao.webp",
      "/material/flooring/stone_wall/stone_wall_diffuse.webp",
      "/material/flooring/stone_wall/stone_wall_normal.webp",
      "/material/flooring/stone_wall/stone_wall_specular.webp"
    ],
    "thumbFile": "/material/flooring/stone_wall/stone_wall_thumb.webp"
  },
  {
    "id": "flooring/terrazzo",
    "category": "flooring",
    "pack": "terrazzo",
    "previewColor": "#939e9f",
    "pattern": "terrazzo",
    "ktx2Files": [
      "/material/flooring/terrazzo/terrazzo_basecolor_512.ktx2",
      "/material/flooring/terrazzo/terrazzo_metallic_512.ktx2",
      "/material/flooring/terrazzo/terrazzo_normal_512.ktx2",
      "/material/flooring/terrazzo/terrazzo_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/terrazzo/terrazzo_thumb.webp"
  },
  {
    "id": "flooring/tile_mosaic",
    "category": "flooring",
    "pack": "tile_mosaic",
    "previewColor": "#d1ccbe",
    "pattern": "mosaic-tile",
    "ktx2Files": [
      "/material/flooring/tile_mosaic/tile_mosaic_ao_512.ktx2",
      "/material/flooring/tile_mosaic/tile_mosaic_basecolor_512.ktx2",
      "/material/flooring/tile_mosaic/tile_mosaic_metallic_512.ktx2",
      "/material/flooring/tile_mosaic/tile_mosaic_normal_512.ktx2",
      "/material/flooring/tile_mosaic/tile_mosaic_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/tile_mosaic/tile_mosaic_ambientocclusion.webp",
      "/material/flooring/tile_mosaic/tile_mosaic_basecolor.webp",
      "/material/flooring/tile_mosaic/tile_mosaic_metallic.webp",
      "/material/flooring/tile_mosaic/tile_mosaic_normal.webp",
      "/material/flooring/tile_mosaic/tile_mosaic_roughness.webp"
    ],
    "thumbFile": "/material/flooring/tile_mosaic/tile_mosaic_thumb.webp"
  },
  {
    "id": "flooring/tile_pattern",
    "category": "flooring",
    "pack": "tile_pattern",
    "previewColor": "#999287",
    "pattern": "ceramic-tile",
    "ktx2Files": [
      "/material/flooring/tile_pattern/tile_pattern_ao_512.ktx2",
      "/material/flooring/tile_pattern/tile_pattern_basecolor_512.ktx2",
      "/material/flooring/tile_pattern/tile_pattern_metallic_512.ktx2",
      "/material/flooring/tile_pattern/tile_pattern_normal_512.ktx2",
      "/material/flooring/tile_pattern/tile_pattern_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/tile_pattern/tile_pattern_ambientocclusion.webp",
      "/material/flooring/tile_pattern/tile_pattern_basecolor.webp",
      "/material/flooring/tile_pattern/tile_pattern_metallic.webp",
      "/material/flooring/tile_pattern/tile_pattern_normal.webp",
      "/material/flooring/tile_pattern/tile_pattern_roughness.webp"
    ],
    "thumbFile": "/material/flooring/tile_pattern/tile_pattern_thumb.webp"
  },
  {
    "id": "flooring/tile_quarry",
    "category": "flooring",
    "pack": "tile_quarry",
    "previewColor": "#484946",
    "pattern": "terracotta-tile",
    "ktx2Files": [
      "/material/flooring/tile_quarry/tile_quarry_ao_512.ktx2",
      "/material/flooring/tile_quarry/tile_quarry_basecolor_512.ktx2",
      "/material/flooring/tile_quarry/tile_quarry_normal_512.ktx2",
      "/material/flooring/tile_quarry/tile_quarry_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/tile_quarry/tile_quarry_ambientocclusion.webp",
      "/material/flooring/tile_quarry/tile_quarry_basecolor.webp",
      "/material/flooring/tile_quarry/tile_quarry_normal.webp",
      "/material/flooring/tile_quarry/tile_quarry_roughness.webp"
    ],
    "thumbFile": "/material/flooring/tile_quarry/tile_quarry_thumb.webp"
  },
  {
    "id": "flooring/tile_stone",
    "category": "flooring",
    "pack": "tile_stone",
    "previewColor": "#d1d0c9",
    "pattern": "ceramic-tile",
    "ktx2Files": [
      "/material/flooring/tile_stone/tile_stone_ao_512.ktx2",
      "/material/flooring/tile_stone/tile_stone_basecolor_512.ktx2",
      "/material/flooring/tile_stone/tile_stone_normal_512.ktx2",
      "/material/flooring/tile_stone/tile_stone_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/tile_stone/tile_stone_ambientocclusion.webp",
      "/material/flooring/tile_stone/tile_stone_basecolor.webp",
      "/material/flooring/tile_stone/tile_stone_normal.webp",
      "/material/flooring/tile_stone/tile_stone_roughness.webp"
    ],
    "thumbFile": "/material/flooring/tile_stone/tile_stone_thumb.webp"
  },
  {
    "id": "flooring/tile_terracotta",
    "category": "flooring",
    "pack": "tile_terracotta",
    "previewColor": "#6e6b65",
    "pattern": "terracotta-tile",
    "ktx2Files": [
      "/material/flooring/tile_terracotta/tile_terracotta_ao_512.ktx2",
      "/material/flooring/tile_terracotta/tile_terracotta_basecolor_512.ktx2",
      "/material/flooring/tile_terracotta/tile_terracotta_normal_512.ktx2",
      "/material/flooring/tile_terracotta/tile_terracotta_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/tile_terracotta/tile_terracotta_ambientocclusion.webp",
      "/material/flooring/tile_terracotta/tile_terracotta_basecolor.webp",
      "/material/flooring/tile_terracotta/tile_terracotta_normal.webp",
      "/material/flooring/tile_terracotta/tile_terracotta_roughness.webp"
    ],
    "thumbFile": "/material/flooring/tile_terracotta/tile_terracotta_thumb.webp"
  },
  {
    "id": "flooring/tiles_checker",
    "category": "flooring",
    "pack": "tiles_checker",
    "previewColor": "#bab4b0",
    "pattern": "checker-tile",
    "ktx2Files": [
      "/material/flooring/tiles_checker/tiles_checker_ao_512.ktx2",
      "/material/flooring/tiles_checker/tiles_checker_basecolor_512.ktx2",
      "/material/flooring/tiles_checker/tiles_checker_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/tiles_checker/tiles_checker_thumb.webp"
  },
  {
    "id": "flooring/tiles_grid",
    "category": "flooring",
    "pack": "tiles_grid",
    "previewColor": "#828282",
    "pattern": "ceramic-tile",
    "ktx2Files": [
      "/material/flooring/tiles_grid/tiles_grid_ao_512.ktx2",
      "/material/flooring/tiles_grid/tiles_grid_basecolor_512.ktx2",
      "/material/flooring/tiles_grid/tiles_grid_normal_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/flooring/tiles_grid/tiles_grid_thumb.webp"
  },
  {
    "id": "flooring/wooden_ceramic_2",
    "category": "flooring",
    "pack": "wooden_ceramic_2",
    "previewColor": "#786250",
    "pattern": "wood-plank",
    "ktx2Files": [
      "/material/flooring/wooden_ceramic_2/wooden_ceramic_2_ao_512.ktx2",
      "/material/flooring/wooden_ceramic_2/wooden_ceramic_2_basecolor_512.ktx2",
      "/material/flooring/wooden_ceramic_2/wooden_ceramic_2_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/wooden_ceramic_2/wooden_ceramic-ao.webp",
      "/material/flooring/wooden_ceramic_2/wooden_ceramic-diffuse.webp",
      "/material/flooring/wooden_ceramic_2/wooden_ceramic-normal.webp",
      "/material/flooring/wooden_ceramic_2/wooden_ceramic-specular.webp"
    ],
    "thumbFile": "/material/flooring/wooden_ceramic_2/wooden_ceramic_2_thumb.webp"
  },
  {
    "id": "flooring/wooden_ceramic_3",
    "category": "flooring",
    "pack": "wooden_ceramic_3",
    "previewColor": "#977459",
    "pattern": "wood-plank",
    "ktx2Files": [
      "/material/flooring/wooden_ceramic_3/wooden_ceramic_3_ao_512.ktx2",
      "/material/flooring/wooden_ceramic_3/wooden_ceramic_3_basecolor_512.ktx2",
      "/material/flooring/wooden_ceramic_3/wooden_ceramic_3_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/wooden_ceramic_3/wooden_ceramic-ao.webp",
      "/material/flooring/wooden_ceramic_3/wooden_ceramic-diffuse.webp",
      "/material/flooring/wooden_ceramic_3/wooden_ceramic-normal.webp",
      "/material/flooring/wooden_ceramic_3/wooden_ceramic-specular.webp"
    ],
    "thumbFile": "/material/flooring/wooden_ceramic_3/wooden_ceramic_3_thumb.webp"
  },
  {
    "id": "flooring/woodparquet",
    "category": "flooring",
    "pack": "woodparquet",
    "previewColor": "#bea27e",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/flooring/woodparquet/woodparquet_ao_512.ktx2",
      "/material/flooring/woodparquet/woodparquet_basecolor_512.ktx2",
      "/material/flooring/woodparquet/woodparquet_metallic_512.ktx2",
      "/material/flooring/woodparquet/woodparquet_normal_512.ktx2",
      "/material/flooring/woodparquet/woodparquet_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/flooring/woodparquet/woodparquet_ambientocclusion.webp",
      "/material/flooring/woodparquet/woodparquet_basecolor.webp",
      "/material/flooring/woodparquet/woodparquet_metallic.webp",
      "/material/flooring/woodparquet/woodparquet_normal.webp",
      "/material/flooring/woodparquet/woodparquet_roughness.webp"
    ],
    "thumbFile": "/material/flooring/woodparquet/woodparquet_thumb.webp"
  },
  {
    "id": "leather/black_leather",
    "category": "leather",
    "pack": "black_leather",
    "previewColor": "#2b2b2b",
    "pattern": "leather",
    "ktx2Files": [
      "/material/leather/black_leather/black_leather_basecolor_512.ktx2",
      "/material/leather/black_leather/black_leather_normal_512.ktx2",
      "/material/leather/black_leather/black_leather_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/leather/black_leather/black_leather_thumb.webp"
  },
  {
    "id": "leather/calf_leather",
    "category": "leather",
    "pack": "calf_leather",
    "previewColor": "#78411a",
    "pattern": "leather",
    "ktx2Files": [
      "/material/leather/calf_leather/calf_leather_ao_512.ktx2",
      "/material/leather/calf_leather/calf_leather_basecolor_512.ktx2",
      "/material/leather/calf_leather/calf_leather_normal_512.ktx2",
      "/material/leather/calf_leather/calf_leather_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/leather/calf_leather/calf_leather_thumb.webp"
  },
  {
    "id": "metal/copper_metal",
    "category": "metal",
    "pack": "copper_metal",
    "previewColor": "#cb845d",
    "pattern": "copper",
    "ktx2Files": [
      "/material/metal/copper_metal/copper_metal_basecolor_512.ktx2",
      "/material/metal/copper_metal/copper_metal_metallic_512.ktx2",
      "/material/metal/copper_metal/copper_metal_normal_512.ktx2",
      "/material/metal/copper_metal/copper_metal_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/metal/copper_metal/copper_metal_thumb.webp"
  },
  {
    "id": "metal/polished_metal",
    "category": "metal",
    "pack": "polished_metal",
    "previewColor": "#f2f4f3",
    "pattern": "polished-metal",
    "ktx2Files": [
      "/material/metal/polished_metal/polished_metal_ao_512.ktx2",
      "/material/metal/polished_metal/polished_metal_basecolor_512.ktx2",
      "/material/metal/polished_metal/polished_metal_metallic_512.ktx2",
      "/material/metal/polished_metal/polished_metal_normal_512.ktx2",
      "/material/metal/polished_metal/polished_metal_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/metal/polished_metal/polished_metal_thumb.webp"
  },
  {
    "id": "metal/stainless_steel_brushed",
    "category": "metal",
    "pack": "stainless_steel_brushed",
    "previewColor": "#636363",
    "pattern": "brushed-metal",
    "ktx2Files": [
      "/material/metal/stainless_steel_brushed/stainless_steel_brushed_basecolor_512.ktx2",
      "/material/metal/stainless_steel_brushed/stainless_steel_brushed_normal_512.ktx2",
      "/material/metal/stainless_steel_brushed/stainless_steel_brushed_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/metal/stainless_steel_brushed/stainless_steel_brushed_thumb.webp"
  },
  {
    "id": "roofing/roof_shingles_classic",
    "category": "roofing",
    "pack": "roof_shingles_classic",
    "previewColor": "#9e5b46",
    "pattern": "roof-shingles",
    "ktx2Files": [
      "/material/roofing/roof_shingles_classic/roof_shingles_classic_ao_512.ktx2",
      "/material/roofing/roof_shingles_classic/roof_shingles_classic_basecolor_512.ktx2",
      "/material/roofing/roof_shingles_classic/roof_shingles_classic_metallic_512.ktx2",
      "/material/roofing/roof_shingles_classic/roof_shingles_classic_normal_512.ktx2",
      "/material/roofing/roof_shingles_classic/roof_shingles_classic_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/roofing/roof_shingles_classic/roof_shingles_classic_thumb.webp"
  },
  {
    "id": "roofing/roof_shingles_grey",
    "category": "roofing",
    "pack": "roof_shingles_grey",
    "previewColor": "#505050",
    "pattern": "roof-shingles",
    "ktx2Files": [
      "/material/roofing/roof_shingles_grey/roof_shingles_grey_basecolor_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/roofing/roof_shingles_grey/roof_shingles_grey_thumb.webp"
  },
  {
    "id": "roofing/roof_shingles_weathered",
    "category": "roofing",
    "pack": "roof_shingles_weathered",
    "previewColor": "#a15e49",
    "pattern": "roof-shingles",
    "ktx2Files": [
      "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_ao_512.ktx2",
      "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_basecolor_512.ktx2",
      "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_metallic_512.ktx2",
      "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_normal_512.ktx2",
      "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/roofing/roof_shingles_weathered/roof_shingles_weathered_thumb.webp"
  },
  {
    "id": "roofing/roof_tiles_clay",
    "category": "roofing",
    "pack": "roof_tiles_clay",
    "previewColor": "#765241",
    "pattern": "roof-tiles",
    "ktx2Files": [
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_ao_512.ktx2",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_basecolor_512.ktx2",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_metallic_512.ktx2",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_normal_512.ktx2",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_ambientocclusion.webp",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_basecolor.webp",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_normal.webp",
      "/material/roofing/roof_tiles_clay/roof_tiles_clay_roughness.webp"
    ],
    "thumbFile": "/material/roofing/roof_tiles_clay/roof_tiles_clay_thumb.webp"
  },
  {
    "id": "roofing/roof_tiles_terracotta",
    "category": "roofing",
    "pack": "roof_tiles_terracotta",
    "previewColor": "#494b4d",
    "pattern": "roof-tiles",
    "ktx2Files": [
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_ao_512.ktx2",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_basecolor_512.ktx2",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_metallic_512.ktx2",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_normal_512.ktx2",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_ambientocclusion.webp",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_basecolor.webp",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_metallic.webp",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_normal.webp",
      "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_roughness.webp"
    ],
    "thumbFile": "/material/roofing/roof_tiles_terracotta/roof_tiles_terracotta_thumb.webp"
  },
  {
    "id": "siding/batten",
    "category": "siding",
    "pack": "batten",
    "previewColor": "#efe3cc",
    "pattern": "board-batten",
    "ktx2Files": [
      "/material/siding/batten_ao_512.ktx2",
      "/material/siding/batten_basecolor_512.ktx2",
      "/material/siding/batten_normal_512.ktx2",
      "/material/siding/batten_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/siding/batten_thumb.webp"
  },
  {
    "id": "siding/lap",
    "category": "siding",
    "pack": "lap",
    "previewColor": "#e9e9e9",
    "pattern": "lap-siding",
    "ktx2Files": [
      "/material/siding/lap_ao_512.ktx2",
      "/material/siding/lap_basecolor_512.ktx2",
      "/material/siding/lap_normal_512.ktx2",
      "/material/siding/lap_roughness_512.ktx2"
    ],
    "webpFiles": [],
    "thumbFile": "/material/siding/lap_thumb.webp"
  },
  {
    "id": "wood/finewood_27",
    "category": "wood",
    "pack": "finewood_27",
    "previewColor": "#a7753f",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/finewood_27/finewood_27_ao_512.ktx2",
      "/material/wood/finewood_27/finewood_27_basecolor_512.ktx2",
      "/material/wood/finewood_27/finewood_27_normal_512.ktx2",
      "/material/wood/finewood_27/finewood_27_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/finewood_27/finewood_27_ambientocclusion.webp",
      "/material/wood/finewood_27/finewood_27_basecolor.webp",
      "/material/wood/finewood_27/finewood_27_normal.webp",
      "/material/wood/finewood_27/finewood_27_roughness.webp"
    ],
    "thumbFile": "/material/wood/finewood_27/finewood_27_thumb.webp"
  },
  {
    "id": "wood/floor_plank_1",
    "category": "wood",
    "pack": "floor_plank_1",
    "previewColor": "#bf8552",
    "pattern": "wood-plank",
    "ktx2Files": [
      "/material/wood/floor_plank_1/floor_plank_1_ao_512.ktx2",
      "/material/wood/floor_plank_1/floor_plank_1_basecolor_512.ktx2",
      "/material/wood/floor_plank_1/floor_plank_1_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/floor_plank_1/floor_plank-ao.webp",
      "/material/wood/floor_plank_1/floor_plank-diffuse.webp",
      "/material/wood/floor_plank_1/floor_plank-normal.webp",
      "/material/wood/floor_plank_1/floor_plank-specular.webp"
    ],
    "thumbFile": "/material/wood/floor_plank_1/floor_plank_1_thumb.webp"
  },
  {
    "id": "wood/hungarian_parquet_10",
    "category": "wood",
    "pack": "hungarian_parquet_10",
    "previewColor": "#a87d50",
    "pattern": "wood-chevron",
    "ktx2Files": [
      "/material/wood/hungarian_parquet_10/hungarian_parquet_10_basecolor_512.ktx2",
      "/material/wood/hungarian_parquet_10/hungarian_parquet_10_normal_512.ktx2",
      "/material/wood/hungarian_parquet_10/hungarian_parquet_10_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/hungarian_parquet_10/Hungarian Parquet_10_baseColor.webp",
      "/material/wood/hungarian_parquet_10/Hungarian Parquet_10_normal.webp",
      "/material/wood/hungarian_parquet_10/Hungarian Parquet_10_roughness.webp",
      "/material/wood/hungarian_parquet_10/Hungarian Parquet_10_specularLevel.webp"
    ],
    "thumbFile": "/material/wood/hungarian_parquet_10/hungarian_parquet_10_thumb.webp"
  },
  {
    "id": "wood/hungarian_parquet_2",
    "category": "wood",
    "pack": "hungarian_parquet_2",
    "previewColor": "#673021",
    "pattern": "wood-chevron",
    "ktx2Files": [
      "/material/wood/hungarian_parquet_2/hungarian_parquet_2_basecolor_512.ktx2",
      "/material/wood/hungarian_parquet_2/hungarian_parquet_2_normal_512.ktx2",
      "/material/wood/hungarian_parquet_2/hungarian_parquet_2_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/hungarian_parquet_2/Hungarian Parquet_2_baseColor.webp",
      "/material/wood/hungarian_parquet_2/Hungarian Parquet_2_normal.webp",
      "/material/wood/hungarian_parquet_2/Hungarian Parquet_2_roughness.webp",
      "/material/wood/hungarian_parquet_2/Hungarian Parquet_2_specularLevel.webp"
    ],
    "thumbFile": "/material/wood/hungarian_parquet_2/hungarian_parquet_2_thumb.webp"
  },
  {
    "id": "wood/square_parquet_21",
    "category": "wood",
    "pack": "square_parquet_21",
    "previewColor": "#3f220f",
    "pattern": "wood-square-parquet",
    "ktx2Files": [
      "/material/wood/square_parquet_21/square_parquet_21_basecolor_512.ktx2",
      "/material/wood/square_parquet_21/square_parquet_21_normal_512.ktx2",
      "/material/wood/square_parquet_21/square_parquet_21_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/square_parquet_21/Square Pattern Parquet_21_baseColor.webp",
      "/material/wood/square_parquet_21/Square Pattern Parquet_21_normal.webp",
      "/material/wood/square_parquet_21/Square Pattern Parquet_21_roughness.webp",
      "/material/wood/square_parquet_21/Square Pattern Parquet_21_specularLevel.webp"
    ],
    "thumbFile": "/material/wood/square_parquet_21/square_parquet_21_thumb.webp"
  },
  {
    "id": "wood/square_wood_parquet_23",
    "category": "wood",
    "pack": "square_wood_parquet_23",
    "previewColor": "#7e4108",
    "pattern": "wood-square-parquet",
    "ktx2Files": [
      "/material/wood/square_wood_parquet_23/square_wood_parquet_23_basecolor_512.ktx2",
      "/material/wood/square_wood_parquet_23/square_wood_parquet_23_normal_512.ktx2",
      "/material/wood/square_wood_parquet_23/square_wood_parquet_23_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/square_wood_parquet_23/Square Pattern Parquet_23_baseColor.webp",
      "/material/wood/square_wood_parquet_23/Square Pattern Parquet_23_normal.webp",
      "/material/wood/square_wood_parquet_23/Square Pattern Parquet_23_roughness.webp",
      "/material/wood/square_wood_parquet_23/Square Pattern Parquet_23_specularLevel.webp"
    ],
    "thumbFile": "/material/wood/square_wood_parquet_23/square_wood_parquet_23_thumb.webp"
  },
  {
    "id": "wood/wood_fine",
    "category": "wood",
    "pack": "wood_fine",
    "previewColor": "#ba9a80",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine/wood_fine_ao_512.ktx2",
      "/material/wood/wood_fine/wood_fine_basecolor_512.ktx2",
      "/material/wood/wood_fine/wood_fine_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine/wood_fine_1-ao.webp",
      "/material/wood/wood_fine/wood_fine_1-diffuse.webp",
      "/material/wood/wood_fine/wood_fine_1-normal.webp",
      "/material/wood/wood_fine/wood_fine_1-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine/wood_fine_thumb.webp"
  },
  {
    "id": "wood/wood_fine_11",
    "category": "wood",
    "pack": "wood_fine_11",
    "previewColor": "#f59d52",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine_11/wood_fine_11_ao_512.ktx2",
      "/material/wood/wood_fine_11/wood_fine_11_basecolor_512.ktx2",
      "/material/wood/wood_fine_11/wood_fine_11_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine_11/wood_fine_11-ao.webp",
      "/material/wood/wood_fine_11/wood_fine_11-diffuse.webp",
      "/material/wood/wood_fine_11/wood_fine_11-normal.webp",
      "/material/wood/wood_fine_11/wood_fine_11-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine_11/wood_fine_11_thumb.webp"
  },
  {
    "id": "wood/wood_fine_13",
    "category": "wood",
    "pack": "wood_fine_13",
    "previewColor": "#e5a76f",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine_13/wood_fine_13_ao_512.ktx2",
      "/material/wood/wood_fine_13/wood_fine_13_basecolor_512.ktx2",
      "/material/wood/wood_fine_13/wood_fine_13_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine_13/wood_fine_13-ao.webp",
      "/material/wood/wood_fine_13/wood_fine_13-diffuse.webp",
      "/material/wood/wood_fine_13/wood_fine_13-normal.webp",
      "/material/wood/wood_fine_13/wood_fine_13-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine_13/wood_fine_13_thumb.webp"
  },
  {
    "id": "wood/wood_fine_2",
    "category": "wood",
    "pack": "wood_fine_2",
    "previewColor": "#dcb791",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine_2/wood_fine_2_ao_512.ktx2",
      "/material/wood/wood_fine_2/wood_fine_2_basecolor_512.ktx2",
      "/material/wood/wood_fine_2/wood_fine_2_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine_2/wood_fine_2-ao.webp",
      "/material/wood/wood_fine_2/wood_fine_2-diffuse.webp",
      "/material/wood/wood_fine_2/wood_fine_2-normal.webp",
      "/material/wood/wood_fine_2/wood_fine_2-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine_2/wood_fine_2_thumb.webp"
  },
  {
    "id": "wood/wood_fine_22",
    "category": "wood",
    "pack": "wood_fine_22",
    "previewColor": "#bfa67e",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine_22/wood_fine_22_ao_512.ktx2",
      "/material/wood/wood_fine_22/wood_fine_22_basecolor_512.ktx2",
      "/material/wood/wood_fine_22/wood_fine_22_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine_22/wood_fine_22-ao.webp",
      "/material/wood/wood_fine_22/wood_fine_22-diffuse.webp",
      "/material/wood/wood_fine_22/wood_fine_22-normal.webp",
      "/material/wood/wood_fine_22/wood_fine_22-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine_22/wood_fine_22_thumb.webp"
  },
  {
    "id": "wood/wood_fine_24",
    "category": "wood",
    "pack": "wood_fine_24",
    "previewColor": "#a43c28",
    "pattern": "wood-fine",
    "ktx2Files": [
      "/material/wood/wood_fine_24/wood_fine_24_ao_512.ktx2",
      "/material/wood/wood_fine_24/wood_fine_24_basecolor_512.ktx2",
      "/material/wood/wood_fine_24/wood_fine_24_normal_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_fine_24/wood_fine_24-ao.webp",
      "/material/wood/wood_fine_24/wood_fine_24-diffuse.webp",
      "/material/wood/wood_fine_24/wood_fine_24-normal.webp",
      "/material/wood/wood_fine_24/wood_fine_24-specular.webp"
    ],
    "thumbFile": "/material/wood/wood_fine_24/wood_fine_24_thumb.webp"
  },
  {
    "id": "wood/wood_parquet_14",
    "category": "wood",
    "pack": "wood_parquet_14",
    "previewColor": "#e3d4c2",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/wood_parquet_14/wood_parquet_14_ao_512.ktx2",
      "/material/wood/wood_parquet_14/wood_parquet_14_basecolor_512.ktx2",
      "/material/wood/wood_parquet_14/wood_parquet_14_metallic_512.ktx2",
      "/material/wood/wood_parquet_14/wood_parquet_14_normal_512.ktx2",
      "/material/wood/wood_parquet_14/wood_parquet_14_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wood_parquet_14/woodparquet_14_ambientocclusion.webp",
      "/material/wood/wood_parquet_14/woodparquet_14_basecolor.webp",
      "/material/wood/wood_parquet_14/woodparquet_14_metallic.webp",
      "/material/wood/wood_parquet_14/woodparquet_14_normal.webp",
      "/material/wood/wood_parquet_14/woodparquet_14_roughness.webp"
    ],
    "thumbFile": "/material/wood/wood_parquet_14/wood_parquet_14_thumb.webp"
  },
  {
    "id": "wood/wooden_parquet_11",
    "category": "wood",
    "pack": "wooden_parquet_11",
    "previewColor": "#59392d",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/wooden_parquet_11/wooden_parquet_11_basecolor_512.ktx2",
      "/material/wood/wooden_parquet_11/wooden_parquet_11_normal_512.ktx2",
      "/material/wood/wooden_parquet_11/wooden_parquet_11_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/wooden_parquet_11/Classic Parquet_11_baseColor.webp",
      "/material/wood/wooden_parquet_11/Classic Parquet_11_normal.webp",
      "/material/wood/wooden_parquet_11/Classic Parquet_11_roughness.webp",
      "/material/wood/wooden_parquet_11/Classic Parquet_11_specularLevel.webp"
    ],
    "thumbFile": "/material/wood/wooden_parquet_11/wooden_parquet_11_thumb.webp"
  },
  {
    "id": "wood/woodparquet_121",
    "category": "wood",
    "pack": "woodparquet_121",
    "previewColor": "#8f7247",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/woodparquet_121/woodparquet_121_ao_512.ktx2",
      "/material/wood/woodparquet_121/woodparquet_121_basecolor_512.ktx2",
      "/material/wood/woodparquet_121/woodparquet_121_normal_512.ktx2",
      "/material/wood/woodparquet_121/woodparquet_121_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodparquet_121/woodparquet_121_ambientocclusion.webp",
      "/material/wood/woodparquet_121/woodparquet_121_basecolor.webp",
      "/material/wood/woodparquet_121/woodparquet_121_normal.webp",
      "/material/wood/woodparquet_121/woodparquet_121_roughness.webp"
    ],
    "thumbFile": "/material/wood/woodparquet_121/woodparquet_121_thumb.webp"
  },
  {
    "id": "wood/woodparquet_56",
    "category": "wood",
    "pack": "woodparquet_56",
    "previewColor": "#ba8b5d",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/woodparquet_56/woodparquet_56_ao_512.ktx2",
      "/material/wood/woodparquet_56/woodparquet_56_basecolor_512.ktx2",
      "/material/wood/woodparquet_56/woodparquet_56_metallic_512.ktx2",
      "/material/wood/woodparquet_56/woodparquet_56_normal_512.ktx2",
      "/material/wood/woodparquet_56/woodparquet_56_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodparquet_56/woodparquet_56_ambientocclusion.webp",
      "/material/wood/woodparquet_56/woodparquet_56_basecolor.webp",
      "/material/wood/woodparquet_56/woodparquet_56_metallic.webp",
      "/material/wood/woodparquet_56/woodparquet_56_normal.webp",
      "/material/wood/woodparquet_56/woodparquet_56_roughness.webp"
    ],
    "thumbFile": "/material/wood/woodparquet_56/woodparquet_56_thumb.webp"
  },
  {
    "id": "wood/woodparquet_65",
    "category": "wood",
    "pack": "woodparquet_65",
    "previewColor": "#9f7841",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/woodparquet_65/woodparquet_65_ao_512.ktx2",
      "/material/wood/woodparquet_65/woodparquet_65_basecolor_512.ktx2",
      "/material/wood/woodparquet_65/woodparquet_65_metallic_512.ktx2",
      "/material/wood/woodparquet_65/woodparquet_65_normal_512.ktx2",
      "/material/wood/woodparquet_65/woodparquet_65_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodparquet_65/woodparquet_65_AmbientOcclusion.webp",
      "/material/wood/woodparquet_65/woodparquet_65_BaseColor.webp",
      "/material/wood/woodparquet_65/woodparquet_65_Metallic.webp",
      "/material/wood/woodparquet_65/woodparquet_65_Normal.webp",
      "/material/wood/woodparquet_65/woodparquet_65_Roughness.webp"
    ],
    "thumbFile": "/material/wood/woodparquet_65/woodparquet_65_thumb.webp"
  },
  {
    "id": "wood/woodparquet_99",
    "category": "wood",
    "pack": "woodparquet_99",
    "previewColor": "#b69573",
    "pattern": "wood-parquet",
    "ktx2Files": [
      "/material/wood/woodparquet_99/woodparquet_99_ao_512.ktx2",
      "/material/wood/woodparquet_99/woodparquet_99_basecolor_512.ktx2",
      "/material/wood/woodparquet_99/woodparquet_99_metallic_512.ktx2",
      "/material/wood/woodparquet_99/woodparquet_99_normal_512.ktx2",
      "/material/wood/woodparquet_99/woodparquet_99_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodparquet_99/woodparquet_99_ambientocclusion.webp",
      "/material/wood/woodparquet_99/woodparquet_99_basecolor.webp",
      "/material/wood/woodparquet_99/woodparquet_99_metallic.webp",
      "/material/wood/woodparquet_99/woodparquet_99_normal.webp",
      "/material/wood/woodparquet_99/woodparquet_99_roughness.webp"
    ],
    "thumbFile": "/material/wood/woodparquet_99/woodparquet_99_thumb.webp"
  },
  {
    "id": "wood/woodplank_19",
    "category": "wood",
    "pack": "woodplank_19",
    "previewColor": "#8f7b5f",
    "pattern": "wood-plank",
    "ktx2Files": [
      "/material/wood/woodplank_19/woodplank_19_ao_512.ktx2",
      "/material/wood/woodplank_19/woodplank_19_basecolor_512.ktx2",
      "/material/wood/woodplank_19/woodplank_19_normal_512.ktx2",
      "/material/wood/woodplank_19/woodplank_19_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodplank_19/woodplank_19_ambientocclusion.webp",
      "/material/wood/woodplank_19/woodplank_19_basecolor.webp",
      "/material/wood/woodplank_19/woodplank_19_normal.webp",
      "/material/wood/woodplank_19/woodplank_19_roughness.webp"
    ],
    "thumbFile": "/material/wood/woodplank_19/woodplank_19_thumb.webp"
  },
  {
    "id": "wood/woodplank_48",
    "category": "wood",
    "pack": "woodplank_48",
    "previewColor": "#89664d",
    "pattern": "wood-plank",
    "ktx2Files": [
      "/material/wood/woodplank_48/woodplank_48_ao_512.ktx2",
      "/material/wood/woodplank_48/woodplank_48_basecolor_512.ktx2",
      "/material/wood/woodplank_48/woodplank_48_normal_512.ktx2",
      "/material/wood/woodplank_48/woodplank_48_roughness_512.ktx2"
    ],
    "webpFiles": [
      "/material/wood/woodplank_48/woodplank_48_AmbientOcclusion.webp",
      "/material/wood/woodplank_48/woodplank_48_BaseColor.webp",
      "/material/wood/woodplank_48/woodplank_48_Normal.webp",
      "/material/wood/woodplank_48/woodplank_48_Roughness.webp"
    ],
    "thumbFile": "/material/wood/woodplank_48/woodplank_48_thumb.webp"
  }
] as const

export const MIT_SFX_SPECS: readonly MitSfxSpec[] = [
  {
    "id": "door_close",
    "file": "door_close.mp3",
    "path": "/audios/sfx/door_close.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "door_open",
    "file": "door_open.mp3",
    "path": "/audios/sfx/door_open.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "door_swing",
    "file": "door_swing.mp3",
    "path": "/audios/sfx/door_swing.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "garage_door",
    "file": "garage_door.mp3",
    "path": "/audios/sfx/garage_door.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "grid_snap",
    "file": "grid_snap.mp3",
    "path": "/audios/sfx/grid_snap.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "grid_snap_0",
    "file": "grid_snap_0.mp3",
    "path": "/audios/sfx/grid_snap_0.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "grid_snap_1",
    "file": "grid_snap_1.mp3",
    "path": "/audios/sfx/grid_snap_1.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "grid_snap_2",
    "file": "grid_snap_2.mp3",
    "path": "/audios/sfx/grid_snap_2.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "item_delete",
    "file": "item_delete.mp3",
    "path": "/audios/sfx/item_delete.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "item_pick",
    "file": "item_pick.mp3",
    "path": "/audios/sfx/item_pick.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "item_place",
    "file": "item_place.mp3",
    "path": "/audios/sfx/item_place.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "item_rotate",
    "file": "item_rotate.mp3",
    "path": "/audios/sfx/item_rotate.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "menu_click",
    "file": "menu_click.mp3",
    "path": "/audios/sfx/menu_click.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "menu_hover",
    "file": "menu_hover.mp3",
    "path": "/audios/sfx/menu_hover.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "paint_apply",
    "file": "paint_apply.mp3",
    "path": "/audios/sfx/paint_apply.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "resize_0",
    "file": "resize_0.mp3",
    "path": "/audios/sfx/resize_0.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "resize_1",
    "file": "resize_1.mp3",
    "path": "/audios/sfx/resize_1.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "resize_2",
    "file": "resize_2.mp3",
    "path": "/audios/sfx/resize_2.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "shutters_close",
    "file": "shutters_close.mp3",
    "path": "/audios/sfx/shutters_close.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "shutters_open",
    "file": "shutters_open.mp3",
    "path": "/audios/sfx/shutters_open.mp3",
    "group": "architectural",
    "loop": false
  },
  {
    "id": "snapshot_capture",
    "file": "snapshot_capture.mp3",
    "path": "/audios/sfx/snapshot_capture.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "structure_build",
    "file": "structure_build.mp3",
    "path": "/audios/sfx/structure_build.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "structure_build_end",
    "file": "structure_build_end.mp3",
    "path": "/audios/sfx/structure_build_end.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "structure_build_start",
    "file": "structure_build_start.mp3",
    "path": "/audios/sfx/structure_build_start.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "structure_delete",
    "file": "structure_delete.mp3",
    "path": "/audios/sfx/structure_delete.mp3",
    "group": "editor",
    "loop": false
  },
  {
    "id": "success",
    "file": "success.mp3",
    "path": "/audios/sfx/success.mp3",
    "group": "status",
    "loop": false
  },
  {
    "id": "switch_off",
    "file": "switch_off.mp3",
    "path": "/audios/sfx/switch_off.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "switch_on",
    "file": "switch_on.mp3",
    "path": "/audios/sfx/switch_on.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "terrain_flatten",
    "file": "terrain_flatten.mp3",
    "path": "/audios/sfx/terrain_flatten.mp3",
    "group": "terrain",
    "loop": true
  },
  {
    "id": "terrain_lower",
    "file": "terrain_lower.mp3",
    "path": "/audios/sfx/terrain_lower.mp3",
    "group": "terrain",
    "loop": true
  },
  {
    "id": "terrain_raise",
    "file": "terrain_raise.mp3",
    "path": "/audios/sfx/terrain_raise.mp3",
    "group": "terrain",
    "loop": true
  },
  {
    "id": "terrain_smooth",
    "file": "terrain_smooth.mp3",
    "path": "/audios/sfx/terrain_smooth.mp3",
    "group": "terrain",
    "loop": true
  },
  {
    "id": "turn_done",
    "file": "turn_done.mp3",
    "path": "/audios/sfx/turn_done.mp3",
    "group": "status",
    "loop": false
  },
  {
    "id": "turn_failed",
    "file": "turn_failed.mp3",
    "path": "/audios/sfx/turn_failed.mp3",
    "group": "status",
    "loop": false
  },
  {
    "id": "turn_needs_input",
    "file": "turn_needs_input.mp3",
    "path": "/audios/sfx/turn_needs_input.mp3",
    "group": "status",
    "loop": false
  },
  {
    "id": "viewer_deselect",
    "file": "viewer_deselect.mp3",
    "path": "/audios/sfx/viewer_deselect.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "viewer_hover",
    "file": "viewer_hover.mp3",
    "path": "/audios/sfx/viewer_hover.mp3",
    "group": "ui",
    "loop": false
  },
  {
    "id": "viewer_select",
    "file": "viewer_select.mp3",
    "path": "/audios/sfx/viewer_select.mp3",
    "group": "ui",
    "loop": false
  }
] as const

const ITEM_BY_SLUG = new Map<string, MitItemSpec>(MIT_ITEM_SPECS.map((s) => [s.slug, s]))
const ITEM_BY_ID = new Map<string, MitItemSpec>(MIT_ITEM_SPECS.map((s) => [s.catalogId, s]))
const MAT_BY_ID = new Map<string, MitMaterialSpec>(MIT_MATERIAL_SPECS.map((s) => [s.id, s]))

export function getMitItemSpec(slugOrId: string): MitItemSpec | undefined {
  return ITEM_BY_SLUG.get(slugOrId) ?? ITEM_BY_ID.get(slugOrId)
}

export function getMitMaterialSpec(id: string): MitMaterialSpec | undefined {
  return MAT_BY_ID.get(id)
}
