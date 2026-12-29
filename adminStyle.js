export default `
.ad{background:#e2e8f040;min-height:100vh;color:var(--d);font-size:14px;font-variant-numeric:tabular-nums}
.ad-wrap{width:min(1240px,93%);margin:auto}
.ad-top{background:white;border-bottom:1px solid var(--e)}
.ad-top .ad-wrap,.ad-brand,.ad-tabs,.ad-intro,.ad-dates small,.ad-rank-head,.ad-group,.ad-legend,.ad-legend span,.ad-kpis button>span{display:flex;align-items:center;gap:12px}
.ad-top .ad-wrap{height:78px}
.ad .brand{width:72px}
.ad-brand{border-left:1px solid var(--e);padding-left:22px;margin-left:10px;font-weight:bold;color:var(--w)}
.ad-return{margin-left:auto;font-weight:bold}
.ad-return svg,.ad-tabs svg{width:18px}
.ad-intro{justify-content:space-between;padding:32px 0 20px}
.ad-intro p,.ad-note{font-size:13px;margin-top:8px}
.ad-intro b,.ad-ranking strong{color:var(--w)}
.ad-dates>div{border:1px solid var(--e);border-radius:24px;padding:4px;background:white;display:flex}
.ad-dates button{border-radius:22px;padding:0 18px;min-height:35px;font-weight:bold}
.ad-dates button[aria-pressed=true],.ad-export{background:var(--w);color:white}
.ad-dates small{justify-content:center;margin-top:5px;font-size:12px;gap:6px}
.ad-dates svg,.ad-export svg{width:16px}
.ad-tabs{gap:30px;border-bottom:1px solid var(--e);margin-bottom:22px}
.ad-tabs button{font-weight:bold;padding:0 4px 11px;border-bottom:3px solid transparent}
.ad-tabs button[aria-pressed=true]{color:var(--w);border-color:var(--w)}
.ad-kpis,.ad-plots{display:grid;gap:16px;margin-bottom:18px}
.ad-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}
.ad-kpis:has(>button:nth-child(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
.ad-panel,.ad-kpis button{min-width:0;background:white;border:1px solid var(--e);border-radius:19px;padding:22px}
.ad-kpis button{display:block;text-align:left;padding:18px 20px;position:relative}
.ad-kpis button[aria-pressed=true],.ad-kpis button:hover{border-color:var(--w);box-shadow:inset 0 0 0 1px var(--w)}
.ad-kpis button[aria-pressed=true]{background:var(--w);color:white}
.ad-kpis button>span{gap:9px;font-weight:bold;font-size:13px}
.ad-kpis strong{font-size:30px;display:block;margin:6px 0 1px}
.ad-kpis small{font-size:12px;font-weight:bold}
.ad-kpis small span{font-weight:400;font-size:11px;margin-left:3px}
.ad-plots{grid-template-columns:2fr 1fr}
.ad h2{font-size:18px}
.ad-legend{flex-wrap:wrap;font-size:12px;gap:4px 20px;margin:12px 0}
.ad-legend span{gap:7px}
.ad-legend span:before{content:"";width:19px;border-top:3px solid var(--w)}
.ad-legend span+span:before{border-top:2px dashed var(--t)}
.ad-chart{height:232px}
.ad .recharts-wrapper svg{width:100%;height:100%;stroke-width:1}
.ad-tip{background:white;border:1px solid var(--e);padding:10px 14px;border-radius:12px}
.ad-ring{width:152px;height:152px;margin:12px auto;position:relative}
.ad-ring>div:last-child{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none;font-size:11px}
.ad-ring strong{font-size:20px}
.ad-group{font-size:13px;gap:8px;padding:6px 0}
.ad-group i{width:9px;height:9px;border-radius:50%}
.ad-group b{margin-left:auto}
.ad-group span{min-width:53px;text-align:right}
.ad-ranking{padding:0;overflow:hidden}
.ad-rank-head{padding:18px 22px;flex-wrap:wrap}
.ad-rank-head h2{margin-right:auto}
.ad-export{border:1px solid var(--e);border-radius:24px;min-height:40px;padding:0 14px;cursor:pointer;font-size:13px}
.ad-export:hover{background:var(--d);color:white}
.ad-rank-head label{display:flex;align-items:center;gap:8px;font-size:13px}
.ad-rank-head input{width:17px;height:17px;accent-color:var(--w);margin:0}
.ad-scroll{overflow:auto}
.ad table{border-collapse:collapse;width:100%;font-size:13px;text-align:right;white-space:nowrap}
.ad th,.ad td{padding:10px 16px;border-top:1px solid var(--e)}
.ad th{background:#e2e8f054;padding-block:2px;text-align:right}
.ad th:first-child,.ad td:first-child{text-align:left;padding-left:22px}
.ad th svg,.ad td svg{width:15px;height:15px}
.ad th button{font-size:12px;gap:6px}
.ad th:not([aria-sort=none]){color:var(--w)}
.ad td a{font-weight:bold;text-align:left;gap:12px}
.ad td img{width:55px;height:42px;border-radius:8px}
.ad td small{display:block;font-weight:400;margin-top:2px}
.ad tbody tr:hover{background:#e2e8f040}
.ad-note{padding:12px 0 38px;line-height:1.8}
.ad-panel,.ad-kpis button{box-shadow:0 4px 16px #1a202c08}
.ad-kpis button[aria-pressed=true]{background:linear-gradient(125deg,#756655,#2d3748)}
.ad-kpis button>span svg{width:19px;height:19px}
.ad-tip{box-shadow:0 6px 20px #1a202c1a;font-variant-numeric:tabular-nums;line-height:1.7}
.ad-chart{padding-top:6px}
.ad-group:not(:last-child){border-bottom:1px solid #edf2f7}
.ad-scroll{max-height:65vh;scrollbar-width:thin}
.ad thead th{position:sticky;top:0;z-index:1;background:#f7fafc}
.ad thead th[aria-sort=ascending],.ad thead th[aria-sort=descending]{background:#edf2f7}
.ad tbody tr:nth-child(even):not(:hover){background:#f7fafc}
.ad tbody tr:focus-within{background:#f7fafc}
@media(max-width:1020px){
.ad-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
.ad-plots{grid-template-columns:minmax(0,1fr) 315px}
.ad-tabs{gap:16px}
}
@media(max-width:780px){
.ad-plots{grid-template-columns:1fr}
.ad-intro{align-items:flex-start;flex-direction:column;padding:22px 0 14px}
.ad h1{font-size:27px}
.ad-tabs{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.ad-tabs button{font-size:13px;padding:5px 0}
.ad-dates{width:100%;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px}
.ad-kpis,.ad-plots{gap:10px;margin-bottom:10px}
.ad-kpis button{padding:13px}
.ad-kpis strong{font-size:24px}
.ad-kpis small span{display:block;margin:0}
.ad-kpis button>span{font-size:12px;gap:5px;min-height:36px}
.ad-kpis svg{width:16px}
.ad-brand{display:none}
.ad-top .ad-wrap{height:66px}
.ad .brand{width:62px}
.ad-panel:not(.ad-ranking),.ad-rank-head{padding:16px}
.ad-rank-head h2{width:100%}

.ad th,.ad td{padding-inline:9px}
.ad-chart{height:200px}
.ad-legend{font-size:11px}
.ad h2{font-size:16px}
}
@media(max-width:520px){
.ad-dates>div,.ad-dates small{width:100%}
.ad-dates button{flex:1;padding:0 4px}
.ad-kpis button>span{display:block;overflow-wrap:anywhere;min-height:57px}
.ad-kpis svg{display:block;margin-bottom:4px}
.ad-tabs button{font-size:12px;gap:5px}
.ad-intro p,.ad-note{font-size:12px}
.ad-rank-head{gap:8px}
.ad-export{font-size:12px;padding:0 9px}
.ad td a{white-space:normal;min-width:145px;gap:6px}
.ad td img{width:38px;height:35px}
.ad td svg{display:none}
}
`;
