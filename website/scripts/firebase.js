import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "...",
    authDomain: "...",
    projectId: "boektopiateam16",
    appId: "...",
};

export const db = getFirestore(initializeApp(firebaseConfig));