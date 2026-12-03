// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";

const statusNode = document.querySelector("#status");
const fileInput = document.querySelector("#import-file");
const importButton = document.querySelector("#import");
let importedAd = null;

function setStatus(message, error = false) {
  statusNode.textContent = message;
  statusNode.classList.toggle("error", error);
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("https://<scrubbed-url-domain>")) {
    throw new Error("Öffne zuerst ein Anzeigenformular auf kleinanzeigen.de.");
  }
  return tab;
}

function readForm() {
  const first = (...selectors) => selectors.map((s) => document.querySelector(s)).find(Boolean);
  const value = (...selectors) => first(...selectors)?.value?.trim?.() || "";
  const selectedText = (...selectors) => {
    const node = first(...selectors);
    return node?.selectedOptions?.[0]?.textContent?.trim() || "";
  };
  const parsePrice = (raw) => {
    const normalized = raw.replace(/[^0-9,.-]/g, "").replace(",", ".");
    const number = Number.parseFloat(normalized);
    return Number.isFinite(number) ? number : 0;
  };

  return {
    active: true,
    title: value("#postad-title", "input[name='title']", "input[id*='title']"),
    description: value("#pstad-descrptn", "textarea[name='description']", "textarea[id*='description']"),
    category: selectedText("select[name='category']", "select[id*='category']"),
    price: parsePrice(value("#postad-price", "input[name='price']", "input[id*='price']")),
    price_type: "NEGOTIABLE"
  };
}

function fillForm(ad) {
  const first = (...selectors) => selectors.map((s) => document.querySelector(s)).find(Boolean);
  const set = (newValue, ...selectors) => {
    const node = first(...selectors);
    if (!node || newValue === undefined || newValue === null) return false;
    const descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, "value");
    if (descriptor?.set) descriptor.set.call(node, String(newValue));
    else node.value = String(newValue);
    node.dispatchEvent(new Event("input", { bubbles: true }));
    node.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };

  const changed = [
    set(ad.title, "#postad-title", "input[name='title']", "input[id*='title']"),
    set(ad.description, "#pstad-descrptn", "textarea[name='description']", "textarea[id*='description']"),
    set(ad.price, "#postad-price", "input[name='price']", "input[id*='price']")
  ].filter(Boolean).length;
  return changed;
}

async function runInPage(func, args = []) {
  const tab = await activeTab();
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args });
  return result;
}

document.querySelector("#export").addEventListener("click", async () => {
  try {
    setStatus("Lese Formular …");
    const ad = await runInPage(readForm);
    if (!ad.title && !ad.description) throw new Error("Kein ausgefülltes Anzeigenformular gefunden.");
    const blob = new Blob([JSON.stringify(ad, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const safeTitle = (ad.title || "anzeige").toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-").replace(/^-|-$/g, "");
    await chrome.downloads.download({ url, filename: `kleinanzeigen-${safeTitle || "anzeige"}.json`, saveAs: true });
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("JSON wurde erstellt.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

fileInput.addEventListener("change", async () => {
  try {
    const file = fileInput.files?.[0];
    importedAd = file ? JSON.parse(await file.text()) : null;
    if (!importedAd || typeof importedAd !== "object") throw new Error("Ungültige JSON-Datei.");
    importButton.disabled = false;
    setStatus(`${file.name} ist bereit.`);
  } catch (error) {
    importedAd = null;
    importButton.disabled = true;
    setStatus(error.message || String(error), true);
  }
});

importButton.addEventListener("click", async () => {
  try {
    if (!importedAd) throw new Error("Wähle zuerst eine JSON-Datei aus.");
    const changed = await runInPage(fillForm, [importedAd]);
    if (!changed) throw new Error("Keine unterstützten Formularfelder gefunden.");
    setStatus(`${changed} Felder wurden befüllt. Bitte alles prüfen.`);
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});
