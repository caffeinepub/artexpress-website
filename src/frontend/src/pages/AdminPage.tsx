import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  PenSquare,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type {
  ArtistProfile,
  ArtistProfileInput,
  Artwork,
  ArtworkInput,
  CommissionRequest,
  ContactMessage,
} from "../backend.d";
import { ArtCategory, CommissionStatus } from "../backend.d";
import { ArtworkImage } from "../components/ArtworkImage";
import { ImageUpload } from "../components/ImageUpload";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateArtist,
  useCreateArtwork,
  useDeleteArtist,
  useDeleteArtwork,
  useDeleteCommission,
  useDeleteMessage,
  useGetAllArtists,
  useGetAllArtworks,
  useGetAllCommissions,
  useGetAllMessages,
  useIsCallerAdmin,
  useMarkMessageRead,
  useUpdateArtist,
  useUpdateArtwork,
  useUpdateCommissionStatus,
} from "../hooks/useQueries";

const categoryLabels: Record<string, string> = {
  mixedMedia: "Mixed Media",
  painting: "Painting",
  digital: "Digital",
  sculpture: "Sculpture",
  photography: "Photography",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  inReview: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  accepted: "bg-green-500/20 text-green-400 border-green-500/30",
  declined: "bg-red-500/20 text-red-400 border-red-500/30",
  completed: "bg-purple-500/20 text-purple-400 border-purple-500/30",
};

function formatDate(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  if (ms === 0) return "N/A";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(price?: bigint): string {
  if (!price) return "—";
  const usd = Number(price) / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

// ---------- Artwork Form ----------
interface ArtworkFormState {
  title: string;
  artistName: string;
  category: string;
  medium: string;
  price: string;
  width: string;
  height: string;
  depth: string;
  unit: string;
  description: string;
  featured: boolean;
  imageKey: string;
}

const emptyArtworkForm = (): ArtworkFormState => ({
  title: "",
  artistName: "",
  category: ArtCategory.painting,
  medium: "",
  price: "",
  width: "",
  height: "",
  depth: "",
  unit: "cm",
  description: "",
  featured: false,
  imageKey: "",
});

function artworkToForm(a: Artwork): ArtworkFormState {
  return {
    title: a.title,
    artistName: a.artistName,
    category: String(a.category),
    medium: a.medium,
    price: a.price ? String(Number(a.price) / 100) : "",
    width: String(a.dimensions.width),
    height: String(a.dimensions.height),
    depth: a.dimensions.depth != null ? String(a.dimensions.depth) : "",
    unit: a.dimensions.unit,
    description: a.description,
    featured: a.featured,
    imageKey: a.imageKey,
  };
}

function formToArtworkInput(f: ArtworkFormState): ArtworkInput {
  return {
    title: f.title,
    artistName: f.artistName,
    category: f.category as ArtCategory,
    medium: f.medium,
    price: f.price
      ? BigInt(Math.round(Number.parseFloat(f.price) * 100))
      : undefined,
    dimensions: {
      width: Number.parseFloat(f.width) || 0,
      height: Number.parseFloat(f.height) || 0,
      depth: f.depth ? Number.parseFloat(f.depth) : undefined,
      unit: f.unit,
    },
    description: f.description,
    featured: f.featured,
    imageKey: f.imageKey,
  };
}

function ArtworksTab() {
  const { data: artworks = [], isLoading } = useGetAllArtworks();
  const createArtwork = useCreateArtwork();
  const updateArtwork = useUpdateArtwork();
  const deleteArtwork = useDeleteArtwork();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Artwork | null>(null);
  const [form, setForm] = useState<ArtworkFormState>(emptyArtworkForm());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const setF =
    (key: keyof ArtworkFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyArtworkForm());
    setDialogOpen(true);
  };
  const openEdit = (a: Artwork) => {
    setEditTarget(a);
    setForm(artworkToForm(a));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.artistName) {
      toast.error("Title and artist are required");
      return;
    }
    try {
      if (editTarget) {
        await updateArtwork.mutateAsync({
          id: editTarget.id,
          input: formToArtworkInput(form),
        });
        toast.success("Artwork updated");
      } else {
        await createArtwork.mutateAsync(formToArtworkInput(form));
        toast.success("Artwork created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save artwork");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteArtwork.mutateAsync(id);
      toast.success("Artwork deleted");
      setDeleteConfirm(null);
    } catch {
      toast.error("Failed to delete artwork");
    }
  };

  const isPending = createArtwork.isPending || updateArtwork.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-foreground">Artworks</h2>
        <Button
          size="sm"
          className="bg-gold text-near-black hover:bg-gold-bright"
          onClick={openCreate}
          data-ocid="admin.artworks.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Artwork
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-12"
          data-ocid="admin.artworks.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      ) : artworks.length === 0 ? (
        <div
          className="text-center py-12 border border-gold/20 rounded"
          data-ocid="admin.artworks.empty_state"
        >
          <p className="text-muted-foreground font-sans">
            No artworks yet. Add your first artwork.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table data-ocid="admin.artworks.table">
            <TableHeader>
              <TableRow className="border-gold/20 hover:bg-transparent">
                <TableHead className="text-gold text-xs tracking-wider">
                  Title
                </TableHead>
                <TableHead className="text-gold text-xs tracking-wider">
                  Artist
                </TableHead>
                <TableHead className="text-gold text-xs tracking-wider">
                  Category
                </TableHead>
                <TableHead className="text-gold text-xs tracking-wider">
                  Price
                </TableHead>
                <TableHead className="text-gold text-xs tracking-wider">
                  Featured
                </TableHead>
                <TableHead className="text-gold text-xs tracking-wider w-20">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {artworks.map((artwork, i) => (
                <TableRow
                  key={artwork.id}
                  className="border-gold/10 hover:bg-gold/5"
                  data-ocid={`admin.artworks.row.${i + 1}`}
                >
                  <TableCell className="font-sans text-foreground">
                    {artwork.title}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-sans">
                    {artwork.artistName}
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-gold/10 text-gold border-gold/30 text-xs">
                      {categoryLabels[String(artwork.category)]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground font-sans">
                    {formatPrice(artwork.price)}
                  </TableCell>
                  <TableCell>
                    {artwork.featured ? (
                      <Badge className="bg-gold/20 text-gold border-gold/30 text-xs">
                        Yes
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-xs">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-gold"
                        onClick={() => openEdit(artwork)}
                        data-ocid={`admin.artworks.edit_button.${i + 1}`}
                      >
                        <PenSquare className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteConfirm(artwork.id)}
                        data-ocid={`admin.artworks.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-w-2xl bg-surface-2 border border-gold/30 text-foreground overflow-y-auto max-h-[90vh]"
          data-ocid="admin.artworks.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              {editTarget ? "Edit Artwork" : "Add Artwork"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Title *
                </Label>
                <Input
                  value={form.title}
                  onChange={setF("title")}
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Artist Name *
                </Label>
                <Input
                  value={form.artistName}
                  onChange={setF("artistName")}
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Category
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
                >
                  <SelectTrigger
                    className="bg-surface-1 border-gold/30"
                    data-ocid="admin.artworks.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-2 border-gold/30">
                    {Object.values(ArtCategory).map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="focus:bg-gold/10"
                      >
                        {categoryLabels[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Medium
                </Label>
                <Input
                  value={form.medium}
                  onChange={setF("medium")}
                  placeholder="Oil on Canvas"
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Width
                </Label>
                <Input
                  type="number"
                  value={form.width}
                  onChange={setF("width")}
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Height
                </Label>
                <Input
                  type="number"
                  value={form.height}
                  onChange={setF("height")}
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Depth
                </Label>
                <Input
                  type="number"
                  value={form.depth}
                  onChange={setF("depth")}
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Unit
                </Label>
                <Input
                  value={form.unit}
                  onChange={setF("unit")}
                  placeholder="cm"
                  className="bg-surface-1 border-gold/30 focus:border-gold"
                  data-ocid="admin.artworks.input"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Price (USD)
              </Label>
              <Input
                type="number"
                value={form.price}
                onChange={setF("price")}
                placeholder="e.g. 2500"
                className="bg-surface-1 border-gold/30 focus:border-gold"
                data-ocid="admin.artworks.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Description
              </Label>
              <Textarea
                value={form.description}
                onChange={setF("description")}
                rows={3}
                className="bg-surface-1 border-gold/30 focus:border-gold resize-none"
                data-ocid="admin.artworks.textarea"
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="featured"
                checked={form.featured}
                onCheckedChange={(v) =>
                  setForm((p) => ({ ...p, featured: !!v }))
                }
                className="border-gold/40 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                data-ocid="admin.artworks.checkbox"
              />
              <Label
                htmlFor="featured"
                className="text-sm text-muted-foreground cursor-pointer"
              >
                Featured artwork
              </Label>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Artwork Image
              </Label>
              <ImageUpload
                value={form.imageKey}
                onChange={(key) => setForm((p) => ({ ...p, imageKey: key }))}
              />
              {editTarget?.imageKey && (
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground mb-1">
                    Current image:
                  </p>
                  <ArtworkImage
                    imageKey={editTarget.imageKey}
                    alt="Current"
                    className="w-24 h-24 rounded border border-gold/20"
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30 text-muted-foreground"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.artworks.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="bg-gold text-near-black hover:bg-gold-bright"
              onClick={handleSave}
              disabled={isPending}
              data-ocid="admin.artworks.save_button"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : editTarget ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <DialogContent
          className="bg-surface-2 border border-gold/30"
          data-ocid="admin.artworks.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">Delete Artwork?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground font-sans text-sm">
            This action cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30"
              onClick={() => setDeleteConfirm(null)}
              data-ocid="admin.artworks.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={deleteArtwork.isPending}
              data-ocid="admin.artworks.confirm_button"
            >
              {deleteArtwork.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Commissions Tab ----------
function CommissionsTab() {
  const { data: commissions = [], isLoading } = useGetAllCommissions();
  const updateStatus = useUpdateCommissionStatus();
  const deleteCommission = useDeleteCommission();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const toggleExpand = (id: string) =>
    setExpanded((prev) => (prev === id ? null : id));

  const handleUpdate = async (commission: CommissionRequest) => {
    const status = (statusMap[commission.id] ||
      String(commission.status)) as CommissionStatus;
    const notes = notesMap[commission.id] ?? commission.adminNotes ?? null;
    try {
      await updateStatus.mutateAsync({
        id: commission.id,
        status: status as CommissionStatus,
        notes,
      });
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCommission.mutateAsync(id);
      toast.success("Request deleted");
      setDeleteConfirm(null);
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-foreground">
        Commission Requests
      </h2>
      {isLoading ? (
        <div
          className="flex justify-center py-12"
          data-ocid="admin.commissions.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      ) : commissions.length === 0 ? (
        <div
          className="text-center py-12 border border-gold/20 rounded"
          data-ocid="admin.commissions.empty_state"
        >
          <p className="text-muted-foreground">No commission requests yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {commissions.map((c, i) => (
            <div
              key={c.id}
              className="border border-gold/20 rounded overflow-hidden"
              data-ocid={`admin.commissions.item.${i + 1}`}
            >
              <button
                type="button"
                className="w-full flex items-center justify-between p-4 cursor-pointer hover:bg-gold/5 transition-colors text-left"
                onClick={() => toggleExpand(c.id)}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="min-w-0">
                    <p className="font-sans text-foreground font-medium truncate">
                      {c.name}
                    </p>
                    <p className="text-xs text-muted-foreground font-sans">
                      {c.email} · {c.artType}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge
                    className={`text-xs ${statusColors[String(c.status)] || ""}`}
                  >
                    {String(c.status)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </span>
                  {expanded === c.id ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {expanded === c.id && (
                <div className="border-t border-gold/10 p-5 space-y-4 bg-surface-1">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {c.phone && (
                      <div>
                        <span className="text-muted-foreground">Phone: </span>
                        <span className="text-foreground">{c.phone}</span>
                      </div>
                    )}
                    {c.budget && (
                      <div>
                        <span className="text-muted-foreground">Budget: </span>
                        <span className="text-gold">
                          {formatPrice(c.budget)}
                        </span>
                      </div>
                    )}
                    {c.timeline && (
                      <div>
                        <span className="text-muted-foreground">
                          Timeline:{" "}
                        </span>
                        <span className="text-foreground">{c.timeline}</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">
                      Description
                    </p>
                    <p className="text-sm text-foreground font-sans">
                      {c.description}
                    </p>
                  </div>
                  <Separator className="bg-gold/10" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                        Status
                      </Label>
                      <Select
                        value={statusMap[c.id] || String(c.status)}
                        onValueChange={(v) =>
                          setStatusMap((prev) => ({ ...prev, [c.id]: v }))
                        }
                      >
                        <SelectTrigger
                          className="bg-surface-2 border-gold/30"
                          data-ocid="admin.commissions.select"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-surface-2 border-gold/30">
                          {Object.values(CommissionStatus).map((s) => (
                            <SelectItem
                              key={s}
                              value={s}
                              className="focus:bg-gold/10"
                            >
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                        Admin Notes
                      </Label>
                      <Textarea
                        rows={2}
                        value={notesMap[c.id] ?? c.adminNotes ?? ""}
                        onChange={(e) =>
                          setNotesMap((prev) => ({
                            ...prev,
                            [c.id]: e.target.value,
                          }))
                        }
                        className="bg-surface-2 border-gold/30 focus:border-gold resize-none text-sm"
                        data-ocid="admin.commissions.textarea"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-gold text-near-black hover:bg-gold-bright"
                      onClick={() => handleUpdate(c)}
                      disabled={updateStatus.isPending}
                      data-ocid="admin.commissions.save_button"
                    >
                      {updateStatus.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        "Update"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                      onClick={() => setDeleteConfirm(c.id)}
                      data-ocid="admin.commissions.delete_button"
                    >
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <DialogContent
          className="bg-surface-2 border border-gold/30"
          data-ocid="admin.commissions.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">Delete Request?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            This cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30"
              onClick={() => setDeleteConfirm(null)}
              data-ocid="admin.commissions.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={deleteCommission.isPending}
              data-ocid="admin.commissions.confirm_button"
            >
              {deleteCommission.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Messages Tab ----------
function MessagesTab() {
  const { data: messages = [], isLoading } = useGetAllMessages();
  const markRead = useMarkMessageRead();
  const deleteMsg = useDeleteMessage();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await deleteMsg.mutateAsync(id);
      toast.success("Message deleted");
      setDeleteConfirm(null);
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-foreground">Contact Messages</h2>
      {isLoading ? (
        <div
          className="flex justify-center py-12"
          data-ocid="admin.messages.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      ) : messages.length === 0 ? (
        <div
          className="text-center py-12 border border-gold/20 rounded"
          data-ocid="admin.messages.empty_state"
        >
          <p className="text-muted-foreground">No messages yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {messages.map((msg: ContactMessage, i) => (
            <div
              key={msg.id}
              className="border border-gold/20 rounded overflow-hidden"
              data-ocid={`admin.messages.item.${i + 1}`}
            >
              <button
                type="button"
                className="w-full flex items-center justify-between p-4 cursor-pointer hover:bg-gold/5 text-left"
                onClick={() => {
                  setExpanded((prev) => (prev === msg.id ? null : msg.id));
                  if (!msg.read) markRead.mutate(msg.id);
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {!msg.read && (
                      <div className="w-2 h-2 rounded-full bg-gold shrink-0" />
                    )}
                    <p
                      className={`font-sans truncate ${msg.read ? "text-muted-foreground" : "text-foreground font-medium"}`}
                    >
                      {msg.name}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {msg.email} · {msg.subject}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge
                    className={
                      msg.read
                        ? "bg-surface-3 text-muted-foreground border-border text-xs"
                        : "bg-gold/20 text-gold border-gold/30 text-xs"
                    }
                  >
                    {msg.read ? "Read" : "Unread"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(msg.createdAt)}
                  </span>
                  {expanded === msg.id ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {expanded === msg.id && (
                <div className="border-t border-gold/10 p-5 bg-surface-1 space-y-3">
                  <p className="text-sm text-foreground font-sans leading-relaxed">
                    {msg.message}
                  </p>
                  <div className="flex gap-2">
                    {!msg.read && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gold/30 text-gold hover:bg-gold/10"
                        onClick={() => markRead.mutate(msg.id)}
                        data-ocid="admin.messages.secondary_button"
                      >
                        Mark as Read
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                      onClick={() => setDeleteConfirm(msg.id)}
                      data-ocid="admin.messages.delete_button"
                    >
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <DialogContent
          className="bg-surface-2 border border-gold/30"
          data-ocid="admin.messages.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">Delete Message?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            This cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30"
              onClick={() => setDeleteConfirm(null)}
              data-ocid="admin.messages.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={deleteMsg.isPending}
              data-ocid="admin.messages.confirm_button"
            >
              {deleteMsg.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Artists Tab ----------
interface ArtistFormState {
  name: string;
  bio: string;
  specialties: string;
  profileImageKey: string;
  featured: boolean;
}

const emptyArtistForm = (): ArtistFormState => ({
  name: "",
  bio: "",
  specialties: "",
  profileImageKey: "",
  featured: false,
});

function artistToForm(a: ArtistProfile): ArtistFormState {
  return {
    name: a.name,
    bio: a.bio,
    specialties: a.specialties.join(", "),
    profileImageKey: a.profileImageKey,
    featured: a.featured,
  };
}

function ArtistsTab() {
  const { data: artists = [], isLoading } = useGetAllArtists();
  const createArtist = useCreateArtist();
  const updateArtist = useUpdateArtist();
  const deleteArtist = useDeleteArtist();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ArtistProfile | null>(null);
  const [form, setForm] = useState<ArtistFormState>(emptyArtistForm());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const setF =
    (key: keyof ArtistFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyArtistForm());
    setDialogOpen(true);
  };
  const openEdit = (a: ArtistProfile) => {
    setEditTarget(a);
    setForm(artistToForm(a));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) {
      toast.error("Artist name is required");
      return;
    }
    const input: ArtistProfileInput = {
      name: form.name,
      bio: form.bio,
      specialties: form.specialties
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      profileImageKey: form.profileImageKey,
      featured: form.featured,
    };
    try {
      if (editTarget) {
        await updateArtist.mutateAsync({ id: editTarget.id, input });
        toast.success("Artist updated");
      } else {
        await createArtist.mutateAsync(input);
        toast.success("Artist created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save artist");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteArtist.mutateAsync(id);
      toast.success("Artist deleted");
      setDeleteConfirm(null);
    } catch {
      toast.error("Failed to delete artist");
    }
  };

  const isPending = createArtist.isPending || updateArtist.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-foreground">Artist Profiles</h2>
        <Button
          size="sm"
          className="bg-gold text-near-black hover:bg-gold-bright"
          onClick={openCreate}
          data-ocid="admin.artists.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Artist
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-12"
          data-ocid="admin.artists.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      ) : artists.length === 0 ? (
        <div
          className="text-center py-12 border border-gold/20 rounded"
          data-ocid="admin.artists.empty_state"
        >
          <p className="text-muted-foreground">No artists yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {artists.map((artist, i) => (
            <div
              key={artist.id}
              className="border border-gold/20 rounded p-4 flex gap-4 bg-surface-1"
              data-ocid={`admin.artists.item.${i + 1}`}
            >
              <ArtworkImage
                imageKey={artist.profileImageKey}
                alt={artist.name}
                className="w-14 h-14 rounded-full shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-foreground font-medium">
                      {artist.name}
                    </p>
                    {artist.featured && (
                      <Badge className="text-xs bg-gold/20 text-gold border-gold/30 mt-0.5">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-gold"
                      onClick={() => openEdit(artist)}
                      data-ocid={`admin.artists.edit_button.${i + 1}`}
                    >
                      <PenSquare className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteConfirm(artist.id)}
                      data-ocid={`admin.artists.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {artist.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-w-lg bg-surface-2 border border-gold/30 text-foreground"
          data-ocid="admin.artists.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              {editTarget ? "Edit Artist" : "Add Artist"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Name *
              </Label>
              <Input
                value={form.name}
                onChange={setF("name")}
                className="bg-surface-1 border-gold/30 focus:border-gold"
                data-ocid="admin.artists.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Bio
              </Label>
              <Textarea
                value={form.bio}
                onChange={setF("bio")}
                rows={3}
                className="bg-surface-1 border-gold/30 focus:border-gold resize-none"
                data-ocid="admin.artists.textarea"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Specialties (comma-separated)
              </Label>
              <Input
                value={form.specialties}
                onChange={setF("specialties")}
                placeholder="Painting, Sculpture, Photography"
                className="bg-surface-1 border-gold/30 focus:border-gold"
                data-ocid="admin.artists.input"
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="featured-artist"
                checked={form.featured}
                onCheckedChange={(v) =>
                  setForm((p) => ({ ...p, featured: !!v }))
                }
                className="border-gold/40 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                data-ocid="admin.artists.checkbox"
              />
              <Label
                htmlFor="featured-artist"
                className="text-sm text-muted-foreground cursor-pointer"
              >
                Featured on homepage
              </Label>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Profile Image
              </Label>
              <ImageUpload
                value={form.profileImageKey}
                onChange={(key) =>
                  setForm((p) => ({ ...p, profileImageKey: key }))
                }
                label="Upload Profile Photo"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30 text-muted-foreground"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.artists.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="bg-gold text-near-black hover:bg-gold-bright"
              onClick={handleSave}
              disabled={isPending}
              data-ocid="admin.artists.save_button"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : editTarget ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <DialogContent
          className="bg-surface-2 border border-gold/30"
          data-ocid="admin.artists.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-serif">Delete Artist?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            This cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="border-gold/30"
              onClick={() => setDeleteConfirm(null)}
              data-ocid="admin.artists.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={deleteArtist.isPending}
              data-ocid="admin.artists.confirm_button"
            >
              {deleteArtist.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Main Admin Page ----------
export function AdminPage() {
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { identity, login, isLoggingIn } = useInternetIdentity();

  if (adminLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="border border-gold/30 rounded bg-surface-1 p-10 text-center space-y-5 max-w-sm w-full">
          <Lock className="w-12 h-12 text-gold/40 mx-auto" />
          <h1 className="font-serif text-2xl text-foreground">Admin Access</h1>
          <p className="text-muted-foreground text-sm font-sans">
            Please log in to access the admin panel.
          </p>
          <Button
            className="w-full bg-gold text-near-black hover:bg-gold-bright font-semibold"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="admin.primary_button"
          >
            {isLoggingIn ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Log In
          </Button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-6"
        data-ocid="admin.error_state"
      >
        <div className="border border-red-500/30 rounded bg-surface-1 p-10 text-center space-y-4 max-w-sm w-full">
          <Lock className="w-12 h-12 text-red-400/40 mx-auto" />
          <h1 className="font-serif text-2xl text-foreground">Access Denied</h1>
          <p className="text-muted-foreground text-sm font-sans">
            Your account does not have administrator privileges.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="border-b border-gold/20 py-8 px-6">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans mb-1">
              Management
            </p>
            <h1 className="font-serif text-3xl text-foreground">Admin Panel</h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <Tabs defaultValue="artworks" data-ocid="admin.tab">
          <TabsList className="bg-surface-1 border border-gold/20 mb-8">
            <TabsTrigger
              value="artworks"
              className="data-[state=active]:bg-gold data-[state=active]:text-near-black font-sans text-xs tracking-wider"
              data-ocid="admin.tab"
            >
              Artworks
            </TabsTrigger>
            <TabsTrigger
              value="commissions"
              className="data-[state=active]:bg-gold data-[state=active]:text-near-black font-sans text-xs tracking-wider"
              data-ocid="admin.tab"
            >
              Commissions
            </TabsTrigger>
            <TabsTrigger
              value="messages"
              className="data-[state=active]:bg-gold data-[state=active]:text-near-black font-sans text-xs tracking-wider"
              data-ocid="admin.tab"
            >
              Messages
            </TabsTrigger>
            <TabsTrigger
              value="artists"
              className="data-[state=active]:bg-gold data-[state=active]:text-near-black font-sans text-xs tracking-wider"
              data-ocid="admin.tab"
            >
              Artists
            </TabsTrigger>
          </TabsList>

          <TabsContent value="artworks" data-ocid="admin.artworks.panel">
            <ArtworksTab />
          </TabsContent>
          <TabsContent value="commissions" data-ocid="admin.commissions.panel">
            <CommissionsTab />
          </TabsContent>
          <TabsContent value="messages" data-ocid="admin.messages.panel">
            <MessagesTab />
          </TabsContent>
          <TabsContent value="artists" data-ocid="admin.artists.panel">
            <ArtistsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
