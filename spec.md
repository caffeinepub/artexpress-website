# ArtExpress Website

## Current State
New project. No existing application logic or UI. Scaffolded Motoko actor and empty React frontend.

## Requested Changes (Diff)

### Add
- **Home page**: Hero section with headline, subtext, CTA, and featured artwork. Featured artworks grid below.
- **Gallery page**: Masonry-style grid displaying all artworks. Each card shows image, title, artist, category, price. Click to view detail.
- **Commission page**: Public inquiry form (name, email, project details, budget, type). Commission requests stored in backend.
- **About page**: Brand story, artist team profiles, values.
- **Contact page**: Contact form (name, email, message).
- **Admin panel** (role-gated): Accessible via nav toggle for authenticated admin users.
  - Artwork management: add new artwork (title, artist, category, medium, price, dimensions, description, image upload), edit existing, delete.
  - Commission management: view all commission requests, mark as read/reviewed, add notes, change status.
- **Authorization**: Role-based (admin vs. public) using the authorization component.
- **Blob storage**: Artwork image uploads stored via blob-storage component.
- **Navigation**: Logo + nav links (Home, Gallery, Commission, About, Contact) + Login/Admin Panel toggle.
- **Footer**: Links, contact info, social placeholders.

### Modify
- Replace empty Motoko actor with full backend (artworks, commissions, contacts, admin functions).
- Replace empty React app with multi-page app.

### Remove
- Nothing (new project).

## Implementation Plan
1. Select `authorization` and `blob-storage` Caffeine components.
2. Generate Motoko backend with:
   - Artwork CRUD (public read, admin write)
   - Commission request submission (public) + management (admin)
   - Contact form submission storage
   - Admin role check via authorization component
   - Seed sample artworks and artist data
3. Build React frontend:
   - Multi-page routing (React Router): Home, Gallery, Commission, About, Contact, Admin
   - Dark near-black background, gold accents, elegant serif typography (Playfair Display)
   - Artwork cards with gold borders, masonry-like gallery
   - Commission form with gold input styling
   - Admin panel with artwork upload form, artwork list, commission request list
   - Blob storage integration for artwork image uploads
   - Authorization integration for admin gating
