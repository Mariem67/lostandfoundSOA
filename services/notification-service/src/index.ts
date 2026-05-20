// notification service
// listens to kafka events and prints notifications
// in a real app this would send emails or sms but for now we just log to console

import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  retry: { retries: 20, initialRetryTime: 3000 },
});

const consumer = kafka.consumer({ groupId: 'notifications-group' });

async function start() {
  console.log('notification service starting...');

  // keep retrying until kafka is ready
  // kafka takes a while to start so we need to wait
  let tries = 0;
  while (tries < 20) {
    try {
      await consumer.connect();
      break;
    } catch (e: any) {
      tries++;
      console.log(`waiting for kafka... attempt ${tries}`);
      await new Promise(r => setTimeout(r, 4000));
    }
  }

  await consumer.subscribe({
    topics: ['item.posted', 'item.claimed'],
    fromBeginning: false,
  });

  console.log('listening for events on: item.posted, item.claimed');

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const data = JSON.parse(message.value?.toString() || '{}');

      if (topic === 'item.posted') {
        console.log('---');
        console.log('NEW ITEM POSTED!');
        console.log(`  type: ${data.type}`);
        console.log(`  item: ${data.name}`);
        console.log(`  location: ${data.location}`);
        console.log(`  posted by user: ${data.postedBy}`);
        console.log('[simulated] would email all users: "new item posted on the board"');
      }

      if (topic === 'item.claimed') {
        console.log('---');
        console.log('ITEM WAS CLAIMED!');
        console.log(`  item: ${data.itemName}`);
        console.log(`  claimed by: ${data.claimedBy}`);
        console.log(`  original poster: ${data.postedBy}`);
        console.log('[simulated] would email poster: "someone claimed your item!"');
      }
    },
  });
}

start().catch(err => {
  console.error('notification service crashed:', err);
  process.exit(1);
});
