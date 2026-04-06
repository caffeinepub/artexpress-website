import { motion } from "motion/react";
import type { ArtistProfile } from "../backend.d";
import { ArtworkImage } from "../components/ArtworkImage";
import { ArtistCardSkeleton } from "../components/Skeletons";
import { useGetAllArtists } from "../hooks/useQueries";

const STATIC_ARTISTS: ArtistProfile[] = [
  {
    id: "a1",
    name: "Elena Vasiliev",
    bio: "A master of atmospheric oil painting, Elena’s work captures the sublime tension between light and shadow. Born in St. Petersburg and trained at the Royal Academy of Arts, her canvases have graced galleries from Moscow to Manhattan. Her signature technique involves layering translucent glazes to achieve luminous depths that photography cannot capture.",
    specialties: [
      "Oil Painting",
      "Atmospheric Landscapes",
      "Impressionism",
      "Portrait",
    ],
    profileImageKey: "",
    featured: true,
  },
  {
    id: "a2",
    name: "Marco Antonelli",
    bio: "Blending ancient symbolism with cutting-edge digital techniques, Marco creates immersive visual narratives that challenge perception and provoke emotion. His work draws on years of study in semiotics, sacred geometry, and digital fabrication, resulting in pieces that exist at the intersection of the ancient and the futuristic.",
    specialties: ["Digital Art", "Surrealism", "Mixed Media", "Sculpture"],
    profileImageKey: "",
    featured: true,
  },
  {
    id: "a3",
    name: "Sofia Chen",
    bio: "Sofia’s fine art photography transforms fleeting moments into timeless visual poetry. Her ethereal imagery has appeared in Vogue, Harper’s Bazaar, and numerous prestigious exhibitions worldwide. She is known for her painterly approach to light and her ability to reveal the invisible narratives embedded in ordinary spaces.",
    specialties: [
      "Fine Art Photography",
      "Editorial Portraiture",
      "Nature & Landscape",
      "Conceptual Art",
    ],
    profileImageKey: "",
    featured: true,
  },
];

const STATIC_IMAGE_MAP: Record<string, string> = {
  a1: "/assets/generated/artist-elena.dim_400x400.jpg",
  a2: "/assets/generated/artist-marco.dim_400x400.jpg",
  a3: "/assets/generated/artist-sofia.dim_400x400.jpg",
};

const VALUES = [
  {
    title: "Uncompromising Quality",
    desc: "Every work in our collection is held to the highest standards. We believe art should endure — technically, emotionally, and aesthetically — across generations.",
  },
  {
    title: "Artist-First Philosophy",
    desc: "We partner with artists, not just represent them. Transparent contracts, fair commissions, and genuine investment in each creator’s long-term vision.",
  },
  {
    title: "Collector Relationships",
    desc: "Art collecting is a journey, not a transaction. We guide collectors at every level, from first purchase to museum-caliber acquisition.",
  },
  {
    title: "Cultural Contribution",
    desc: "A portion of every sale funds emerging artist grants and art education programs. We believe art has the power to change lives.",
  },
];

export function AboutPage() {
  const { data: artists, isLoading } = useGetAllArtists();
  const displayArtists = artists?.length ? artists : STATIC_ARTISTS;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-24 px-6 border-b border-gold/20 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 80% 20%, oklch(var(--gold) / 0.05) 0%, transparent 60%)",
          }}
        />
        <div className="max-w-[1200px] mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              Our Story
            </p>
            <h1 className="font-serif text-5xl lg:text-6xl text-foreground leading-tight mb-6">
              Art That <span className="text-gold italic">Moves</span> the World
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed font-sans">
              Founded in 2018 in New York City, ArtExpress began as a bold
              conviction: that extraordinary art deserves an extraordinary
              platform. We curate, represent, and champion artists whose work
              transcends trend and speaks to the enduring human experience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="font-serif text-3xl text-foreground">
              A Different Kind of Gallery
            </h2>
            <div className="section-divider" style={{ margin: "0" }} />
            <p className="text-muted-foreground leading-relaxed font-sans">
              We reject the gatekeeping of the traditional gallery world.
              ArtExpress is built on accessibility — making world-class art
              available to discerning collectors globally, while ensuring our
              artists receive the recognition and compensation they deserve.
            </p>
            <p className="text-muted-foreground leading-relaxed font-sans">
              Our team includes curators, former museum directors, art
              historians, and collectors who bring decades of expertise to every
              selection. Each piece in our collection has been personally
              reviewed and authenticated.
            </p>
            <p className="text-muted-foreground leading-relaxed font-sans">
              From intimate works that transform a single room to monumental
              installations that define a building — we believe the right art
              belongs wherever it will be most deeply felt.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              { number: "200+", label: "Artworks Sold" },
              { number: "35", label: "Represented Artists" },
              { number: "18", label: "Countries Reached" },
              { number: "$2M+", label: "Artist Earnings" },
            ].map(({ number, label }) => (
              <div
                key={label}
                className="border border-gold/20 rounded p-6 bg-surface-1 text-center"
              >
                <p className="font-serif text-3xl text-gold mb-1">{number}</p>
                <p className="text-xs text-muted-foreground tracking-wider uppercase font-sans">
                  {label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Artists Grid */}
      <section className="py-24 px-6 bg-surface-1">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              The Roster
            </p>
            <h2 className="font-serif text-4xl text-foreground">Our Artists</h2>
            <div className="section-divider mt-4" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {isLoading
              ? Array.from({ length: 3 }, (_, i) => ["s1", "s2", "s3"][i]).map(
                  (k) => <ArtistCardSkeleton key={k} />,
                )
              : displayArtists.map((artist, i) => {
                  const staticImg = STATIC_IMAGE_MAP[artist.id];
                  return (
                    <motion.article
                      key={artist.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="border border-gold/20 rounded overflow-hidden bg-surface-2"
                      data-ocid={`about.artists.item.${i + 1}`}
                    >
                      <div className="relative h-56 overflow-hidden">
                        {staticImg ? (
                          <img
                            src={staticImg}
                            alt={artist.name}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <ArtworkImage
                            imageKey={artist.profileImageKey}
                            alt={artist.name}
                            className="w-full h-full"
                          />
                        )}
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(to top, oklch(var(--surface-2)) 0%, transparent 60%)",
                          }}
                        />
                      </div>
                      <div className="p-6 space-y-3">
                        <h3 className="font-serif text-xl text-foreground">
                          {artist.name}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {artist.specialties.map((s) => (
                            <span
                              key={s}
                              className="text-xs border border-gold/30 text-gold px-2 py-0.5 rounded-full font-sans"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {artist.bio}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              What We Stand For
            </p>
            <h2 className="font-serif text-4xl text-foreground">Our Values</h2>
            <div className="section-divider mt-4" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VALUES.map(({ title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="border border-gold/20 rounded p-8 bg-surface-1 space-y-3"
              >
                <h3 className="font-serif text-xl text-gold">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
