importScripts("https://www.gstatic.com/firebasejs/9.6.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.6.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyABadwvY_pubA4LW9rHVs8FA9r9aDk0enk",
  authDomain: "agriculture-49de2.firebaseapp.com",
  projectId: "agriculture-49de2",
  messagingSenderId: "288419197827",
  appId: "1:288419197827:web:037c54dc3bdc19d929bcb6"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: "/logo192.png"
  });
});