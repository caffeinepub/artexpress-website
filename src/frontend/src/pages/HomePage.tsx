import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import type { ArtistProfile, Artwork } from "../backend.d";
import { ArtworkImage } from "../components/ArtworkImage";
import {
  ArtistCardSkeleton,
  ArtworkCardSkeleton,
} from "../components/Skeletons";
import { useGetAllArtworks, useGetFeaturedArtists } from "../hooks/useQueries";

const STATIC_ARTWORKS: Artwork[] = [
  {
    id: "static-1",
    title: "Tempest at Dusk",
    artistName: "Elena Vasiliev",
    category: "painting" as any,
    medium: "Oil on Canvas",
    description:
      "A dramatic atmospheric landscape capturing the moment golden light breaks through stormy skies.",
    imageKey: "",
    featured: true,
    price: BigInt(4800000),
    dimensions: { width: 120, height: 90, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "static-2",
    title: "Celestial Reverie",
    artistName: "Marco Antonelli",
    category: "digital" as any,
    medium: "Digital Illustration",
    description:
      "A surreal cosmic portrait where human form dissolves into golden stardust.",
    imageKey: "",
    featured: true,
    price: BigInt(2200000),
    dimensions: { width: 100, height: 100, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "static-3",
    title: "Forest Ephemera",
    artistName: "Sofia Chen",
    category: "photography" as any,
    medium: "Fine Art Photography",
    description:
      "A lone figure in flowing white navigates an ancient forest bathed in golden hour light.",
    imageKey: "",
    featured: true,
    price: BigInt(3100000),
    dimensions: { width: 80, height: 100, unit: "cm" },
    createdAt: BigInt(0),
  },
];

const STATIC_ARTISTS: ArtistProfile[] = [
  {
    id: "a1",
    name: "Elena Vasiliev",
    bio: "A master of atmospheric oil painting, Elena's work captures the sublime tension between light and shadow. Her canvases have graced galleries from Moscow to Manhattan.",
    specialties: ["Oil Painting", "Landscapes", "Impressionism"],
    profileImageKey: "",
    featured: true,
  },
  {
    id: "a2",
    name: "Marco Antonelli",
    bio: "Blending ancient symbolism with cutting-edge digital techniques, Marco creates immersive visual narratives that challenge perception and provoke emotion.",
    specialties: ["Digital Art", "Surrealism", "Mixed Media"],
    profileImageKey: "",
    featured: true,
  },
  {
    id: "a3",
    name: "Sofia Chen",
    bio: "Sofia's fine art photography transforms fleeting moments into timeless visual poetry. Her ethereal imagery has appeared in Vogue, Harper's Bazaar, and numerous prestigious exhibitions.",
    specialties: ["Fine Art Photography", "Portraiture", "Nature"],
    profileImageKey: "",
    featured: true,
  },
];

const STATIC_IMAGE_MAP: Record<string, string> = {
  "static-1": "/assets/generated/artwork-landscape.dim_800x600.jpg",
  "static-2": "/assets/generated/artwork-digital.dim_800x800.jpg",
  "static-3": "/assets/generated/artwork-photography.dim_800x1000.jpg",
  a1: "/assets/generated/artist-elena.dim_400x400.jpg",
  a2: "/assets/generated/artist-marco.dim_400x400.jpg",
  a3: "/assets/generated/artist-sofia.dim_400x400.jpg",
};

const FEATURED_STATIC_IMAGE =
  "/assets/generated/artwork-abstract.dim_800x1000.jpg";

const categoryLabels: Record<string, string> = {
  mixedMedia: "Mixed Media",
  painting: "Painting",
  digital: "Digital",
  sculpture: "Sculpture",
  photography: "Photography",
};

function formatPrice(price?: bigint): string {
  if (!price) return "Price on Request";
  const usd = Number(price) / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

function ArtworkCard({ artwork, index }: { artwork: Artwork; index: number }) {
  const staticImg = STATIC_IMAGE_MAP[artwork.id];
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group border border-gold/20 rounded overflow-hidden bg-surface-1 card-hover cursor-pointer"
      data-ocid={`featured_artworks.item.${index + 1}`}
    >
      <div className="relative overflow-hidden">
        {staticImg ? (
          <img
            src={staticImg}
            alt={artwork.title}
            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <ArtworkImage
            imageKey={artwork.imageKey}
            alt={artwork.title}
            className="w-full h-64"
          />
        )}
        <div className="absolute top-3 left-3">
          <Badge className="bg-gold/90 text-near-black text-xs font-semibold tracking-wide">
            {categoryLabels[String(artwork.category)] ||
              String(artwork.category)}
          </Badge>
        </div>
      </div>
      <div className="p-5 space-y-1">
        <h3 className="font-serif text-lg text-foreground">{artwork.title}</h3>
        <p className="text-sm text-muted-foreground">{artwork.artistName}</p>
        <p className="text-sm text-gold font-medium mt-2">
          {formatPrice(artwork.price)}
        </p>
      </div>
    </motion.div>
  );
}

export function HomePage() {
  const { data: artworks, isLoading: artworksLoading } = useGetAllArtworks();
  const { data: artists, isLoading: artistsLoading } = useGetFeaturedArtists();

  const featuredArtworks =
    artworks?.filter((a) => a.featured).slice(0, 3) ?? STATIC_ARTWORKS;
  const displayArtists = artists?.length ? artists : STATIC_ARTISTS;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        {/* Radial vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 20% 50%, transparent 40%, oklch(0 0 0 / 0.6) 100%)",
          }}
        />

        <div className="max-w-[1200px] mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.3em] uppercase text-gold font-sans">
                Premium Art Collection
              </p>
              <h1 className="font-serif text-5xl lg:text-7xl font-bold leading-tight text-foreground">
                Where Art <br />
                <span className="text-gold italic">Transcends</span>
                <br />
                Boundaries
              </h1>
            </div>
            <p className="text-base text-muted-foreground leading-relaxed max-w-md font-sans">
              Discover extraordinary works by world-class artists. From intimate
              originals to grand commissions — every piece tells a story waiting
              to live in your world.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/gallery">
                <Button
                  size="lg"
                  className="bg-gold text-near-black hover:bg-gold-bright font-semibold tracking-wider font-sans"
                  data-ocid="hero.primary_button"
                >
                  Explore Gallery
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/commission">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-gold/50 text-gold hover:bg-gold/10 font-sans tracking-wider"
                  data-ocid="hero.secondary_button"
                >
                  Commission Work
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right: Featured Artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
            className="relative flex items-center justify-center"
          >
            <div className="relative w-full max-w-md mx-auto">
              {/* Ornate gold frame */}
              <div className="gold-frame rounded overflow-hidden">
                <img
                  src={FEATURED_STATIC_IMAGE}
                  alt="Featured artwork"
                  className="w-full h-[500px] object-cover"
                />
              </div>
              {/* Label */}
              <div className="absolute -bottom-5 -right-5 bg-surface-1 border border-gold/30 px-4 py-2 rounded">
                <p className="text-xs text-muted-foreground font-sans">
                  Featured Work
                </p>
                <p className="text-sm font-serif text-gold">
                  Golden Abstraction
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gold/50"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* Featured Artworks */}
      <section className="py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              Curated Selection
            </p>
            <h2 className="font-serif text-4xl text-foreground">
              Featured Artworks
            </h2>
            <div className="section-divider mt-4" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {artworksLoading
              ? Array.from({ length: 3 }, (_, i) => ["s1", "s2", "s3"][i]).map(
                  (k) => <ArtworkCardSkeleton key={k} />,
                )
              : featuredArtworks.map((artwork, i) => (
                  <ArtworkCard key={artwork.id} artwork={artwork} index={i} />
                ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/gallery">
              <Button
                variant="outline"
                className="border-gold/40 text-gold hover:bg-gold/10 font-sans tracking-wider"
                data-ocid="featured_artworks.primary_button"
              >
                View All Artworks
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Meet Our Artists */}
      <section className="py-24 px-6 bg-surface-1">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              The Creators
            </p>
            <h2 className="font-serif text-4xl text-foreground">
              Meet Our Artists
            </h2>
            <div className="section-divider mt-4" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {artistsLoading
              ? Array.from({ length: 3 }, (_, i) => ["s1", "s2", "s3"][i]).map(
                  (k) => <ArtistCardSkeleton key={k} />,
                )
              : displayArtists.slice(0, 3).map((artist, i) => {
                  const staticImg = STATIC_IMAGE_MAP[artist.id];
                  return (
                    <motion.div
                      key={artist.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15 }}
                      className="flex flex-col items-center text-center space-y-4"
                      data-ocid={`artists.item.${i + 1}`}
                    >
                      <div className="w-28 h-28 rounded-full border-2 border-gold/40 overflow-hidden">
                        {staticImg ? (
                          <img
                            src={staticImg}
                            alt={artist.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ArtworkImage
                            imageKey={artist.profileImageKey}
                            alt={artist.name}
                            className="w-full h-full rounded-full"
                          />
                        )}
                      </div>
                      <div>
                        <h3 className="font-serif text-xl text-foreground">
                          {artist.name}
                        </h3>
                        <div className="flex flex-wrap justify-center gap-1 mt-1">
                          {artist.specialties.slice(0, 2).map((s) => (
                            <span
                              key={s}
                              className="text-xs text-gold font-sans"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {artist.bio}
                      </p>
                    </motion.div>
                  );
                })}
          </div>

          <div className="text-center mt-12">
            <Link to="/about">
              <Button
                variant="outline"
                className="border-gold/40 text-gold hover:bg-gold/10 font-sans tracking-wider"
                data-ocid="artists.primary_button"
              >
                About Our Artists
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, oklch(var(--gold) / 0.05) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-[1200px] mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-4xl lg:text-5xl text-foreground mb-4">
              Have a Vision?{" "}
              <span className="text-gold italic">Let's Create It.</span>
            </h2>
            <p className="text-base text-muted-foreground mb-8 max-w-xl mx-auto font-sans">
              Commission a bespoke artwork tailored to your space, story, and
              soul. Our artists bring your vision to life.
            </p>
            <Link to="/commission">
              <Button
                size="lg"
                className="bg-gold text-near-black hover:bg-gold-bright font-semibold tracking-wider font-sans"
                data-ocid="cta.primary_button"
              >
                Start a Commission
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
