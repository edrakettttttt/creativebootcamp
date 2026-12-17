/* Formulieren: openen, versturen via Web3Forms (komt binnen als e-mail), bedankje tonen. */
(()=>{
const dlg=document.getElementById('dlg');if(!dlg||!dlg.showModal)return;
const form=document.getElementById('dlgForm'),done=document.getElementById('dlgDone'),msg=document.getElementById('dlgMsg'),btn=document.getElementById('dlgSend');
const title=document.getElementById('dlgTitle'),lede=document.getElementById('dlgLede');
const txt=JSON.parse(document.getElementById('dlgTxt').textContent);
const subjects={toegang:'Aanvraag toegang 30 dagen online',contact:'Bericht via creativebootcamp.nl',offerte:'Offerte-aanvraag Creative Bootcamp'};
let opener=null;

/* *woord* tussen sterretjes wordt het brede accent. Bewust zonder innerHTML. */
function setTitle(t){
  title.textContent='';
  t.split('*').forEach((part,i)=>{
    if(!part)return;
    if(i%2){const em=document.createElement('em');em.textContent=part;title.appendChild(em)}
    else title.appendChild(document.createTextNode(part));
  });
}

function open(type,from){
  if(!txt[type])return;
  opener=from||null;
  setTitle(txt[type].titel);lede.textContent=txt[type].intro;
  form.reset();form.hidden=false;done.hidden=true;msg.textContent='';btn.disabled=false;
  form.elements.subject.value=subjects[type];form.elements.formulier.value=type;
  form.querySelectorAll('[data-for]').forEach(el=>{
    const on=el.dataset.for.split(' ').includes(type);el.hidden=!on;
    el.querySelectorAll('input,select,textarea').forEach(f=>{f.disabled=!on});
  });
  form.querySelectorAll('[data-req]').forEach(f=>{f.required=f.dataset.req.split(' ').includes(type)});
  dlg.showModal();
}
document.querySelectorAll('[data-form]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.form,b)));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dlg.close()));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(opener)opener.focus()});

form.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(data.botcheck){dlg.close();return}
  delete data.botcheck;
  btn.disabled=true;msg.textContent='';
  try{
    const res=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
    const out=await res.json().catch(()=>({}));
    if(!res.ok||!out.success)throw new Error('mislukt');
    form.hidden=true;done.hidden=false;
  }catch(err){msg.textContent=txt.fout;btn.disabled=false}
});
})();
