# RALO Digital — Firestore Security Specification

## 1. Roles & Authentication
- **Public Visitor (Unauthenticated)**: May browse published catalog items (`products` where `published == true`), submit a new checkout order (`orders` create-only with `status == 'pending'`), and submit a technical repair request (`serviceRequests` create-only with `status == 'new'`). Cannot read other users' PII (`orders`, `serviceRequests`, `users`).
- **Signed-In Customer**: Same public capabilities plus reading their own `users/{uid}` profile, their own `orders` (`userId == request.auth.uid`), and their own `serviceRequests` (`userId == request.auth.uid`). Cannot escalate `role` to `'admin'`.
- **Administrator**: Verified Google Sign-In user whose `users/{uid}.role == 'admin'` or verified bootstrap admin email (`dandypau@gmail.com`). Full read/write access to `products` (including unpublished items), `orders` (status management), `serviceRequests` (repair tracking), and `users`.

## 2. Collection Access Matrix
| Collection | `get` / `list` | `create` | `update` | `delete` |
|---|---|---|---|---|
| `products/{productId}` | `resource.data.published == true \|\| isAdmin()` | `isAdmin() && isValidProduct()` | `isAdmin() && isValidProduct()` | `isAdmin()` |
| `orders/{orderId}` | `isAdmin() \|\| (isAuthenticated() && resource.data.userId == request.auth.uid)` | `isValidOrder() && ownershipMatchesAuthOrNull && status == 'pending' && createdAt == request.time` | `isAdmin()` | `isAdmin()` |
| `serviceRequests/{requestId}` | `isAdmin() \|\| (isAuthenticated() && resource.data.userId == request.auth.uid)` | `isValidServiceRequest() && ownershipMatchesAuthOrNull && status == 'new' && createdAt == request.time` | `isAdmin()` | `isAdmin()` |
| `users/{userId}` | `isOwner(userId) \|\| isAdmin()` | `isOwner(userId) && isValidUser() && (role == 'customer' \|\| isAdminEmail())` | `isAdmin() \|\| (isOwner(userId) && roleUnchanged)` | `isAdmin()` |

## 3. Data Validation & PII Protection
- Global default deny rule (`match /{document=**} { allow read, write: if false; }`).
- `orders` and `serviceRequests` never allow public `get` or `list` to prevent customer email, DNI, phone, and address leaks.
- All document writes verify exact allowed keys (`hasOnly`), required keys (`hasAll`), bounded string lengths, non-negative prices/totals, and server-side timestamp checks (`request.time`).
