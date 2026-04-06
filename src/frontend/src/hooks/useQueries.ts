import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ArtCategory,
  ArtistProfile,
  ArtistProfileInput,
  Artwork,
  ArtworkInput,
  CommissionRequest,
  CommissionRequestInput,
  CommissionStatus,
  ContactMessage,
  MessageInput,
  PriceRange,
} from "../backend.d";
import { useActor } from "./useActor";

// ---- Artworks ----

export function useGetAllArtworks() {
  const { actor, isFetching } = useActor();
  return useQuery<Artwork[]>({
    queryKey: ["artworks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllArtworks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFilterArtworks(
  category: ArtCategory | null,
  priceRange: PriceRange | null,
  artist: string | null,
  featured: boolean | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Artwork[]>({
    queryKey: ["artworks", "filter", category, priceRange, artist, featured],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterArtworks(category, priceRange, artist, featured);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateArtwork() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ArtworkInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.createArtwork(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artworks"] }),
  });
}

export function useUpdateArtwork() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: ArtworkInput }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateArtwork(id, input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artworks"] }),
  });
}

export function useDeleteArtwork() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteArtwork(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artworks"] }),
  });
}

// ---- Artists ----

export function useGetAllArtists() {
  const { actor, isFetching } = useActor();
  return useQuery<ArtistProfile[]>({
    queryKey: ["artists"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllArtists();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFeaturedArtists() {
  const { actor, isFetching } = useActor();
  return useQuery<ArtistProfile[]>({
    queryKey: ["artists", "featured"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFeaturedArtistProfiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateArtist() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ArtistProfileInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.createArtistProfile(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artists"] }),
  });
}

export function useUpdateArtist() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: string; input: ArtistProfileInput }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateArtistProfile(id, input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artists"] }),
  });
}

export function useDeleteArtist() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteArtistProfile(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["artists"] }),
  });
}

// ---- Commissions ----

export function useSubmitCommission() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CommissionRequestInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitCommissionRequest(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["commissions"] }),
  });
}

export function useGetAllCommissions() {
  const { actor, isFetching } = useActor();
  return useQuery<CommissionRequest[]>({
    queryKey: ["commissions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCommissionRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateCommissionStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
    }: {
      id: string;
      status: CommissionStatus;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateCommissionStatus(id, status, notes);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["commissions"] }),
  });
}

export function useDeleteCommission() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteCommissionRequest(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["commissions"] }),
  });
}

// ---- Messages ----

export function useSubmitMessage() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (input: MessageInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitMessage(input);
    },
  });
}

export function useGetAllMessages() {
  const { actor, isFetching } = useActor();
  return useQuery<ContactMessage[]>({
    queryKey: ["messages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMessages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMarkMessageRead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.markMessageRead(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useDeleteMessage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteMessage(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

// ---- Admin check ----

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
