# 🛡️ Passman — Personal Password Manager

> **A playful, secure, local-first mobile password manager with Duolingo Storybook aesthetic.**

Passman is a mobile password manager application built using **React Native**, **Expo (SDK 53)**, and **TypeScript**. Designed with the approachable, tactile, and delightful visual language of Duolingo (Eager Green `#58CC02`, 3D button depths, playful typography, and micro-interactions), Passman makes managing credentials both secure and enjoyable.

---

## ✨ Features

- 🔐 **Local-First & Offline Vault**: All passwords and credentials are stored securely on your device using encrypted local persistence (`AsyncStorage`).
- 👆 **Hold-to-Peek & One-Tap Copy**: Masked passwords show `••••••••` by default. Hold down the eye icon to peek instantly; release to mask again. Quick one-tap copy button for hassle-free logins.
- 🤹 **Interactive Drag & Drop Reorder**:
  - Reorder items in the main vault by holding and dragging cards vertically with real-time transparent placeholder feedback and smooth neighbor-card shifting.
  - Reorder custom credential key-value fields inside the item form using dedicated holder grip handles (`GripVertical`).
- ⚡ **Swipe Actions**: Swipe cards left to quickly **Edit**, or swipe right to **Delete** with confirmation.
- 🔑 **Password Generator**: Generate high-entropy passwords with custom length and character toggles (uppercase, lowercase, numbers, symbols).
- 🏷️ **Categorization & Instant Filter**: Filter items smoothly across *Pribadi*, *Pekerjaan*, *Keuangan*, and *Lainnya*.
- ⏰ **Password Rotation Reminders**: Set customizable rotation reminders (7, 14, 30, 60, 90, 180, 365 days) with push notification tracking.
- 🎨 **Duolingo-Inspired Design System**: Tactile 3D pressable buttons, soft rounded surfaces, and clear visual hierarchy.

---

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 53)
- **Navigation & Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Icons**: [lucide-react-native](https://lucide.dev/)
- **Build System**: Continuous Native Generation (CNG) & [EAS Build](https://docs.expo.dev/eas/)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [Bun](https://bun.sh/)
- Expo Go app on your physical mobile device, or an Android/iOS emulator

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ahmadfaazamubaarok/passman.git
   cd passman
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npx expo start
   ```

4. **Run on your device**:
   - Scan the QR code shown in the terminal using the Expo Go app on Android.
   - Or press `a` to open in Android Emulator, or `w` to open in web browser.

---

## 📦 Building the Standalone APK

This project is configured with [EAS Build](https://docs.expo.dev/build/introduction/) in `eas.json` for cloud builds:

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Login to your Expo account**:
   ```bash
   eas login
   ```

3. **Trigger the Android APK build**:
   ```bash
   eas build -p android --profile preview
   ```
   *EAS will compile the `.apk` in the cloud and provide a direct download link and QR code once finished.*

---

## 📁 Project Structure

```text
passman/
├── assets/images/           # App icons, splash screens, and brand graphics
├── src/
│   ├── app/                 # Expo Router file-based screens
│   │   ├── (tabs)/          # Bottom navigation tabs (Vault, Generator, Settings, etc.)
│   │   ├── account/         # Account details & form modals
│   │   ├── notifications/   # Notification settings
│   │   └── _layout.tsx      # Root application layout
│   ├── components/          # Reusable UI components (Cards, Modals, Buttons, Inputs)
│   ├── constants/           # Design system tokens (Colors, Typography, Radius)
│   ├── services/            # Security & Notification helper services
│   ├── stores/              # Zustand state stores (VaultStore, etc.)
│   └── types/               # TypeScript interfaces & type definitions
├── app.json                 # Expo configuration & app metadata
├── eas.json                 # EAS build configuration (Preview APK profile)
├── package.json
└── tsconfig.json
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
