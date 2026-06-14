"use client";

import { useState, useRef } from "react";
import { DEFAULT_HARMONIZATION_PROMPT } from "@/lib/prompts";

export default function Home() {
  const [original, setOriginal] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [result, setResult] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(DEFAULT_HARMONIZATION_PROMPT);
  const [intensity, setIntensity] = useState("sutil");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => {
      setOriginal(reader.result as string);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }

  async function gerar() {
    if (!original) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/harmonizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: original, mimeType, prompt, intensity }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ? `${data.error} ${data.detail}` : data.error || "Erro.");
        return;
      }
      setResult(data.imageBase64);
      setModel(data.model || null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro de rede.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Harmoniza Lab 🧪</h1>
      <p className="subtitle">
        Laboratório de testes — ajuste o prompt e a intensidade até o resultado ficar realista e desejável.
      </p>

      <div className="grid">
        <div className="panel">
          <label>Foto do rosto</label>
          <div className="dropzone" onClick={() => fileInput.current?.click()}>
            {original ? "Trocar foto" : "Clique para enviar uma foto (frente, boa luz)"}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          <label>Intensidade</label>
          <select value={intensity} onChange={(e) => setIntensity(e.target.value)}>
            <option value="sutil">Muito sutil</option>
            <option value="moderada">Moderada</option>
            <option value="marcante">Mais marcante</option>
          </select>

          <label>Prompt (edite para iterar)</label>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} />

          <button onClick={gerar} disabled={!original || loading}>
            {loading ? "Gerando..." : "Gerar harmonização"}
          </button>

          {error && <div className="error">{error}</div>}
        </div>

        <div className="panel">
          <div className="compare">
            <figure>
              <figcaption>Antes</figcaption>
              {original ? (
                <img src={original} alt="Original" />
              ) : (
                <div className="placeholder">Envie uma foto</div>
              )}
            </figure>
            <figure>
              <figcaption>Depois</figcaption>
              {result ? (
                <img src={result} alt="Harmonizado" />
              ) : (
                <div className="placeholder">
                  {loading ? "Gerando resultado..." : "O resultado aparece aqui"}
                </div>
              )}
            </figure>
          </div>
          {result && (
            <div>
              <a className="download" href={result} download="harmonizacao.png">
                ↓ Baixar resultado
              </a>
              {model && <div className="badge">modelo: {model}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
