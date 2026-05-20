import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import fs from 'fs';
import { connectKafka } from './kafka/producer';
import { postItem, listItems, claimItem, deleteItem } from './grpc/handlers';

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

const packageDef = protoLoader.loadSync(findProto('item.proto'), {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDef) as any;
const server = new grpc.Server();

server.addService(proto.item.ItemService.service, {
  PostItem:   postItem,
  ListItems:  listItems,
  ClaimItem:  claimItem,
  DeleteItem: deleteItem,
});

async function main() {
  await connectKafka();

  server.bindAsync('0.0.0.0:50052', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('failed to start item-service:', err);
      process.exit(1);
    }
    console.log('item-service running on port', port);
  });
}

main();
