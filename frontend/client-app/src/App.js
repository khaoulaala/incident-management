import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = "";

function App() {
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState({ titre: "", description: "", priorite: "MOYENNE" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    chargerIncidents();
  }, []);

  const chargerIncidents = async () => {
    try {
      const res = await axios.get(API + "/api/incidents");
      setIncidents(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const creerIncident = async () => {
    try {
      await axios.post(API + "/api/incidents", form);
      setMessage("Incident cree avec succes !");
      setForm({ titre: "", description: "", priorite: "MOYENNE" });
      chargerIncidents();
    } catch (e) {
      setMessage("Erreur lors de la creation");
    }
  };

  const changerStatut = async (id, statut) => {
    await axios.patch(API + "/api/incidents/" + id + "/statut?statut=" + statut);
    chargerIncidents();
  };

  return (
    <div style={{ fontFamily: "Arial", maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ color: "#2c3e50", borderBottom: "3px solid #3498db", paddingBottom: "10px" }}>
        Systeme de Gestion des Incidents
      </h1>

      <div style={{ background: "#f8f9fa", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
        <h2 style={{ color: "#3498db" }}>Creer un Incident</h2>
        <input
          placeholder="Titre de l incident"
          value={form.titre}
          onChange={e => setForm({...form, titre: e.target.value})}
          style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", boxSizing: "border-box" }}
        />
        <textarea
          placeholder="Description detaillee"
          value={form.description}
          onChange={e => setForm({...form, description: e.target.value})}
          style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", height: "80px", boxSizing: "border-box" }}
        />
        <select
          value={form.priorite}
          onChange={e => setForm({...form, priorite: e.target.value})}
          style={{ padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", marginRight: "10px" }}
        >
          <option value="BASSE">Basse</option>
          <option value="MOYENNE">Moyenne</option>
          <option value="HAUTE">Haute</option>
          <option value="CRITIQUE">Critique</option>
        </select>
        <button
          onClick={creerIncident}
          style={{ padding: "10px 20px", background: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
        >
          Creer l incident
        </button>
        {message && <p style={{ color: "green", marginTop: "10px" }}>{message}</p>}
      </div>

      <h2 style={{ color: "#2c3e50" }}>Liste des Incidents ({incidents.length})</h2>
      {incidents.length === 0 ? (
        <p style={{ color: "#888", fontStyle: "italic" }}>Aucun incident pour le moment.</p>
      ) : (
        incidents.map(inc => (
          <div key={inc.id} style={{
            background: "white", border: "1px solid #e0e0e0", borderRadius: "8px",
            padding: "15px", marginBottom: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, color: "#2c3e50" }}>{inc.titre}</h3>
              <span style={{
                padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold",
                background: inc.statut === "NOUVEAU" ? "#3498db" : inc.statut === "RESOLU" ? "#27ae60" : "#f39c12",
                color: "white"
              }}>{inc.statut}</span>
            </div>
            <p style={{ color: "#666", margin: "8px 0" }}>{inc.description}</p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "12px", color: "#888" }}>Priorite: <strong>{inc.priorite}</strong></span>
              <select
                value={inc.statut}
                onChange={e => changerStatut(inc.id, e.target.value)}
                style={{ padding: "4px 8px", borderRadius: "5px", border: "1px solid #ddd", fontSize: "12px" }}
              >
                <option value="NOUVEAU">Nouveau</option>
                <option value="ASSIGNE">Assigne</option>
                <option value="EN_COURS">En cours</option>
                <option value="RESOLU">Resolu</option>
                <option value="FERME">Ferme</option>
              </select>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default App;