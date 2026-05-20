import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import fs from 'fs';

function findProto(name: string) {
  // At runtime the gateway container only has what we COPY in gateway/Dockerfile.
  // Keep lookup paths flexible across TS->JS builds.
  const places = [
    // After build, __dirname usually points to gateway/dist/grpc
    path.join(__dirname, '../../shared/proto', name),
    // Before/after different transpile layouts
    path.join(__dirname, '../shared/proto', name),
    path.join(__dirname, '../../../shared/proto', name),
    // Also try absolute-like path relative to app root if present
    path.join(process.cwd(), 'shared/proto', name),
  ];

  for (const p of places) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('proto not found: ' + name);
}


const opts = { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true };

const userProto     = grpc.loadPackageDefinition(protoLoader.loadSync(findProto('user.proto'),     opts)) as any;
const itemProto     = grpc.loadPackageDefinition(protoLoader.loadSync(findProto('item.proto'),     opts)) as any;
const activityProto = grpc.loadPackageDefinition(protoLoader.loadSync(findProto('activity.proto'), opts)) as any;

const USER_ADDR     = process.env.USER_SERVICE_ADDR     || 'localhost:50051';
const ITEM_ADDR     = process.env.ITEM_SERVICE_ADDR     || 'localhost:50052';
const ACTIVITY_ADDR = process.env.ACTIVITY_SERVICE_ADDR || 'localhost:50053';

export const userClient     = new userProto.user.UserService(USER_ADDR,         grpc.credentials.createInsecure());
export const itemClient     = new itemProto.item.ItemService(ITEM_ADDR,         grpc.credentials.createInsecure());
export const activityClient = new activityProto.activity.ActivityService(ACTIVITY_ADDR, grpc.credentials.createInsecure());

// helper - wraps grpc callbacks into a promise so we can use async/await
export function call(client: any, method: string, payload: object): Promise<any> {
  return new Promise((resolve, reject) => {
    client[method](payload, (err: any, res: any) => {
      if (err) reject(err);
      else resolve(res);
    });
  });
}
