import React, { useState, useEffect } from 'react';
import axios from 'axios';

const INCIDENT_API = "";
const CHAT_API = "http://localhost:8083";
const COMMENT_API = "http://localhost:8082";

function App({ keycloak }) {
  const [page, setPage] = useState("incidents");
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState({ titre: "", description: "", priorite: "MOYENNE" });
  const [message, setMessage] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [comments, setComments] = useState({});
  const [commentInput, setCommentInput] = useState({});
  const [showComments, setShowComments] = useState({});

  const username = keycloak?.tokenParsed?.preferred_username || "utilisateur";

  useEffect(() => { chargerIncidents(); }, []);

  const chargerIncidents = async () => {
    try {
      const res = await axios.get(INCIDENT_API + "/api/incidents");
      setIncidents(res.data);
    } catch (e) { console.error(e); }
  };

  const creerIncident = async () => {
    try {
      await axios.post(INCIDENT_API + "/api/incidents", form);
      setMessage("Incident cree avec succes !");
      setForm({ titre: "", description: "", priorite: "MOYENNE" });
      chargerIncidents();
    } catch (e) { setMessage("Erreur lors de la creation"); }
  };

  const changerStatut = async (id, statut) => {
    await axios.patch(INCIDENT_API + "/api/incidents/" + id + "/statut?statut=" + statut);
    chargerIncidents();
  };

  const chargerCommentaires = async (incidentId) => {
    try {
      const res = await axios.get(COMMENT_API + "/api/comments/incident/" + incidentId);
      setComments(prev => ({ ...prev, [incidentId]: res.data }));
    } catch (e) { console.error(e); }
  };

  const toggleComments = (incidentId) => {
    const newShow = !showComments[incidentId];
    setShowComments(prev => ({ ...prev, [incidentId]: newShow }));
    if (newShow) chargerCommentaires(incidentId);
  };

  const ajouterCommentaire = async (incidentId) => {
    if (!commentInput[incidentId]) return;
    try {
      await axios.post(COMMENT_API + "/api/comments", {
        incidentId: incidentId,
        auteurId: username,
        contenu: commentInput[incidentId]
      });
      setCommentInput(prev => ({ ...prev, [incidentId]: "" }));
      chargerCommentaires(incidentId);
    } catch (e) { console.error(e); }
  };

  const demarrerChat = async () => {
    try {
      const res = await axios.post(CHAT_API + "/api/chat/start", {
        utilisateurId: username,
        probleme: ""
      });
      setConversationId(res.data.id);
      setChatMessages([{ expediteur: "BOT", message: "Bonjour " + username + " ! Decrivez votre probleme." }]);
    } catch (e) { console.error(e); }
  };

  const envoyerMessage = async () => {
    if (!chatInput.trim() || !conversationId) return;
    const userMsg = { expediteur: "USER", message: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    try {
      const res = await axios.post(CHAT_API + "/api/chat/" + conversationId + "/message", { message: chatInput });
      setChatMessages(prev => [...prev, { expediteur: "BOT", message: res.data.message }]);
    } catch (e) { console.error(e); }
  };

  return (
    <div style={{ fontFamily: "Arial", maxWidth: "900px", margin: "0 auto", padding: "20px" }}>

      <div style={{ background: "#2c3e50", color: "white", padding: "12px 20px", borderRadius: "8px", marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Connecte en tant que : <strong>{username}</strong></span>
        <button onClick={() => keycloak.logout()}
          style={{ padding: "6px 14px", background: "#e74c3c", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          Deconnexion
        </button>
      </div>

      <h1 style={{ color: "#2c3e50", borderBottom: "3px solid #3498db", paddingBottom: "10px" }}>
        Systeme de Gestion des Incidents
      </h1>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        {["incidents", "chat"].map(p => (
          <button key={p} onClick={() => { setPage(p); if (p === "chat" && !conversationId) demarrerChat(); }}
            style={{ padding: "10px 20px", background: page === p ? "#3498db" : "#ecf0f1", color: page === p ? "white" : "#333", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
            {p === "incidents" ? "Incidents" : "Chat Bot"}
          </button>
        ))}
      </div>

      {page === "incidents" && (
        <div>
          <div style={{ background: "#f8f9fa", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
            <h2 style={{ color: "#3498db" }}>Creer un Incident</h2>
            <input placeholder="Titre de l incident" value={form.titre}
              onChange={e => setForm({...form, titre: e.target.value})}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <textarea placeholder="Description detaillee" value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", height: "80px", boxSizing: "border-box" }} />
            <select value={form.priorite} onChange={e => setForm({...form, priorite: e.target.value})}
              style={{ padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ddd", marginRight: "10px" }}>
              <option value="BASSE">Basse</option>
              <option value="MOYENNE">Moyenne</option>
              <option value="HAUTE">Haute</option>
              <option value="CRITIQUE">Critique</option>
            </select>
            <button onClick={creerIncident}
              style={{ padding: "10px 20px", background: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
              Creer l incident
            </button>
            {message && <p style={{ color: "green", marginTop: "10px" }}>{message}</p>}
          </div>

          <h2 style={{ color: "#2c3e50" }}>Liste des Incidents ({incidents.length})</h2>
          {incidents.length === 0 ? (
            <p style={{ color: "#888", fontStyle: "italic" }}>Aucun incident pour le moment.</p>
          ) : (
            incidents.map(inc => (
              <div key={inc.id} style={{ background: "white", border: "1px solid #e0e0e0", borderRadius: "8px", padding: "15px", marginBottom: "10px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ margin: 0, color: "#2c3e50" }}>{inc.titre}</h3>
                  <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold",
                    background: inc.statut === "NOUVEAU" ? "#3498db" : inc.statut === "RESOLU" ? "#27ae60" : "#f39c12", color: "white" }}>
                    {inc.statut}
                  </span>
                </div>
                <p style={{ color: "#666", margin: "8px 0" }}>{inc.description}</p>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "12px", color: "#888" }}>Priorite: <strong>{inc.priorite}</strong></span>
                  <select value={inc.statut} onChange={e => changerStatut(inc.id, e.target.value)}
                    style={{ padding: "4px 8px", borderRadius: "5px", border: "1px solid #ddd", fontSize: "12px" }}>
                    <option value="NOUVEAU">Nouveau</option>
                    <option value="ASSIGNE">Assigne</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="RESOLU">Resolu</option>
                    <option value="FERME">Ferme</option>
                  </select>
                  <button onClick={() => toggleComments(inc.id)}
                    style={{ padding: "4px 12px", background: showComments[inc.id] ? "#95a5a6" : "#27ae60", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "12px" }}>
                    {showComments[inc.id] ? "Masquer" : "Commentaires"}
                  </button>
                </div>

                {showComments[inc.id] && (
                  <div style={{ marginTop: "12px", borderTop: "1px solid #eee", paddingTop: "12px" }}>
                    <h4 style={{ margin: "0 0 8px", color: "#555" }}>Commentaires</h4>
                    {comments[inc.id] && comments[inc.id].length > 0 ? (
                      comments[inc.id].map(c => (
                        <div key={c.id} style={{ background: "#f8f9fa", padding: "8px 12px", borderRadius: "5px", marginBottom: "6px", fontSize: "13px" }}>
                          <strong style={{ color: "#3498db" }}>{c.auteurId}</strong> : {c.contenu}
                        </div>
                      ))
                    ) : (
                      <p style={{ color: "#888", fontSize: "13px", fontStyle: "italic" }}>Aucun commentaire.</p>
                    )}
                    <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                      <input
                        placeholder="Ajouter un commentaire..."
                        value={commentInput[inc.id] || ""}
                        onChange={e => setCommentInput(prev => ({ ...prev, [inc.id]: e.target.value }))}
                        onKeyPress={e => e.key === "Enter" && ajouterCommentaire(inc.id)}
                        style={{ flex: 1, padding: "8px", borderRadius: "5px", border: "1px solid #ddd", fontSize: "13px" }}
                      />
                      <button onClick={() => ajouterCommentaire(inc.id)}
                        style={{ padding: "8px 14px", background: "#3498db", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "13px" }}>
                        Envoyer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {page === "chat" && (
        <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", overflow: "hidden" }}>
          <div style={{ background: "#2c3e50", padding: "15px", color: "white" }}>
            <h2 style={{ margin: 0 }}>Chat Bot - Assistant IT</h2>
            <p style={{ margin: "5px 0 0", opacity: 0.7, fontSize: "13px" }}>Decrivez votre probleme, je vous aide !</p>
          </div>
          <div style={{ height: "350px", overflowY: "auto", padding: "15px", background: "#f8f9fa" }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ marginBottom: "12px", display: "flex", justifyContent: msg.expediteur === "USER" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "70%", padding: "10px 14px",
                  borderRadius: msg.expediteur === "USER" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  background: msg.expediteur === "USER" ? "#3498db" : "white",
                  color: msg.expediteur === "USER" ? "white" : "#333",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)", fontSize: "14px" }}>
                  {msg.message}
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: "15px", borderTop: "1px solid #e0e0e0", display: "flex", gap: "10px" }}>
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyPress={e => e.key === "Enter" && envoyerMessage()}
              placeholder="Tapez votre message..."
              style={{ flex: 1, padding: "10px", borderRadius: "20px", border: "1px solid #ddd", outline: "none" }} />
            <button onClick={envoyerMessage}
              style={{ padding: "10px 20px", background: "#3498db", color: "white", border: "none", borderRadius: "20px", cursor: "pointer", fontWeight: "bold" }}>
              Envoyer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;