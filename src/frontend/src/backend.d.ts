import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ArtworkInput {
    title: string;
    featured: boolean;
    description: string;
    imageKey: string;
    category: ArtCategory;
    artistName: string;
    price?: bigint;
    dimensions: Dimensions;
    medium: string;
}
export interface ArtistProfileInput {
    bio: string;
    featured: boolean;
    name: string;
    specialties: Array<string>;
    profileImageKey: string;
}
export interface ContactMessage {
    id: string;
    subject: string;
    name: string;
    createdAt: bigint;
    read: boolean;
    email: string;
    message: string;
}
export interface CommissionRequest {
    id: string;
    status: CommissionStatus;
    name: string;
    createdAt: bigint;
    artType: string;
    description: string;
    email: string;
    referenceImages: Array<string>;
    phone?: string;
    budget?: bigint;
    adminNotes?: string;
    timeline?: string;
}
export interface PriceRange {
    max: bigint;
    min: bigint;
}
export interface CommissionRequestInput {
    name: string;
    artType: string;
    description: string;
    email: string;
    referenceImages: Array<string>;
    phone?: string;
    budget?: bigint;
    timeline?: string;
}
export interface Artwork {
    id: string;
    title: string;
    featured: boolean;
    createdAt: bigint;
    description: string;
    imageKey: string;
    category: ArtCategory;
    artistName: string;
    price?: bigint;
    dimensions: Dimensions;
    medium: string;
}
export interface Dimensions {
    height: number;
    unit: string;
    width: number;
    depth?: number;
}
export interface MessageInput {
    subject: string;
    name: string;
    email: string;
    message: string;
}
export interface ArtistProfile {
    id: string;
    bio: string;
    featured: boolean;
    name: string;
    specialties: Array<string>;
    profileImageKey: string;
}
export enum ArtCategory {
    mixedMedia = "mixedMedia",
    painting = "painting",
    digital = "digital",
    sculpture = "sculpture",
    photography = "photography"
}
export enum CommissionStatus {
    pending = "pending",
    completed = "completed",
    inReview = "inReview",
    accepted = "accepted",
    declined = "declined"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createArtistProfile(input: ArtistProfileInput): Promise<string>;
    createArtwork(input: ArtworkInput): Promise<string>;
    deleteArtistProfile(id: string): Promise<void>;
    deleteArtwork(id: string): Promise<void>;
    deleteCommissionRequest(id: string): Promise<void>;
    deleteMessage(id: string): Promise<void>;
    filterArtworks(category: ArtCategory | null, priceRange: PriceRange | null, artist: string | null, featured: boolean | null): Promise<Array<Artwork>>;
    getAllArtists(): Promise<Array<ArtistProfile>>;
    getAllArtworks(): Promise<Array<Artwork>>;
    getAllCommissionRequests(): Promise<Array<CommissionRequest>>;
    getAllFeaturedArtistProfiles(): Promise<Array<ArtistProfile>>;
    getAllMessages(): Promise<Array<ContactMessage>>;
    getArtistProfile(id: string): Promise<ArtistProfile | null>;
    getArtwork(id: string): Promise<Artwork | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommissionRequest(id: string): Promise<CommissionRequest | null>;
    isCallerAdmin(): Promise<boolean>;
    markMessageRead(id: string): Promise<void>;
    submitCommissionRequest(input: CommissionRequestInput): Promise<string>;
    submitMessage(input: MessageInput): Promise<string>;
    updateArtistProfile(id: string, input: ArtistProfileInput): Promise<void>;
    updateArtwork(id: string, input: ArtworkInput): Promise<void>;
    updateCommissionStatus(id: string, status: CommissionStatus, notes: string | null): Promise<void>;
}
