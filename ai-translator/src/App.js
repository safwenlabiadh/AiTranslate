import "./App.css";
import { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [sourceLang, setSourceLang] = useState("ar");
  const [targetLang, setTargetLang] = useState("fr");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Valid language pairs
  const validPairs = {
    ar: ["fr", "en", "tn"],
    tn: ["fr", "en", "ar"],
    fr: ["ar", "tn", "en"],
    en: ["ar", "tn", "fr"],
  };

  const getAvailableTargets = () => {
    return validPairs[sourceLang] || [];
  };

  const handleSourceChange = (newSource) => {
    setSourceLang(newSource);
    const available = validPairs[newSource];
    if (!available.includes(targetLang)) {
      setTargetLang(available[0]);
    }
  };

  const translateText = async () => {
    if (!text.trim()) {
      alert("Please enter text to translate");
      return;
    }

    setLoading(true);
    setError("");
    setTranslated("");

    try {
      const res = await fetch("http://127.0.0.1:8000/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          source: sourceLang,
          target: targetLang,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Translation failed");
      }

      const data = await res.json();
      setTranslated(data.translated);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    const available = validPairs[targetLang];
    if (available.includes(sourceLang)) {
      setTargetLang(sourceLang);
    } else {
      setTargetLang(available[0]);
    }
    setText(translated);
    setTranslated("");
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h2>📝 AI Reclamation Translator</h2>

      <div style={{ marginBottom: 20 }}>
        <label>From: </label>
        <select value={sourceLang} onChange={(e) => handleSourceChange(e.target.value)}>
          <option value="ar">Arabic (عربي)</option>
          <option value="tn">Tunisian (التونسية)</option>
          <option value="fr">French (Français)</option>
          <option value="en">English</option>
        </select>

        <button
          onClick={swapLanguages}
          style={{ margin: "0 10px", padding: 8 }}
        >
          ⇄ Swap
        </button>

        <label>To: </label>
        <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
          {targetLang === "ar" && <option value="ar">Arabic (عربي)</option>}
          {targetLang === "tn" && <option value="tn">Tunisian (التونسية)</option>}
          {getAvailableTargets().includes("ar") && <option value="ar">Arabic (عربي)</option>}
          {getAvailableTargets().includes("tn") && <option value="tn">Tunisian (التونسية)</option>}
          {getAvailableTargets().includes("fr") && <option value="fr">French (Français)</option>}
          {getAvailableTargets().includes("en") && <option value="en">English</option>}
        </select>
      </div>

      <textarea
        rows="6"
        cols="60"
        placeholder="Enter text to translate..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <br /><br />
      <button onClick={translateText} disabled={loading} style={{ padding: 10 }}>
        {loading ? "Translating..." : "Translate"}
      </button>

      {error && <p style={{ color: "red" }}>❌ {error}</p>}

      <h3>📌 Translation Result:</h3>
      <p
        style={{
          backgroundColor: "#f0f0f0",
          padding: 10,
          borderRadius: 5,
          minHeight: 50,
        }}
      >
        {translated}
      </p>
    </div>
  );
}

export default App;