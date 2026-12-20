// src/data/aiSamples.js
const BASE = import.meta.env.BASE_URL; // "/KentDayagPortfolio/"

export const aiSamples = [
  {
    id: "product-ads",
    title: "Product Ads",
    description: "Scroll-stopping product visuals for ads and campaigns.",
    prefix: "product-ads",
    count: 20,
    ext: "jpg",
    ready: true,
  },
  {
    id: "modeling",
    title: "Modeling",
    description: "AI fashion and model visuals.",
    prefix: "modeling",
    count: 20,
    ext: "jpg",
    ready: true,
  },
  {
    id: "selfcare",
    title: "Self-Care",
    description: "Calm, aesthetic visuals for wellness and self-care brands.",
    prefix: "selfcare",
    count: 25,
    ext: "jpg",
    ready: true,
  },
  {
    id: "consistent-character",
    title: "Consistent Character",
    description: "Same character across scenes, poses, and angles.",
    prefix: "consistent-character",
    count: 30,
    ext: "jpg",
    ready: true,
  },
  {
    id: "character-3d",
    title: "Character 3D",
    description: "3D-style character renders and turnarounds.",
    prefix: "character-3d",
    count: 20,
    ext: "jpg",
    ready: true,
  },
  {
    id: "books",
    title: "Books",
    description: "AI-generated book covers and visual storytelling.",
    prefix: "book",
    count: 20,
    ext: "jpg",
    ready: true,
  },
      {
    id: "thumbnails",
    title: "Thumbnails",
    description: "Scroll-stopping thumbnails designed for clicks and views.",
    prefix: "thumbnail",
    count: 20,
    ext: "jpg",
    ready: true,
  },
];

export const getImages = (category) =>
  Array.from({ length: category.count }, (_, i) => {
    const n = i + 1;
    return `${BASE}ai-samples/${category.id}/${category.prefix}-${n}.${category.ext}`;
  });