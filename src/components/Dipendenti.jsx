// src/components/Dipendenti.jsx
import { useState } from 'react';

const RUOLI = ['Sala', 'Cucina'];
const RUOLO_COLOR = { Sala: '#1e88e5', Cucina: '#e53935' };

function initForm() {
  return { nome: '', cognome: '', ruolo: 'Sala' };
}

export default function Dipendenti({ dipendenti, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState(initForm());
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleSubmit = async () => {
    if (!form.nome.trim()) return;
    if (editing) {
      await onUpdate(editing, form);
      setEditing(null);
    } else {
      await onAdd(form);
    }
    setForm(initForm());
    setShowForm(false);
  };

  const startEdit = (dip) => {
    setEditing(dip.id);
    setForm({ nome: dip.nome, cognome: dip.cognome, ruolo: dip.ruolo });
    setShowForm(true);
  };

  const cancelForm = () => {
    setForm(initForm());
    setEditing(null);
    setShowForm(false);
  };

  const sala = dipendenti.filter(d => d.ruolo === 'Sala');
  const cucina = dipendenti.filter(d => d.ruolo === 'Cucina');

  return (
    <div className="dipendenti-page">
      <div className="page-top">
        <h2 className="page-title">Gestione Staff</h2>
        {!showForm && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            + Aggiungi
          </button>
        )}
      </div>

      {showForm && (
        <div className="form-card">
          <h3 className="form-title">{editing ? 'Modifica dipendente' : 'Nuovo dipendente'}</h3>
          <div className="form-row">
            <input
              className="input"
              placeholder="Nome *"
              value={form.nome}
              onChange={e => setForm({ ...form, nome: e.target.value })}
            />
            <input
              className="input"
              placeholder="Cognome"
              value={form.cognome}
              onChange={e => setForm({ ...form, cognome: e.target.value })}
            />
          </div>
          <div className="ruolo-selector">
            {RUOLI.map(r => (
              <button
                key={r}
                className={`ruolo-btn ${form.ruolo === r ? 'active' : ''}`}
                style={{ '--ruolo-color': RUOLO_COLOR[r] }}
                onClick={() => setForm({ ...form, ruolo: r })}
              >
                {r === 'Sala' ? '🏠' : '👨‍🍳'} {r}
              </button>
            ))}
          </div>
          <div className="form-actions">
            <button className="btn-secondary" onClick={cancelForm}>Annulla</button>
            <button className="btn-primary" onClick={handleSubmit}>
              {editing ? 'Salva' : 'Aggiungi'}
            </button>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <p>Eliminare <strong>{confirmDelete.nome} {confirmDelete.cognome}</strong>?</p>
            <p className="modal-warning">Tutti i turni associati rimarranno in archivio.</p>
            <div className="form-actions">
              <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Annulla</button>
              <button className="btn-danger" onClick={async () => {
                await onDelete(confirmDelete.id);
                setConfirmDelete(null);
              }}>Elimina</button>
            </div>
          </div>
        </div>
      )}

      <div className="staff-section">
        <div className="staff-group">
          <div className="group-header" style={{ color: RUOLO_COLOR['Sala'] }}>
            🏠 Sala <span className="count-badge">{sala.length}</span>
          </div>
          {sala.length === 0 && <p className="empty-msg">Nessun dipendente in sala</p>}
          {sala.map(dip => (
            <DipCard
              key={dip.id}
              dip={dip}
              onEdit={() => startEdit(dip)}
              onDelete={() => setConfirmDelete(dip)}
            />
          ))}
        </div>
        <div className="staff-group">
          <div className="group-header" style={{ color: RUOLO_COLOR['Cucina'] }}>
            👨‍🍳 Cucina <span className="count-badge">{cucina.length}</span>
          </div>
          {cucina.length === 0 && <p className="empty-msg">Nessun dipendente in cucina</p>}
          {cucina.map(dip => (
            <DipCard
              key={dip.id}
              dip={dip}
              onEdit={() => startEdit(dip)}
              onDelete={() => setConfirmDelete(dip)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function DipCard({ dip, onEdit, onDelete }) {
  const color = dip.ruolo === 'Sala' ? '#1e88e5' : '#e53935';
  const initials = `${dip.nome?.[0] || ''}${dip.cognome?.[0] || ''}`.toUpperCase();
  return (
    <div className="dip-card">
      <div className="dip-avatar" style={{ background: color + '22', color }}>
        {initials}
      </div>
      <div className="dip-info">
        <span className="dip-name">{dip.nome} {dip.cognome}</span>
        <span className="dip-ruolo" style={{ color }}>{dip.ruolo}</span>
      </div>
      <div className="dip-actions">
        <button className="icon-btn" onClick={onEdit} title="Modifica">✏️</button>
        <button className="icon-btn danger" onClick={onDelete} title="Elimina">🗑️</button>
      </div>
    </div>
  );
}