# TurniApp — Setup Guide

## Struttura file da copiare nel tuo progetto React

```
src/
├── App.jsx          ← Componente principale + routing
├── App.css          ← Stili globali
├── firebase.js      ← Configurazione Firebase (aggiorna con i tuoi dati)
├── components/
│   ├── Dipendenti.jsx   ← Gestione staff
│   └── Calendario.jsx   ← Vista settimanale + modal turni
└── utils/
    └── exportPDF.js     ← Esportazione PDF con jsPDF
```

## Installazione dipendenze

```bash
# Firebase (probabilmente già installato)
npm install firebase

# PDF export
npm install jspdf

# (Opzionale) se usi Vite, tutto il resto è già incluso
```

## Configurazione Firebase

1. Apri `src/firebase.js`
2. Sostituisci i valori con quelli del tuo progetto Firebase:
   - `apiKey`, `authDomain`, `projectId`, ecc.

## Configurazione Firestore

Nel tuo progetto Firebase, crea le seguenti collezioni (si creano automaticamente al primo utilizzo):

- **`dipendenti`** — Documenti con campi: `nome`, `cognome`, `ruolo` ("Sala" o "Cucina")
- **`turni`** — Documenti con ID formato `{weekKey}_{dipId}_{giornoIndex}`, campi: `tipo` ("lavoro"/"riposo"), `inizio`, `fine`, `weekKey`, `dipId`, `giornoIndex`

### Regole Firestore (per sviluppo)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Cambia in produzione!
    }
  }
}
```

## main.jsx

Assicurati che il tuo `main.jsx` sia:

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

## Funzionalità incluse

- ✅ Aggiunta/modifica/eliminazione dipendenti (Sala & Cucina)
- ✅ Navigazione tra settimane
- ✅ Assegnazione turni (orario inizio/fine o Riposo) per ogni giorno
- ✅ Copia turni dalla settimana precedente
- ✅ Colori distintivi: 🔵 Sala / 🔴 Cucina
- ✅ Esportazione PDF in formato A4 landscape con jsPDF
- ✅ Layout ottimizzato mobile
- ✅ Persistenza dati in tempo reale con Firebase Firestore

## Prossimi step suggeriti

- Aggiungere autenticazione Firebase Auth (login manager)
- Notifiche push per i dipendenti
- Vista per singolo dipendente
- Gestione ferie/assenze