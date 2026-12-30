// The enquiry: checked here, written out as a message, and handed to WhatsApp by the visitor's own tap. Nothing is stored and nothing is sent by the page.
const d=document,ar=d.documentElement.lang==='ar',form=d.querySelector('.sc-form'),out=d.querySelector('.sc-msg'),area=d.getElementById('s-msg'),send=d.getElementById('s-send'),said=d.getElementById('s-said'),F=form.elements;
const west=s=>s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,c=>c.charCodeAt()&15),val=n=>F[n].value.replace(/\s+/g,' ').trim();
const today=()=>{const n=new Date;return new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)};F.date.min=today();
const T=ar?{need:'هذا الحقل مطلوب.',phone:'اكتب رقماً صحيحاً، مثل 05xxxxxxxx.',count:'اكتب العدد بالأرقام، من 1 فأكثر.',date:'اختر تاريخاً قادماً.',copied:'نُسخت الرسالة.',nocopy:'حدّد النص وانسخه يدوياً.'}:{need:'This field is required.',phone:'Enter a valid number, for example 05xxxxxxxx.',count:'Enter the number in digits, 1 or more.',date:'Choose a date that has not passed.',copied:'Message copied.',nocopy:'Select the text and copy it by hand.'};
const wrong={school:()=>!val('school')&&T.need,who:()=>!val('who')&&T.need,stage:()=>!val('stage')&&T.need,
 phone:()=>{const v=west(val('phone'));return!v?T.need:!/^\+?[\d\s()-]+$/.test(v)||!/^\d{9,15}$/.test(v.replace(/\D/g,''))?T.phone:''},
 count:()=>{const v=west(val('count'));return!v?T.need:/^\d{1,4}$/.test(v)&&+v>0?'':T.count},
 date:()=>F.date.validity.badInput||F.date.value&&F.date.value<today()?T.date:''};
const mark=n=>{const m=wrong[n]()||'',e=d.getElementById(`s-${n}-e`);e.textContent=m;if(m){F[n].setAttribute('aria-invalid','true');F[n].setAttribute('aria-describedby',e.id)}else{F[n].removeAttribute('aria-invalid');F[n].removeAttribute('aria-describedby')}return!m};
for(const n in wrong)F[n].addEventListener(n==='stage'||n==='date'?'change':'input',()=>{if(F[n].hasAttribute('aria-invalid'))mark(n)});
const link=()=>{send.href=form.dataset.wa+'?text='+encodeURIComponent(area.value)};
form.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(wrong).filter(n=>!mark(n));if(bad.length){F[bad[0]].focus({preventScroll:true});F[bad[0]].scrollIntoView({block:'center',behavior:'instant'});return}
 const day=F.date.value?new Date(F.date.value+'T12:00').toLocaleDateString(ar?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'',note=F.note.value.trim();
 const rows=ar?[['اسم المدرسة',val('school')],['اسم المنسق',val('who')],['رقم التواصل',west(val('phone'))],['المرحلة الدراسية',val('stage')],['عدد الطلاب المتوقع',+west(val('count'))],['التاريخ المقترح',day],['ملاحظات',note]]:[['School',val('school')],['Coordinator',val('who')],['Contact number',west(val('phone'))],['Stage',val('stage')],['Expected number of students',+west(val('count'))],['Suggested date',day],['Notes',note]];
 area.value=(ar?'السلام عليكم، نرغب في الاستفسار عن رحلة مدرسية إلى زوتك.\n\n':'Hello, we would like to ask about a school trip to ZOOTIC.\n\n')+rows.filter(r=>r[1]).map(r=>r.join(': ')).join('\n');link();said.textContent='';form.hidden=true;out.hidden=false;out.focus({preventScroll:true});out.scrollIntoView({block:'nearest'})});
area.addEventListener('input',link);
d.getElementById('s-back').addEventListener('click',()=>{out.hidden=true;form.hidden=false;F.school.focus()});
d.getElementById('s-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(area.value);said.textContent=T.copied}catch{area.focus();area.select();said.textContent=T.nocopy}});
// until this line has run the button is shut: a form sent without this file would put a name and a number into the address
form.querySelector('[type=submit]').disabled=false;
