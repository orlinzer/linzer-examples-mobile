# linzer-examples-mobile

Cross-platform mobile application example built with **React Native**, **Expo**, **Expo Router**, and **TypeScript**.

## Stack

- **Framework:** React Native + Expo SDK 53 (Expo Router)
- **Language:** TypeScript (`strict: true`, `noUncheckedIndexedAccess`)
- **Quality & Tests:** ESLint (`eslint-config-expo`), Prettier, Vitest, GitHub Actions CI

## Quickstart

```bash
npm install
npm start
```

- Scan the QR code with **Expo Go** on Android or iOS, or press `a` (Android) / `w` (Web preview on port `8082`).

## Scripts

- `npm start` — start Expo Metro dev server
- `npm run android` — launch on Android emulator/device
- `npm run ios` — launch on iOS simulator (macOS)
- `npm run web` — run web preview on port `8082`
- `npm run lint` — run ESLint
- `npm run format:check` — check Prettier formatting
- `npm run typecheck` — run TypeScript compiler checks
- `npm test` — run Vitest unit tests

## License

This project is licensed under the [MIT License](./LICENSE).
