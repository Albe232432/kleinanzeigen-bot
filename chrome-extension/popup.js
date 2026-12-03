// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const $=s=>document.querySelector(s),statusNode=$("#status"),logNode=$("#log"),summaryNode=$("#summary");
function number(id,min,max){const n=Number.parseInt($(id).value,10);if(!Number.isFinite(n)||n<min||n>max)throw Error(`${id}: Wert muss zwischen ${min} und ${max} liegen.`);return n}
function settings(){const pauseMin=number("#pauseMin",1,3600),pauseMax=number("#pauseMax",1,3600);if(pauseMin>pauseMax)throw Error("Die Mindestpause darf nicht größer als die Höchstpause sein.");return{pauseMin,pauseMax,maxAds:number("#maxAds",1,500),maxPages:number("#maxPages",1,100)}}
async function tab(){const[t]=await chrome.tabs.query({active:true,currentWindow:true});if(!t?.id||!t.url?.startsWith("https://<scrubbed-url-domain>"))throw Error("Öffne zuerst Meins > Anzeigen.");return t}
function render(s={}){statusNode.textContent=s.status||"Bereit.";statusNode.classList.toggle("error",!!s.error);logNode.textContent=(s.log||[]).join("\n")||"Noch kein Protokoll.";summaryNode.textContent=[`Modus: ${s.mode||"-"}`,`Seite: ${s.page||1}`,`Erfolgreich: ${s.renewed||0}`,`Übersprungen: ${s.skipped||0}`,`Fehler: ${s.errors||0}`,`Gefunden: ${s.found||0}`,`Dauer: ${s.startedAt?Math.max(0,Math.round((Date.now()-s.startedAt)/1000))+" Sek.":"-"}`].join("\n");$("#start").disabled=!!s.running;$("#resume").disabled=!!s.running||!s.canResume}
async function load(){const d=await chrome.storage.local.get(["runnerState","settings"]),x=d.settings||{};for(const[k,v]of Object.entries({pauseMin:8,pauseMax:15,maxAds:25,maxPages:10,...x}))if($("#"+k))$("#"+k).value=v;render(d.runnerState)}
async function send(type,extra={}){const t=await tab(),cfg=settings();await chrome.storage.local.set({settings:cfg});return chrome.tabs.sendMessage(t.id,{type,settings:cfg,...extra})}
$("#preview").onclick=async()=>{try{await send("PREVIEW_ALL");await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
$("#start").onclick=async()=>{try{await send("START_RENEW_ALL");await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
$("#resume").onclick=async()=>{try{await send("RESUME_RENEW_ALL");await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
$("#stop").onclick=async()=>{try{await send("STOP_RENEW_ALL");await load()}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
$("#schedule").onclick=async()=>{try{const hours=number("#scheduleHours",1,720);await chrome.runtime.sendMessage({type:"SET_SCHEDULE",hours});statusNode.textContent=`Prüfung alle ${hours} Stunden gespeichert.`}catch(e){statusNode.textContent=`Fehler: ${e.message}`;statusNode.classList.add("error")}};
$("#scheduleOff").onclick=async()=>{await chrome.runtime.sendMessage({type:"CLEAR_SCHEDULE"});statusNode.textContent="Prüfzeitplan ausgeschaltet."};
$("#copy").onclick=async()=>{const s=(await chrome.storage.local.get("runnerState")).runnerState;await navigator.clipboard.writeText((s?.log||[]).join("\n"));statusNode.textContent="Protokoll kopiert."};
$("#clear").onclick=async()=>{await chrome.storage.local.remove("runnerState");await load()};chrome.storage.onChanged.addListener((c,a)=>{if(a==="local"&&c.runnerState)render(c.runnerState.newValue)});load();
