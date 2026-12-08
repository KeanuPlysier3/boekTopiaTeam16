import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';


const app = initializeApp({ credential: applicationDefault() });
const db = getFirestore(app);
const status = db.doc('queue/status');//(write down where the status is stored in firestore)

//HANDING OUT TICKETS
const giveTicket = (request) => db.runTransaction(async (t) => { //runTransaction => multiple reads and writes at once.(either all succeed or all fail(protects against wifi failure))
  const ticket = db.doc(`tickets/${request.id}`); //(write down where the ticket is stored in firestore)
  const [queueSnap, ticketSnap, requestSnap] = await t.getAll(status, ticket, request.ref);//looks up the status, ticket, and request documents in firestore and returns them as an array of snapshots

  if (requestSnap.exists) { // still open, so handle it
    const { lastNumber, nowServing } = queueSnap.data();
    if (!ticketSnap.exists || ticketSnap.data().number < nowServing) { //family can requeue after their turn is over
      t.set(ticket, { number: lastNumber + 1, createdAt: FieldValue.serverTimestamp() });
      t.update(status, { lastNumber: lastNumber + 1 });
    }
    t.delete(request.ref); //delete the request so requeueing is possible.

  }
});

//SET THIS PROMISE FOR THE FIRST REQUEST
let previousTicket = Promise.resolve(); // nothing to wait for yet


//HANDLES REQUESTS IN ORDER OF ARRIVAL
const handleInOrder = async (request, previous) => {
  await previous; // wait until the previous ticket is done
  try {
    await giveTicket(request);
  } catch (error) {
    console.error('ticket failed:', error.message);
    await request.ref.delete().catch(() => { });
  }
};

//WATCHES FOR NEW REQUESTS
export const watchRequests = () => {
  db.collection('requests').orderBy('createdAt').onSnapshot(
    (snapshot) => snapshot.docChanges()
      .filter(change => change.type === 'added')
      .forEach(({ doc }) => {
        previousTicket = handleInOrder(doc, previousTicket);//current request becomes the previous request for the next one.
      }),
    (err) => console.error('queue stopped:', err.message),
  );
};


//END OF ROUND SIGNAL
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

//WATCHES THE NUMBERS
export const watchStatus = (onChange) => {
  status.onSnapshot(
    (queueSnap) => {
      const { nowServing, lastNumber } = queueSnap.data() ?? {};
      onChange({ nowServing, lastNumber });//call the callback with the new numbers 
    },
    (error) => console.error('queue status stopped:', error.message),
  );
};

//WHEN THE TURN ENDS
export const setSkipAt = async (skipAt) => {
  try {
    await status.update({ skipAt }); // milliseconds since 1970, or null
  } catch (error) {
    console.error('skipAt failed:', error.message);
  }
};


export const setPassword = async (password) => {
  try {
    await status.update({ password:password  }); // set a new password
  } catch (error) {
    console.error('set password failed:', error.message);
  }
};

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