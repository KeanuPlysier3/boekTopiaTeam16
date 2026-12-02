import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyBcMbBuq3PLN1wa2mvM3K6MYJBKVf5Bol0",
    authDomain: "boektopiateam16.firebaseapp.com",
    projectId: "boektopiateam16",
    appId: "1:852044768598:web:f36856c7d00f78d17222f7",
};

const app = initializeApp(firebaseConfig);//the firebase app object, used to get the database and auth objects
export const db = getFirestore(app);//the firestore database object, used to read and write data
export const auth = getAuth(app);//check for user uid in indexeddb (local storage)

