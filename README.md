# Campus Lost & Found — Microservices Project

**Course:** SoA et Microservices — Dr. Salah Gontara — A.U. 2025-26

---

## Architecture Diagram

```
┌─────────────┐     REST / GraphQL      ┌──────────────────┐
│   Client    │ ──────────────────────► │   API Gateway    │
│  (React)    │ ◄────────────────────── │   port: 4000     │
└─────────────┘     HTTP/1.1 · JSON     └────────┬─────────┘
                                                 │
                          ┌──────────────────────┼──────────────────────┐
                          │ gRPC HTTP/2·Protobuf  │                      │
                          ▼                       ▼                      ▼
               ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
               │  user-service    │  │  item-service    │  │ activity-service │
               │  port: 50051     │  │  port: 50052     │  │  port: 50053     │
               │                  │  │                  │  │                  │
               │  Register/Login  │  │  Post/List/Claim │  │  Activity feed   │
               │  ValidateToken   │  │  Delete items    │  │  Stats           │
               │                  │  │                  │  │                  │
               │  SQLite (SQL)    │  │  SQLite (SQL)    │  │  RxDB (NoSQL)    │
               └──────────────────┘  └────────┬─────────┘  └────────▲─────────┘
                                              │ Kafka                │ Kafka
                                              │ producer             │ consumer
                                              ▼                      │
                                    ┌──────────────────┐            │
                                    │  Kafka Broker    │ ───────────┘
                                    │  port: 9092      │
                                    │                  │
                                    │  item.posted     │  ◄── notification-service
                                    │  item.claimed    │      (also consumer)
                                    └──────────────────┘
```

---

## Installation & Running

**Requirements:** Docker + Docker Compose only.

```bash
# clone the repo
git clone <repo-url>
cd lost-and-found

# start everything
docker-compose up --build

# the app is available at:
# Frontend:  http://localhost:3000
# Gateway:   http://localhost:4000
# GraphQL:   http://localhost:4000/graphql
```

First build takes ~3-5 minutes (downloading images, installing npm packages).

To stop:
```bash
docker-compose down
```

To reset all data:
```bash
docker-compose down -v
```

---

## Project Description

Campus Lost & Found is a web application where students can:
- Post lost or found items on a shared board
- Claim items they recognize
- See a live activity feed of recent posts and claims
- View board statistics

The application is built with a microservices architecture using Node.js, TypeScript, gRPC, Kafka, REST, GraphQL, SQLite, RxDB, and Docker.

---

## Microservices

### Microservice 1 — user-service (port 50051)
**Responsibility:** user registration, login, JWT token issuance and validation

**Database:** SQLite (`users.db`) — SQL

**gRPC methods:**
| Method | Description |
|---|---|
| `Register` | create a new user account |
| `Login` | authenticate and return a JWT |
| `ValidateToken` | verify a JWT and return user info |

**Kafka:** does not produce or consume (auth is synchronous by nature)

---

### Microservice 2 — item-service (port 50052)
**Responsibility:** posting, listing, claiming, and deleting lost/found items

**Database:** SQLite (`items.db`) — SQL

**gRPC methods:**
| Method | Description |
|---|---|
| `PostItem` | post a new lost or found item |
| `ListItems` | list all items, optionally filtered by type |
| `ClaimItem` | mark an item as claimed |
| `DeleteItem` | delete your own post |

**Kafka:** **producer** — publishes to `item.posted` and `item.claimed`

---

### Microservice 3 — activity-service (port 50053)
**Responsibility:** logs all events from Kafka, provides activity feed and stats

**Database:** RxDB (`activitydb`) — **NoSQL** (in-memory reactive database)

**gRPC methods:**
| Method | Description |
|---|---|
| `GetRecentActivity` | return the latest N activity events |
| `GetStats` | return board statistics (total posted, claimed, lost, found counts) |

**Kafka:** **consumer** — subscribes to `item.posted` and `item.claimed`

---

### Notification-service (no port)
**Responsibility:** also consumes Kafka events and simulates sending notifications (console logs)

**Kafka:** **consumer** — subscribes to `item.posted` and `item.claimed`

---

## REST Endpoints

All REST endpoints go through the API Gateway at `http://localhost:4000`.

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create a new account |
| POST | `/api/auth/login` | No | Login and get JWT token |

**Register example:**
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@uni.edu","password":"password123"}'
```

**Login example:**
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@uni.edu","password":"password123"}'
```

### Items
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/items` | No | List all items |
| GET | `/api/items?type=lost` | No | List only lost items |
| GET | `/api/items?type=found` | No | List only found items |
| POST | `/api/items` | Yes | Post a new item |
| POST | `/api/items/:id/claim` | Yes | Claim an item |
| DELETE | `/api/items/:id` | Yes | Delete your own post |

**Post item example:**
```bash
curl -X POST http://localhost:4000/api/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"type":"lost","name":"blue backpack","location":"Library 2nd floor","contact":"0612345678"}'
```

### Activity
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/activity` | No | Get recent activity feed |
| GET | `/api/activity/stats` | No | Get board statistics |

---

## GraphQL Schema

GraphQL is available at `http://localhost:4000/graphql`

You can open this URL in a browser to access the GraphQL playground (Apollo Sandbox).

### Types
```graphql
type Item {
  id, posted_by, type, name, location, contact, status, claimed_by, created_at
}

type Activity {
  id, event_type, item_name, item_type, location, user_id, created_at
}

type Stats {
  total_posted, total_claimed, lost_count, found_count
}
```

### Queries
```graphql
# get all items (or filter by type)
query {
  items(type: "lost") {
    id
    name
    location
    status
  }
}

# get recent activity feed
query {
  recentActivity(limit: 5) {
    event_type
    item_name
    created_at
  }
}

# get board stats
query {
  stats {
    total_posted
    total_claimed
    lost_count
    found_count
  }
}
```

### Mutations
```graphql
# claim an item (requires Authorization header)
mutation {
  claimItem(itemId: "some-uuid-here")
}
```

**Why GraphQL here?**
The activity feed and stats queries benefit from GraphQL because the client can ask for only the fields it needs. For example, the board page only needs `name` and `status`, while the stats page needs all fields — GraphQL lets each page request exactly what it needs in a single query.

---

## Kafka Topics

### Topic: `item.posted`
- **Producer:** item-service
- **Consumers:** activity-service, notification-service
- **Triggered when:** a user posts a new lost or found item
- **Message payload:**
```json
{
  "itemId": "uuid",
  "type": "lost",
  "name": "blue backpack",
  "location": "Library 2nd floor",
  "postedBy": "user-uuid"
}
```

### Topic: `item.claimed`
- **Producer:** item-service
- **Consumers:** activity-service, notification-service
- **Triggered when:** a user claims an item
- **Message payload:**
```json
{
  "itemId": "uuid",
  "itemName": "blue backpack",
  "postedBy": "user-uuid",
  "claimedBy": "user-uuid"
}
```

**Business scenario:** When a student finds a matching item and clicks "Claim This", the item-service saves the claim to SQLite, then publishes an `item.claimed` event. The activity-service logs it to RxDB (shows up in the activity feed). The notification-service simulates sending an email to the original poster saying "someone claimed your item".

---

## Databases

| Service | Database | Type | What it stores |
|---|---|---|---|
| user-service | SQLite (`users.db`) | SQL | user accounts (id, name, email, hashed password) |
| item-service | SQLite (`items.db`) | SQL | lost/found items (id, type, name, location, status…) |
| activity-service | RxDB (`activitydb`) | **NoSQL** | activity events (JSON documents) |

Each service has its own database. Services never access each other's databases directly — they communicate only through gRPC or Kafka.

---

## Proto Files

Located in `shared/proto/`:
- `user.proto` — UserService contract (Register, Login, ValidateToken)
- `item.proto` — ItemService contract (PostItem, ListItems, ClaimItem, DeleteItem)
- `activity.proto` — ActivityService contract (GetRecentActivity, GetStats)

---

## Project Structure

```
lost-and-found/
├── docker-compose.yml
├── shared/
│   └── proto/
│       ├── user.proto
│       ├── item.proto
│       └── activity.proto
├── gateway/
│   └── src/
│       ├── index.ts           ← Express + Apollo GraphQL server
│       ├── grpc/clients.ts    ← gRPC clients for all 3 services
│       ├── middleware/auth.ts ← JWT validation middleware
│       ├── routes/            ← REST routes (auth, items, activity)
│       └── graphql/schema.ts  ← GraphQL typeDefs + resolvers
├── services/
│   ├── user-service/          ← Register, Login, JWT — SQLite
│   ├── item-service/          ← Items CRUD + Kafka producer — SQLite
│   ├── activity-service/      ← Kafka consumer + stats — RxDB (NoSQL)
│   └── notification-service/  ← Kafka consumer, simulates emails
└── frontend/                  ← React app (Board, Stats, Post, Auth pages)
```
#   l o s t a n d f o u n d S O A  
 