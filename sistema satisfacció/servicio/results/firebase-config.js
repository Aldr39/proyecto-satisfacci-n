// firebase-config.js
const firebaseConfig = {
    apiKey: "AIzaSyDlqcLPft_yCGU4vintW5_hmmZSVFGV_k8",
    authDomain: "encuesta-satisfaccion-23ce8.firebaseapp.com",
    projectId: "encuesta-satisfaccion-23ce8",
    storageBucket: "encuesta-satisfaccion-23ce8.firebasestorage.app",
    messagingSenderId: "856385676377",
    appId: "1:856385676377:web:b4a32ebb25979cfdcffd48"
};

// Inicializa Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Nombre de la coleccion donde se guardara cada respuesta de la encuesta.
const COLECCION_RESPUESTAS = "respuestas_encuesta";
