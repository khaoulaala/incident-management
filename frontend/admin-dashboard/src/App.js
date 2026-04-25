import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App({ keycloak }) {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, nouveau: 0, enCours: 0, resolu: 0 });

  const username = keycloak?.tokenParsed?.preferred_username || "admin";

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const res = await axios.get("http://localhost:8081/api/incidents");
      const data = res.data;
      setIncidents(data);
      setStats({
        total: data.length,
        nouveau: data.filter(i => i.statut === "NOUVEAU").length,
        enCours: data.filter(i => i.statut === "EN_COURS").length,
        resolu: data.filter(i => i.statut === "RESOLU").length
      });
    } catch (e) { console.error(e); }
  };

  const changerStatut = async (id, statut) => {
    await axios.patch("http://localhost:8081/api/incidents/" + id + "/statut?statut=" + statut);
    charger();
  };

  const couleurStatut = (s) => {
    if (s === "NOUVEAU") return "#3498db";
    if (s === "EN_COURS") return "#f39c12";
    if (s === "RESOLU") return "#27ae60";
    if (s === "FERME") return "#95a5a6";
    return "#e74c3c";
  };

  const couleurPriorite = (p) => {
    if (p === "CRITIQUE") return "#e74c3c";
    if (p === "HAUTE") return "#e67e22";
    if (p === "MOYENNE") return "#f1c40f";
    return "#27ae60";
  };

  return (
    <div style={{ fontFamily: "Arial", background: "#f0f2f5", minHeight: "100vh", padding: "20px" }}>

      <div style={{ background: "#2c3e50", color: "white", padding: "12px 20px", borderRadius: "8px", marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Connecte : <strong>{username}</strong> <span style={{ marginLeft: "10px", background: "#27ae60", padding: "3px 10px", borderRadius: "12px", fontSize: "12px" }}>Technicien</span></span>
        <button onClick={() => keycloak.logout()}
          style={{ padding: "6px 14px", background: "#e74c3c", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          Deconnexion
        </button>
      </div>

      <div style={{ background: "#2c3e50", color: "white", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
        <h1 style={{ margin: 0 }}>Dashboard Admin — Gestion des Incidents</h1>
        <p style={{ margin: "5px 0 0", opacity: 0.7 }}>Vue technicien — ENSA BM</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "15px", marginBottom: "20px" }}>
        {[
          { label: "Total", value: stats.total, color: "#3498db" },
          { label: "Nouveaux", value: stats.nouveau, color: "#e74c3c" },
          { label: "En cours", value: stats.enCours, color: "#f39c12" },
          { label: "Resolus", value: stats.resolu, color: "#27ae60" }
        ].map(s => (
          <div key={s.label} style={{ background: "white", padding: "20px", borderRadius: "8px", textAlign: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", borderTop: "4px solid " + s.color }}>
            <div style={{ fontSize: "36px", fontWeight: "bold", color: s.color }}>{s.value}</div>
            <div style={{ color: "#888", marginTop: "5px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "white", borderRadius: "8px", padding: "20px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
          <h2 style={{ margin: 0, color: "#2c3e50" }}>Tous les Incidents</h2>
          <button onClick={charger} style={{ padding: "8px 16px", background: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}>
            Rafraichir
          </button>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8f9fa" }}>
              {["Titre", "Description", "Priorite", "Statut", "Action"].map(h => (
                <th key={h} style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6", color: "#495057" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {incidents.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#888" }}>Aucun incident</td></tr>
            ) : (
              incidents.map(inc => (
                <tr key={inc.id} style={{ borderBottom: "1px solid #dee2e6" }}>
                  <td style={{ padding: "12px", fontWeight: "bold" }}>{inc.titre}</td>
                  <td style={{ padding: "12px", color: "#666", maxWidth: "200px" }}>{inc.description}</td>
                  <td style={{ padding: "12px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: "12px", fontSize: "12px", background: couleurPriorite(inc.priorite), color: "white" }}>
                      {inc.priorite}
                    </span>
                  </td>
                  <td style={{ padding: "12px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: "12px", fontSize: "12px", background: couleurStatut(inc.statut), color: "white" }}>
                      {inc.statut}
                    </span>
                  </td>
                  <td style={{ padding: "12px" }}>
                    <select value={inc.statut} onChange={e => changerStatut(inc.id, e.target.value)}
                      style={{ padding: "5px 10px", borderRadius: "5px", border: "1px solid #ddd", cursor: "pointer" }}>
                      <option value="NOUVEAU">Nouveau</option>
                      <option value="ASSIGNE">Assigne</option>
                      <option value="EN_COURS">En cours</option>
                      <option value="RESOLU">Resolu</option>
                      <option value="FERME">Ferme</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;