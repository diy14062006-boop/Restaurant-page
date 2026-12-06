/* =====================================================
   menu.js  —  المنيو
   1) المنيو الاحتياطي المدمج (بيظهر لو الجدول مش متاح)
   2) قراءة المنيو من Google Sheet
   ===================================================== */

/* ---------- 1) المنيو المدمج ---------- */
const U=(i,w=500)=>!i?"":/^https?:/.test(i)?i.replace(/([?&]w=)\d+/,"$1"+w):`https://images.unsplash.com/photo-${i}?auto=format&fit=crop&w=${w}&q=70`;
const LABEL={burgers:"برجر",sandwiches:"ساندوتشات",meals:"وجبات",sides:"جانبية",drinks:"مشروبات"};
const CHEESE=[["جبنة زيادة",20],["مشروم",25],["بيكون",35],["كومبو بطاطس ومشروب",60]];
/* out:true = غير متاح | ex = إضافات اختيارية */
let P=[
{id:"1",n:"كلاسيك برجر",c:"burgers",p:150,d:"برجر لحم مشوي، جبنة شيدر، خس وصوص خاص.",t:"الأكثر طلبًا",i:"1568901346375-23c9450c58cd",ex:CHEESE},
{id:"2",n:"دبل تشيز برجر",c:"burgers",p:195,d:"قطعتين لحم مع شريحتين جبنة وصوص مميز.",t:"اختيار مميز",i:"1553979459-d2229ba7433a",ex:CHEESE},
{id:"3",n:"تشيكن كرسبي",c:"sandwiches",p:125,d:"فراخ كرسبي مقرمشة مع خس ومايونيز.",i:"1606755962773-d324e0a13086",ex:[["جبنة زيادة",15],["كومبو بطاطس ومشروب",60]]},
{id:"4",n:"وجبة فراخ مشوية",c:"meals",p:180,d:"فراخ مشوية مع أرز وسلطة وصوص.",t:"وجبة كاملة",i:"1532550907401-a500c9a57435",ex:[]},
{id:"5",n:"وجبة ستريبس",c:"meals",p:165,d:"قطع دجاج مقرمشة مع بطاطس وصوص.",i:"1562967914-608f82629710",ex:[["صوص زيادة",10]]},
{id:"6",n:"بطاطس مقلية",c:"sides",p:45,d:"بطاطس ذهبية مقرمشة.",i:"1573080496219-bb080dd4f877"},
{id:"7",n:"حلقات بصل",c:"sides",p:55,d:"حلقات بصل مقرمشة للتغميس.",i:"1639024471283-03518883512d"},
{id:"8",n:"مشروب غازي",c:"drinks",p:25,d:"مشروب بارد ومنعش.",i:"1581006852262-e4307cf6283a"},
{id:"9",n:"ميلك شيك شوكولاتة",c:"drinks",p:65,d:"ميلك شيك كريمي بطعم الشوكولاتة.",i:"1572490122747-3968b75cc699"}
];

/* ---------- 2) قراءة المنيو من Google Sheet ---------- */
function parseCSV(t){const rows=[];let r=[],c="",q=false;t=t.replace(/^\uFEFF/,"");
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}
  else if(ch=='"')q=true;
  else if(ch==","){r.push(c);c=""}
  else if(ch=="\n"||ch=="\r"){if(ch=="\r"&&t[i+1]=="\n")i++;r.push(c);c="";if(r.some(x=>x.trim()))rows.push(r);r=[]}
  else c+=ch}
 r.push(c);if(r.some(x=>x.trim()))rows.push(r);return rows}
function menuFromCSV(t){
 const rows=parseCSV(t);if(rows.length<2)return[];
 const H=rows[0].map(h=>h.trim().toLowerCase()),used={},out=[];
 rows.slice(1).forEach(r=>{
  const g=k=>(r[H.indexOf(k)]||"").trim();
  const ad=x=>x.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)),name=g("name"),price=parseFloat(ad(g("price")).replace(/[^\d.]/g,""));
  if(!name||!(price>=0))return;
  used[name]=(used[name]||0)+1;
  const it={id:used[name]>1?name+"#"+used[name]:name,n:name,c:g("category")||"أخرى",p:price,d:g("description"),i:g("image"),t:g("tag"),out:/^(no|n|false|0|لا|خلصان|غير متاح)$/i.test(g("available"))};
  const ex=ad(g("extras")).split("|").map(e=>e.trim().match(/^(.+?)\s*[:：]\s*([\d.]+)$/)).filter(Boolean).map(m=>[m[1].trim(),+m[2]]);
  if(ex.length)it.ex=ex;
  out.push(it)});
 return out}
async function loadSheet(){
 if(!CFG.sheet)return;
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);
  const res=await fetch(CFG.sheet,{signal:ac.signal});clearTimeout(to);
  if(!res.ok)return;
  const m=menuFromCSV(await res.text());
  if(!m.length)return;
  P=m;ls.set("shoman_menu_v1",m);cart=cart.filter(valid);save();renderChips();renderMenu();renderCart();
 }catch{}
}
