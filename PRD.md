PRODUCT REQUIREMENTS DOCUMENT (PRD)
Personal Password Manager

Project Type: Mobile Application
Platform: Android first, with iOS compatibility
Framework: React Native + Expo + TypeScript
Navigation: Expo Router
Design Tool: FigCraft MCP
Design Reference: Root DESIGN.md
Product Stage: Initial MVP
Architecture: Local-first
Document Version: 1.0

1. PRODUCT OVERVIEW
1.1 Product Description

Build a modern, secure, and user-friendly mobile password manager application.

The application allows users to securely store, organize, generate, and manage their digital account credentials in one centralized location.

Beyond being a password storage application, it provides password generation, account security monitoring, and configurable password change reminders.

The product should combine strong security principles with an approachable, playful, and friendly user experience.

The visual identity must follow the Duolingo-inspired design reference documented in the project's root DESIGN.md, while maintaining an original brand identity.

1.2 Product Vision

Make digital credential management simple, secure, and enjoyable.

Users should be able to manage their digital identities without worrying about forgetting passwords, losing important credentials, or having an unorganized collection of account information.

1.3 Product Goals
Provide a secure place to store personal credentials.
Make account management simple through intuitive CRUD functionality.
Help users generate strong and unique passwords.
Provide configurable reminders for reviewing or changing passwords.
Give users an overview of their password security.
Maintain a delightful and consistent mobile experience.
Establish a scalable architecture for future advanced security features.
1.4 Target Users
Individuals who manage multiple online accounts.
Students and professionals.
Users who frequently forget passwords.
Users who want to organize account credentials.
Users who want better awareness of their digital security.
1.5 Core Product Principles
Security first.
Privacy by design.
Local-first data storage.
Simple interactions.
Friendly visual experience.
Clear information hierarchy.
Consistent design system.
No unnecessary complexity.
2. PRODUCT SCOPE
2.1 MVP Features

The initial release must include:

Onboarding.
Master Password Authentication.
Biometric Authentication.
Password Vault.
Account CRUD.
Custom Fields.
Account Categories.
Search and Filtering.
Favorites.
Password Generator.
Password Strength Evaluation.
Per-account Password Reminder.
Local Notifications.
Security Dashboard.
Auto Lock.
Settings.
Light Theme.
2.2 Out of Scope for Initial MVP

Do not implement these features in the first release:

Cloud synchronization.
Multi-device synchronization.
User registration and login through a backend.
Social login.
Shared password vault.
Team management.
Browser extensions.
Autofill integration.
TOTP authenticator.
Breach monitoring service.
Subscription and payment system.

These features may be introduced in future versions.

3. TECHNOLOGY STACK

Use the following recommended technology stack.

Layer	Technology
Framework	React Native
Runtime	Expo
Language	TypeScript
Navigation	Expo Router
Styling	React Native StyleSheet or a compatible styling system
State Management	Zustand
Local Database	SQLite
Database Encryption	SQLCipher-compatible solution
Key Derivation	Argon2id
Encryption	AES-256-GCM or XChaCha20-Poly1305
Secure Key Storage	Expo SecureStore / Native Keychain and Keystore
Authentication	Expo Local Authentication
Notifications	Expo Notifications
Form Validation	Zod
Build System	EAS Build
UI Design	FigCraft MCP
Technology requirements
Use stable and mutually compatible package versions.
Prefer Expo-compatible native modules.
Use Expo Development Build for native modules that are unavailable in Expo Go.
Avoid unnecessary dependencies.
Keep business logic separate from UI components.
Ensure the project remains compatible with Android APK production builds.

Do not sacrifice security to simplify development.

4. APPLICATION NAVIGATION

Use a four-item bottom navigation system with a streamlined, direct-access information architecture.

4.1 Bottom Navigation
1. Passwords (Home)
Icon: Key (SVG Vector)
Contains:
- Application title and quick Add Account (+) button.
- Live search bar.
- Category filter chips (All, Finance, Work, Personal, etc.).
- Direct list of all saved accounts with brand vector icons, primary credential/username, quick copy action, and rotation alert indicators.
- No redundant metric cards or hero banners.

2. Favorites
Icon: Star (SVG Vector)
Contains:
- Filtered list of starred / high-frequency accounts.
- Search and quick copy actions.

3. Generator
Icon: Zap / Lightning (SVG Vector)
Contains:
- Live generated password display with interactive copy and refresh actions.
- Interactive length slider (8 to 64 characters).
- Character set toggles (Uppercase, Lowercase, Numbers, Symbols).
- Primary "Copy Password" action.

4. Settings
Icon: Gear (SVG Vector)
Contains:
- Security Settings: Biometric Unlock toggle, Auto-Lock timeout selector, Clear Clipboard timer.
- Notification Settings: Master push notification toggle, Password rotation reminder interval selector, deep navigation to dedicated Notification Preferences (Screen 07).
- Data & Backup: Encrypted backup export and import.
- Lock Vault action.

4.2 Additional Screens
1. Unlock Screen (Android Native Screen Lock / BiometricPrompt integration).
2. Account Detail (Dynamic Multi-Key credentials list, rotation reminder card, add key/field action, edit and delete).
3. Add Account / Edit Account (Dynamic field builder, rotation reminder selector, save account).
4. Notification Settings Screen (Comprehensive rotation alerts, advance notice, lockscreen privacy, quiet hours).
5. DETAILED FEATURE REQUIREMENTS
5.1 Onboarding & Authentication
Purpose

Introduce the application and establish secure access to the password vault.

Onboarding

Display a short introduction to the application.

Suggested onboarding content:

Screen 1 — All Your Passwords in One Place

Explain that users can organize their digital accounts in one secure vault.

Screen 2 — Create Strong Passwords

Introduce the password generator.

Screen 3 — Stay on Top of Your Security

Introduce security insights and configurable reminders.

Screen 4 — Your Privacy Matters

Explain local encryption and the importance of the master password.

Provide:

Get Started button.
Skip option where appropriate.
Page indicators.
Master Password Setup

Users must create a master password before accessing the vault.

Requirements:

Master password input.
Confirm master password.
Password visibility toggle.
Validation feedback.
Password strength guidance.
Clear explanation that the master password is not recoverable by the application.

Never store the master password in plaintext.

Unlock Screen (Native Device Authentication)

Support:
- Direct integration with native Android screen lock (BiometricPrompt API).
- Supports device fingerprint, biometric face unlock, device PIN, or device pattern.
- Minimalist, distraction-free unlock interface: Passman shield icon, clear status text ("Touch sensor or enter device PIN"), and primary Unlock trigger button.
- Automatic lock after inactivity or app backgrounding.
- Eliminates the burden of memorizing separate custom in-app master passwords by delegating vault security to the hardware-backed Android KeyStore and device authentication.

5.2 Password Vault
Purpose

Store and manage all user credentials.

Vault Main Screen

Display:

Screen title.
Search bar.
Category filters.
Favorites filter.
Account list.
Floating or prominent Add Account button.

Each account item should display:

Account icon or website favicon where available.
Account name.
Username or email.
Category.
Favorite indicator.
Reminder status when enabled.

Do not display actual passwords in the account list.

Account Categories

Provide default categories:

All Accounts.
Social Media.
Finance.
Shopping.
Work.
Entertainment.
Email.
Gaming.
Other.

Users should also be able to create, rename, and delete custom categories.

Category deletion must not accidentally delete the associated credentials.

Account CRUD
Create Account

Users can create a new credential entry.

Required fields:

Account Name.
Password.

Optional fields:

Website URL.
Username.
Email.
Category.
Notes.
Custom Fields.

Additional fields:

Favorite.
Password Change Reminder.
Read Account

Users can view saved account details.

Display:

Account name.
Website.
Username.
Password.
Category.
Notes.
Custom fields.
Creation date.
Last updated date.
Last password changed date.
Reminder configuration.

Sensitive values must be masked by default.

Update Account

Users can edit existing account information.

Allow users to update individual fields without changing other data.

Track account modification timestamps.

Password modification and general account modification must be tracked separately.

Delete Account

Display a confirmation dialog before deletion.

Explain that deleting an account removes its stored credentials.

Never delete account information without explicit user confirmation.

Account Actions

Provide:

Copy Username.
Copy Email.
Copy Password.
Show / Hide Password.
Edit.
Delete.
Favorite / Unfavorite.
Open Website.

Clipboard content should be cleared after a configurable period when supported.

5.3 Dynamic Multi-Key Credential Structure (Account -> [Keys/Fields])
Purpose

Modern accounts do not adhere to a rigid username-password structure. For instance, banking accounts require User ID, Password, m-Banking PIN, ATM PIN, and Account Number. Wi-Fi credentials require SSID and WPA Key. Server accounts require Host, Port, Username, SSH Key / Password.

The core credential model is structured as:
`Account` -> `fields: Array<CredentialField>`

Each Account contains:
- `id`: Unique identifier (UUID).
- `name`: Account/Service name (e.g. Bank BCA, Google, Wi-Fi Router).
- `category`: Category tag (Finance, Work, Personal, etc.).
- `icon`: Vector icon identifier (bank, globe, github, wifi, etc.).
- `color`: Brand accent color.
- `isFavorite`: Boolean flag.
- `reminderIntervalDays`: Rotation reminder interval (e.g. 90 days), or null if disabled.
- `lastRotatedAt`: Timestamp of last password/secret update.
- `createdAt`, `updatedAt`: Audit timestamps.
- `fields`: Dynamic list of credential fields.

Credential Field Structure:
Each field represents an arbitrary secret or identifier:
- `id`: Field UUID.
- `label`: Human-readable label (e.g. "USER ID", "PASSWORD", "PIN M-BANKING", "PIN ATM", "NO. REKENING").
- `value`: Stored string value (encrypted at rest).
- `type`: Field type (`text`, `password`, `pin`, `number`, `url`).
- `isSecret`: Boolean flag determining whether value is masked with bullets (••••) by default.
- `isPrimary`: Boolean flag (displayed as subtitle in the main list, e.g. User ID/Email).

UI Capabilities:
- View all fields with independent Show/Hide visibility toggles for secret fields.
- One-tap copy button for any individual field.
- Dynamic `+ Add Key / Field` button on both Creation and Edit screens.
- Inline field removal (✕ button) during editing.

5.4 Password Generator
Purpose

Generate strong random passwords based on user preferences.

Generator Interface

Display:

Generated password.
Password strength indicator.
Password length selector.
Character options.
Generate button.
Copy button.
Save to Vault button.
Configuration Options
Password Length

Support configurable password lengths from 8 to 64 characters.

Character Types

Allow independent selection of:

Uppercase: A-Z.
Lowercase: a-z.
Numbers: 0-9.
Symbols: !@#$%^&*.
Advanced Options
Exclude specific characters.
Avoid ambiguous characters.
Ensure at least one character from each selected character set.
Generator Actions
Generate

Generate a new random password.

Use a cryptographically secure random number generator.

Never use Math.random() for password generation.

Copy

Copy the generated password to the clipboard.

Provide immediate visual feedback.

Save to Vault

Open an account creation flow with the generated password prefilled.

Users must still provide an account name before saving.

Password Strength

Display an understandable strength indicator:

Weak.
Fair.
Strong.
Excellent.

Strength evaluation should consider:

Length.
Character diversity.
Common password patterns.
Repeated sequences.
Predictable patterns.

Do not present a simple character-count score as a reliable security guarantee.

5.5 Password Change Reminder
Purpose

Allow users to configure individual reminders for reviewing or changing passwords.

Reminder settings must be independent for each account.

Reminder Configuration

Each account must support:

Enable / Disable Reminder.
Reminder Interval.
Last Password Changed Date.
Next Reminder Date.
Advance Notification.
Reminder Notification Preference.
Supported Intervals
7 days.
14 days.
30 days.
60 days.
90 days.
Custom interval.
Reminder Status
Up to Date

The account is not approaching its configured reminder date.

Due Soon

The reminder date is approaching.

Overdue

The reminder date has passed.

Reminder Disabled

The user has disabled reminders for that account.

Reminder Actions

Provide:

Mark as Changed.
Change Reminder Interval.
Disable Reminder.
Enable Reminder.

When users select Mark as Changed:

Update the last password changed date.
Recalculate the next reminder date.
Reschedule the local notification.
Update the account reminder status.

Do not automatically change stored credentials when users mark an account as changed.

Notification Scheduling

Use local notifications.

Example notification:

"Your Gmail password reminder is due soon. Consider reviewing your account security."

Never include passwords, PINs, or sensitive custom field values in notification content.

Notifications must be rescheduled when:

Reminder interval changes.
Last changed date changes.
Reminder is disabled.
Account is deleted.
Notification permissions change.

Important: Password rotation reminders are optional user preferences, not mandatory security requirements. Encourage unique, strong passwords and changes when compromise is suspected.

5.6 Security Dashboard
Purpose

Provide users with an overview of their stored password security.

Dashboard Metrics

Display:

Total Accounts.
Strong Passwords.
Weak Passwords.
Reused Passwords.
Upcoming Reminders.
Overdue Reminders.
Password Health

Evaluate password health locally.

Detect:

Weak passwords.
Reused passwords.
Very short passwords.
Common predictable patterns.

Sensitive password values must never be sent to an external server for analysis.

Security Recommendations

Examples:

"You have 2 weak passwords."
"3 accounts are using the same password."
"1 account is approaching its reminder date."

Each recommendation should provide a relevant action that navigates to the affected account.

Security Score

A security score may be displayed as a motivational overview.

However:

Clearly explain what contributes to the score.
Do not imply that it guarantees security.
Avoid arbitrary scoring.
Prioritize actionable recommendations.
5.7 Notification Center

Create an in-app notification history.

Notification categories:

Password Reminders.
Security Recommendations.
Application Notifications.

Each notification should support:

Title.
Description.
Creation Date.
Read / Unread Status.
Related Account ID when applicable.
Navigation Action.

Users should be able to mark notifications as read.

Notification history must not contain secret credentials.

5.8 Settings & Notification Preferences
Security Settings
- Change Auto-Lock Duration (Immediate, 1 min, 5 min, Never).
- Enable / Disable Biometric Unlock.
- Manage Clipboard Clearing Timeout (15s, 30s, 60s, Never).

Notification Settings (Global & Detailed Configuration)
- Master Toggle: Enable / Disable Push Notifications.
- Rotation Reminders:
  - Default Interval: Default period for password rotation (30, 60, 90, 180 days).
  - Advance Warning: Early alert before due date (1, 3, 7 days before).
  - Alert for Overdue Passwords: Toggle for overdue rotation alerts.
  - Scheduled Alert Time: Daily preferred time for reminder delivery (e.g. 09:00 AM).
- Lockscreen Privacy:
  - Hide Account Names: Masks specific service/bank names on lockscreen alerts to protect user privacy.
- Quiet Hours:
  - Do Not Disturb: Suppresses notifications during specified night hours (e.g. 10:00 PM – 07:00 AM).
Appearance Settings
Light Theme.
Dark Theme only if implemented and validated.
Follow System Theme if supported.

The initial design reference prioritizes light theme.

Backup and Restore

Provide encrypted backup and restore functionality.

Backup requirements:

Encrypt backup content.
Require appropriate authentication.
Never create plaintext credential exports by default.
Explain recovery limitations.
Validate backup integrity before restoration.

Do not claim a backup is secure unless encryption and restore verification have been implemented.

6. DESIGN SYSTEM REQUIREMENTS
6.1 Primary Design Reference

The root DESIGN.md file is the mandatory source of truth for the visual design.

Antigravity must read and analyze this document before creating any UI.

The design direction is:

Duolingo-inspired playful storybook interface adapted for a personal security application.

Do not blindly copy Duolingo's brand identity, mascot, proprietary illustrations, or exact layouts.

Develop an original identity.

6.2 Design Characteristics
White paper background.
Playful and friendly interface.
Rounded typography.
Bold visual hierarchy.
Chunky outlined controls.
Sticker-like buttons.
Generous whitespace.
Flat illustration style.
Simple and expressive icons.
Friendly visual feedback.
6.3 Color Tokens

Use the exact design tokens documented in DESIGN.md.

Token	Color
Eager Green	#58cc02
Storybook Green	#d7ffb8
Spark Blue	#1cb0f6
Fresh Leaf	#a5ed6e
Night Ink	#000437
Paper White	#ffffff
Charcoal	#4b4b4b
Pencil Gray	#777777
Faded Gray	#afafaf

Do not introduce arbitrary colors.

Semantic warning and error colors may be proposed when necessary for accessibility and must be reviewed as part of the design system.

6.4 Typography

Use:

Feather Bold or Nunito Black for display headlines at appropriate sizes.
Nunito Sans or another compatible rounded sans-serif for body text.
Bold typography for subheadings.
Mid-gray for body copy.

Typography must be adapted for mobile readability.

Do not use oversized marketing typography throughout the application.

6.5 Components

Create reusable design components:

Primary Button.
Secondary Button.
Outlined Button.
Text Input.
Password Input.
Search Input.
Account Card.
Category Chip.
Status Badge.
Security Overview Card.
Password Strength Indicator.
Bottom Navigation.
Bottom Sheet.
Confirmation Dialog.
Empty State.
Notification Item.
Custom Field Input.
Toggle Switch.
Reminder Selector.
6.6 Shapes and Layout

Use:

12px button radius.
12px navigation radius.
Rounded cards.
2px outlines where visually appropriate.
8px base spacing unit multiples.
Comfortable mobile layouts.

Avoid:

Gradients.
Glassmorphism.
Excessive shadows.
Unnecessary decorative elements.
Overly dense screens.
6.7 Illustrations

Create an original mascot or security-themed illustration system.

Suggested concepts:

Friendly lock character.
Cute key character.
Small vault character.
Shield character.

Illustrations should support the playful identity.

Use them primarily in:

Onboarding.
Empty states.
Successful actions.
Security encouragement.
Helpful error states.

Never reproduce Duolingo's Duo mascot.

7. SCREEN-BY-SCREEN DESIGN SPECIFICATIONS (FINALIZED IN FIGCRAFT)

The UI comprises 7 screens created and verified live in FigCraft MCP:

Screen 01 — Passwords (Home)
- Header: Bold "Passwords" title + prominent "+" (Add Account) button.
- Search Bar: Live search with vector search icon.
- Category Chips: "All" (Active Eager Green), "Finance", "Work", "Personal" pill buttons.
- Saved Accounts List: Clean account cards with SVG vector brand icons (Bank, Globe, GitHub, Spotify, Netflix, Wi-Fi, Amazon, Discord), primary username/identifier, and one-tap copy button. No bloated dashboard metrics.
- Bottom Navigation: 4 navigation items (Passwords [Active], Favorites, Generator, Settings).

Screen 02 — Account Detail
- Navigation: Back chevron `<` and "Edit" action button.
- Account Header: Centered brand vector badge (e.g. Bank BCA) and title.
- Multi-Key Credential Card: Dynamically displays arbitrary fields:
  - User ID (alex_bca99) + copy.
  - Password (••••••••••••) + show/hide eye toggle + copy.
  - PIN m-Banking (••••••) + show/hide eye toggle + copy.
  - PIN ATM (••••••) + show/hide eye toggle + copy.
  - No. Rekening (527-019-2811) + copy.
- Password Rotation Reminder Card: Bell icon, "Password Rotation Reminder", "Every 90 days • Due in 45 days", with navigation to edit.
- Actions: "+ Add Key / Field" outlined button and "Delete" danger action.
- Bottom Navigation (4 items).

Screen 03 — Add Account / Edit Account
- Navigation: "Cancel" (left), "New Account" (center), "Save" (right).
- Account Name input ("Bank Mandiri").
- Dynamic Field Builder: List of custom fields with inline remove (`✕`) buttons.
- "+ Add Field" button for adding arbitrary credentials (PIN, password, secret key, account number).
- Password Rotation Reminder selector: Bell icon, interval dropdown ("Every 90 days ▾"), and enable/disable switch toggle.
- Primary "Save Account" button.
- Bottom Navigation (4 items).

Screen 04 — Password Generator
- Header: Bold "Generator" title.
- Display Box: Chunky border box showing the generated password (`vR9$kQ2#mX!7Lp@4`) with vector Copy and Regenerate/Refresh buttons.
- Length Slider: Visual slider control showing current character length (e.g. 16).
- Character Set Toggles: Uppercase (A-Z), Lowercase (a-z), Numbers (0-9), Symbols (!@#$).
- Primary Action: Full-width "Copy Password" button.
- Bottom Navigation: 4 items (Generator [Active]).

Screen 05 — Settings
- Header: Bold "Settings" title.
- Section 1 — Security:
  - Biometric Unlock (Switch ON).
  - Auto-Lock timeout selector ("Immediate ▾").
  - Clear Clipboard timeout ("30s ▾").
- Section 2 — Notifications:
  - Allow Notifications (Switch ON).
  - Password Reminders default interval ("90 Days ▾").
  - Notification Preferences link (`>`) to Screen 07.
- Section 3 — Data & Backup:
  - Export Encrypted Backup (`>`).
  - Import Backup (`>`).
- Primary Action: "Lock Vault" button.
- Bottom Navigation: 4 items (Settings [Active]).

Screen 06 — Unlock (Native Android Screen Lock)
- Identity: Large centered Passman shield vector badge inside a storybook green circular glow.
- Title: "Passman".
- Guidance: "Touch sensor or enter device PIN".
- Primary Action: Chunky "Unlock" button invoking Android's native `BiometricPrompt` system dialog.

Screen 07 — Notification Settings (Dedicated Configuration)
- Navigation: Back chevron `<` and "Notifications" title.
- Master Switch Banner: "Allow Notifications" toggle with descriptive caption.
- Rotation Reminders:
  - Default Interval selector ("90 Days ▾").
  - Advance Warning selector ("3 Days Before ▾").
  - Alert for Overdue Passwords toggle (Switch ON).
  - Scheduled Alert Time selector ("09:00 AM ▾").
- Privacy on Lockscreen:
  - Hide Account Names toggle (masks account/service names in system notifications for enhanced privacy).
- Quiet Hours:
  - Do Not Disturb toggle (e.g. "10:00 PM – 07:00 AM").
- Bottom Navigation: 4 items (Settings [Active]).
8. USER EXPERIENCE REQUIREMENTS
8.1 Empty States

Every major list must have a meaningful empty state.

Examples:

No saved accounts.
No favorite accounts.
No upcoming reminders.
No notifications.
No security issues.

Use original friendly illustrations where appropriate.

8.2 Loading States

Provide clear loading feedback for operations that require processing.

Avoid unnecessary loading screens for instant local operations.

8.3 Error States

Examples:

Invalid master password.
Password mismatch.
Missing required account name.
Invalid website URL.
Clipboard failure.
Notification permission denied.
Backup integrity failure.

Error messages must explain what happened and how users can resolve the problem.

8.4 Success Feedback

Provide friendly feedback for:

Account saved.
Account updated.
Account deleted.
Password copied.
Password generated.
Reminder updated.
Backup completed.

Use subtle animations or illustrations where appropriate.

8.5 Accessibility
Support readable font sizes.
Provide sufficient color contrast.
Do not rely only on colors to communicate security states.
Provide accessible labels for interactive elements.
Ensure buttons have adequate touch targets.
Support screen readers where practical.
9. DATA MODEL

Design the data layer to support the following entities.

9.1 Account

Suggested structure:

typescript
interface Account {
  id: string;
  name: string;
  websiteUrl?: string;
  username?: string;
  email?: string;
  categoryId?: string;
  encryptedData: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  passwordChangedAt?: string;
  reminderEnabled: boolean;
  reminderIntervalDays?: number;
  nextReminderAt?: string;
}


Sensitive values must be stored inside encrypted data.

The encrypted payload should include:

Password.
Username and email when treated as sensitive.
Notes.
Custom field values.

The exact encryption and serialization format must be defined before implementation.

9.2 CustomField
typescript
interface CustomField {
  id: string;
  accountId: string;
  label: string;
  type: "text" | "password" | "pin" | "number" | "url";
  encryptedValue: string;
  isHidden: boolean;
  position: number;
}

9.3 Category
typescript
interface Category {
  id: string;
  name: string;
  icon?: string;
  isDefault: boolean;
  createdAt: string;
}

9.4 Notification
typescript
interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "reminder" | "security" | "system";
  accountId?: string;
  isRead: boolean;
  createdAt: string;
}

9.5 ApplicationSettings
typescript
interface ApplicationSettings {
  biometricEnabled: boolean;
  autoLockDurationSeconds: number;
  clipboardClearSeconds: number;
  notificationsEnabled: boolean;
  theme: "light" | "dark" | "system";
}


These interfaces are initial domain models, not final database schemas.

Antigravity must evaluate the required database normalization, encryption boundaries, and indexes before implementation.

10. SECURITY ARCHITECTURE REQUIREMENTS

Security is a critical product requirement.

10.1 Local-first Architecture

The initial application must work without a backend.

Credentials must remain on the user's device.

Do not transmit sensitive data to external servers.

10.2 Master Password and Key Derivation
Never store the master password in plaintext.
Use Argon2id with appropriately configured parameters.
Use unique random salts.
Version the key derivation parameters.
Do not use a simple hash as a replacement for password-based key derivation.
10.3 Encryption

Use an established authenticated encryption algorithm.

Supported design options:

AES-256-GCM.
XChaCha20-Poly1305.

Each encryption operation must use a unique nonce as required by the selected algorithm.

Define an envelope encryption strategy so that data keys can be managed independently from the master password-derived key.

10.4 Secure Storage

Use platform-protected storage for appropriate key material.

Android Keystore.
iOS Keychain.

Biometric authentication should protect access to appropriate device-managed key material.

Do not store the master password itself in SecureStore.

10.5 Database

Use encrypted local persistence.

Verify that the chosen SQLite encryption implementation is compatible with the Expo development and production build workflow.

Do not assume standard SQLite is encrypted.

10.6 Application Security
Avoid sensitive application logs.
Mask credentials by default.
Clear sensitive clipboard contents when supported.
Protect sensitive screens when entering the background where practical.
Do not expose credentials in notification previews.
Avoid including secrets in analytics or crash reports.
Validate data before storage.
Handle authentication and decryption errors safely.
10.7 Password Generator Security

Use a cryptographically secure random number generator.

Do not use Math.random().

10.8 Recovery Strategy

Explain that the master password cannot simply be reset by the application without a valid recovery mechanism.

Design encrypted backup and restore around an explicit recovery strategy.

Do not promise password recovery when the encryption keys are unavailable.

11. REMINDER LOGIC

Implement reminder scheduling as a dedicated service.

Suggested logic:

typescript
nextReminderAt =
  passwordChangedAt + reminderIntervalDays;


Reminder status:

typescript
if (!reminderEnabled) {
  status = "disabled";
} else if (now > nextReminderAt) {
  status = "overdue";
} else if (now >= nextReminderAt - advanceDays) {
  status = "due_soon";
} else {
  status = "up_to_date";
}


Requirements:

Use local device time correctly.
Handle timezone changes.
Handle application restarts.
Reconcile notification schedules when the app starts.
Avoid duplicate notifications.
Cancel notifications for deleted accounts.
Recalculate notifications when reminder settings change.

The reminder service must not depend on the application being continuously open.

12. DESIGN-FIRST WORKFLOW — FIGCRAFT MCP

This section is mandatory.

The first development task is NOT implementing application features.

The first task is to inspect the project and create the UI design using FigCraft MCP.

12.1 Initial Workspace Inspection

Before doing anything:

Inspect the existing project root.
Locate PRD.md.
Locate DESIGN.md.
Read both files completely.
Inspect existing source code and assets.
Identify the available FigCraft MCP capabilities.
Determine how FigCraft expects design requests and how generated designs are returned.

Do not assume the FigCraft MCP interface or available operations. Inspect the actual available tools and their documentation first.

12.2 Design System Extraction

Analyze DESIGN.md and produce a design system summary.

Identify:

Colors.
Typography.
Font weights.
Font sizes.
Spacing.
Border radius.
Border widths.
Component styles.
Iconography.
Illustration style.
Layout principles.

Adapt the design rules to mobile screens.

Do not blindly apply desktop measurements to mobile interfaces.

12.3 FigCraft Design Tasks

Use FigCraft MCP to design the following screens.

Design Batch 1 — Foundation
Design system.
Color palette.
Typography.
Button system.
Input system.
Card system.
Navigation components.
Status indicators.
Design Batch 2 — Main Application
Home Dashboard.
Vault List.
Account Detail.
Add Account.
Password Generator.
Design Batch 3 — Security & Settings
Reminder Configuration.
Security Dashboard.
Notification Center.
Settings.
Unlock Screen.
Master Password Setup.
Design Batch 4 — States and Interactions

Design:

Empty states.
Loading states.
Error states.
Confirmation dialogs.
Success feedback.
Bottom sheets.
Form validation states.
12.4 Design Review Requirements

For every design batch:

Create the design in FigCraft.
Retrieve or present the generated design.
Inspect visual consistency.
Check mobile usability.
Check typography and spacing.
Compare against DESIGN.md.
Present the result for user review.

Do not proceed to the next batch if the current design requires user approval.

12.5 Design Approval Gate

This is a strict requirement.

The agent must stop after presenting the initial design results.

Wait for explicit user approval before implementing the React Native UI.

Do not automatically switch from design generation to application implementation.

The user must be able to request revisions.

13. DEVELOPMENT PHASES

After design approval, implement the application incrementally.

Phase 0 — Project Preparation
Inspect workspace.
Read PRD.md.
Read DESIGN.md.
Inspect FigCraft MCP.
Establish design system.
Generate initial UI designs.
Obtain design approval.

Deliverables:

Design system.
Screen designs.
Component specifications.
Approved UI direction.
Phase 1 — Application Foundation
Configure Expo.
Configure TypeScript.
Configure Expo Router.
Set up reusable components.
Set up state management.
Set up local database.
Establish error handling.
Implement approved design system.
Phase 2 — Authentication and Security
Master password setup.
Unlock flow.
Key derivation.
Encryption layer.
Secure storage.
Biometric authentication.
Auto-lock.
Phase 3 — Password Vault
Account CRUD.
Categories.
Custom fields.
Search.
Favorites.
Account details.
Phase 4 — Password Generator
Secure random generation.
Character configuration.
Strength analysis.
Copy functionality.
Save to Vault.
Phase 5 — Reminder System
Reminder settings.
Scheduling service.
Local notifications.
Reminder statuses.
Notification center.
Phase 6 — Security Dashboard
Password health analysis.
Duplicate detection.
Weak password detection.
Security recommendations.
Phase 7 — Testing and Stabilization
Functional testing.
Security testing.
UI testing.
Device testing.
Notification testing.
Backup and restore testing.
Phase 8 — Production Build
Android production configuration.
App icon.
Splash screen.
Permissions.
Build configuration.
APK generation.
Installation testing.
14. ACCEPTANCE CRITERIA

The MVP is considered ready only when the following requirements are satisfied.

Authentication
User can create a master password.
User can unlock the vault.
Biometric authentication works when supported.
Auto-lock works correctly.
Invalid authentication is handled safely.
Password Vault
User can create accounts.
User can view accounts.
User can edit accounts.
User can delete accounts.
Custom fields work.
Categories work.
Search works.
Favorites work.
Passwords are hidden by default.
Password Generator
Character options work independently.
Password length is configurable.
Generation uses a secure random source.
Generated passwords can be copied.
Generated passwords can be saved to the vault.
Reminders
Reminder can be enabled per account.
Reminder can be disabled per account.
Interval can be customized.
Next reminder date is calculated correctly.
Local notifications are scheduled.
Notifications are updated when settings change.
Notifications do not expose credentials.
Security Dashboard
Total accounts are accurate.
Weak password detection works.
Reused password detection works.
Reminder statistics are accurate.
Recommendations navigate to relevant accounts.
Data Security
Sensitive data is encrypted at rest.
Master password is never stored in plaintext.
No credentials appear in logs.
Database data remains protected after application restart.
Authentication and decryption failures are handled safely.
User Interface
All approved screens are implemented.
UI follows DESIGN.md.
Navigation works.
Empty states exist.
Error states exist.
Loading and success states exist.
Layout works on common Android screen sizes.
Sensitive interactions are clear and accessible.
15. TESTING REQUIREMENTS

Create automated tests where practical.

Unit Tests

Test:

Password generator.
Password strength analysis.
Reminder date calculation.
Reminder status calculation.
Validation logic.
Encryption and decryption behavior.
Integration Tests

Test:

Authentication flow.
Account CRUD.
Database persistence.
Custom field persistence.
Reminder scheduling.
Backup and restore.
UI Tests

Test:

Bottom navigation.
Account creation.
Account editing.
Password visibility.
Generator interactions.
Reminder configuration.
Settings.
Manual Testing

Test on:

Android Emulator.
Physical Android device.

Verify behavior under:

Application restart.
Device restart.
Offline mode.
Notification permission denial.
Incorrect master password.
Empty vault.
Large account collections.
16. IMPORTANT DEVELOPMENT RULES

Antigravity must follow these rules throughout the project.

Always read PRD.md before starting a new major development task.
Always read DESIGN.md before making UI-related decisions.
Use FigCraft MCP for the initial design workflow.
Never skip the design approval gate.
Never implement the entire application in one massive operation.
Work in small, independently testable modules.
Keep components reusable.
Separate business logic from presentation.
Keep security-related logic isolated and testable.
Never invent unavailable MCP capabilities.
Never claim functionality works without verification.
Never replace security requirements with mock implementations.
Never store real credentials in plaintext.
Do not introduce backend dependencies without approval.
Do not generate production APK before the application is reviewed and approved.
Source of Truth Priority

When making project decisions, follow this priority:

Explicit user instructions.
PRD.md for product functionality and requirements.
DESIGN.md for visual design.
Approved FigCraft designs for implementation appearance.
Existing project architecture and compatible technical decisions.

If there is a conflict between requirements, explain the conflict and request clarification instead of silently changing the specification.

17. EXPECTED DELIVERABLES
Design Stage
Design system analysis.
FigCraft-generated UI designs.
Screen-by-screen design presentation.
Reusable component specifications.
Design review notes.
User-approved design direction.
Implementation Stage
Functional React Native + Expo project.
Modular TypeScript codebase.
Secure local database.
Authentication system.
Password vault.
Password generator.
Reminder service.
Security dashboard.
Application settings.
Automated tests.
Android build configuration.
Final Product

A polished and secure personal password manager with:

Friendly Duolingo-inspired visual identity.
Original mascot and illustrations.
Intuitive mobile experience.
Encrypted local credential storage.
Password generation.
Configurable reminders.
Security monitoring.
Maintainable architecture.
18. INITIAL TASK

When this PRD is first provided, DO NOT START IMPLEMENTING THE APPLICATION.

Your first task is to execute PHASE 0 — PROJECT PREPARATION.

Specifically:

Inspect the workspace.
Read PRD.md.
Read DESIGN.md.
Analyze the current project structure.
Discover and inspect the available FigCraft MCP tools.
Extract the design system.
Create the initial design system and component direction.
Use FigCraft MCP to generate the initial Home Dashboard and Vault List designs.
Present the designs and explain the design decisions.
Wait for explicit user feedback and approval.

Do not create the entire React Native application yet.

Do not generate APK.

Do not skip FigCraft MCP.

The immediate goal is to let the user see Antigravity designing the actual application through FigCraft MCP before starting implementation.