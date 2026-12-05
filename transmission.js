const transmissionDashboard = (() => {
  const layer = document.querySelector('#transmission-map-layer');
  const gateLayer = layer.querySelector('.transmission-gates');
  const popup = document.querySelector('#transmission-popup');
  const canvas = document.querySelector('.canvas');
  const basicTab = document.querySelector('#transmission-tab-basic');
  const operationsTab = document.querySelector('#transmission-tab-operations');
  const tabs = [basicTab, operationsTab];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const volumeElement = document.querySelector('#transmission-volume-chart');
  const gateChartElement = document.querySelector('#transmission-popup-chart');
  const exportButton = document.querySelector('.transmission-volume-card .transmission-operation-heading button');
  const markers = [];
  const gates = [
    [960,859],[1056,874],[1288,795],[1268,633],[1201,622],[1080,685],[1020,670],[1000,693],
    [918,506],[1064,510],[1024,475],[967,435],[967,503],[891,384],[836,413],[987,373],[983,354],
    [972,342],[975,323],[873,288],[944,299],[870,204],[891,234],[909,266],[849,256],[730,212],
    [715,228],[719,251],[1106,571],[952,603],[987,604],[917,608],[807,506],[799,779],[692,783],
    [637,784],[774,557],[782,531],[756,648],[720,717],[760,467],[677,510],[559,599],[593,492],
    [488,532],[670,384],[642,358],[659,438],[678,467],[1208,826]
  ];
  const dates = ['2025-01-24','2025-01-31','2025-02-07','2025-02-14','2025-02-21','2025-02-28','2025-03-07','2025-03-14','2025-03-24'];
  const volumeSeries = [
    ['Received','#1971e5',[325,351,310,287,454,372,421,433,402]],
    ['Pumped','#009e73',[302,346,315,294,328,301,414,426,389]],
    ['Output','#ff5f00',[221,271,249,236,252,374,324,368,306]],
    ['Technical Losses','#5fc8ff',[149,181,133,92,196,215,228,248,212]]
  ];
  const gateSeries = [
    ['Design Capacity','#009e73',[2.82,2.84,2.81,2.73,2.66,2.67,2.77,2.83,2.79]],
    ['Planned Volume','#5fc8ff',[2.65,2.72,2.62,2.67,2.57,2.60,2.72,2.61,2.68]],
    ['Actual Volume','#1971e5',[1.81,2.05,1.68,1.48,2.71,1.94,2.37,2.13,2.34]]
  ];
  let selected = null;
  let volumeChart = null;
  let popupChart = null;
  let dateRange = { start: '2024-11-24', end: '2025-03-24' };

  function visibleSamples() {
    return dates.map((date, index) => ({date, index}))
      .filter(({date}) => date >= dateRange.start && date <= dateRange.end);
  }

  gates.forEach(([x,y],index) => {
    const region=index>=33&&index<=48?'Riyadh':'Ash Sharqiyah';
    const id='JTD-'+(index===11?113:index<11?114+index:113+index);
    const button=document.createElement('button');
    button.type='button';
    button.className='transmission-gate';
    button.setAttribute('aria-label','Open City Gate '+id+', '+region);
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',popup.id);
    button.style.left=x+'px';
    button.style.top=y+'px';
    button.dataset.region=region;
    button.dataset.gateId=id;
    const image=document.createElement('img');
    image.alt='';
    image.src='./assets/map/transmission/city-gate.svg';
    button.append(image);
    button.addEventListener('click',event=>{event.stopPropagation();showGate(button);});
    gateLayer.append(button);
    markers.push(button);
  });

  function chartOption(compact=false) {
    const data=compact?gateSeries:volumeSeries;
    const samples = visibleSamples();
    return {
      animation:true,animationDuration:520,color:data.map(x=>x[1]),
      graphic: samples.length ? [] : [{type:'text',left:'center',top:'middle',style:{text:'No sample data for this period',fill:'#6d6d6d',font:'14px Manrope, sans-serif'}}],
      grid:compact?{left:38,right:14,top:12,bottom:20}:{left:38,right:14,top:8,bottom:38},
      legend:compact?{show:false}:{bottom:0,itemWidth:10,itemHeight:3,itemGap:12,textStyle:{color:'#6d6d6d',fontFamily:'Manrope',fontSize:10},data:data.map(x=>x[0])},
      tooltip:{trigger:'axis',backgroundColor:'rgba(255,255,255,.94)',borderColor:'#fff',textStyle:{color:'#161616',fontFamily:'Manrope',fontSize:11}},
      xAxis:{type:'category',boundaryGap:samples.length===1,data:samples.map(({date})=>date),axisLine:{lineStyle:{color:'#999'}},axisTick:{show:false},axisLabel:{color:'#6d6d6d',fontSize:10,interval:3,showMinLabel:true,showMaxLabel:true,formatter:(date,index)=>index===0?formatPeriodDate(date):formatPeriodShortDate(date)},splitLine:{show:!compact,lineStyle:{color:'rgba(109,109,109,.08)'}}},
      yAxis:{type:'value',min:0,max:compact?3:500,interval:compact?0.5:100,axisLine:{show:false},axisTick:{show:false},axisLabel:{color:'#6d6d6d',fontSize:10,formatter:value=>compact?(value?value+'M':'0 m³'):value},splitLine:{lineStyle:{color:'rgba(109,109,109,.1)'}}},
      series:data.map(([name,,values])=>({name,type:'line',smooth:.28,symbol:samples.length===1?'circle':'none',data:samples.map(({index})=>values[index]),lineStyle:{width:1.7}}))
    };
  }

  function positionPopup() {
    if(!selected||popup.hidden)return;
    const c=canvas.getBoundingClientRect(),r=selected.getBoundingClientRect(),scale=c.width/1920;
    const x=(r.left+r.width/2-c.left)/scale,y=(r.bottom-c.top)/scale;
    const width=popup.offsetWidth||716,height=popup.offsetHeight||360;
    popup.style.left=Math.max(488,Math.min(1212-width,x-width/2))+'px';
    popup.style.top=Math.min(895-height,Math.max(154,y<500?y+12:y-height-12))+'px';
  }

  function showGate(marker) {
    selected?.setAttribute('aria-expanded','false');
    selected=marker;
    marker.setAttribute('aria-expanded','true');
    const i=markers.indexOf(marker),featured=i===11;
    document.querySelector('#transmission-popup-title').textContent=featured?'City Gate Name':'City Gate '+String(i+1).padStart(2,'0');
    document.querySelector('#transmission-popup-region').textContent=marker.dataset.region;
    document.querySelector('#transmission-popup-id').textContent=marker.dataset.gateId;
    popup.hidden=false;
    positionPopup();
    popup.querySelector('[aria-label="Close city gate details"]').focus({preventScroll:true});
    popupChart ??= echarts.init(gateChartElement, null, {renderer:'canvas',devicePixelRatio:2});
    chartEntrance.render(popupChart,chartOption(true),true);
  }

  function closePopup(restoreFocus=false) {
    if(popup.hidden)return false;
    popup.hidden=true;
    selected?.setAttribute('aria-expanded','false');
    if(restoreFocus)selected?.focus({preventScroll:true});
    selected=null;
    return true;
  }

  function setTab(name) {
    const active=name==='operations'?operationsTab:basicTab;
    tabs.forEach(tab=>{const on=tab===active;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;});
    panels.forEach(panel=>{panel.hidden=panel.id!==active.getAttribute('aria-controls');});
    document.querySelector('.transmission-panel-scroll').scrollTop = 0;
    renderVolumes();
  }

  function renderVolumes() {
    if (layer.hidden || panels[1].hidden) return;
    volumeChart ??= echarts.init(volumeElement, null, {renderer:'canvas',devicePixelRatio:2});
    chartEntrance.render(volumeChart,chartOption(),true);
    exportButton.disabled = visibleSamples().length === 0;
  }

  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>setTab(index?'operations':'basic'));
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      const next=tabs[(index+(event.key==='ArrowRight'?1:tabs.length-1))%tabs.length];
      setTab(next===operationsTab?'operations':'basic');
      next.focus();
    });
  });
  document.querySelectorAll('.transmission-accordion-item > h2 > button').forEach(button=>{
    button.addEventListener('click',()=>{
      const content=button.closest('.transmission-accordion-item').querySelector('.transmission-accordion-content');
      const open=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(open));
      content.hidden=!open;
    });
  });
  popup.querySelector('[aria-label="Close city gate details"]').addEventListener('click',()=>closePopup(true));
  document.querySelector('.transmission-popup-link').addEventListener('click',event=>{
    event.preventDefault();setTab('operations');closePopup();operationsTab.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-transmission-back],.transmission-crumb-back[aria-label="Return to Overview"]').forEach(button=>{
    button.addEventListener('click',()=>{
      setDashboardStage('overview');
      document.querySelector('.chain-card--transmission').focus({preventScroll:true});
    });
  });
  document.querySelector('.transmission-print').addEventListener('click',()=>window.print());
  exportButton.addEventListener('click',()=>{
    const rows=[['Date',...volumeSeries.map(([name])=>name)],
      ...visibleSamples().map(({date,index})=>[date,...volumeSeries.map(([, , values])=>values[index])])];
    const url=URL.createObjectURL(new Blob(['\uFEFF',rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='transmission-water-volumes-demo.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.addEventListener('click',event=>{
    if(!popup.hidden&&!event.target.closest('#transmission-popup,.transmission-gate'))closePopup();
  });
  window.addEventListener('resize',()=>{
    if(layer.hidden)return;
    if(!panels[1].hidden)volumeChart?.resize();
    if(!popup.hidden)popupChart?.resize();
    requestAnimationFrame(positionPopup);
  });

  return {
    setActive(active){layer.hidden=!active;if(!active)closePopup();},
    setPeriod(range) {
      dateRange = {...range};
      renderVolumes();
      if (!popup.hidden && popupChart) chartEntrance.render(popupChart,chartOption(true),true);
    },
    close:closePopup,
    escape(){return closePopup(true);},
    positionPopup
  };
})();
