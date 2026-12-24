(async()=>{
  const panel=document.getElementById('deepseek');
  const fields=['tin','tout','rpd','dpm'].map(id=>document.getElementById(id));
  const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:6});
  try{
    const resp=await fetch('/deepseek.json',{credentials:'omit'});
    if(!resp.ok)return;
    const today=Date.parse(new Date(Date.now()+32400000).toISOString().slice(0,10));
    const rates=(await resp.json()).filter(r=>{
      const age=(today-Date.parse(r.date))/86400000;
      return age>=0&&age<=30&&[r.input,r.output].every(x=>Number.isFinite(x)&&x>0);
    });
    if(!rates.length)return;
    const view=document.getElementById('ds-prices');
    function render(){
      const [a,b,n,d]=fields.map(x=>x.valueAsNumber);
      view.replaceChildren();
      if(fields.some(x=>!x.validity.valid||!Number.isFinite(x.valueAsNumber))){
        view.textContent='위의 토큰 수와 사용량을 확인하세요.';
        return;
      }
      for(const r of rates){
        const card=document.createElement('div');
        card.style='border:1px solid #94a3b866;border-radius:14px;padding:14px;min-width:0;overflow-wrap:anywhere';
        const heading=document.createElement('b');
        heading.textContent=r.name.replace(' OFF-PEAK',' · 비혼잡').replace(' PEAK',' · 혼잡');
        const amount=document.createElement('strong');
        const cost=(a*r.input+b*r.output)*n*d/1e6;
        amount.textContent='월 '+(cost>0&&cost<0.000001?'$0.000001 미만':usd.format(cost));
        amount.style='display:block;font-size:1.25rem;margin:6px 0';
        const note=document.createElement('small');
        note.textContent='입력 $'+r.input+' · 출력 $'+r.output+' / 100만 토큰';
        const stamp=document.createElement('small');
        stamp.style.display='block';
        stamp.textContent=r.date+' 확인';
        card.append(heading,amount,note,stamp);
        view.append(card);
      }
    }
    render();
    document.addEventListener('input',render);
    document.addEventListener('change',render);
    document.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(render,0)});
    panel.hidden=false;
  }catch{ /* Keep the main estimator available without the supplemental table. */ }
})();
