import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Artwork } from "../backend.d";
import { ArtCategory } from "../backend.d";
import { ArtworkImage } from "../components/ArtworkImage";
import { ArtworkCardSkeleton } from "../components/Skeletons";
import { useGetAllArtworks } from "../hooks/useQueries";

const STATIC_ARTWORKS: Artwork[] = [
  {
    id: "g1",
    title: "Tempest at Dusk",
    artistName: "Elena Vasiliev",
    category: ArtCategory.painting,
    medium: "Oil on Canvas",
    description:
      "A dramatic atmospheric landscape capturing the moment golden light breaks through stormy skies over a misty mountain valley.",
    imageKey: "",
    featured: true,
    price: BigInt(480000),
    dimensions: { width: 120, height: 90, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "g2",
    title: "Celestial Reverie",
    artistName: "Marco Antonelli",
    category: ArtCategory.digital,
    medium: "Digital Illustration",
    description:
      "A surreal cosmic portrait where human form dissolves into golden stardust and nebula clouds.",
    imageKey: "",
    featured: true,
    price: BigInt(220000),
    dimensions: { width: 100, height: 100, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "g3",
    title: "Forest Ephemera",
    artistName: "Sofia Chen",
    category: ArtCategory.photography,
    medium: "Fine Art Photography",
    description:
      "A lone figure in flowing white navigates an ancient forest bathed in golden hour light.",
    imageKey: "",
    featured: true,
    price: BigInt(310000),
    dimensions: { width: 80, height: 100, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "g4",
    title: "Still Life with Gold",
    artistName: "Elena Vasiliev",
    category: ArtCategory.painting,
    medium: "Oil on Canvas",
    description:
      "A luxurious arrangement of antique objects illuminated by warm candlelight.",
    imageKey: "",
    featured: false,
    price: BigInt(380000),
    dimensions: { width: 70, height: 60, unit: "cm" },
    createdAt: BigInt(0),
  },
  {
    id: "g5",
    title: "Bronze Ascension",
    artistName: "Marco Antonelli",
    category: ArtCategory.sculpture,
    medium: "Cast Bronze",
    description:
      "An elegant abstract human form reaching toward light, cast in polished bronze.",
    imageKey: "",
    featured: false,
    price: BigInt(890000),
    dimensions: { width: 30, height: 80, unit: "cm", depth: 30 },
    createdAt: BigInt(0),
  },
  {
    id: "g6",
    title: "Midnight Currents",
    artistName: "Sofia Chen",
    category: ArtCategory.mixedMedia,
    medium: "Acrylic & Gold Leaf",
    description:
      "Swirling midnight blues interwoven with sheets of 24-karat gold leaf.",
    imageKey: "",
    featured: false,
    price: BigInt(650000),
    dimensions: { width: 150, height: 120, unit: "cm" },
    createdAt: BigInt(0),
  },
];

const STATIC_IMAGE_MAP: Record<string, string> = {
  g1: "/assets/generated/artwork-landscape.dim_800x600.jpg",
  g2: "/assets/generated/artwork-digital.dim_800x800.jpg",
  g3: "/assets/generated/artwork-photography.dim_800x1000.jpg",
  g4: "/assets/generated/artwork-stilllife.dim_800x700.jpg",
  g5: "/assets/generated/artwork-sculpture.dim_800x1000.jpg",
  g6: "/assets/generated/artwork-abstract.dim_800x1000.jpg",
};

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

const CATEGORY_OPTIONS = ["all", ...Object.values(ArtCategory)];

export function GalleryPage() {
  const { data: artworks, isLoading } = useGetAllArtworks();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selected, setSelected] = useState<Artwork | null>(null);

  const displayArtworks = artworks?.length ? artworks : STATIC_ARTWORKS;

  const filtered = displayArtworks.filter((a) => {
    const catMatch =
      activeCategory === "all" || String(a.category) === activeCategory;
    const searchMatch =
      !search ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.artistName.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const selectedImg = selected ? STATIC_IMAGE_MAP[selected.id] || null : null;

  return (
    <div className="min-h-screen py-16 px-6">
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
            Our Collection
          </p>
          <h1 className="font-serif text-5xl text-foreground">The Gallery</h1>
          <div className="section-divider mt-4" />
          <p className="text-muted-foreground mt-5 max-w-xl mx-auto font-sans">
            Browse our curated collection of original artworks from our roster
            of distinguished artists.
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by title or artist..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-surface-1 border-gold/30 focus:border-gold text-foreground placeholder:text-muted-foreground"
              data-ocid="gallery.search_input"
            />
          </div>
          <div className="flex flex-wrap gap-2" data-ocid="gallery.tab">
            {CATEGORY_OPTIONS.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={activeCategory === cat ? "default" : "outline"}
                onClick={() => setActiveCategory(cat)}
                className={
                  activeCategory === cat
                    ? "bg-gold text-near-black font-semibold text-xs tracking-wider"
                    : "border-gold/30 text-muted-foreground hover:text-gold hover:border-gold/60 text-xs tracking-wider"
                }
                data-ocid="gallery.tab"
              >
                {cat === "all" ? "All" : categoryLabels[cat]}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from(
              { length: 6 },
              (_, i) => ["s1", "s2", "s3", "s4", "s5", "s6"][i],
            ).map((k) => (
              <ArtworkCardSkeleton key={k} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24" data-ocid="gallery.empty_state">
            <p className="font-serif text-2xl text-muted-foreground">
              No artworks found
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your search or filters
            </p>
            <Button
              variant="outline"
              className="mt-6 border-gold/40 text-gold"
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((artwork, i) => {
                const staticImg = STATIC_IMAGE_MAP[artwork.id];
                return (
                  <motion.div
                    key={artwork.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                    className="group border border-gold/20 rounded overflow-hidden bg-surface-1 card-hover cursor-pointer"
                    onClick={() => setSelected(artwork)}
                    data-ocid={`gallery.item.${i + 1}`}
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
                        <Badge className="bg-gold/90 text-near-black text-xs">
                          {categoryLabels[String(artwork.category)] ||
                            String(artwork.category)}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-5 space-y-1">
                      <h3 className="font-serif text-lg text-foreground">
                        {artwork.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {artwork.artistName}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-sm text-gold font-medium">
                          {formatPrice(artwork.price)}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {artwork.medium}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Detail Modal */}
        <Dialog
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
        >
          <DialogContent
            className="max-w-3xl bg-surface-2 border border-gold/30 text-foreground p-0 overflow-hidden"
            data-ocid="gallery.dialog"
          >
            {selected && (
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative bg-surface-3">
                  {selectedImg ? (
                    <img
                      src={selectedImg}
                      alt={selected.title}
                      className="w-full h-80 md:h-full object-cover"
                    />
                  ) : (
                    <ArtworkImage
                      imageKey={selected.imageKey}
                      alt={selected.title}
                      className="w-full h-80 md:h-full"
                    />
                  )}
                </div>
                <div className="p-8 space-y-5">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl text-foreground">
                      {selected.title}
                    </DialogTitle>
                    <p className="text-sm text-gold">{selected.artistName}</p>
                  </DialogHeader>
                  <Separator className="bg-gold/20" />
                  <div className="space-y-3 text-sm font-sans">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <Badge className="bg-gold/20 text-gold border-gold/30 text-xs">
                        {categoryLabels[String(selected.category)]}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Medium</span>
                      <span className="text-foreground">{selected.medium}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Dimensions</span>
                      <span className="text-foreground">
                        {selected.dimensions.width} ×{" "}
                        {selected.dimensions.height}
                        {selected.dimensions.depth
                          ? ` × ${selected.dimensions.depth}`
                          : ""}{" "}
                        {selected.dimensions.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price</span>
                      <span className="text-gold font-semibold">
                        {formatPrice(selected.price)}
                      </span>
                    </div>
                  </div>
                  <Separator className="bg-gold/20" />
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selected.description}
                  </p>
                  <Button
                    className="w-full bg-gold text-near-black hover:bg-gold-bright font-semibold tracking-wider"
                    data-ocid="gallery.primary_button"
                    onClick={() => setSelected(null)}
                  >
                    Inquire About This Piece
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
