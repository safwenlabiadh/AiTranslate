import "./App.css";
import { useState } from "react";

function App() {
  const [reclamation, setReclamation] = useState("");
  const [translated, setTranslated] = useState("");
  const [sourceLang, setSourceLang] = useState("ar");
  const [targetLang, setTargetLang] = useState("fr");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendReclamation = async () => {
    if (!reclamation.trim()) {
      alert("Please enter text to translate");
      return;
    }

    if (sourceLang === targetLang) {
      alert("Source and target languages must be different");
      return;
    }

    setLoading(true);
    setError("");
    setTranslated("");

    try {
      const res = await fetch("http://127.0.0.1:8000/reclamation/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reclamation,
          source_lang: sourceLang,
          target_lang: targetLang,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Translation failed");
      }

      setTranslated(data.translated_reclamation);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    if (!translated) return;

    const oldSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(oldSource);
    setReclamation(translated);
    setTranslated("");
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial", maxWidth: 800 }}>
      <h2>📝 AI Reclamation Translator</h2>

      <div style={{ marginBottom: 20 }}>
        <label>From: </label>
        <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)}>
          <option value="ar" disabled={targetLang === "ar"}>Arabic (عربي)</option>
          <option value="fr" disabled={targetLang === "fr"}>French (Français)</option>
          <option value="en" disabled={targetLang === "en"}>English</option>
        </select>

        <button
          onClick={swapLanguages}
          style={{ margin: "0 10px", padding: 8 }}
        >
          ⇄ Swap
        </button>

        <label>To: </label>
        <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
          <option value="ar" disabled={sourceLang === "ar"}>Arabic (عربي)</option>
          <option value="fr" disabled={sourceLang === "fr"}>French (Français)</option>
          <option value="en" disabled={sourceLang === "en"}>English</option>
        </select>
      </div>

      <textarea
        rows="6"
        cols="70"
        placeholder="Enter reclamation text..."
        value={reclamation}
        onChange={(e) => setReclamation(e.target.value)}
      />

      <br /><br />

      <button onClick={sendReclamation} disabled={loading} style={{ padding: 10 }}>
        {loading ? "Translating..." : "Translate"}
      </button>

      {error && <p style={{ color: "red", marginTop: 10 }}>❌ {error}</p>}

      <h3 style={{ marginTop: 20 }}>📌 Translation Result:</h3>
      <div
        style={{
          backgroundColor: "#f2f2f2",
          padding: 15,
          borderRadius: 5,
          minHeight: 60,
        }}
      >
        {translated}
      </div>
    </div>
  );
}

export default App;