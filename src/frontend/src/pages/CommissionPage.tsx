import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSubmitCommission } from "../hooks/useQueries";

const ART_TYPES = [
  "Portrait",
  "Landscape",
  "Abstract",
  "Still Life",
  "Figurative",
  "Digital Illustration",
  "Sculpture",
  "Photography",
  "Mixed Media",
  "Other",
];

export function CommissionPage() {
  const { mutateAsync: submitCommission, isPending } = useSubmitCommission();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    artType: "",
    description: "",
    budget: "",
    timeline: "",
  });

  const set =
    (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.artType || !form.description) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await submitCommission({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        artType: form.artType,
        description: form.description,
        budget: form.budget
          ? BigInt(Math.round(Number.parseFloat(form.budget) * 100))
          : undefined,
        timeline: form.timeline || undefined,
        referenceImages: [],
      });
      setSubmitted(true);
      toast.success("Commission request submitted!");
    } catch {
      toast.error("Failed to submit. Please try again.");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-24 px-6 border-b border-gold/20">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 60% 50%, oklch(var(--gold) / 0.04) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-[1200px] mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              Bespoke Creations
            </p>
            <h1 className="font-serif text-5xl text-foreground mb-5">
              Commission a <span className="text-gold italic">Masterpiece</span>
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed font-sans">
              Work directly with our world-class artists to create a bespoke
              artwork made exclusively for you. Share your vision, and we’ll
              bring it to life with unparalleled craftsmanship.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form + Info */}
      <section className="py-24 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h2 className="font-serif text-3xl text-foreground mb-4">
                The Commission Process
              </h2>
              <div
                className="section-divider mb-6"
                style={{ margin: "0 0 1.5rem 0" }}
              />
            </div>
            {[
              {
                step: "01",
                title: "Share Your Vision",
                desc: "Complete the form with your ideas, preferences, budget, and timeline. The more detail you provide, the better.",
              },
              {
                step: "02",
                title: "Artist Consultation",
                desc: "We match you with the ideal artist from our roster. You’ll have a direct consultation to refine the concept.",
              },
              {
                step: "03",
                title: "Creation & Updates",
                desc: "Your artist begins work and shares progress at key milestones. You’re involved every step of the way.",
              },
              {
                step: "04",
                title: "Delivery & Framing",
                desc: "The finished piece is professionally framed and delivered to your door, fully insured.",
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-5">
                <span className="font-serif text-3xl text-gold/30 leading-none w-10 shrink-0">
                  {step}
                </span>
                <div>
                  <h3 className="font-serif text-lg text-foreground mb-1">
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            {submitted ? (
              <div
                className="border border-gold/30 rounded bg-surface-1 p-10 text-center space-y-4"
                data-ocid="commission.success_state"
              >
                <CheckCircle className="w-14 h-14 text-gold mx-auto" />
                <h2 className="font-serif text-2xl text-foreground">
                  Request Received
                </h2>
                <p className="text-muted-foreground font-sans">
                  Thank you, {form.name}. We’ll review your commission request
                  and be in touch within 48 hours.
                </p>
                <Button
                  variant="outline"
                  className="border-gold/40 text-gold hover:bg-gold/10"
                  onClick={() => setSubmitted(false)}
                >
                  Submit Another Request
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                data-ocid="commission.panel"
              >
                <h2 className="font-serif text-2xl text-foreground mb-2">
                  Commission Request
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="name"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Your full name"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      required
                      data-ocid="commission.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Email *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={set("email")}
                      placeholder="your@email.com"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      required
                      data-ocid="commission.input"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="phone"
                    className="text-xs tracking-wider uppercase text-muted-foreground"
                  >
                    Phone (optional)
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="+1 (555) 000-0000"
                    className="bg-surface-1 border-gold/30 focus:border-gold"
                    data-ocid="commission.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs tracking-wider uppercase text-muted-foreground">
                    Art Type *
                  </Label>
                  <Select
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, artType: v }))
                    }
                    value={form.artType}
                  >
                    <SelectTrigger
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      data-ocid="commission.select"
                    >
                      <SelectValue placeholder="Select art type" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-2 border-gold/30">
                      {ART_TYPES.map((t) => (
                        <SelectItem
                          key={t}
                          value={t}
                          className="focus:bg-gold/10 focus:text-gold"
                        >
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="description"
                    className="text-xs tracking-wider uppercase text-muted-foreground"
                  >
                    Description *
                  </Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={set("description")}
                    placeholder="Describe your vision: subject matter, style, mood, colors, any references..."
                    rows={5}
                    className="bg-surface-1 border-gold/30 focus:border-gold resize-none"
                    required
                    data-ocid="commission.textarea"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="budget"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Budget in USD (optional)
                    </Label>
                    <Input
                      id="budget"
                      type="number"
                      min="0"
                      value={form.budget}
                      onChange={set("budget")}
                      placeholder="e.g. 2500"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      data-ocid="commission.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="timeline"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Timeline (optional)
                    </Label>
                    <Input
                      id="timeline"
                      value={form.timeline}
                      onChange={set("timeline")}
                      placeholder="e.g. 3 months"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      data-ocid="commission.input"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full bg-gold text-near-black hover:bg-gold-bright font-semibold tracking-wider py-3"
                  data-ocid="commission.submit_button"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Commission Request"
                  )}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
