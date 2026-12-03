// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";

const statusNode = document.querySelector("#status");
const renewButton = document.querySelector("#renew");

function setStatus(message, error = false) {
  statusNode.textContent = message;
  statusNode.classList.toggle("error", error);
}

async function runInPage(func) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("https://<scrubbed-url-domain>")) {
    throw new Error("Öffne zuerst deine Anzeigen auf kleinanzeigen.de.");
  }
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func
  });
  return result;
}

function findRenewButtons() {
  const visible = (element) => {
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
  };
  const controls = [...document.querySelectorAll("button, a")];
  const matches = controls.filter((element) => {
    const text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    return visible(element) && (text === "verlängern" || text === "anzeige verlängern");
  });
  matches.forEach((element) => {
    element.style.outline = "3px solid #86b817";
    element.style.outlineOffset = "3px";
  });
  matches[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
  return matches.length;
}

function clickFirstRenewButton() {
  const blockedWords = ["hochschieben", "top-anzeige", "highlight", "plus", "premium"];
  const pageText = (document.body.innerText || "").toLowerCase();
  const controls = [...document.querySelectorAll("button, a")];
  const target = controls.find((element) => {
    const text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    return text === "verlängern" || text === "anzeige verlängern";
  });
  if (!target) return { ok: false, reason: "Kein Verlängern-Button gefunden." };
  const context = (target.closest("article, li, section, div")?.innerText || "").toLowerCase();
  if (blockedWords.some((word) => context.includes(word)) && !context.includes("kostenlos")) {
    return { ok: false, reason: "Kostenpflichtige Option erkannt. Es wurde nichts angeklickt." };
  }
  target.click();
  return { ok: true };
}

document.querySelector("#scan").addEventListener("click", async () => {
  try {
    const count = await runInPage(findRenewButtons);
    renewButton.disabled = count < 1;
    setStatus(count ? `${count} verlängerbare Anzeige(n) gefunden.` : "Aktuell wurde kein Verlängern-Button gefunden.", !count);
  } catch (error) {
    renewButton.disabled = true;
    setStatus(error.message || String(error), true);
  }
});

document.querySelector("#renew").addEventListener("click", async () => {
  try {
    const result = await runInPage(clickFirstRenewButton);
    if (!result.ok) throw new Error(result.reason);
    setStatus("Verlängerung geöffnet. Buche keine Option, falls ein Preis angezeigt wird.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});
