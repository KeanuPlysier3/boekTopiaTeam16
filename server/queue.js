import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp({ credential: applicationDefault() }); //applicationDefault -> finds key through env file.
const status = getFirestore().doc('queue/status');//save file path of firestore document on server.

//increments the roundsEnded field.
export const signalRoundEnded = async () => {
  try {
    await status.set({ roundsEnded: FieldValue.increment(1) }, { merge: true });
    console.log('queue signal sent');
  } catch (error) {
    console.error('queue signal failed:', error.message); // the game just continues
  }
};