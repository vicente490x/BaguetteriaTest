// src/App.jsx
import { useState, useEffect } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, setDoc
} from 'firebase/firestore';
import { db } from './firebase';
import Dipendenti from './components/Dipendenti';
import Calendario from './components/Calendario';
import './App.css';

const GIORNI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

function getWeekKey(date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  return d.toISOString().slice(0, 10);
}

function getWeekDates(weekKey) {
  const start = new Date(weekKey);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export default function App() {
  const [view, setView] = useState('calendario');
  const [dipendenti, setDipendenti] = useState([]);
  const [turni, setTurni] = useState({});
  const [currentWeek, setCurrentWeek] = useState(getWeekKey(new Date()));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubDip = onSnapshot(collection(db, 'dipendenti'), snap => {
      setDipendenti(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubDip();
  }, []);

  useEffect(() => {
    const unsubTurni = onSnapshot(collection(db, 'turni'), snap => {
      const data = {};
      snap.docs.forEach(d => { data[d.id] = d.data(); });
      setTurni(data);
      setLoading(false);
    });
    return () => unsubTurni();
  }, []);

  const addDipendente = async (dip) => {
    await addDoc(collection(db, 'dipendenti'), dip);
  };

  const updateDipendente = async (id, data) => {
    await updateDoc(doc(db, 'dipendenti', id), data);
  };

  const deleteDipendente = async (id) => {
    await deleteDoc(doc(db, 'dipendenti', id));
  };

  // turnoKey: `${weekKey}_${dipId}_${giornoIndex}`
  // Salva solo il campo tipo: 'riposo' | 'mezza' | 'intera'
  const setTurno = async (weekKey, dipId, giornoIndex, turno) => {
    const docId = `${weekKey}_${dipId}_${giornoIndex}`;

    // Normalizza input: se turno è null o tipo riposo -> salva riposo
    if (!turno || turno.tipo === 'riposo') {
      const payload = { weekKey, dipId, giornoIndex, tipo: 'riposo' };
      await setDoc(doc(db, 'turni', docId), payload);
      setTurni(prev => ({ ...prev, [docId]: payload }));
      return;
    }

    // Se è 'mezza' o 'intera' salviamo solo il tipo (nessun orario)
    if (turno.tipo === 'mezza' || turno.tipo === 'intera') {
      const payload = { weekKey, dipId, giornoIndex, tipo: turno.tipo };
      await setDoc(doc(db, 'turni', docId), payload);
      setTurni(prev => ({ ...prev, [docId]: payload }));
      return;
    }

    // Fallback: se arriva ancora tipo 'lavoro' -> converti a 'intera'
    const fallback = { weekKey, dipId, giornoIndex, tipo: 'intera' };
    await setDoc(doc(db, 'turni', docId), fallback);
    setTurni(prev => ({ ...prev, [docId]: fallback }));
  };

  // Copia tutti i turni dalla settimana fromWeek a toWeek
  // Mantiene solo il campo tipo; rimuove eventuali inizio/fine presenti
  const copyWeek = async (fromWeek, toWeek) => {
    const fromTurni = Object.entries(turni)
      .filter(([k]) => k.startsWith(fromWeek + '_'));
    for (const [key, val] of fromTurni) {
      const parts = key.split('_'); // [weekKey, dipId, giornoIndex]
      const dipId = parts[1];
      const giornoIndex = parts[2];
      const newKey = `${toWeek}_${dipId}_${giornoIndex}`;

      // ricrea il documento con weekKey aggiornato e solo 'tipo'
      let newDoc = { weekKey: toWeek, dipId, giornoIndex };

      // Se il documento ha tipo valido lo copiamo, altrimenti fallback a 'intera'
      if (val && (val.tipo === 'riposo' || val.tipo === 'mezza' || val.tipo === 'intera')) {
        newDoc.tipo = val.tipo;
      } else if (val && val.tipo === 'lavoro') {
        // se vecchio formato, converti a 'intera' (fallback)
        newDoc.tipo = 'intera';
      } else {
        newDoc.tipo = 'riposo';
      }

      await setDoc(doc(db, 'turni', newKey), newDoc);
      setTurni(prev => ({ ...prev, [newKey]: newDoc }));
    }
  };

  const weekDates = getWeekDates(currentWeek);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
  <span className="brand-icon">🥖</span>
  <div className="brand-name">
    <span className="brand-name-main">La Baguetterie</span>
    <span className="brand-name-sub">Molfetta — Gestione Turni</span>
  </div>
  </div>
        <nav className="header-nav">
          <button
            className={`nav-btn ${view === 'calendario' ? 'active' : ''}`}
            onClick={() => setView('calendario')}
          >
            📅 Turni
          </button>
          <button
            className={`nav-btn ${view === 'dipendenti' ? 'active' : ''}`}
            onClick={() => setView('dipendenti')}
          >
            👥 Staff
          </button>
        </nav>
      </header>

      <main className="app-main">
        {view === 'calendario' ? (
          <Calendario
            dipendenti={dipendenti}
            turni={turni}
            currentWeek={currentWeek}
            weekDates={weekDates}
            giorni={GIORNI}
            onWeekChange={setCurrentWeek}
            onSetTurno={setTurno}
            onCopyWeek={copyWeek}
            getWeekKey={getWeekKey}
          />
        ) : (
          <Dipendenti
            dipendenti={dipendenti}
            onAdd={addDipendente}
            onUpdate={updateDipendente}
            onDelete={deleteDipendente}
          />
        )}
      </main>
    </div>
  );
}
