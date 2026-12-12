/**
 * Customer logos, as supplied by the client (the "Cutomer Logo.pdf" of
 * December 2026, one logo per page, 47 in all).
 *
 * This replaces an empty list. It was empty on purpose: the only logos the
 * build had were scraped from the old WordPress site, and their filenames did
 * not identify real customers (one was an Italian asset manager). These come
 * from the client directly, so they are published as given.
 *
 * Order is the PDF's page order, which `logo-NN.webp` mirrors; the wall splits
 * them across two rows. Files are produced by
 * scripts/prepare-customer-logos.mjs.
 *
 * `name` is the logo's alt text and is what is printed on the logo itself. Two
 * logos carry no legible name (a blue cow mark, and a Bengali-script leaf
 * mark), so they say "Customer logo" rather than a guess. If you learn who they
 * are, put the name here.
 *
 * Forty-seven is a selection: the site says "300+ customers" and the wall is
 * captioned as a selection. Do not add a count of logos to the copy.
 */

export type Client = {
  /** Display name, used as the logo's alt text. */
  readonly name: string;
  readonly logo: string;
};

export const clients: readonly Client[] = [
  { name: "ITC Limited", logo: "/assets/customers/logo-01.webp" },
  { name: "Milma", logo: "/assets/customers/logo-02.webp" },
  { name: "Vallhabha", logo: "/assets/customers/logo-03.webp" },
  { name: "Sri Geetha Dairy", logo: "/assets/customers/logo-04.webp" },
  { name: "Metro Foods", logo: "/assets/customers/logo-05.webp" },
  { name: "Milko", logo: "/assets/customers/logo-06.webp" },
  { name: "aks Milk Products", logo: "/assets/customers/logo-07.webp" },
  { name: "Mr. Kefir", logo: "/assets/customers/logo-08.webp" },
  { name: "Srinidhi", logo: "/assets/customers/logo-09.webp" },
  { name: "Mahaveer Dairy Products", logo: "/assets/customers/logo-10.webp" },
  { name: "Raithanna", logo: "/assets/customers/logo-11.webp" },
  { name: "White Cub", logo: "/assets/customers/logo-12.webp" },
  { name: "ID Milk", logo: "/assets/customers/logo-13.webp" },
  { name: "Customer logo", logo: "/assets/customers/logo-14.webp" },
  { name: "Sudhamrit", logo: "/assets/customers/logo-15.webp" },
  { name: "Vimal", logo: "/assets/customers/logo-16.webp" },
  { name: "Happy", logo: "/assets/customers/logo-17.webp" },
  { name: "Swaraj Milk Products", logo: "/assets/customers/logo-18.webp" },
  { name: "Sardar Dairy Mehsana", logo: "/assets/customers/logo-19.webp" },
  { name: "Dugdh Dhara", logo: "/assets/customers/logo-20.webp" },
  { name: "Customer logo", logo: "/assets/customers/logo-21.webp" },
  { name: "Chaswala", logo: "/assets/customers/logo-22.webp" },
  { name: "Bharat", logo: "/assets/customers/logo-23.webp" },
  { name: "Modern Dairies", logo: "/assets/customers/logo-24.webp" },
  { name: "Karnavati Dairy", logo: "/assets/customers/logo-25.webp" },
  { name: "Priya", logo: "/assets/customers/logo-26.webp" },
  { name: "PDDP", logo: "/assets/customers/logo-27.webp" },
  { name: "Manasa", logo: "/assets/customers/logo-28.webp" },
  { name: "Annapurna", logo: "/assets/customers/logo-29.webp" },
  { name: "Farki", logo: "/assets/customers/logo-30.webp" },
  { name: "BPR Food Products", logo: "/assets/customers/logo-31.webp" },
  { name: "HappieGut", logo: "/assets/customers/logo-32.webp" },
  { name: "Akshaya", logo: "/assets/customers/logo-33.webp" },
  { name: "Vita", logo: "/assets/customers/logo-34.webp" },
  { name: "Niamat Milk", logo: "/assets/customers/logo-35.webp" },
  { name: "Ammamma's", logo: "/assets/customers/logo-36.webp" },
  { name: "Hutatma", logo: "/assets/customers/logo-37.webp" },
  { name: "Eranad Milk Kollam", logo: "/assets/customers/logo-38.webp" },
  { name: "Arvind Dairy", logo: "/assets/customers/logo-39.webp" },
  { name: "Milkcon", logo: "/assets/customers/logo-40.webp" },
  { name: "Shivamrut", logo: "/assets/customers/logo-41.webp" },
  { name: "Corona", logo: "/assets/customers/logo-42.webp" },
  { name: "Chhattisgarh Rajya Sahakari Dugdh Mahasangh", logo: "/assets/customers/logo-43.webp" },
  { name: "Kumar Dairy", logo: "/assets/customers/logo-44.webp" },
  { name: "Samriddhi", logo: "/assets/customers/logo-45.webp" },
  { name: "GUT Basket", logo: "/assets/customers/logo-46.webp" },
  { name: "Dodla Osam", logo: "/assets/customers/logo-47.webp" },
];
