export interface EditorialLook {
  id: string;
  title: string;
  caption: string;
  href: string;
  image: {
    src: string;
    alt: string;
  };
}

export const looksData: EditorialLook[] = [
  {
    id: "look-01",
    title: "Look 01 — Flax Overshirt",
    caption: "220 GSM garment-washed European linen in Midnight Black.",
    href: "/products/linen-overshirt",
    image: {
      src: "/media/studio/products/linen-overshirt/black.webp",
      alt: "Look 01 featuring Relaxed Linen Overshirt in Midnight Black",
    },
  },
  {
    id: "look-02",
    title: "Look 02 — Pampore Harvest",
    caption: "Single-origin cold-milled Kashmiri chili in airtight packs.",
    href: "/products/kashmiri-chili-masala",
    image: {
      src: "/media/studio/products/kashmiri-chili-masala/main.webp",
      alt: "Look 02 featuring Single-Origin Kashmiri Chili",
    },
  },
  {
    id: "look-03",
    title: "Look 03 — Morning Ritual",
    caption: "High-fired matte stoneware pour-over kettle.",
    href: "/products/ceramic-pourover-kettle",
    image: {
      src: "/media/studio/products/ceramic-pourover-kettle/main.webp",
      alt: "Look 03 featuring Stoneware Pour-Over Kettle",
    },
  },
  {
    id: "look-04",
    title: "Look 04 — Fisherman Rib",
    caption: "Extra-fine Australian merino wool in Moss Olive.",
    href: "/products/merino-knit-beanie",
    image: {
      src: "/media/studio/products/merino-knit-beanie/olive.webp",
      alt: "Look 04 featuring Ribbed Merino Beanie in Moss Olive",
    },
  },
];

