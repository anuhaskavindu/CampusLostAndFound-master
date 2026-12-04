import {initializeApp} from "firebase/app";
import {getFirestore} from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAWbG2ghJ4CherjWzhqrDJMAoP0B6lpXEg",
  authDomain: "campuslostandfound-28423.firebaseapp.com",
  projectId: "campuslostandfound-28423",
  storageBucket: "campuslostandfound-28423.firebasestorage.app",
  messagingSenderId: "42861060840",
  appId: "1:42861060840:web:33029b8a2c60b0c9ed9f5d"
};
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);