import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import fs from 'fs';
import { register, login, validateToken } from './grpc/handlers';

// find the proto file (works in docker and locally)
function findProto(name: string) {
  const places = [
    path.join(__dirname, '../shared/proto', name),
    path.join(__dirname, '../../../shared/proto', name),
  ];
  for (const p of places) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('cant find ' + name);
}

const packageDef = protoLoader.loadSync(findProto('user.proto'), {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDef) as any;

const server = new grpc.Server();

server.addService(proto.user.UserService.service, {
  Register: register,
  Login: login,
  ValidateToken: validateToken,
});

const PORT = 50051;
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error('failed to start:', err);
    process.exit(1);
  }
  console.log(`user-service running on port ${port}`);
});
