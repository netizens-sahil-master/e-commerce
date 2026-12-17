export interface EditorialLook {
  id: string;
  title: string;
  caption: string;
  href: string;
  cutoutSrc: string;
  cutoutAltSrc: string;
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
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
    cutoutAltSrc: "/media/studio/products/linen-overshirt/cutout-alt.webp",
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
    cutoutSrc: "/media/studio/products/kashmiri-chili-masala/cutout.webp",
    cutoutAltSrc: "/media/studio/products/kashmiri-chili-masala/cutout-alt.webp",
    image: {
      src: "/media/studio/products/kashmiri-chili-masala/main.webp",
      alt: "Look 02 featuring Single-Origin Kashmiri Chili",
    },
  },
  {
    id: "look-03",
    title: "Look 03 — Morning Ritual",
    caption: "High-fired matte charcoal stoneware pour-over kettle.",
    href: "/products/ceramic-pourover-kettle",
    cutoutSrc: "/media/studio/products/ceramic-pourover-kettle/cutout.webp",
    cutoutAltSrc: "/media/studio/products/ceramic-pourover-kettle/cutout-alt.webp",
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
    cutoutSrc: "/media/studio/products/merino-knit-beanie/cutout.webp",
    cutoutAltSrc: "/media/studio/products/merino-knit-beanie/cutout-alt.webp",
    image: {
      src: "/media/studio/products/merino-knit-beanie/olive.webp",
      alt: "Look 04 featuring Ribbed Merino Beanie in Moss Olive",
    },
  },
  {
    id: "look-05",
    title: "Look 05 — Bridle Carry",
    caption: "18 oz dry-waxed Japanese cotton canvas with leather handles.",
    href: "/products/canvas-tote",
    cutoutSrc: "/media/studio/products/canvas-tote/cutout.webp",
    cutoutAltSrc: "/media/studio/products/canvas-tote/cutout-alt.webp",
    image: {
      src: "/media/studio/products/canvas-tote/main.webp",
      alt: "Look 05 featuring Waxed Canvas Tote in Slate Charcoal",
    },
  },
  {
    id: "look-06",
    title: "Look 06 — Turned Walnut",
    caption: "Solid American walnut & brushed brass ceramic-burr spice mill.",
    href: "/products/walnut-pepper-mill",
    cutoutSrc: "/media/studio/products/walnut-pepper-mill/cutout.webp",
    cutoutAltSrc: "/media/studio/products/walnut-pepper-mill/cutout-alt.webp",
    image: {
      src: "/media/studio/products/walnut-pepper-mill/main.webp",
      alt: "Look 06 featuring Walnut & Brass Spice Mill",
    },
  },
];
