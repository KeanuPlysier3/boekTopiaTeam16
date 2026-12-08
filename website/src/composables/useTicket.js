import { computed, onMounted, onUnmounted, ref } from "vue";
import { signInAnonymously } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../../scripts/firebase.js";

export const useTicket = () => {
  const ticketNumber = ref(null);     // this phone's ticket
  const nowServing = ref(null); // whose turn it is
  const lastNumber = ref(null); // the last number handed out
  const skipAt = ref(null); // when the called number is skipped
  const ready = ref(false);     // we know whether this phone has a ticket
  const waitingForNumber = ref(false);     // waiting for the server
  const error = ref(null);
  const password = ref(null); // the password for the game, if any
  const stopListeners = [];
  let pageClosed = false;

  const handleError = (err) => { waitingForNumber.value = false; error.value = err.code; };

  const turn = computed(() => {
    if (!ready.value || nowServing.value === null) return "loading";
    if (ticketNumber.value === null) return "none";
    if (ticketNumber.value > nowServing.value) return "waiting";
    if (ticketNumber.value === nowServing.value) return "now";
    return "passed";
  });

//REQUEST A TICKET
  const requestTicket = async () => {
    waitingForNumber.value = true;
    error.value = null;
    try {
      await setDoc(doc(db, "requests", auth.currentUser.uid), { createdAt: serverTimestamp() });//time when the server receives the request (blank space filled by the server)
    } catch (err) {
      handleError(err);
    }
  };

  //CONNECT TO FIRESTORE AND LISTEN FOR CHANGES
  const connectToQueue = async () => {
    try {
      
      const { user } = await signInAnonymously(auth); //wait for getAuth to finish (user exists in indexeddb or is created) -> await stops code below from running
      //user is now signed in anonymously, and this gives them a token that has the right to write one thing now the createdAt field in requests/user.uid. 

      if (pageClosed) return; // page closed while signing in

      //listen at queue/status
      stopListeners.push(onSnapshot(doc(db, "queue", "status"), (queueDoc) => {
        nowServing.value = queueDoc.data()?.nowServing ?? null;
        password.value = queueDoc.data()?.password ?? null;
        lastNumber.value = queueDoc.data()?.lastNumber ?? null;
        skipAt.value = queueDoc.data()?.skipAt ?? null;
      }, handleError));//failure usually means the rules were broken.


      //listen at tickets/user.uid 
      stopListeners.push(onSnapshot(doc(db, "tickets", user.uid), (ticketDoc) => {
        ticketNumber.value = ticketDoc.data()?.number ?? null;
        ready.value = true;
        if (ticketDoc.exists()) waitingForNumber.value = false;//if the ticket exists, then the request has been handled, so stop waiting
      }, handleError));//failure usually means the rules were broken.

    } catch (err) {
      handleError(err);
    }
  };

  onMounted(connectToQueue);
  onUnmounted(() => {
    pageClosed = true;
    stopListeners.forEach((stopListener) => stopListener());
  });

  return { ticketNumber, nowServing, lastNumber, skipAt, turn, waitingForNumber, error, password, requestTicket };
};