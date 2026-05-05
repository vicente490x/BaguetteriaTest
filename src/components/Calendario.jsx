// src/components/Calendario.jsx
import { useState } from 'react';
import { exportPDF } from '../utils/exportPDF';

const RUOLO_COLOR = { Sala: '#1e88e5', Cucina: '#e53935' };
const RUOLO_BG = { Sala: '#e3f2fd', Cucina: '#ffebee' };

function formatDate(date) {
  return date.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' });
}

function formatWeekLabel(weekDates) {
  const from = weekDates[0].toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
  const to = weekDates[6].toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${from} – ${to}`;
}

function prevWeek(weekKey) {
  const d = new Date(weekKey);
  d.setDate(d.getDate() - 7);
  return d.toISOString().slice(0, 10);
}

function nextWeek(weekKey) {
  const d = new Date(weekKey);
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export default function Calendario({
  dipendenti, turni, currentWeek, weekDates, giorni,
  onWeekChange, onSetTurno, onCopyWeek, getWeekKey
}) {
  const [editModal, setEditModal] = useState(null);
  const [copyMsg, setCopyMsg] = useState('');

  const getTurno = (dipId, giornoIndex) => {
    const key = `${currentWeek}_${dipId}_${giornoIndex}`;
    return turni[key] || null;
  };

  const handleCellClick = (dip, giornoIndex) => {
    const turno = getTurno(dip.id, giornoIndex);
    setEditModal({
      dip,
      giornoIndex,
      giornoLabel: giorni[giornoIndex],
      data: weekDates[giornoIndex],
      tipo: turno?.tipo || null,
    });
  };

  const handleSaveTurno = async () => {
    if (!editModal) return;
    await onSetTurno(currentWeek, editModal.dip.id, editModal.giornoIndex, {
      tipo: editModal.tipo
    });
    setEditModal(null);
  };

  const handleCopyWeek = async () => {
    const prev = prevWeek(currentWeek);
    await onCopyWeek(prev, currentWeek);
    setCopyMsg('Turni copiati dalla settimana precedente!');
    setTimeout(() => setCopyMsg(''), 3000);
  };

  const sala = dipendenti.filter(d => d.ruolo === 'Sala');
  const cucina = dipendenti.filter(d => d.ruolo === 'Cucina');

  return (
    <div className="calendario-page">
      {/* Toolbar */}
      <div className="cal-toolbar">
        <div className="week-nav">
          <button className="nav-arrow" onClick={() => onWeekChange(prevWeek(currentWeek))}>‹</button>
          <span className="week-label">{formatWeekLabel(weekDates)}</span>
          <button className="nav-arrow" onClick={() => onWeekChange(nextWeek(currentWeek))}>›</button>
        </div>
        <div className="toolbar-actions">
          <button className="btn-secondary small" onClick={handleCopyWeek}>📋 Copia sett. prec.</button>
          <button className="btn-primary small" onClick={() => exportPDF(dipendenti, turni, currentWeek, weekDates, giorni)}>
            📄 Esporta PDF
          </button>
        </div>
      </div>

      {copyMsg && <div className="toast">{copyMsg}</div>}

      {/* Legenda */}
      <div className="legenda">
        <span className="leg-item sala">Sala</span>
        <span className="leg-item cucina">Cucina</span>
        <span className="leg-item leg-riposo">Riposo</span>
        <span className="leg-item mezza">Mezza</span>
        <span className="leg-item intera">Intera</span>
      </div>

      {/* Griglia calendario */}
      <div className="cal-scroll">
        <div className="cal-grid" style={{ gridTemplateColumns: `140px repeat(7, 1fr)` }}>
          {/* Intestazione */}
          <div className="cal-header-cell cal-name-col"></div>
          {giorni.map((g, i) => (
            <div key={g} className="cal-header-cell">
              <span className="day-name">{g}</span>
              <span className="day-date">{formatDate(weekDates[i])}</span>
            </div>
          ))}

          {/* Sezione Sala */}
          {sala.length > 0 && (
            <>
              <div className="cal-section-label" style={{ gridColumn: '1 / -1' }}>
                <span style={{ color: RUOLO_COLOR.Sala }}>🏠 Sala</span>
              </div>
              {sala.map(dip => (
                <DipRow
                  key={dip.id}
                  dip={dip}
                  giorni={giorni}
                  getTurno={getTurno}
                  onCellClick={handleCellClick}
                />
              ))}
            </>
          )}

          {/* Sezione Cucina */}
          {cucina.length > 0 && (
            <>
              <div className="cal-section-label" style={{ gridColumn: '1 / -1' }}>
                <span style={{ color: RUOLO_COLOR.Cucina }}>👨‍🍳 Cucina</span>
              </div>
              {cucina.map(dip => (
                <DipRow
                  key={dip.id}
                  dip={dip}
                  giorni={giorni}
                  getTurno={getTurno}
                  onCellClick={handleCellClick}
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* Modal edit turno */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal turno-modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">
              {editModal.dip.nome} {editModal.dip.cognome}
            </h3>
            <p className="modal-subtitle">
              {editModal.giornoLabel} {formatDate(editModal.data)}
            </p>

            {/* Selettore tipo turno */}
            <div className="tipo-selector">
              <button
                className={`tipo-btn intera ${editModal.tipo === 'intera' ? 'active' : ''}`}
                onClick={() => setEditModal({ ...editModal, tipo: 'intera' })}
              >
                🌕 Intera
              </button>

              <button
                className={`tipo-btn mezza ${editModal.tipo === 'mezza' ? 'active' : ''}`}
                onClick={() => setEditModal({ ...editModal, tipo: 'mezza' })}
              >
                🌗 Mezza
              </button>

              <button
                className={`tipo-btn riposo ${editModal.tipo === 'riposo' ? 'active' : ''}`}
                onClick={() => setEditModal({ ...editModal, tipo: 'riposo' })}
              >
                😴 Riposo
              </button>
            </div>

            <div className="form-actions">
              <button className="btn-secondary" onClick={() => setEditModal(null)}>Annulla</button>
              <button className="btn-primary" onClick={handleSaveTurno}>Salva</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DipRow({ dip, giorni, getTurno, onCellClick }) {
  const color = RUOLO_COLOR[dip.ruolo];
  const bg = RUOLO_BG[dip.ruolo];
  const initials = `${dip.nome?.[0] || ''}${dip.cognome?.[0] || ''}`.toUpperCase();

  return (
    <>
      <div className="cal-name-cell">
        <div className="cal-avatar" style={{ background: bg, color }}>{initials}</div>
        <span className="cal-name-text">{dip.nome}</span>
      </div>

      {giorni.map((_, i) => {
        const turno = getTurno(dip.id, i);

        // className includes tipo so CSS can target .mezza/.intera/.riposo
        const tipoClass = turno ? (turno.tipo === 'riposo' ? 'riposo' : turno.tipo) : 'vuoto';
        const cellStyle = turno && turno.tipo !== 'riposo' ? { background: bg, borderColor: color } : {};

        return (
          <div
            key={i}
            className={`cal-cell ${tipoClass}`}
            style={cellStyle}
            onClick={() => onCellClick(dip, i)}
          >
            {turno?.tipo === 'mezza' || turno?.tipo === 'intera' ? (
              <div className="turno-chip" aria-label={turno.tipo === 'mezza' ? 'Mezza giornata' : 'Intera giornata'}>
                <span className="turno-time" style={{ color, fontWeight: 900 }}>
                  {turno.tipo === 'mezza' ? 'Mezza' : 'Intera'}
                </span>
              </div>
            ) : turno?.tipo === 'riposo' ? (
              <span className="riposo-label">R</span>
            ) : (
              <span className="add-label">+</span>
            )}
          </div>
        );
      })}
    </>
  );
}
