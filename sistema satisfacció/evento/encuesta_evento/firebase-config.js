// firebase-config.js — Encuesta de evaluación de evento

const firebaseConfig = {
    apiKey: "AIzaSyAi5-0uI92krkFQZlFPmVpbQStchvV4lIk",
    authDomain: "encuesta-satisfaccion-evento.firebaseapp.com",
    projectId: "encuesta-satisfaccion-evento",
    storageBucket: "encuesta-satisfaccion-evento.firebasestorage.app",
    messagingSenderId: "64625049262",
    appId: "1:64625049262:web:b4213fee372fb34a8ab73f"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Colección donde se guardará cada respuesta de esta encuesta.
const COLECCION_RESPUESTAS = "respuestas_evento";
