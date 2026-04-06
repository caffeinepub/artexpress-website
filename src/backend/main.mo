import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import List "mo:core/List";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Option "mo:core/Option";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type ArtCategory = {
    #painting;
    #sculpture;
    #photography;
    #digital;
    #mixedMedia;
  };

  type PriceRange = {
    min : Nat;
    max : Nat;
  };

  type Dimensions = {
    height : Float;
    width : Float;
    depth : ?Float;
    unit : Text;
  };

  type Artwork = {
    id : Text;
    title : Text;
    artistName : Text;
    category : ArtCategory;
    medium : Text;
    price : ?Nat;
    dimensions : Dimensions;
    description : Text;
    imageKey : Text;
    featured : Bool;
    createdAt : Int;
  };

  module Artwork {
    public func compare(artwork1 : Artwork, artwork2 : Artwork) : Order.Order {
      Text.compare(artwork1.id, artwork2.id);
    };
  };

  type CommissionStatus = {
    #pending;
    #inReview;
    #accepted;
    #declined;
    #completed;
  };

  type CommissionRequest = {
    id : Text;
    name : Text;
    email : Text;
    phone : ?Text;
    artType : Text;
    description : Text;
    budget : ?Nat;
    timeline : ?Text;
    referenceImages : [Text];
    status : CommissionStatus;
    adminNotes : ?Text;
    createdAt : Int;
  };

  module CommissionRequest {
    public func compare(request1 : CommissionRequest, request2 : CommissionRequest) : Order.Order {
      Text.compare(request1.id, request2.id);
    };
  };

  type ContactMessage = {
    id : Text;
    name : Text;
    email : Text;
    subject : Text;
    message : Text;
    read : Bool;
    createdAt : Int;
  };

  module ContactMessage {
    public func compare(message1 : ContactMessage, message2 : ContactMessage) : Order.Order {
      Text.compare(message1.id, message2.id);
    };
  };

  type ArtistProfile = {
    id : Text;
    name : Text;
    bio : Text;
    specialties : [Text];
    profileImageKey : Text;
    featured : Bool;
  };

  module ArtistProfile {
    public func compare(profile1 : ArtistProfile, profile2 : ArtistProfile) : Order.Order {
      Text.compare(profile1.id, profile2.id);
    };
  };

  let artworks = Map.empty<Text, Artwork>();
  let commissionRequests = Map.empty<Text, CommissionRequest>();
  let contactMessages = Map.empty<Text, ContactMessage>();
  let artistProfiles = Map.empty<Text, ArtistProfile>();

  public type ArtworkInput = {
    title : Text;
    artistName : Text;
    category : ArtCategory;
    medium : Text;
    price : ?Nat;
    dimensions : Dimensions;
    description : Text;
    imageKey : Text;
    featured : Bool;
  };

  public type CommissionRequestInput = {
    name : Text;
    email : Text;
    phone : ?Text;
    artType : Text;
    description : Text;
    budget : ?Nat;
    timeline : ?Text;
    referenceImages : [Text];
  };

  public type MessageInput = {
    name : Text;
    email : Text;
    subject : Text;
    message : Text;
  };

  public type ArtistProfileInput = {
    name : Text;
    bio : Text;
    specialties : [Text];
    profileImageKey : Text;
    featured : Bool;
  };

  // Utility Functions
  func getArtworkInternal(id : Text) : Artwork {
    switch (artworks.get(id)) {
      case (null) { Runtime.trap("Artwork not found") };
      case (?artwork) { artwork };
    };
  };

  func getCommissionRequestInternal(id : Text) : CommissionRequest {
    switch (commissionRequests.get(id)) {
      case (null) { Runtime.trap("Commission request not found") };
      case (?request) { request };
    };
  };

  func getContactMessageInternal(id : Text) : ContactMessage {
    switch (contactMessages.get(id)) {
      case (null) { Runtime.trap("Message not found") };
      case (?message) { message };
    };
  };

  func getArtistProfileInternal(id : Text) : ArtistProfile {
    switch (artistProfiles.get(id)) {
      case (null) { Runtime.trap("Artist profile not found") };
      case (?profile) { profile };
    };
  };

  // Artwork Management
  public shared ({ caller }) func createArtwork(input : ArtworkInput) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create artworks");
    };
    let id = Time.now().toText();
    let newArtwork : Artwork = {
      input with
      id;
      createdAt = Time.now();
    };
    artworks.add(id, newArtwork);
    id;
  };

  public shared ({ caller }) func updateArtwork(id : Text, input : ArtworkInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update artworks");
    };
    let existing = getArtworkInternal(id);
    let updated : Artwork = {
      input with
      id = existing.id;
      createdAt = existing.createdAt;
    };
    artworks.add(id, updated);
  };

  public shared ({ caller }) func deleteArtwork(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete artworks");
    };
    ignore getArtworkInternal(id);
    artworks.remove(id);
  };

  public query ({ caller }) func getArtwork(id : Text) : async ?Artwork {
    artworks.get(id);
  };

  public query ({ caller }) func getAllArtworks() : async [Artwork] {
    artworks.values().toArray().sort();
  };

  public query ({ caller }) func filterArtworks(
    category : ?ArtCategory,
    priceRange : ?PriceRange,
    artist : ?Text,
    featured : ?Bool,
  ) : async [Artwork] {
    artworks.values().toArray().filter(
      func(artwork) {
        let categoryMatch = switch (category) {
          case (null) { true };
          case (?cat) { artwork.category == cat };
        };
        let priceMatch = switch (priceRange) {
          case (null) { true };
          case (?range) {
            switch (artwork.price) {
              case (null) { false };
              case (?price) { price >= range.min and price <= range.max };
            };
          };
        };
        let artistMatch = switch (artist) {
          case (null) { true };
          case (?name) { artwork.artistName.contains(#text(name)) };
        };
        let featuredMatch = switch (featured) {
          case (null) { true };
          case (?flag) { artwork.featured == flag };
        };
        categoryMatch and priceMatch and artistMatch and featuredMatch;
      }
    );
  };

  // Commission Requests
  public shared ({ caller }) func submitCommissionRequest(input : CommissionRequestInput) : async Text {
    let id = Time.now().toText();
    let newRequest : CommissionRequest = {
      input with
      id;
      status = #pending;
      adminNotes = null;
      createdAt = Time.now();
    };
    commissionRequests.add(id, newRequest);
    id;
  };

  public shared ({ caller }) func updateCommissionStatus(id : Text, status : CommissionStatus, notes : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update commission status");
    };
    let existing = getCommissionRequestInternal(id);
    let updated : CommissionRequest = {
      existing with
      status;
      adminNotes = notes;
    };
    commissionRequests.add(id, updated);
  };

  public query ({ caller }) func getCommissionRequest(id : Text) : async ?CommissionRequest {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view commission requests");
    };
    commissionRequests.get(id);
  };

  public shared ({ caller }) func deleteCommissionRequest(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete commission requests");
    };
    ignore getCommissionRequestInternal(id);
    commissionRequests.remove(id);
  };

  public query ({ caller }) func getAllCommissionRequests() : async [CommissionRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all commission requests");
    };
    commissionRequests.values().toArray().sort();
  };

  // Contact Messages
  public shared ({ caller }) func submitMessage(input : MessageInput) : async Text {
    let id = Time.now().toText();
    let newMessage : ContactMessage = {
      input with
      id;
      read = false;
      createdAt = Time.now();
    };
    contactMessages.add(id, newMessage);
    id;
  };

  public shared ({ caller }) func markMessageRead(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark messages as read");
    };
    let existing = getContactMessageInternal(id);
    let updated : ContactMessage = {
      existing with
      read = true;
    };
    contactMessages.add(id, updated);
  };

  public query ({ caller }) func getAllMessages() : async [ContactMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all messages");
    };
    contactMessages.values().toArray().sort();
  };

  public shared ({ caller }) func deleteMessage(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete messages");
    };
    ignore getContactMessageInternal(id);
    contactMessages.remove(id);
  };

  // Artist Profiles
  public shared ({ caller }) func createArtistProfile(input : ArtistProfileInput) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create artist profiles");
    };
    let id = Time.now().toText();
    let newProfile : ArtistProfile = {
      input with id;
    };
    artistProfiles.add(id, newProfile);
    id;
  };

  public shared ({ caller }) func updateArtistProfile(id : Text, input : ArtistProfileInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update artist profiles");
    };
    let existing = getArtistProfileInternal(id);
    let updated : ArtistProfile = {
      input with id = existing.id;
    };
    artistProfiles.add(id, updated);
  };

  public shared ({ caller }) func deleteArtistProfile(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete artist profiles");
    };
    ignore getArtistProfileInternal(id);
    artistProfiles.remove(id);
  };

  public query ({ caller }) func getArtistProfile(id : Text) : async ?ArtistProfile {
    artistProfiles.get(id);
  };

  public query ({ caller }) func getAllArtists() : async [ArtistProfile] {
    artistProfiles.values().toArray().sort();
  };

  public query ({ caller }) func getAllFeaturedArtistProfiles() : async [ArtistProfile] {
    artistProfiles.values().toArray().filter(
      func(profile) { profile.featured }
    );
  };

  // Prefilled data
  system func preupgrade() { };
  system func postupgrade() { };
};
