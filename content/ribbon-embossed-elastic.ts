import type { ProductLine } from "./types";

export const ribbonEmbossedElastic: ProductLine = {
  slug: "ribbon-embossed-elastic",
  name: "Ribbon and embossed elastic",
  tagline:
    "Silicone, pattern and grip embossing for 3D logos that hold their shape when stretched.",
  intro:
    "Embossing turns a flat band into a branded one. Silicone and pattern embossing raise a logo that survives wash and stretch; grip embossing adds slip resistance for activewear waistbands.",
  cover: {
    key: "product-lines/ribbon-embossed-elastic/embossed-ribbons.jpg",
    alt: "Embossed elastic with raised logo pattern",
  },
  materials: ["Silicone", "Recycled polyester", "Recycled nylon"],
  categories: [
    {
      slug: "silicone-embossed",
      name: "Silicone embossed",
      summary:
        "Raised silicone logos and bead lines, tested to hold shape through wash and stretch.",
      items: [
        {
          slug: "silicone-logo-1",
          name: "Silicone logo emboss, shiny woven",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/silicone-logo/1.jpg",
              alt: "Shiny woven elastic band with custom silicone logo",
            },
          ],
        },
        {
          slug: "silicone-logo-3",
          name: "Silicone logo emboss, coated",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/silicone-logo/3.jpg",
              alt: "Red elastic with coated black silicone logo",
            },
          ],
        },
        {
          slug: "silicone-grip-line",
          name: "Silicone printed elastic",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/silicone-grip-line/silicone-print.jpg",
              alt: "Black elastic with raised silicone print in pink and yellow",
            },
          ],
        },
        {
          slug: "silicone-dot-grip",
          name: "Silicone dot grip elastic",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/silicone-grip-line/2.jpg",
              alt: "Dotted silicone grip elastic band for activewear",
            },
          ],
        },
      ],
    },
    {
      slug: "pattern-embossed",
      name: "Pattern embossed",
      summary: "All-over pattern embossing rolled into the band surface.",
      items: [
        {
          slug: "pattern-roll-emboss",
          name: "Pattern emboss, honeycomb",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/pattern-roll-emboss/1.jpg",
              alt: "Elastic ribbon with embossed honeycomb pattern",
            },
          ],
        },
        {
          slug: "pattern-roll-emboss-detail",
          name: "Pattern emboss, detail",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/pattern-roll-emboss/2.jpg",
              alt: "Close-up of embossed honeycomb elastic ribbon",
            },
          ],
        },
      ],
    },
    {
      slug: "ribbon",
      name: "Ribbon",
      summary: "Printed and woven ribbon for packaging and garment detail.",
      items: [
        {
          slug: "printed-ribbon-honeycomb",
          name: "Printed ribbon, honeycomb",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/printed-ribbon/honeycomb-print.jpg",
              alt: "Printed honeycomb pattern elastic ribbon in black and white",
            },
          ],
        },
        {
          slug: "printed-ribbon-optical",
          name: "Printed ribbon, optical",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/printed-ribbon/optical-print.jpg",
              alt: "Printed optical pattern elastic ribbon in black, orange and beige",
            },
          ],
        },
        {
          slug: "woven-ribbon-1",
          name: "Woven jacquard ribbon",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/woven-ribbon/1.jpg",
              alt: "Woven jacquard ribbon trim",
            },
          ],
        },
        {
          slug: "woven-ribbon-2",
          name: "Woven jacquard ribbon, roll",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/woven-ribbon/2.jpg",
              alt: "Woven jacquard ribbon on roll",
            },
          ],
        },
        {
          slug: "woven-ribbon-3",
          name: "Woven jacquard ribbon, pattern",
          images: [
            {
              key: "product-lines/ribbon-embossed-elastic/woven-ribbon/3.jpg",
              alt: "Patterned woven jacquard ribbon",
            },
          ],
        },
      ],
    },
  ],
};
