// GraphQL layer of the API Gateway
// the client can use GraphQL to query exactly the fields they need
// the resolvers call the microservices via gRPC (same as REST routes do)

import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { itemClient, activityClient, call } from '../grpc/clients';
import { requireAuth } from '../middleware/auth';

// ── schema ────────────────────────────────────────────────────────────────────
const typeDefs = `#graphql
  type Item {
    id:         String
    posted_by:  String
    type:       String
    name:       String
    location:   String
    contact:    String
    status:     String
    claimed_by: String
    created_at: String
  }

  type Activity {
    id:         String
    event_type: String
    item_name:  String
    item_type:  String
    location:   String
    user_id:    String
    created_at: String
  }

  type Stats {
    total_posted:  Int
    total_claimed: Int
    lost_count:    Int
    found_count:   Int
  }

  type Query {
    # get all items, optionally filtered by type (lost/found)
    items(type: String): [Item]

    # get recent activity feed (what's been posted/claimed lately)
    recentActivity(limit: Int): [Activity]

    # get board statistics
    stats: Stats
  }

  type Mutation {
    # claim an item - requires auth token in context
    claimItem(itemId: String!): String
  }
`;

// ── resolvers ─────────────────────────────────────────────────────────────────
const resolvers = {
  Query: {
    // GET items - anyone can call this
    items: async (_: any, args: { type?: string }) => {
      const res = await call(itemClient, 'ListItems', { type: args.type || '' });
      return res.ok ? res.items : [];
    },

    // GET recent activity feed from activity-service
    recentActivity: async (_: any, args: { limit?: number }) => {
      const res = await call(activityClient, 'GetRecentActivity', { limit: args.limit || 10 });
      return res.ok ? res.activities : [];
    },

    // GET stats from activity-service
    stats: async () => {
      const res = await call(activityClient, 'GetStats', {});
      return res.ok ? res : { total_posted: 0, total_claimed: 0, lost_count: 0, found_count: 0 };
    },
  },

  Mutation: {
    // claim an item - user_id comes from context (set by auth middleware)
    claimItem: async (_: any, args: { itemId: string }, context: { userId?: string }) => {
      if (!context.userId) {
        throw new Error('you must be logged in to claim an item');
      }
      const res = await call(itemClient, 'ClaimItem', {
        item_id:    args.itemId,
        claimed_by: context.userId,
      });
      return res.ok ? res.message : res.message;
    },
  },
};

// ── setup function ────────────────────────────────────────────────────────────
export async function setupGraphQL(app: any) {
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();

  // mount GraphQL at /graphql
  // context function extracts userId from Authorization header if present
  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        // try to get user from token (optional - some queries don't need auth)
        const header = req.headers.authorization;
        if (!header) return {};

        try {
          const { userClient: uc, call: c } = await import('../grpc/clients');
          const token = header.replace('Bearer ', '');
          const result = await c(uc, 'ValidateToken', { token });
          if (result.ok) {
            return { userId: result.user_id, userName: result.name };
          }
        } catch {
          // token invalid, just continue without userId
        }
        return {};
      },
    })
  );

  console.log('GraphQL endpoint ready at /graphql');
}
