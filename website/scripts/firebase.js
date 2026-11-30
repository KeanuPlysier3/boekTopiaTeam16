import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "...",
    authDomain: "...",
    projectId: "boektopiateam16",
    appId: "...",
};

const app = initializeApp(firebaseConfig);//the firebase app object, used to get the database and auth objects
export const db = getFirestore(app);//the firestore database object, used to read and write data
export const auth = getAuth(app);//check for user uid in indexeddb (local storage)

