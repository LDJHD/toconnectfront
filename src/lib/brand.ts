export const BRAND = {
  name: "To Connect",
  tagline: "Streaming & Boutique en ligne",
  description:
    "Abonnements Netflix, Prime Video, Spotify, Disney+ et boutique en ligne au Bénin. Paiement sécurisé, livraison rapide.",
  whatsapp: "22967357728",
  whatsappDisplay: "+229 67 35 77 28",
  email: "lordjhd7@gmail.com",
  city: "Cotonou, Bénin",
  logo: "/assets/img/logo/toconnect-logo-transparent.png",
  logoWhite: "/assets/img/logo/toconnect-logo-white.png",
  icon: "/assets/img/logo/toconnect-icon.png",
  primary: "#267A58",
};

export const waLink = (text?: string) =>
  `https://wa.me/${BRAND.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const PLATFORM_IMAGES: Record<string, string> = {
  Netflix: "/assets/img/category/netflix.jpeg",
  "Prime Video": "/assets/img/category/prime.jpeg",
  Spotify: "/assets/img/category/spotify.jpg",
  GogoFlix: "/assets/img/category/gogoflix.jpg",
  CapCut: "/assets/img/category/gogoflix.jpg",
  Disney: "/assets/img/category/disney.png",
  "Disney+": "/assets/img/category/disney.png",
  Pack: "/assets/img/category/pack.png",
};

export const PLATFORMS = ["Netflix", "Prime Video", "Spotify", "GogoFlix", "CapCut", "Disney+", "Pack"];

export const SHOP_CATEGORIES = [
  { nom: "Supermarché", slug: "supermarche" },
  { nom: "Vêtements", slug: "vetement" },
  { nom: "Chaussures", slug: "chaussure" },
  { nom: "Accessoires", slug: "accessoire" },
  { nom: "Alimentation", slug: "alimentation" },
  { nom: "Restauration", slug: "restauration" },
  { nom: "Cosmétique", slug: "cosmetique" },
  { nom: "Appartement", slug: "appartement" },
];
