import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'item-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
});

const producer = kafka.producer();
let connected = false;

export async function connectKafka() {
  try {
    await producer.connect();
    connected = true;
    console.log('kafka producer connected');
  } catch (e: any) {
    console.warn('kafka not available, notifications wont work:', e.message);
  }
}

// send an event to a kafka topic
export async function sendEvent(topic: string, data: object) {
  if (!connected) return;
  try {
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(data) }],
    });
    console.log('event sent to', topic);
  } catch (e: any) {
    console.error('failed to send kafka event:', e.message);
  }
}
