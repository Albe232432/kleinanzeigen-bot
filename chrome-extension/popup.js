// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const statusNode=document.querySelector("#status"),logNode=document.querySelector("#log");
function render(state={}){statusNode.textContent=state.status||"Bereit.";statusNode.classList.toggle("error",Boolean(state.error));logNode.textContent=(state.log||[]).join("\n")||"Noch kein Ablauf.";document.querySelector("#start").disabled=Boolean(state.running)}
async function state(){render((await chrome.storage.local.get("runnerState")).runnerState)}
async function activeTab(){const[t]=await chrome.tabs.query({active:true,currentWindow:true});if(!t?.id||!t.url?.startsWith("https://<scrubbed-url-domain>"))throw Error("Öffne zuerst Meins > Anzeigen.");return t}
document.querySelector("#start").onclick=async()=>{try{const t=await activeTab();await chrome.tabs.sendMessage(t.id,{type:"START_RENEW_ALL"});await state()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
document.querySelector("#stop").onclick=async()=>{const t=await activeTab();await chrome.tabs.sendMessage(t.id,{type:"STOP_RENEW_ALL"});await state()};
document.querySelector("#copy").onclick=async()=>{const x=(await chrome.storage.local.get("runnerState")).runnerState;await navigator.clipboard.writeText((x?.log||[]).join("\n"));statusNode.textContent="Protokoll kopiert."};
document.querySelector("#clear").onclick=async()=>{await chrome.storage.local.remove("runnerState");await state()};
chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.runnerState)render(changes.runnerState.newValue)});state();
