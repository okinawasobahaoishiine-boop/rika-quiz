'use strict';
const verifiedMotionChannel='rika-pet-verified-v1';
const parentOrigin=location.origin;
const sceneProp=(()=>{const k=new URLSearchParams(location.search).get('prop');return ['mat','cushion','ball'].includes(k)?k:null})();
function emit(type,detail={}){if(parent!==window&&parentOrigin!=='null')parent.postMessage({channel:verifiedMotionChannel,type,...detail},parentOrigin)}
function listen(handler){window.addEventListener('message',e=>{if(e.source===parent&&e.origin===parentOrigin&&e.data?.channel===verifiedMotionChannel&&typeof e.data.type==='string')handler(e.data)})}
const normEvent=(canvas,e)=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
