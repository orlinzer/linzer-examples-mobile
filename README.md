# linzer-examples-mobile — Smart Grocery Checklist

[![CI](https://github.com/orlinzer/linzer-examples-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/orlinzer/linzer-examples-mobile/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

An offline-first **Smart Grocery Checklist** mobile app built with **React Native**, **Expo Router**, **TypeScript**, and **AsyncStorage**. Items are grouped automatically by store aisle, persisted locally on device, and enhanced with reusable meal templates that smart-merge without creating duplicates.

## Architecture

```mermaid
flowchart LR
    Screens["Expo Router Screens\n((tabs)/Checklist, Templates, /add, /item/[id])"] --> Context["GroceryContext\n(React state + safe haptics)"]
    Context --> Domain["Pure Domain Logic\n(aisle grouping, search, smart template merge, validation)"]
    Context --> Repo["GroceryRepository Port"]
    Repo --> LocalRepo["LocalGroceryRepository"]
    LocalRepo --> StoragePort["KeyValueStorage Interface"]
    StoragePort --> AsyncAdapter["v1: AsyncStorageAdapter\n(device / web localStorage)"]
    StoragePort -.->|v2+ swap| SqliteAdapter["v2+: SQLite / Cloud Sync Adapter"]
```

## Key Features

- **Aisle-Grouped `SectionList` (`Checklist` tab):** Automatically sorts items in realistic store aisle order (_Produce → Bakery → Dairy & Eggs → Meat & Seafood → Pantry → Frozen → Beverages → Household → Other_) with unchecked items always prioritized above checked items.
- **Quick-Add with Aisle Inference:** Type an item name (e.g., _"Organic Bananas"_ or _"Greek Yogurt"_) for instant one-tap creation with automatic aisle categorization, or open the `/add` modal for full quantity, unit, aisle, and notes.
- **Smart Template Merging (`Templates` tab):** Apply reusable bundles (_Weekly Essentials_, _Taco Night_, _Healthy Breakfast Prep_) with deduplication — previously checked items are re-activated and already-unchecked items increment their quantity.
- **Full Item Editing & Progress Tracking (`/item/[id]`):** Live shopping progress bar, search + status filter pills (_All / Remaining / Checked_), one-tap haptic feedback on native devices, clear-checked action, and delete confirmation.
- **Offline-First & Zero-Friction Preview:** Pre-seeded with realistic demo items on first launch, persisted via `AsyncStorage`, and runnable on Android/iOS via **Expo Go** or directly in a browser via **Expo Web**.

## Quickstart

```bash
npm install
npm start
```

- **Phone (Android / iOS):** Scan the QR code with **Expo Go**.
- **Browser Preview (Linux / macOS / Windows):**
  ```bash
  npm run web
  ```
  Opens on `http://localhost:8082`.

## Design Decisions & Trade-offs

| Decision                                           | Why                                                                                             | Alternative Rejected                                     | When to Revisit                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Expo Router (Tabs + Stack + Modal)**             | Standard file-based mobile navigation pattern with typed routes and minimal boilerplate.        | Manual React Navigation setup                            | Complex custom native transition stacks                                        |
| **Pure TypeScript domain module (`src/domain/`)**  | Enables instant Vitest unit tests in CI (<1s) without booting an Android emulator or JSDOM.     | Embedding grouping/merge logic inside screen components  | Multi-device conflict resolution (CRDTs)                                       |
| **`KeyValueStorage` port + `AsyncStorage` (`v1`)** | Zero native build config; works out of the box in Expo Go and Expo Web while staying swappable. | Requiring `expo-sqlite` / WatermelonDB native dev builds | Large multi-list history, full-text SQL search, or offline sync queues (`v2+`) |
| **Smart template merge**                           | Prevents duplicate rows when applying meal templates to an active shopping list.                | Blindly appending duplicate items                        | Per-recipe ingredient linking                                                  |

## Verification

Run the exact CI checks locally:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
```

Observed results:

- **Tests:** 3 test files, 11/11 tests passing ([validation.test.ts](./src/domain/validation.test.ts), [checklist.test.ts](./src/domain/checklist.test.ts), [grocery-repository.test.ts](./src/storage/grocery-repository.test.ts)).
- **Lint & Types:** ESLint (`eslint-config-expo`) with 0 errors and 0 warnings; TypeScript `strict: true` + `noUncheckedIndexedAccess: true` passes cleanly.

## Roadmap (`v2+` Pluggable Extensions)

| `v1` Default                | Planned `v2+` Extension                                             |
| --------------------------- | ------------------------------------------------------------------- |
| `AsyncStorageAdapter`       | `SqliteStorageAdapter` (`expo-sqlite`) for multiple lists & history |
| Built-in meal templates     | User-authored custom templates & pantry inventory                   |
| Manual entry                | Barcode scanning (`expo-camera`) & voice quick-add                  |
| Single-device offline state | Shared household real-time sync                                     |

## License

This project is licensed under the [MIT License](./LICENSE).
