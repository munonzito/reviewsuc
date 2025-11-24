# Feature Requirement: Favorites List (Mis Favoritos)
**Related Change Request:** #2

## 1. Overview
[cite_start]Implement a "Favorites" system to replace the originally planned real-time notification system[cite: 23]. [cite_start]This allows users to manually mark courses or professors of interest for future reference[cite: 24].

## 2. Functional Scope
* [cite_start]**Marking Favorites:** Users can toggle a course or professor as a "Favorite"[cite: 23].
* [cite_start]**Manual Tracking:** This is a passive tracking system; no automatic emails or notifications will be sent[cite: 25].
* [cite_start]**List View:** Users can access a consolidated list of all their marked items[cite: 23].

## 3. Frontend Specifications
* **UI Components:**
    * [cite_start]Add a **Star** or **Heart** icon button to all Course and Professor cards/profiles[cite: 23].
    * The icon must indicate state (active/inactive).
* **Profile View:**
    * [cite_start]Create a new view/tab in the User Profile labeled "Mis Favoritos"[cite: 33].
    * This view must fetch and display the list of favorited entities.

## 4. Backend Specifications
* **Database:**
    * [cite_start]Create a new model to store the relationship: `User` <-> `Course/Professor`[cite: 29].
* **API Endpoints:**
    * [cite_start]Logic to save (add) and remove (delete) items from the user's favorite list[cite: 32].
    * Endpoint to retrieve the user's full list of favorites.

## 5. Estimated Effort
* [cite_start]**Total:** 6 Hours (Backend + Frontend)[cite: 30].