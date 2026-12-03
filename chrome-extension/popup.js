// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";

const statusNode = document.querySelector("#status");
const diagnosticsNode = document.querySelector("#diagnostics");
const renewButton = document.querySelector("#renew");
let lastReport = "Noch keine Prüfung durchgeführt.";

function setStatus(message, error = false) {
  statusNode.textContent = message;
  statusNode.classList.toggle("error", error);
}

async function runInPage(func) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("https://<scrubbed-url-domain>")) {
    throw new Error("Öffne zuerst 'Meins > Anzeigen' auf kleinanzeigen.de.");
  }
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func
  });
  return { result, url: tab.url };
}

function diagnosePage() {
  const normalize = (text) => (text || "").replace(/\s+/g, " ").trim();
  const visible = (element) => {
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
  };
  const isDisabled = (element) =>
    element.disabled === true ||
    element.getAttribute("aria-disabled") === "true" ||
    element.hasAttribute("disabled") ||
    element.classList.contains("disabled") ||
    window.getComputedStyle(element).pointerEvents === "none";

  const buttons = [...document.querySelectorAll("button, a")].filter((element) => {
    const text = normalize(element.textContent).toLowerCase();
    return visible(element) && (text === "verlängern" || text === "anzeige verlängern");
  });

  const entries = buttons.map((button, index) => {
    const card = button.closest("article, li, [class*='ad-listitem'], [class*='card'], section") || button.parentElement?.parentElement;
    const cardText = normalize(card?.innerText);
    const endMatch = cardText.match(/Endet am \d{1,2}\.\d{1,2}\.\d{4}/i);
    const heading = card?.querySelector("h1, h2, h3, h4, [class*='title']");
    return {
      index: index + 1,
      title: normalize(heading?.textContent) || "Titel nicht erkannt",
      ends: endMatch?.[0] || "Ablaufdatum nicht erkannt",
      disabled: isDisabled(button),
      tag: button.tagName,
      ariaDisabled: button.getAttribute("aria-disabled"),
      hasDisabledAttribute: button.hasAttribute("disabled"),
      className: String(button.className).slice(0, 180)
    };
  });

  const enabled = buttons.filter((button) => !isDisabled(button));
  buttons.forEach((button) => {
    button.style.outline = isDisabled(button) ? "3px solid #c33" : "3px solid #86b817";
    button.style.outlineOffset = "3px";
  });
  enabled[0]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return {
    pageTitle: document.title,
    totalControls: document.querySelectorAll("button, a").length,
    renewButtons: buttons.length,
    enabledRenewButtons: enabled.length,
    disabledRenewButtons: buttons.length - enabled.length,
    entries
  };
}

function clickFirstEnabledRenew() {
  const normalize = (text) => (text || "").replace(/\s+/g, " ").trim().toLowerCase();
  const disabled = (element) =>
    element.disabled === true || element.getAttribute("aria-disabled") === "true" ||
    element.hasAttribute("disabled") || element.classList.contains("disabled") ||
    window.getComputedStyle(element).pointerEvents === "none";
  const target = [...document.querySelectorAll("button, a")].find((element) => {
    const text = normalize(element.textContent);
    return (text === "verlängern" || text === "anzeige verlängern") && !disabled(element);
  });
  if (!target) return { ok: false, reason: "Kein aktiver Verlängern-Button gefunden." };
  target.click();
  return { ok: true };
}

function formatReport(payload) {
  const report = payload.result;
  const lines = [
    `URL: ${payload.url}`,
    `Seitentitel: ${report.pageTitle}`,
    `Buttons/Links insgesamt: ${report.totalControls}`,
    `Verlängern gefunden: ${report.renewButtons}`,
    `Davon aktiv: ${report.enabledRenewButtons}`,
    `Davon deaktiviert: ${report.disabledRenewButtons}`,
    ""
  ];
  report.entries.forEach((entry) => {
    lines.push(`#${entry.index} ${entry.disabled ? "DEAKTIVIERT" : "AKTIV"}`);
    lines.push(`Titel: ${entry.title}`);
    lines.push(`Ablauf: ${entry.ends}`);
    lines.push(`HTML: ${entry.tag}, aria-disabled=${entry.ariaDisabled}, disabled=${entry.hasDisabledAttribute}`);
    lines.push(`Klassen: ${entry.className || "keine"}`, "");
  });
  if (!report.renewButtons) {
    lines.push("Mögliche Ursache: Seitentext oder HTML-Struktur wurde geändert, oder die Anzeigenübersicht ist noch nicht vollständig geladen.");
  } else if (!report.enabledRenewButtons) {
    lines.push("Ergebnis: Alle gefundenen Verlängern-Buttons sind deaktiviert. Die Erweiterung klickt deshalb absichtlich nichts an.");
  }
  return lines.join("\n");
}

document.querySelector("#scan").addEventListener("click", async () => {
  try {
    setStatus("Prüfe Seite …");
    const payload = await runInPage(diagnosePage);
    lastReport = formatReport(payload);
    diagnosticsNode.textContent = lastReport;
    renewButton.disabled = payload.result.enabledRenewButtons < 1;
    setStatus(
      payload.result.enabledRenewButtons
        ? `${payload.result.enabledRenewButtons} aktive Verlängerung(en) gefunden.`
        : `Keine aktive Verlängerung. ${payload.result.disabledRenewButtons} deaktivierte gefunden.`,
      payload.result.enabledRenewButtons < 1
    );
  } catch (error) {
    renewButton.disabled = true;
    lastReport = `Fehler: ${error.message || String(error)}`;
    diagnosticsNode.textContent = lastReport;
    setStatus(lastReport, true);
  }
});

document.querySelector("#renew").addEventListener("click", async () => {
  try {
    const { result } = await runInPage(clickFirstEnabledRenew);
    if (!result.ok) throw new Error(result.reason);
    setStatus("Aktiven Verlängern-Button angeklickt. Bitte die Folgeseite kontrollieren.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

document.querySelector("#copy").addEventListener("click", async () => {
  await navigator.clipboard.writeText(lastReport);
  setStatus("Diagnose wurde kopiert.");
});
