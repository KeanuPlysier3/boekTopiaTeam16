//IMPORTS
import { computed, onMounted, onUnmounted, ref } from "vue";
import { signInAnonymously } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../../scripts/firebase.js";

export const useTicket = () => {
  //GLOBALS
  const ticketNumber = ref(null);
  const nowServing = ref(null);
  const lastNumber = ref(null);
  const skipAt = ref(null);
  const ready = ref(false);
  const waitingForNumber = ref(false);
  const error = ref(null);
  const password = ref(null);

  const stopListeners = [];
  let pageClosed = false;

  //COMPUTED AND WATCHERS
  const turn = computed(() => {
    if (!ready.value || nowServing.value === null) return "loading";
    if (ticketNumber.value === null) return "none";
    if (ticketNumber.value > nowServing.value) return "waiting";
    if (ticketNumber.value === nowServing.value) return "now";
    return "passed";
  });

  //GROUP: ERRORS

  //HANDLE
  const handleError = (err) => { waitingForNumber.value = false; error.value = err.code; };

  //GROUP: TICKET

  //REQUEST
  const requestTicket = async () => {
    waitingForNumber.value = true;
    error.value = null;
    try {
      await setDoc(doc(db, "requests", auth.currentUser.uid), { createdAt: serverTimestamp() }); // the server fills in the time
    } catch (err) {
      handleError(err);
    }
  };

  //GROUP: QUEUE

  //CONNECT
  const connectToQueue = async () => {
    try {
      const { user } = await signInAnonymously(auth);

      if (pageClosed) return;

      stopListeners.push(onSnapshot(doc(db, "queue", "status"), (queueDoc) => {
        nowServing.value = queueDoc.data()?.nowServing ?? null;
        password.value = queueDoc.data()?.password ?? null;
        lastNumber.value = queueDoc.data()?.lastNumber ?? null;
        skipAt.value = queueDoc.data()?.skipAt ?? null;
      }, handleError));

      stopListeners.push(onSnapshot(doc(db, "tickets", user.uid), (ticketDoc) => {
        ticketNumber.value = ticketDoc.data()?.number ?? null;
        ready.value = true;
        if (ticketDoc.exists()) waitingForNumber.value = false; // the request has been handled
      }, handleError));
    } catch (err) {
      handleError(err);
    }
  };

  //LIFECYCLE
  onMounted(connectToQueue);
  onUnmounted(() => {
    pageClosed = true;
    stopListeners.forEach((stopListener) => stopListener());
  });

  return { ticketNumber, nowServing, lastNumber, skipAt, turn, waitingForNumber, error, password, requestTicket };
};
