import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSubmitMessage } from "../hooks/useQueries";

export function ContactPage() {
  const { mutateAsync: submitMessage, isPending } = useSubmitMessage();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const set =
    (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await submitMessage(form);
      setSubmitted(true);
      toast.success("Message sent!");
    } catch {
      toast.error("Failed to send. Please try again.");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-24 px-6 border-b border-gold/20">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-3">
              Get In Touch
            </p>
            <h1 className="font-serif text-5xl text-foreground">
              Let’s <span className="text-gold italic">Connect</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-24 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {submitted ? (
              <div
                className="border border-gold/30 rounded bg-surface-1 p-10 text-center space-y-4"
                data-ocid="contact.success_state"
              >
                <CheckCircle className="w-14 h-14 text-gold mx-auto" />
                <h2 className="font-serif text-2xl text-foreground">
                  Message Received
                </h2>
                <p className="text-muted-foreground font-sans">
                  Thank you, {form.name}. We’ll get back to you within 2
                  business days.
                </p>
                <Button
                  variant="outline"
                  className="border-gold/40 text-gold hover:bg-gold/10"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                data-ocid="contact.panel"
              >
                <h2 className="font-serif text-2xl text-foreground mb-2">
                  Send a Message
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="c-name"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Name *
                    </Label>
                    <Input
                      id="c-name"
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Your name"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      required
                      data-ocid="contact.input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="c-email"
                      className="text-xs tracking-wider uppercase text-muted-foreground"
                    >
                      Email *
                    </Label>
                    <Input
                      id="c-email"
                      type="email"
                      value={form.email}
                      onChange={set("email")}
                      placeholder="your@email.com"
                      className="bg-surface-1 border-gold/30 focus:border-gold"
                      required
                      data-ocid="contact.input"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="c-subject"
                    className="text-xs tracking-wider uppercase text-muted-foreground"
                  >
                    Subject *
                  </Label>
                  <Input
                    id="c-subject"
                    value={form.subject}
                    onChange={set("subject")}
                    placeholder="What is this regarding?"
                    className="bg-surface-1 border-gold/30 focus:border-gold"
                    required
                    data-ocid="contact.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="c-message"
                    className="text-xs tracking-wider uppercase text-muted-foreground"
                  >
                    Message *
                  </Label>
                  <Textarea
                    id="c-message"
                    value={form.message}
                    onChange={set("message")}
                    placeholder="Tell us how we can help..."
                    rows={6}
                    className="bg-surface-1 border-gold/30 focus:border-gold resize-none"
                    required
                    data-ocid="contact.textarea"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full bg-gold text-near-black hover:bg-gold-bright font-semibold tracking-wider py-3"
                  data-ocid="contact.submit_button"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>
              </form>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h2 className="font-serif text-2xl text-foreground mb-2">
                Find Us
              </h2>
              <div
                className="section-divider"
                style={{ margin: "0 0 1.5rem 0" }}
              />
            </div>

            {[
              {
                Icon: MapPin,
                title: "Gallery Location",
                lines: [
                  "245 West Broadway, 3rd Floor",
                  "New York, NY 10013",
                  "United States",
                ],
              },
              {
                Icon: Mail,
                title: "Email",
                lines: [
                  "hello@artexpress.gallery",
                  "commissions@artexpress.gallery",
                ],
              },
              {
                Icon: Phone,
                title: "Phone",
                lines: ["+1 (212) 555-0190", "Mon–Fri, 10am–6pm EST"],
              },
            ].map(({ Icon, title, lines }) => (
              <div key={title} className="flex gap-5">
                <div className="w-10 h-10 rounded-full border border-gold/40 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <h3 className="font-serif text-base text-foreground mb-1">
                    {title}
                  </h3>
                  {lines.map((line) => (
                    <p
                      key={line}
                      className="text-sm text-muted-foreground font-sans"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            <div className="border border-gold/20 rounded p-6 bg-surface-1 space-y-2">
              <h3 className="font-serif text-base text-foreground">
                Gallery Hours
              </h3>
              {[
                ["Monday – Friday", "10:00 am – 6:00 pm"],
                ["Saturday", "11:00 am – 5:00 pm"],
                ["Sunday", "By appointment"],
              ].map(([day, hours]) => (
                <div key={day} className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-sans">{day}</span>
                  <span className="text-foreground font-sans">{hours}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
