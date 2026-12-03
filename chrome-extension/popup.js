// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const statusNode=document.querySelector("#status"),logNode=document.querySelector("#log"),pauseInput=document.querySelector("#pauseSeconds");
function render(state={}){statusNode.textContent=state.status||"Bereit.";statusNode.classList.toggle("error",Boolean(state.error));logNode.textContent=(state.log||[]).join("\n")||"Noch kein Ablauf.";document.querySelector("#start").disabled=Boolean(state.running)}
function validPause(){const value=Number.parseInt(pauseInput.value,10);if(!Number.isFinite(value)||value<1||value>3600)throw Error("Die Pause muss zwischen 1 und 3600 Sekunden liegen.");return value}
async function load(){const data=await chrome.storage.local.get(["runnerState","pauseSeconds"]);pauseInput.value=String(data.pauseSeconds??10);render(data.runnerState)}
async function activeTab(){const[t]=await chrome.tabs.query({active:true,currentWindow:true});if(!t?.id||!t.url?.startsWith("https://<scrubbed-url-domain>"))throw Error("Öffne zuerst Meins > Anzeigen.");return t}
pauseInput.addEventListener("change",async()=>{try{const seconds=validPause();await chrome.storage.local.set({pauseSeconds:seconds});statusNode.textContent=`Pause gespeichert: ${seconds} Sekunden.`;statusNode.classList.remove("error")}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}});
document.querySelector("#start").onclick=async()=>{try{const seconds=validPause();await chrome.storage.local.set({pauseSeconds:seconds});const t=await activeTab();await chrome.tabs.sendMessage(t.id,{type:"START_RENEW_ALL",pauseSeconds:seconds});await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
document.querySelector("#stop").onclick=async()=>{try{const t=await activeTab();await chrome.tabs.sendMessage(t.id,{type:"STOP_RENEW_ALL"});await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
document.querySelector("#copy").onclick=async()=>{const x=(await chrome.storage.local.get("runnerState")).runnerState;await navigator.clipboard.writeText((x?.log||[]).join("\n"));statusNode.textContent="Protokoll kopiert."};
document.querySelector("#clear").onclick=async()=>{await chrome.storage.local.remove("runnerState");await load()};
chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.runnerState)render(changes.runnerState.newValue)});load();
