import { computed, onMounted, onUnmounted, ref } from "vue";
import { signInAnonymously } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../../scripts/firebase.js";

export const useTicket = () => {
  const ticketNumber = ref(null);     // this phone's ticket
  const nowServing = ref(null); // whose turn it is
  const ready = ref(false);     // we know whether this phone has a ticket
  const waitingForNumber = ref(false);     // waiting for the server
  const error = ref(null);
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


  const requestTicket = async () => {
    waitingForNumber.value = true;
    error.value = null;
    try {
      await setDoc(doc(db, "requests", auth.currentUser.uid), { createdAt: serverTimestamp() });
    } catch (err) {
      handleError(err);
    }
  };

  const connectToQueue = async () => {
    try {
      
      const { user } = await signInAnonymously(auth); //wait for getAuth to finish (user exists in indexeddb or is created) -> await stops code below from running

      if (pageClosed) return; // page closed while signing in

      //listen at queue/status
      stopListeners.push(onSnapshot(doc(db, "queue", "status"), (queueDoc) => {
        nowServing.value = queueDoc.data()?.nowServing ?? null;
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

  return { ticketNumber, nowServing, turn, waitingForNumber, error, requestTicket };
};