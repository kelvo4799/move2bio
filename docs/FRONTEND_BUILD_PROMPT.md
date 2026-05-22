# Frontend Build Prompt For Move2Bio

Use this prompt with an AI frontend builder to create the Move2Bio frontend against the current Laravel API.

## Prompt

You are building the frontend for Move2Bio, a multi-tenant link-in-bio SaaS similar to Linktree. Build the actual usable web app, not a marketing mockup. Use React, TypeScript, Vite, Tailwind CSS, and a small client-side router. The backend is already implemented in Laravel and exposes the API documented below.

The frontend must feel like a polished SaaS product: clean, responsive, mobile-first, fast, accessible, and practical for daily use. Avoid oversized landing-page filler. Make the dashboard the core experience.

## API Base

Use an environment variable:

```text
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

All JSON requests should send:

```http
Accept: application/json
Content-Type: application/json
```

Protected requests must also send:

```http
Authorization: Bearer {token}
```

Successful API responses use:

```ts
type ApiResponse<T> = {
  message: string;
  data: T;
};
```

Validation errors use:

```ts
type ValidationErrorResponse = {
  message: string;
  errors: Record<string, string[]>;
};
```

## Data Types

```ts
type Tenant = {
  id: number;
  name: string;
  slug: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  tenant: Tenant;
};

type AuthPayload = {
  token: string;
  token_type: 'Bearer';
  user: User;
};

type Profile = {
  id: number;
  slug: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
};

type PublicProfile = {
  slug: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
};

type Link = {
  id: number;
  title: string;
  url: string;
  position: number;
  is_active: boolean;
};

type PublicLink = {
  id: number;
  title: string;
  url: string;
  position: number;
};

type AnalyticsSummary = {
  total_clicks: number;
  unique_visitors: number;
  daily: Array<{ date: string; clicks: number }>;
  links: Array<{ id: number; title: string; url: string; clicks: number }>;
  recent_clicks: Array<{
    id: number;
    link: { id: number | null; title: string | null; url: string | null };
    referrer: string | null;
    country_code: string | null;
    clicked_at: string | null;
  }>;
};
```

## Required Screens

Build these routes:

| Frontend Route | Purpose |
| --- | --- |
| `/` | Auth-aware home. If logged out, show concise product intro and CTAs. If logged in, redirect to `/dashboard`. |
| `/login` | Login form |
| `/register` | Tenant and user signup |
| `/forgot-password` | Request reset link |
| `/reset-password` | Reset form using `organization`, `email`, and `token` query params |
| `/dashboard` | Main dashboard with profile editor, links manager, analytics cards |
| `/dashboard/profile` | Focused profile settings |
| `/dashboard/links` | Focused link management |
| `/dashboard/analytics` | Analytics view |
| `/:slug` | Public bio profile |

Use protected route guards for dashboard routes. If no token exists, redirect to `/login`.

## UX Requirements

1. Store auth token and user in local storage.
2. Provide an API client wrapper that handles bearer token injection, JSON parsing, `401`, and `422`.
3. Render field-level validation errors under inputs.
4. Keep dashboard data fresh after mutations.
5. Use optimistic UI only when rollback is simple; otherwise use clear loading states.
6. For public profile links, navigate to `${API_BASE_URL}/l/${link.id}` so clicks are tracked.
7. Provide copy/open actions for the public profile URL.
8. Use accessible labels, focus states, and keyboard-friendly controls.
9. Keep mobile dashboard controls usable with thumb-sized buttons.
10. Do not build fake endpoints or mock permanent data. Use the real API contracts below.

## API Contracts

### Register

```http
POST /auth/register
```

Body:

```json
{
  "organization_name": "Acme Studio",
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "password",
  "password_confirmation": "password",
  "device_name": "web"
}
```

Success `201`:

```json
{
  "message": "Account created.",
  "data": {
    "token": "1|plain-text-token",
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "tenant": {
        "id": 1,
        "name": "Acme Studio",
        "slug": "acme-studio"
      }
    }
  }
}
```

### Login

```http
POST /auth/login
```

Body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com",
  "password": "password",
  "device_name": "web"
}
```

Success `200`: same `AuthPayload` as register with message `Authenticated.`

### Current User

```http
GET /auth/me
```

Protected.

Success:

```json
{
  "message": "OK",
  "data": {
    "user": {
      "id": 1,
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "tenant": {
        "id": 1,
        "name": "Acme Studio",
        "slug": "acme-studio"
      }
    }
  }
}
```

### Forgot Password

```http
POST /auth/forgot-password
```

Body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com"
}
```

Success:

```json
{
  "message": "Password reset link sent.",
  "data": []
}
```

### Reset Password

```http
POST /auth/reset-password
```

Body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com",
  "token": "reset-token",
  "password": "new-password",
  "password_confirmation": "new-password"
}
```

Success:

```json
{
  "message": "Password reset.",
  "data": []
}
```

After success, redirect to login.

### Change Password

```http
PUT /auth/password
```

Protected.

Body:

```json
{
  "current_password": "old-password",
  "password": "new-password",
  "password_confirmation": "new-password"
}
```

Success:

```json
{
  "message": "Password updated.",
  "data": []
}
```

After success, clear token and redirect to login because all tokens are revoked.

### Logout

```http
POST /auth/logout
POST /auth/logout-all
```

Protected.

On success, clear local auth state.

### Social Login

Supported providers: `github`, `google`.

```http
GET /auth/social/{provider}/redirect?organization_slug=acme-studio
GET /auth/social/{provider}/callback?organization_slug=acme-studio&code=...
```

Use normal browser navigation for redirect. The package may return `501` until `laravel/socialite` is installed on the backend. Build buttons but handle disabled/error state gracefully.

### Get Profile

```http
GET /profile
```

Protected.

Success:

```json
{
  "message": "OK",
  "data": {
    "profile": {
      "id": 1,
      "slug": "acme-studio",
      "display_name": "Acme Studio",
      "bio": null,
      "avatar_url": null,
      "is_active": true
    }
  }
}
```

### Update Profile

```http
PUT /profile
```

Protected.

Body:

```json
{
  "slug": "ada-studio",
  "display_name": "Ada Studio",
  "bio": "Links worth your time.",
  "avatar_url": "https://example.com/avatar.png",
  "is_active": true
}
```

Validation:

- `slug`: required, alpha_dash, 3 to 50 chars
- `display_name`: required, max 80 chars
- `bio`: optional, max 240 chars
- `avatar_url`: optional URL, max 2048 chars
- `is_active`: boolean

### Public Profile

```http
GET /p/{slug}
```

Public.

Success:

```json
{
  "message": "OK",
  "data": {
    "profile": {
      "slug": "ada-studio",
      "display_name": "Ada Studio",
      "bio": "Links worth your time.",
      "avatar_url": "https://example.com/avatar.png"
    },
    "links": [
      {
        "id": 1,
        "title": "Website",
        "url": "https://example.com",
        "position": 1
      }
    ]
  }
}
```

Render public links as:

```tsx
<a href={`${API_BASE_URL}/l/${link.id}`}>{link.title}</a>
```

### List Links

```http
GET /links
```

Protected.

Success:

```json
{
  "message": "OK",
  "data": {
    "links": [
      {
        "id": 1,
        "title": "Website",
        "url": "https://example.com",
        "position": 1,
        "is_active": true
      }
    ]
  }
}
```

### Create Link

```http
POST /links
```

Protected.

Body:

```json
{
  "title": "Website",
  "url": "https://example.com",
  "position": 1,
  "is_active": true
}
```

`position` is optional. `is_active` defaults to true.

### Update Link

```http
PATCH /links/{link}
```

Protected.

Body can include any of:

```json
{
  "title": "Main Website",
  "url": "https://example.com",
  "position": 2,
  "is_active": false
}
```

### Delete Link

```http
DELETE /links/{link}
```

Protected.

Success:

```json
{
  "message": "Link deleted.",
  "data": []
}
```

### Reorder Links

```http
POST /links/reorder
```

Protected.

Body:

```json
{
  "links": [
    { "id": 2, "position": 1 },
    { "id": 1, "position": 2 }
  ]
}
```

Build drag-and-drop or up/down controls. After reorder, refresh links.

### Tracked Redirect

```http
GET /l/{link}
```

Public. Redirects to the real destination and records analytics. Do not call with `fetch`; use as a normal link href.

### Analytics Summary

```http
GET /analytics/summary
```

Protected.

Success:

```json
{
  "message": "OK",
  "data": {
    "total_clicks": 3,
    "unique_visitors": 2,
    "daily": [
      { "date": "2026-05-12", "clicks": 0 },
      { "date": "2026-05-25", "clicks": 2 }
    ],
    "links": [
      {
        "id": 1,
        "title": "Website",
        "url": "https://example.com",
        "clicks": 2
      }
    ],
    "recent_clicks": [
      {
        "id": 3,
        "link": {
          "id": 1,
          "title": "Website",
          "url": "https://example.com"
        },
        "referrer": "https://move2bio.test/ada",
        "country_code": "US",
        "clicked_at": "2026-05-25T20:00:00.000000Z"
      }
    ]
  }
}
```

Dashboard analytics should show:

- total clicks
- unique visitors
- 14-day line or bar chart
- top links by clicks
- recent clicks table

## Suggested Component Structure

```text
src/
  api/
    client.ts
    auth.ts
    profile.ts
    links.ts
    analytics.ts
  auth/
    AuthProvider.tsx
    ProtectedRoute.tsx
  components/
    Button.tsx
    Input.tsx
    Toggle.tsx
    EmptyState.tsx
    ErrorMessage.tsx
    StatCard.tsx
  pages/
    HomePage.tsx
    LoginPage.tsx
    RegisterPage.tsx
    ForgotPasswordPage.tsx
    ResetPasswordPage.tsx
    DashboardPage.tsx
    ProfileSettingsPage.tsx
    LinksPage.tsx
    AnalyticsPage.tsx
    PublicProfilePage.tsx
```

## Dashboard Layout

Build a responsive app shell:

- left sidebar on desktop
- bottom nav or top tabs on mobile
- profile preview panel
- links manager with add/edit/delete/toggle/reorder
- analytics panel with chart and top links

Do not hide core controls behind placeholder UI. The user must be able to fully manage their profile and links.

## Public Profile Design

The public profile page should:

- load by slug from `/:slug`
- call `GET /p/{slug}`
- show avatar, display name, bio, and active links
- render buttons for links using tracked redirect hrefs
- handle `404` with a polished not found screen
- be mobile-first and visually shareable

## Error Handling

On `422`:

- show `message` globally
- map `errors[field][0]` under each input

On `401`:

- clear auth token
- redirect to login

On `403`:

- show "You do not have access to this resource."

On `404`:

- show a not found state

On `501` from social auth:

- show "Social login is not available yet."

## Quality Bar

Before finishing:

1. Register a new account.
2. Login with the tenant slug.
3. Edit profile.
4. Create at least two links.
5. Toggle one link inactive.
6. Reorder links.
7. Open public profile.
8. Click an active link and confirm redirect.
9. Return to dashboard and confirm analytics changed.
10. Test logout and protected route redirects.
