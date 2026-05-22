# Move2Bio Frontend Documentation

## Overview

The Move2Bio frontend is a React Single-Page Application (SPA) embedded inside the Laravel project. It communicates with the Laravel API backend (`/api/v1`) using Sanctum bearer tokens.

**Stack:**
- React 19 + React Router v7
- Vite (via `laravel-vite-plugin`)
- Tailwind CSS v4
- lucide-react (icons)
- clsx (utility class composition)

## Running the Dev Server

```bash
# Install dependencies (if not already done)
npm install

# Start Vite dev server with HMR
npm run dev
```

The Vite dev server proxies through Laravel. You also need the Laravel backend running:

```bash
php artisan serve
```

Then visit `http://localhost:8000` in your browser.

## Building for Production

```bash
npm run build
```

This compiles and bundles all assets into `public/build/`. Laravel's `@vite()` Blade directive automatically references the manifest.

## React App Structure

```
resources/js/
├── main.jsx                  # Vite entry point, mounts <App /> into #root
├── App.jsx                   # React Router configuration, all routes
├── api/
│   └── client.js             # Centralized fetch wrapper with auth headers
├── auth/
│   ├── AuthProvider.jsx      # React Context for auth state (token, user, tenant)
│   └── ProtectedRoute.jsx    # Route guard redirecting unauthenticated users
├── components/
│   ├── Alert.jsx             # Success/error/info/warning banners
│   ├── Button.jsx            # Primary/secondary/danger/ghost button variants
│   ├── EmptyState.jsx        # Placeholder for empty data sections
│   ├── FieldError.jsx        # Inline field-level validation error display
│   ├── Input.jsx             # Form input with label, error, password toggle
│   ├── LoadingState.jsx      # Spinner + message loading indicator
│   ├── Textarea.jsx          # Multi-line input with character counter
│   └── Toggle.jsx            # Accessible on/off switch
├── layouts/
│   ├── AuthLayout.jsx        # Centered card shell for login/register/reset
│   └── DashboardLayout.jsx   # Sidebar + mobile nav dashboard shell
└── pages/
    ├── Login.jsx             # Tenant-aware login form
    ├── Register.jsx          # Workspace + user signup form
    ├── ForgotPassword.jsx    # Password reset link request
    ├── ResetPassword.jsx     # Token-based password reset form
    ├── DashboardOverview.jsx # Overview with parallel-loaded stats
    ├── Profile.jsx           # Profile slug/name/bio/avatar editor
    ├── Links.jsx             # CRUD + reorder link manager
    ├── Analytics.jsx         # SVG chart + top links + recent clicks
    ├── Billing.jsx           # Plans, checkout, payment verification
    ├── Account.jsx           # User info, change password, logout all
    ├── PublicProfile.jsx     # Public bio page at /p/:slug
    └── NotFound.jsx          # Custom 404 page
```

## Blade Shell

The React app is mounted via `resources/views/welcome.blade.php`:

```blade
<div id="root"></div>
@vite(['resources/css/app.css', 'resources/js/main.jsx'])
```

Laravel's `routes/web.php` serves this Blade view for all frontend routes using a catch-all:

```php
Route::get('/{path?}', function () {
    return view('welcome');
})->where('path', '^(?!api|up).*$');
```

## Auth Token Storage

Tokens are stored in `localStorage` under these keys:

| Key              | Value                          |
| ---------------- | ------------------------------ |
| `move2bio_token` | Sanctum bearer token string    |
| `move2bio_user`  | JSON-serialized user object    |

On app startup, `AuthProvider` calls `GET /api/v1/auth/me` to validate the stored token. If the token is invalid (401), both keys are cleared and the user is redirected to `/login`.

## API Client

The API client (`resources/js/api/client.js`) wraps `fetch` with:

- **Base URL**: `/api/v1` prefix on all requests
- **Headers**: `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer {token}`
- **Response parsing**: Unwraps `{ message, data }` envelope, returns `data`
- **Error handling**:
  - `401` → clears session, redirects to `/login`
  - `403` → throws "permission denied" error
  - `404` → throws "not found" error
  - `422` → throws error with `errors` object for field-level validation
  - `500+` → throws general server error

## Routes

### Public Routes

| Path              | Component        | Purpose                    |
| ----------------- | ---------------- | -------------------------- |
| `/`               | HomePage         | Landing page / auth redirect |
| `/login`          | Login            | Tenant-aware sign-in       |
| `/register`       | Register         | Workspace + user creation  |
| `/forgot-password`| ForgotPassword   | Request password reset     |
| `/reset-password` | ResetPassword    | Token-based reset form     |
| `/p/:slug`        | PublicProfile    | Public bio-link page       |

### Protected Routes (require auth)

| Path                   | Component          | Purpose                  |
| ---------------------- | ------------------ | ------------------------ |
| `/dashboard`           | DashboardOverview  | Stats overview           |
| `/dashboard/profile`   | Profile            | Edit profile settings    |
| `/dashboard/links`     | Links              | Manage bio links         |
| `/dashboard/analytics` | Analytics          | Traffic analytics        |
| `/dashboard/billing`   | Billing            | Plans & subscriptions    |
| `/dashboard/account`   | Account            | Security & sessions      |

## Public Profile Routing

Public bio pages are served at `/p/:slug`. The React component fetches `GET /api/v1/p/{slug}` and renders the profile with tracked link buttons.

**Important:** All public link buttons point to `/api/v1/l/{link.id}` (not directly to `link.url`). This ensures clicks are recorded for analytics before the user is redirected to the destination.

## Billing Checkout Flow

1. User visits `/dashboard/billing`
2. Plans are loaded from `GET /api/v1/subscription/plans`
3. User selects a plan and payment gateway (Paystack or Crypto)
4. Frontend calls `POST /api/v1/subscription/checkout` with `{ plan, gateway }`
5. API returns a `payment` object with `checkout_url`
6. User is directed to the hosted checkout page (opens in new tab)
7. After completing payment, user returns and clicks "Verify Payment"
8. Frontend calls `POST /api/v1/payments/{payment.id}/verify`
9. If verified, subscription is activated and UI refreshes
10. Pending payment state is stored in `localStorage` (`move2bio_pending_payment`) so it persists across page reloads

## Tailwind CSS Configuration

Tailwind v4 is configured in `resources/css/app.css`:

```css
@import 'tailwindcss';
@source '../**/*.jsx';
```

The `@source` directive ensures Tailwind scans all `.jsx` files for utility classes during build.
