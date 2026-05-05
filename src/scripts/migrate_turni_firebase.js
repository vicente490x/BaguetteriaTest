// scripts/migrate_turni_strip_times.js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // path alla tua key

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

function parseTimeToMinutes(t) {
  if (!t) return null;
  const parts = t.split(':').map(Number);
  if (parts.length < 1 || isNaN(parts[0])) return null;
  const h = parts[0];
  const m = parts[1] || 0;
  return h * 60 + m;
}

async function migrate() {
  console.log('Avvio migrazione: rimuovo inizio/fine e normalizzo tipo...');
  const snapshot = await db.collection('turni').get();
  console.log(`Trovati ${snapshot.size} documenti.`);

  let updated = 0;
  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const id = docSnap.id;

    // Se è già nel nuovo formato skip (ma rimuovi eventuali inizio/fine)
    if (data && (data.tipo === 'riposo' || data.tipo === 'mezza' || data.tipo === 'intera')) {
      const hasTimes = data.inizio || data.fine;
      if (hasTimes) {
        await db.collection('turni').doc(id).update({
          inizio: admin.firestore.FieldValue.delete(),
          fine: admin.firestore.FieldValue.delete()
        });
        updated++;
        console.log(`Pulito orari da ${id}`);
      }
      continue;
    }

    // Calcola nuovo tipo
    let newTipo = 'intera';
    if (data && (data.inizio && data.fine)) {
      const s = parseTimeToMinutes(data.inizio);
      const e = parseTimeToMinutes(data.fine);
      if (s != null && e != null) {
        let dur = e - s;
        if (dur < 0) dur += 24 * 60;
        newTipo = dur <= 6 * 60 ? 'mezza' : 'intera';
      } else {
        newTipo = 'intera';
      }
    } else if (data && data.tipo === 'lavoro') {
      newTipo = 'intera';
    } else if (data && data.tipo === 'riposo') {
      newTipo = 'riposo';
    } else {
      newTipo = 'riposo';
    }

    await db.collection('turni').doc(id).set({
      ...data,
      tipo: newTipo
    }, { merge: true });

    await db.collection('turni').doc(id).update({
      inizio: admin.firestore.FieldValue.delete(),
      fine: admin.firestore.FieldValue.delete()
    });

    updated++;
    console.log(`Migrato ${id} -> tipo: ${newTipo}`);
  }

  console.log(`Migrazione completata. Documenti aggiornati: ${updated}`);
  process.exit(0);
}

migrate().catch(err => {
  console.error('Errore migrazione:', err);
  process.exit(1);
});
