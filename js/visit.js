// The chosen day goes into the WhatsApp message; without JS the link still asks for location and hours.
const f=document.querySelector('.day'),go=document.getElementById('go');f.hidden=false;
// also after Back: the browser puts the chosen day in again without a word
const day=()=>{const i=f.querySelector('input:checked');if(i)go.href=i.dataset.href};f.addEventListener('change',day);addEventListener('pageshow',()=>{day();setTimeout(day)});day();
