const collectionDashboard = (() => {
  const leftColumn = document.querySelector('.collection-left-column');
  const rightColumn = document.querySelector('.collection-right-column');
  const geography = document.querySelector('#collection-geography');
  const energyChartElement = document.querySelector('#collection-energy-chart');
  const collectedChartElement = document.querySelector('#collection-volume-chart');
  const treatedChartElement = document.querySelector('#collection-treated-chart');
  const period = { start:'2024-01-24', end:'2025-03-24' };
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const energyCosts = [900,960,1780,1550,1640,1000,1230,1320,1210,1110,1740,1610,1690,1010,1380];
  const energyUse = [3100,3350,5880,5200,5660,3720,4520,4280,4010,3950,5820,5410,5770,3900,4480];
  const dates = ['2024-01-24','2024-02-24','2024-03-24','2024-04-24','2024-05-24','2024-06-24','2024-07-24','2024-08-24','2024-09-24','2024-10-24','2024-11-24','2024-12-24','2025-01-24','2025-02-24','2025-03-24'];
  const collected = [5.8,5.9,6.1,5.9,6.4,6.1,6.0,6.5,6.2,6.4,6.3,6.6,6.4,6.5,6.6];
  const treated = [5.1,5.3,5.2,5.5,5.4,5.2,5.7,5.6,5.8,5.5,5.7,5.9,5.8,6.0,6.1];
  let energyChart = null;
  let collectedChart = null;
  let treatedChart = null;

  function visibleTrend(values) {
    return dates.map((date,index)=>({date,index})).filter(({date})=>date>=period.start&&date<=period.end)
      .map(({date,index})=>[date,values[index]]);
  }

  function renderEnergy() {
    if (leftColumn.hidden) return;
    const points = energyCosts.map((cost,index)=>({index,cost,use:energyUse[index],date:new Date(Date.UTC(2024,index,24)).toISOString().slice(0,10)}))
      .filter(point=>point.date>=period.start&&point.date<=period.end);
    energyChart ??= echarts.init(energyChartElement,null,{renderer:'canvas'});
    chartEntrance.render(energyChart, {
      animation:false,
      grid:{left:34,right:34,top:10,bottom:30},
      legend:{bottom:0,itemWidth:10,itemHeight:4,itemGap:12,textStyle:{fontFamily:'Manrope',fontSize:9,color:'#6d6d6d'},data:['Wastewater Collection Energy Cost','Wastewater Collection Energy Consumption']},
      tooltip:{...tooltipBase,trigger:'axis',confine:true},
      xAxis:{type:'category',data:points.map(point=>point.date),axisTick:{show:false},axisLabel:{fontSize:9,color:'#6d6d6d',formatter:(date,index)=>index===0?date.slice(2,7):months[Number(date.slice(5,7))-1]},axisLine:{lineStyle:{color:'#999'}}},
      yAxis:[
        {type:'value',min:0,max:1800,interval:600,axisLabel:{fontSize:9,color:'#6d6d6d'},splitLine:{lineStyle:{color:'rgba(109,109,109,.12)'}}},
        {type:'value',min:0,max:6000,interval:2000,axisLabel:{fontSize:9,color:'#6d6d6d',formatter:value=>value===0?'0(kWh)':value},splitLine:{show:false}}
      ],
      graphic:points.length?[]:[{type:'text',left:'center',top:'middle',style:{text:'No sample data for this period',fill:'#6d6d6d'}}],
      series:[
        {name:'Wastewater Collection Energy Cost',type:'bar',barWidth:14,yAxisIndex:0,data:points.map(point=>point.cost),itemStyle:{color:'#5fc8ff'}},
        {name:'Wastewater Collection Energy Consumption',type:'line',yAxisIndex:1,data:points.map(point=>point.use),symbol:'circle',symbolSize:6,lineStyle:{color:'#ff5f00',width:1.5},itemStyle:{color:'#ff5f00',borderColor:'#fff',borderWidth:1}}
      ]
    },true);
  }

  function renderSparkline(target,values,color,name) {
    const option={
      animation:false,
      grid:{left:4,right:4,top:8,bottom:4},
      xAxis:{type:'category',show:false,data:visibleTrend(values).map(row=>row[0]),boundaryGap:false},
      yAxis:{type:'value',show:false,scale:true},
      tooltip:{...tooltipBase,trigger:'axis',confine:true},
      graphic:visibleTrend(values).length?[]:[{type:'text',left:'center',top:'middle',style:{text:'No sample data',fill:'#6d6d6d',font:'10px Manrope'}}],
      series:[{name,type:'line',data:visibleTrend(values).map(row=>row[1]),smooth:.32,symbol:'none',lineStyle:{color,width:1.5},areaStyle:{color},emphasis:{focus:'series',showSymbol:true,symbol:'circle',symbolSize:5}}]
    };
    const chart=target==='collected'?collectedChart:treatedChart;
    chartEntrance.render(chart,option,true);
  }

  function renderCharts() {
    if (rightColumn.hidden) return;
    if (leftColumn.hidden) {
      // Keep the two right-side history charts available while the left panel is hidden.
    } else renderEnergy();
    collectedChart ??= echarts.init(collectedChartElement,null,{renderer:'canvas'});
    treatedChart ??= echarts.init(treatedChartElement,null,{renderer:'canvas'});
    renderSparkline('collected',collected,'#1971e526','Total Collected Volume');
    renderSparkline('treated',treated,'#5fc8ff26','Total Treated Volume');
  }

  document.querySelector('#collection-overview').addEventListener('click',()=>{
    setDashboardStage('overview');
    document.querySelector('.chain-card--collection').focus({preventScroll:true});
  });
  document.querySelector('#collection-print').addEventListener('click',()=>window.print());
  document.querySelector('.collection-alert-card [data-region]').addEventListener('click',event=>{
    event.preventDefault();
    const target=document.querySelector('.map-region[data-region="'+event.currentTarget.dataset.region+'"]');
    if(target)zoomToRegion(target);
  });
  return {
    setActive(active) {
      leftColumn.hidden=rightColumn.hidden=!active;
      if(active)renderCharts();
    },
    setRegion(region) { geography.textContent=region?'Saudi Arabia / '+region:'Saudi Arabia'; },
    setPeriod(next) { period.start=next.start;period.end=next.end;renderCharts(); },
    escape() { return false; },
    resize() {
      if(!rightColumn.hidden){collectedChart?.resize();treatedChart?.resize();}
      if(!leftColumn.hidden)energyChart?.resize();
    },
    close() {}
  };
})();
