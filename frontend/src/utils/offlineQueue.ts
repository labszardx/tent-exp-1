import AsyncStorage from '@react-native-async-storage/async-storage';
import { log } from './logger';

const QUEUE_KEY = '@tent/offline_queue';

export interface QueuedMutation {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload: any;
  timestamp: number;
  label?: string;
}

export async function enqueue(m: Omit<QueuedMutation, 'id' | 'timestamp'>) {
  const q = await getQueue();
  const item: QueuedMutation = { ...m, id: `${Date.now()}-${Math.random()}`, timestamp: Date.now() };
  q.push(item);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  return item;
}

export async function getQueue(): Promise<QueuedMutation[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    log.error('queue parse', e);
    return [];
  }
}

export async function removeFromQueue(id: string) {
  const q = await getQueue();
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(q.filter((x) => x.id !== id)));
}

export async function clearQueue() {
  await AsyncStorage.removeItem(QUEUE_KEY);
}
