import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// CONFIG CỦA BẠN
const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const provider = new GoogleAuthProvider();

let currentUser = null;
let selectedDate = null;

document.getElementById("loginBtn").onclick = () => {
  signInWithPopup(auth, provider);
};

onAuthStateChanged(auth, (user) => {
  if (user) {
    currentUser = user;
    document.getElementById("loginBtn").innerText = user.displayName;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  var calendar = new FullCalendar.Calendar(
    document.getElementById("calendar"),
    {
      initialView: "dayGridMonth",
      dateClick: async function (info) {
        selectedDate = info.dateStr;

        if (!currentUser) return;

        const docRef = doc(db, "users", currentUser.uid, "notes", selectedDate);
        const snap = await getDoc(docRef);

        document.getElementById("note").value = snap.exists()
          ? snap.data().text
          : "";
      },
    },
  );
  calendar.render();
});

document.getElementById("saveBtn").onclick = async () => {
  if (!currentUser || !selectedDate) return;

  const text = document.getElementById("note").value;

  await setDoc(doc(db, "users", currentUser.uid, "notes", selectedDate), {
    text: text,
  });

  alert("Saved!");
};
