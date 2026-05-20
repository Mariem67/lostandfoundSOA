import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import fs from 'fs';
import { getDb } from './db';
import { startConsumer } from './consumer';
import { getRecentActivity, getStatsHandler } from './grpc/handlers';

function findProto(name: string) {
  const places = [
    path.join(__dirname, '../shared/proto', name),
    path.join(__dirname, '../../../shared/proto', name),
  ];
  for (const p of places) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('proto not found: ' + name);
}

const packageDef = protoLoader.loadSync(findProto('activity.proto'), {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDef) as any;
const server = new grpc.Server();

server.addService(proto.activity.ActivityService.service, {
  GetRecentActivity: getRecentActivity,
  GetStats:          getStatsHandler,
});

async function main() {
  // init RxDB first
  await getDb();

  // start kafka consumer (reads item.posted and item.claimed events)
  await startConsumer();

  // start gRPC server
  server.bindAsync('0.0.0.0:50053', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('failed to start activity-service:', err);
      process.exit(1);
    }
    console.log('activity-service running on port', port);
    console.log('database: RxDB (NoSQL, in-memory)');
  });
}

main().catch(console.error);
