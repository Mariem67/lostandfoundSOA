import { Kafka } from 'kafkajs';
import { v4 as uuid } from 'uuid';
import { insertActivity } from './db';

const kafka = new Kafka({
  clientId: 'activity-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  retry: { retries: 20, initialRetryTime: 3000 },
});

const consumer = kafka.consumer({ groupId: 'activity-group' });

export async function startConsumer() {
  let tries = 0;
  while (tries < 20) {
    try {
      await consumer.connect();
      break;
    } catch (e: any) {
      tries++;
      console.log(`activity-service: waiting for kafka... attempt ${tries}`);
      await new Promise(r => setTimeout(r, 4000));
    }
  }

  // subscribe to the same topics the item-service publishes
  await consumer.subscribe({
    topics: ['item.posted', 'item.claimed'],
    fromBeginning: false,
  });

  console.log('activity-service: kafka consumer ready');

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const data = JSON.parse(message.value?.toString() || '{}');

      if (topic === 'item.posted') {
        await insertActivity({
          id:         uuid(),
          event_type: 'item_posted',
          item_name:  data.name     || '',
          item_type:  data.type     || '',
          location:   data.location || '',
          user_id:    data.postedBy || '',
          created_at: new Date().toISOString(),
        });
        console.log('activity logged: item posted -', data.name);
      }

      if (topic === 'item.claimed') {
        await insertActivity({
          id:         uuid(),
          event_type: 'item_claimed',
          item_name:  data.itemName || '',
          item_type:  '',
          location:   '',
          user_id:    data.claimedBy || '',
          created_at: new Date().toISOString(),
        });
        console.log('activity logged: item claimed -', data.itemName);
      }
    },
  });
}
