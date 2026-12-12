//IMPORTS
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

//GLOBALS
const app = initializeApp({ credential: applicationDefault() });
const db = getFirestore(app);
const status = db.doc('queue/status');
let previousTicket = Promise.resolve(); // tickets are handed out one at a time

//GROUP: TICKETS

//GIVE
const giveTicket = (request) => db.runTransaction(async (t) => { // all reads and writes succeed or fail together
  const ticket = db.doc(`tickets/${request.id}`);
  const [queueSnap, ticketSnap, requestSnap] = await t.getAll(status, ticket, request.ref);

  if (requestSnap.exists) {
    const { lastNumber, nowServing } = queueSnap.data();
    if (!ticketSnap.exists || ticketSnap.data().number < nowServing) { // can queue again after their turn
      t.set(ticket, { number: lastNumber + 1, createdAt: FieldValue.serverTimestamp() });
      t.update(status, { lastNumber: lastNumber + 1 });
    }
    t.delete(request.ref);
  }
});

//ORDER
const handleInOrder = async (request, previous) => {
  await previous; // wait for the previous ticket
  try {
    await giveTicket(request);
  } catch (error) {
    console.error('ticket failed:', error.message);
    await request.ref.delete().catch(() => { });
  }
};

//REQUESTS
export const watchRequests = () => {
  db.collection('requests').orderBy('createdAt').onSnapshot(
    (snapshot) => snapshot.docChanges()
      .filter(change => change.type === 'added')
      .forEach(({ doc }) => {
        previousTicket = handleInOrder(doc, previousTicket);
      }),
    (err) => console.error('queue stopped:', err.message),
  );
};

//GROUP: ROUND

//ENDED
export const signalRoundEnded = async (roundNumber) => {
  try {
    await db.runTransaction(async (transaction) => {
      const queueSnap = await transaction.get(status);
      const { nowServing, lastNumber } = queueSnap.data();

      const calledGroupPlayed = roundNumber === nowServing && nowServing <= lastNumber;

      transaction.update(status, {
        roundsEnded: FieldValue.increment(1),
        nowServing: calledGroupPlayed ? nowServing + 1 : nowServing,
      });
    });
    console.log('queue signal sent');
  } catch (error) {
    console.error('queue signal failed:', error.message); // the game just continues
  }
};

//SKIP
export const skipNumber = async (number) => {
  try {
    await db.runTransaction(async (transaction) => {
      const queueSnap = await transaction.get(status);
      const { nowServing } = queueSnap.data();
      if (nowServing === number) transaction.update(status, { nowServing: nowServing + 1 }); // still their turn
    });
  } catch (error) {
    console.error('skip failed:', error.message);
  }
};

//DEADLINE
export const setSkipAt = async (skipAt) => {
  try {
    await status.update({ skipAt }); // ms since 1970, or null
  } catch (error) {
    console.error('skipAt failed:', error.message);
  }
};

//GROUP: STATUS

//WATCH
export const watchStatus = (onChange) => {
  status.onSnapshot(
    (queueSnap) => {
      const { nowServing, lastNumber } = queueSnap.data() ?? {};
      onChange({ nowServing, lastNumber });
    },
    (error) => console.error('queue status stopped:', error.message),
  );
};

//PASSWORD
export const setPassword = async (password) => {
  try {
    await status.update({ password: password });
  } catch (error) {
    console.error('set password failed:', error.message);
  }
};
