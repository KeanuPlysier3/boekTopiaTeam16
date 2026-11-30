import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp({ credential: applicationDefault() }); // reads the key from .env
const status = getFirestore().doc('queue/status');

// tells the phones in the queue that a round ended
export const signalRoundEnded = async () => {
  try {
    await status.set({ roundsEnded: FieldValue.increment(1) }, { merge: true });
    console.log('queue signal sent');
  } catch (error) {
    console.error('queue signal failed:', error.message); // the game just continues
  }
};