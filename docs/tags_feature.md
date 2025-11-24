# Feature Requirement: Review Tags System
**Related Change Request:** #1

## 1. Overview
[cite_start]Implement a functionality allowing users to associate predefined thematic tags/categories to their comments during the review publication process[cite: 2]. [cite_start]This replaces free text with structured data to improve scannability[cite: 6].

## 2. Tag Taxonomy (The "Initial 6")
[cite_start]Per the risk mitigation strategy, the system will launch with exactly **6 predefined tags**.
* **1. [cite_start]Carga Alta** (High Workload) - *Explicitly requested *
* **2. [cite_start]Profesor Bueno** (Good Professor) - *Explicitly requested *
* **3. [cite_start]Ramo Entretenido** (Fun Course) - *Explicitly requested *
* **4. Asistencia Obligatoria** (Mandatory Attendance) - *Suggested for completion*
* **5. Evaluaciones Justas** (Fair Grading) - *Suggested for completion*
* **6. Material Útil** (Useful Material) - *Suggested for completion*

## 3. Frontend Specifications
* **Review Form:**
    * Implement a multi-select component restricted to the predefined list above.
    * [cite_start]Users cannot create new tags, only select existing ones[cite: 4].
* **Review Display:**
    * [cite_start]Display tags as visual "chips" or badges on the review card[cite: 13].
    * Use distinct colors/styles for the chips to aid visual scanning[cite: 13].

## 4. Backend Specifications
* **Logic:**
    * Decided by the developer

## 5. Estimated Effort
* **Total:** 8 Hours (Backend + Frontend)[cite: 8].