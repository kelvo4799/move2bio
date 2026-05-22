# Move2Bio API Documentation

Last updated: 2026-05-25

## Overview

Move2Bio is a multi-tenant link-in-bio API built with Laravel, Sanctum token authentication, modular backend domains, cached public profiles, tracked link redirects, and Socialite-ready OAuth routes.

Base API path:

```text
/api/v1
```

Local API base URL example:

```text
http://localhost:8000/api/v1
```

## Authentication

Protected endpoints require a Sanctum bearer token:

```http
Authorization: Bearer {token}
Accept: application/json
Content-Type: application/json
```

The API is tenant-aware. Most auth operations identify the workspace by `organization_slug`. Register creates a tenant and returns its slug.

## Response Envelope

Successful JSON responses use this shape:

```json
{
  "message": "OK",
  "data": {}
}
```

Validation errors use Laravel's default JSON shape:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email field is required."]
  }
}
```

Common status codes:

| Status | Meaning |
| --- | --- |
| `200` | Successful request |
| `201` | Resource created |
| `302` | Redirect to external link or OAuth provider |
| `401` | Missing or invalid bearer token |
| `403` | Resource belongs to another tenant |
| `404` | Resource not found or unsupported provider |
| `422` | Validation failed |
| `501` | Socialite package not installed |

## Data Shapes

### User

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "tenant": {
    "id": 1,
    "name": "Acme Studio",
    "slug": "acme-studio"
  }
}
```

### Auth Payload

```json
{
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
```

### Profile

```json
{
  "id": 1,
  "slug": "ada-studio",
  "display_name": "Ada Studio",
  "bio": "Links worth your time.",
  "avatar_url": "https://example.com/avatar.png",
  "is_active": true
}
```

### Link

```json
{
  "id": 1,
  "title": "Website",
  "url": "https://example.com",
  "position": 1,
  "is_active": true
}
```

### Subscription

```json
{
  "id": 1,
  "plan_key": "pro",
  "gateway": "paystack",
  "status": "active",
  "starts_at": "2026-05-25T20:00:00.000000Z",
  "ends_at": null,
  "renews_at": "2026-06-25T20:00:00.000000Z"
}
```

### Payment

```json
{
  "id": 1,
  "reference": "m2b_paystack_example",
  "gateway": "paystack",
  "status": "pending",
  "amount": 1500,
  "currency": "USD",
  "checkout_url": "https://checkout.paystack.test/pay",
  "paid_at": null,
  "subscription_id": null
}
```

## Auth Endpoints

### Register

Creates a tenant, creates the first user, queues a welcome email, and returns a token.

```http
POST /api/v1/auth/register
```

Authentication: none

Request body:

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

Validation:

| Field | Rules |
| --- | --- |
| `organization_name` | required, string, max 255 |
| `name` | required, string, max 255 |
| `email` | required, string, lowercase, email, max 255 |
| `password` | required, confirmed, Laravel default password rules |
| `device_name` | nullable, string, max 255 |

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

Validation error `422`.

### Login

Authenticates a user inside a tenant and returns a token.

```http
POST /api/v1/auth/login
```

Authentication: none

Request body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com",
  "password": "password",
  "device_name": "web"
}
```

Validation:

| Field | Rules |
| --- | --- |
| `organization_slug` | required, string, exists in tenants.slug |
| `email` | required, string, lowercase, email |
| `password` | required, string |
| `device_name` | nullable, string, max 255 |

Success `200`:

```json
{
  "message": "Authenticated.",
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

Invalid credentials `422`:

```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

### Forgot Password

Creates a tenant-scoped password reset token and sends a reset email when the email exists. The response is the same even when the email does not exist.

```http
POST /api/v1/auth/forgot-password
```

Authentication: none

Request body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com"
}
```

Validation:

| Field | Rules |
| --- | --- |
| `organization_slug` | required, string, exists in tenants.slug |
| `email` | required, string, lowercase, email |

Success `200`:

```json
{
  "message": "Password reset link sent.",
  "data": []
}
```

### Reset Password

Resets a password using a tenant-scoped reset token and revokes all existing tokens for that user.

```http
POST /api/v1/auth/reset-password
```

Authentication: none

Request body:

```json
{
  "organization_slug": "acme-studio",
  "email": "ada@example.com",
  "token": "reset-token-from-email",
  "password": "new-password",
  "password_confirmation": "new-password"
}
```

Validation:

| Field | Rules |
| --- | --- |
| `organization_slug` | required, string, exists in tenants.slug |
| `email` | required, string, lowercase, email |
| `token` | required, string |
| `password` | required, confirmed, Laravel default password rules |

Success `200`:

```json
{
  "message": "Password reset.",
  "data": []
}
```

Invalid token `422`:

```json
{
  "message": "The password reset token is invalid.",
  "errors": {
    "token": ["The password reset token is invalid."]
  }
}
```

### Current User

```http
GET /api/v1/auth/me
```

Authentication: bearer token required

Success `200`:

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

### Change Password

Changes the authenticated user's password and revokes all tokens.

```http
PUT /api/v1/auth/password
```

Authentication: bearer token required

Request body:

```json
{
  "current_password": "old-password",
  "password": "new-password",
  "password_confirmation": "new-password"
}
```

Validation:

| Field | Rules |
| --- | --- |
| `current_password` | required, string |
| `password` | required, confirmed, Laravel default password rules |

Success `200`:

```json
{
  "message": "Password updated.",
  "data": []
}
```

Invalid current password `422`:

```json
{
  "message": "The current password is incorrect.",
  "errors": {
    "current_password": ["The current password is incorrect."]
  }
}
```

### Logout Current Token

```http
POST /api/v1/auth/logout
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "Logged out.",
  "data": []
}
```

### Logout All Devices

```http
POST /api/v1/auth/logout-all
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "Logged out from all devices.",
  "data": []
}
```

## Social Auth Endpoints

Supported providers:

```text
github
google
```

Socialite configuration lives in `config/services.php`. The project declares `laravel/socialite` in `composer.json`, but the package must be installed before these routes work.

If Socialite is not installed, these endpoints return `501`.

### Social Redirect

Redirects to the OAuth provider.

```http
GET /api/v1/auth/social/{provider}/redirect?organization_slug=acme-studio
```

Authentication: none

Validation:

| Query | Rules |
| --- | --- |
| `organization_slug` | required, string, exists in tenants.slug |

Success `302`: redirect to provider authorization URL.

Unsupported provider `404`.

### Social Callback

Handles provider callback and returns a Sanctum token.

```http
GET /api/v1/auth/social/{provider}/callback?organization_slug=acme-studio&code=...
```

Authentication: none

Success `200`:

```json
{
  "message": "Authenticated.",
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
      },
      "social_account": {
        "provider": "github",
        "email": "ada@example.com"
      }
    }
  }
}
```

Missing provider email `422`.

## Profile Endpoints

### Get Authenticated Profile

Returns the authenticated tenant profile. If no profile exists, the API creates one using the tenant slug and name.

```http
GET /api/v1/profile
```

Authentication: bearer token required

Success `200`:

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

### Update Authenticated Profile

```http
PUT /api/v1/profile
```

Authentication: bearer token required

Request body:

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

| Field | Rules |
| --- | --- |
| `slug` | required, string, alpha_dash, min 3, max 50, unique in profiles.slug except current profile |
| `display_name` | required, string, max 80 |
| `bio` | nullable, string, max 240 |
| `avatar_url` | nullable, url, max 2048 |
| `is_active` | sometimes, boolean |

Success `200`:

```json
{
  "message": "Profile updated.",
  "data": {
    "profile": {
      "id": 1,
      "slug": "ada-studio",
      "display_name": "Ada Studio",
      "bio": "Links worth your time.",
      "avatar_url": "https://example.com/avatar.png",
      "is_active": true
    }
  }
}
```

## Public Profile Endpoint

Public profile responses are cached for 10 minutes and invalidated when a profile or link changes.

### Get Public Profile

```http
GET /api/v1/p/{slug}
```

Authentication: none

Only active profiles and active links are returned. Links are sorted by `position`, then `id`.

Success `200`:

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

Not found or inactive profile `404`.

Frontend note: public pages should send users through tracked links using `/api/v1/l/{link.id}`, not directly to `link.url`, if analytics are desired.

## Link Endpoints

All link endpoints create or use the authenticated tenant profile. A user can only access links that belong to their tenant profile.

### List Links

```http
GET /api/v1/links
```

Authentication: bearer token required

Success `200`:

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
POST /api/v1/links
```

Authentication: bearer token required

Request body:

```json
{
  "title": "Website",
  "url": "https://example.com",
  "position": 1,
  "is_active": true
}
```

Validation:

| Field | Rules |
| --- | --- |
| `title` | required, string, max 80 |
| `url` | required, url, max 2048 |
| `position` | nullable, integer, min 0 |
| `is_active` | sometimes, boolean |

If `position` is omitted, the API sets the next available position. If `is_active` is omitted, it defaults to `true`.

Success `201`:

```json
{
  "message": "Link created.",
  "data": {
    "link": {
      "id": 1,
      "title": "Website",
      "url": "https://example.com",
      "position": 1,
      "is_active": true
    }
  }
}
```

### Update Link

```http
PATCH /api/v1/links/{link}
```

Authentication: bearer token required

Request body, all fields optional but validated when present:

```json
{
  "title": "Main Website",
  "url": "https://example.com",
  "position": 2,
  "is_active": false
}
```

Validation:

| Field | Rules |
| --- | --- |
| `title` | sometimes, required, string, max 80 |
| `url` | sometimes, required, url, max 2048 |
| `position` | sometimes, integer, min 0 |
| `is_active` | sometimes, boolean |

Success `200`:

```json
{
  "message": "Link updated.",
  "data": {
    "link": {
      "id": 1,
      "title": "Main Website",
      "url": "https://example.com",
      "position": 2,
      "is_active": false
    }
  }
}
```

Another tenant's link `403`.

### Delete Link

```http
DELETE /api/v1/links/{link}
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "Link deleted.",
  "data": []
}
```

Another tenant's link `403`.

### Reorder Links

```http
POST /api/v1/links/reorder
```

Authentication: bearer token required

Request body:

```json
{
  "links": [
    {
      "id": 2,
      "position": 1
    },
    {
      "id": 1,
      "position": 2
    }
  ]
}
```

Validation:

| Field | Rules |
| --- | --- |
| `links` | required, array, min 1 |
| `links.*.id` | required, integer |
| `links.*.position` | required, integer, min 0 |

Success `200`:

```json
{
  "message": "Links reordered.",
  "data": []
}
```

If any link does not belong to the authenticated tenant profile, response is `403`.

## Analytics Endpoints

### Tracked Link Redirect

Records a click and redirects to the real link URL.

```http
GET /api/v1/l/{link}
```

Authentication: none

Tracked fields:

| Field | Source |
| --- | --- |
| `profile_id` | link profile |
| `link_id` | route model |
| `ip_hash` | HMAC SHA-256 of request IP using app key |
| `referrer` | `Referer` header |
| `user_agent` | `User-Agent` header |
| `country_code` | `CF-IPCountry` header when present |
| `clicked_at` | server time |

Success `302`: redirects away to the link URL.

Inactive link or inactive profile `404`.

### Analytics Summary

```http
GET /api/v1/analytics/summary
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "OK",
  "data": {
    "total_clicks": 3,
    "unique_visitors": 2,
    "daily": [
      {
        "date": "2026-05-12",
        "clicks": 0
      },
      {
        "date": "2026-05-25",
        "clicks": 2
      }
    ],
    "links": [
      {
        "id": 1,
        "title": "Website",
        "url": "https://example.com",
        "clicks": 2
      },
      {
        "id": 2,
        "title": "Shop",
        "url": "https://example.com/shop",
        "clicks": 1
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

Notes:

- `daily` always contains 14 entries: today and the previous 13 days.
- `links` is sorted by click count descending, then link position ascending.
- `recent_clicks` returns up to 10 most recent clicks.
- Results are scoped to the authenticated user's tenant profile.

## Subscription Endpoints

Subscription endpoints are tenant-scoped and require a bearer token. Plans are configured in `config/subscriptions.php`.

Supported gateways:

```text
paystack
crypto
```

### List Subscription Plans

```http
GET /api/v1/subscription/plans
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "OK",
  "data": {
    "plans": [
      {
        "key": "starter",
        "name": "Starter",
        "description": "For creators starting their bio hub.",
        "amount": 500,
        "currency": "USD",
        "interval": "month",
        "features": [
          "Unlimited profile links",
          "Basic click analytics",
          "Profile customization"
        ]
      },
      {
        "key": "pro",
        "name": "Pro",
        "description": "For creators and teams growing an audience.",
        "amount": 1500,
        "currency": "USD",
        "interval": "month",
        "features": [
          "Everything in Starter",
          "Advanced analytics",
          "Priority themes",
          "Verified badge support"
        ]
      }
    ],
    "gateways": ["paystack", "crypto"]
  }
}
```

### Get Current Subscription

```http
GET /api/v1/subscription
```

Authentication: bearer token required

Success `200` with an active subscription:

```json
{
  "message": "OK",
  "data": {
    "subscription": {
      "id": 1,
      "plan_key": "pro",
      "gateway": "paystack",
      "status": "active",
      "starts_at": "2026-05-25T20:00:00.000000Z",
      "ends_at": null,
      "renews_at": "2026-06-25T20:00:00.000000Z"
    }
  }
}
```

Success `200` with no subscription:

```json
{
  "message": "OK",
  "data": {
    "subscription": null
  }
}
```

### Create Subscription Checkout

Creates a pending payment and returns the hosted checkout URL for the selected gateway.

```http
POST /api/v1/subscription/checkout
```

Authentication: bearer token required

Request body:

```json
{
  "plan": "pro",
  "gateway": "paystack"
}
```

Validation:

| Field | Rules |
| --- | --- |
| `plan` | required, string, configured subscription plan key |
| `gateway` | required, string, one of `paystack`, `crypto` |

Success `201`:

```json
{
  "message": "Checkout created.",
  "data": {
    "payment": {
      "id": 1,
      "reference": "m2b_paystack_example",
      "gateway": "paystack",
      "status": "pending",
      "amount": 1500,
      "currency": "USD",
      "checkout_url": "https://checkout.paystack.test/pay"
    }
  }
}
```

Validation error `422`.

### Verify Payment

Verifies the payment with the gateway. If the gateway reports the payment as paid, the API activates or updates the tenant subscription.

```http
POST /api/v1/payments/{payment}/verify
```

Authentication: bearer token required

Success `200`:

```json
{
  "message": "Payment verified.",
  "data": {
    "payment": {
      "id": 1,
      "reference": "m2b_paystack_example",
      "gateway": "paystack",
      "status": "paid",
      "amount": 1500,
      "currency": "USD",
      "paid_at": "2026-05-25T20:00:00.000000Z",
      "subscription_id": 1
    }
  }
}
```

Another tenant's payment `403`.

## Non-API Routes

### Root

```http
GET /
```

Success `200`:

```json
{
  "message": "Welcome to Move2bio API!"
}
```

### Health

```http
GET /up
```

Laravel health route.

## Database Tables Relevant To The Frontend

### tenants

| Column | Notes |
| --- | --- |
| `id` | primary key |
| `name` | workspace name |
| `slug` | unique organization slug |

### users

| Column | Notes |
| --- | --- |
| `id` | primary key |
| `tenant_id` | tenant foreign key |
| `name` | user name |
| `email` | unique per tenant |
| `password` | hashed |

### profiles

| Column | Notes |
| --- | --- |
| `tenant_id` | unique tenant profile |
| `slug` | unique public profile slug |
| `display_name` | public display name |
| `bio` | optional |
| `avatar_url` | optional |
| `is_active` | controls public visibility |

### links

| Column | Notes |
| --- | --- |
| `profile_id` | owner profile |
| `title` | button label |
| `url` | destination URL |
| `position` | sort order |
| `is_active` | public visibility |

### link_clicks

| Column | Notes |
| --- | --- |
| `profile_id` | owner profile |
| `link_id` | clicked link |
| `ip_hash` | anonymized visitor hash |
| `referrer` | optional |
| `user_agent` | optional |
| `country_code` | optional |
| `clicked_at` | click timestamp |

### subscriptions

| Column | Notes |
| --- | --- |
| `tenant_id` | owner tenant |
| `plan_key` | configured subscription plan |
| `gateway` | payment gateway used for activation |
| `status` | subscription status, such as `active` |
| `starts_at` | activation timestamp |
| `ends_at` | optional end timestamp |
| `renews_at` | next renewal timestamp |

### payments

| Column | Notes |
| --- | --- |
| `tenant_id` | owner tenant |
| `user_id` | user who created checkout |
| `subscription_id` | activated subscription, nullable until paid |
| `plan_key` | configured subscription plan |
| `gateway` | payment gateway |
| `reference` | unique internal payment reference |
| `external_id` | gateway transaction or charge id |
| `amount` | plan amount in the configured currency unit |
| `currency` | ISO currency code |
| `status` | payment status |
| `checkout_url` | hosted checkout URL |
| `metadata` | gateway and plan payloads |
| `paid_at` | payment completion timestamp |

## Frontend Integration Checklist

1. Store `token`, `user`, and `tenant.slug` after register/login/social callback.
2. Attach `Authorization: Bearer {token}` to protected API calls.
3. On `401`, clear auth state and redirect to login.
4. On `422`, render field-level errors from `errors`.
5. Public profile pages must use `GET /api/v1/p/{slug}`.
6. Public link buttons should point to `GET /api/v1/l/{link.id}` to record analytics.
7. Dashboard should load profile, links, and analytics in parallel after auth.
8. Reorder links by sending all changed `{id, position}` pairs to `POST /api/v1/links/reorder`.
9. After password change or reset, assume all tokens are revoked and require login again.
10. Social auth requires `laravel/socialite` to be installed and provider credentials to be configured.
11. Load plans from `GET /api/v1/subscription/plans` before showing subscription checkout options.
12. After a hosted checkout returns, call `POST /api/v1/payments/{payment}/verify` before refreshing `GET /api/v1/subscription`.
