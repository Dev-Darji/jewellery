export type ProductCategory = "rings" | "necklaces" | "earrings" | "bracelets";

export interface Product {
  slug: string;
  name: string;
  category: ProductCategory;
  /** Price in whole rupees (INR). */
  price: number;
  material: string;
  /** Weight in grams. */
  weight: number;
  description: string;
  /** Paths under /public, e.g. "/images/products/<slug>-1.jpg". First image is the primary. */
  images: string[];
}

const img = (slug: string, count = 2): string[] =>
  Array.from({ length: count }, (_, i) => `/images/products/${slug}-${i + 1}.jpg`);

export const products: Product[] = [
  {
    slug: "aurelia-solitaire-ring",
    name: "Aurelia Solitaire Ring",
    category: "rings",
    price: 84500,
    material: "18k yellow gold, 0.5 ct diamond",
    weight: 3.2,
    description:
      "A single brilliant-cut diamond held in a slim four-claw setting on a softly rounded band.",
    images: img("aurelia-solitaire-ring"),
  },
  {
    slug: "seraphine-eternity-band",
    name: "Seraphine Eternity Band",
    category: "rings",
    price: 62000,
    material: "18k white gold, pavé diamonds",
    weight: 2.8,
    description:
      "Fine pavé diamonds circle the entire band for light from every angle. Stacks well.",
    images: img("seraphine-eternity-band"),
  },
  {
    slug: "maren-signet-ring",
    name: "Maren Signet Ring",
    category: "rings",
    price: 38500,
    material: "22k yellow gold",
    weight: 6.4,
    description:
      "An oval signet with a brushed face, ready for engraving or worn plain.",
    images: img("maren-signet-ring"),
  },
  {
    slug: "lumen-emerald-cocktail-ring",
    name: "Lumen Emerald Cocktail Ring",
    category: "rings",
    price: 128000,
    material: "18k yellow gold, Zambian emerald, diamonds",
    weight: 5.6,
    description:
      "An emerald-cut Zambian emerald framed by a halo of round diamonds.",
    images: img("lumen-emerald-cocktail-ring"),
  },
  {
    slug: "celeste-pendant-necklace",
    name: "Celeste Pendant Necklace",
    category: "necklaces",
    price: 46500,
    material: "18k rose gold, 0.25 ct diamond",
    weight: 3.9,
    description:
      "A bezel-set diamond floating on a fine cable chain, adjustable at 40 and 45 cm.",
    images: img("celeste-pendant-necklace"),
  },
  {
    slug: "noor-layered-chain",
    name: "Noor Layered Chain",
    category: "necklaces",
    price: 54000,
    material: "22k yellow gold",
    weight: 9.1,
    description:
      "Two chains of different weights joined at the clasp for an effortless layered look.",
    images: img("noor-layered-chain"),
  },
  {
    slug: "isolde-pearl-strand",
    name: "Isolde Pearl Strand",
    category: "necklaces",
    price: 72000,
    material: "Akoya pearls, 18k white gold clasp",
    weight: 28.5,
    description:
      "Hand-knotted 7 mm Akoya pearls with high lustre, finished with a diamond-set clasp.",
    images: img("isolde-pearl-strand"),
  },
  {
    slug: "vela-ruby-choker",
    name: "Vela Ruby Choker",
    category: "necklaces",
    price: 168000,
    material: "22k yellow gold, Burmese rubies",
    weight: 32.4,
    description:
      "A flexible collar of graduated rubies in hand-engraved gold settings.",
    images: img("vela-ruby-choker"),
  },
  {
    slug: "elara-diamond-studs",
    name: "Elara Diamond Studs",
    category: "earrings",
    price: 58000,
    material: "18k white gold, 0.4 ct total diamonds",
    weight: 1.6,
    description:
      "Classic round diamond studs in a low basket setting, with secure screw backs.",
    images: img("elara-diamond-studs"),
  },
  {
    slug: "soleil-hoop-earrings",
    name: "Soleil Hoop Earrings",
    category: "earrings",
    price: 32500,
    material: "18k yellow gold",
    weight: 4.2,
    description:
      "Medium hoops with a rounded profile and a hidden hinge clasp. Light enough for every day.",
    images: img("soleil-hoop-earrings"),
  },
  {
    slug: "amara-chandbali-earrings",
    name: "Amara Chandbali Earrings",
    category: "earrings",
    price: 96000,
    material: "22k yellow gold, polki diamonds, pearls",
    weight: 18.7,
    description:
      "Crescent chandbalis set with uncut polki diamonds and fringed with seed pearls.",
    images: img("amara-chandbali-earrings"),
  },
  {
    slug: "iris-sapphire-drops",
    name: "Iris Sapphire Drops",
    category: "earrings",
    price: 74500,
    material: "18k white gold, Ceylon sapphires",
    weight: 3.8,
    description:
      "Pear-shaped blue sapphires suspended from a diamond-set bail.",
    images: img("iris-sapphire-drops"),
  },
  {
    slug: "riva-tennis-bracelet",
    name: "Riva Tennis Bracelet",
    category: "bracelets",
    price: 142000,
    material: "18k white gold, 2 ct total diamonds",
    weight: 11.3,
    description:
      "A continuous line of matched round diamonds with a double-locking box clasp.",
    images: img("riva-tennis-bracelet"),
  },
  {
    slug: "kiara-cuff-bangle",
    name: "Kiara Cuff Bangle",
    category: "bracelets",
    price: 67500,
    material: "22k yellow gold",
    weight: 14.8,
    description:
      "An open cuff with a hammered finish that catches the light as it moves.",
    images: img("kiara-cuff-bangle"),
  },
];

export const categories: ProductCategory[] = ["rings", "necklaces", "earrings", "bracelets"];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: ProductCategory): Product[] {
  return products.filter((p) => p.category === category);
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number): string {
  return inr.format(price);
}
