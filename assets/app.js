(function(){
"use strict";
var NAIRA = "₦";
function money(n){ return NAIRA + n.toLocaleString("en-US"); }
function $(s,el){ return (el||document).querySelector(s); }
function $$(s,el){ return Array.prototype.slice.call((el||document).querySelectorAll(s)); }

/* ---------- data ---------- */
var CATEGORIES = [
  {id:"hair", label:"Hair", photo:"assets/img-02.jpg", alt:"Knotless braids in a sunlit salon", caption:"Knotless, waist-length, no tension."},
  {id:"nails", label:"Nails", photo:"assets/img-06.jpg", alt:"Freshly manicured hands resting on soft fabric", caption:"Clean cuticles, colour that lasts."},
  {id:"spa", label:"Skin & Spa", photo:"assets/img-07.jpg", alt:"A calming facial treatment in warm light", caption:"An hour where nobody needs you."},
  {id:"bridal", label:"Bridal", photo:"assets/img-08.jpg", alt:"A bride with soft glam makeup and veil", caption:"Calm hands on the loudest morning."}
];
var SERVICES = [
  {id:"knotless", cat:"hair", name:"Knotless Braids", desc:"Waist-length and tension-free, finished with a silk wrap and mousse set.", dur:"3 hrs", mins:180, price:35000},
  {id:"silkpress", cat:"hair", name:"Silk Press", desc:"Wash, treatment and a press that moves. No relaxer, all shine.", dur:"90 min", mins:90, price:25000},
  {id:"wig", cat:"hair", name:"Wig Install", desc:"Lace melted, edges laid, styled to leave in. Bring your unit or shop ours.", dur:"2 hrs", mins:120, price:30000},
  {id:"colour", cat:"hair", name:"Colour & Balayage", desc:"Dimension painted by hand, with bond care at every step.", dur:"3 hrs", mins:180, price:55000},
  {id:"gelmani", cat:"nails", name:"Gel Manicure", desc:"Shape, cuticle care and gel colour cured to a glass finish.", dur:"60 min", mins:60, price:15000},
  {id:"pedi", cat:"nails", name:"Pedicure & Soak", desc:"Warm soak, scrub, massage and polish. Feet you can show off.", dur:"75 min", mins:75, price:18000},
  {id:"acrylic", cat:"nails", name:"Acrylic Set", desc:"Sculpted length in your shape, finished with gel colour or French.", dur:"2 hrs", mins:120, price:28000},
  {id:"facial", cat:"spa", name:"Signature Facial", desc:"Deep cleanse, gentle enzyme peel and a lifting facial massage.", dur:"75 min", mins:75, price:32000},
  {id:"massage", cat:"spa", name:"Deep Tissue Massage", desc:"Slow, firm pressure for shoulders that carry Lagos traffic.", dur:"60 min", mins:60, price:40000},
  {id:"polish", cat:"spa", name:"Body Polish", desc:"Full-body exfoliation and warm oil finish. Skin like new silk.", dur:"60 min", mins:60, price:28000},
  {id:"bridal1", cat:"bridal", name:"Bridal Hair & Makeup", desc:"Trial included. Soft glam that photographs beautifully and lasts.", dur:"Half day", mins:240, price:120000},
  {id:"bridalparty", cat:"bridal", name:"Bridal Party (4)", desc:"Hair and makeup for four, with a dedicated glam team and refreshments.", dur:"Full day", mins:480, price:320000}
];
var SPECIALISTS = [
  {id:"adaeze", name:"Adaeze Okafor", role:"Master Braider", years:"8 yrs", photo:"assets/img-09.jpg", alt:"Adaeze Okafor with long braids", note:"Knotless, twists, protective styles"},
  {id:"tobi", name:"Tobi Adeyemi", role:"Colourist", years:"6 yrs", photo:"assets/img-10.jpg", alt:"Tobi Adeyemi smiling with voluminous silk press hair", note:"Silk press, colour, balayage"},
  {id:"chiamaka", name:"Chiamaka Eze", role:"Nail Artist", years:"5 yrs", photo:"assets/img-11.jpg", alt:"Chiamaka Eze laughing in warm studio light", note:"Acrylic, gel art, French sets"},
  {id:"zainab", name:"Zainab Bello", role:"Skin Therapist", years:"7 yrs", photo:"assets/img-12.jpg", alt:"Zainab Bello with a sleek bob", note:"Facials, body polish, massage"}
];
var GALLERY = [
  {photo:"assets/img-13.jpg", alt:"Knotless braids with neat parting", title:"Knotless Braids", sub:"Adaeze · from ₦35,000"},
  {photo:"assets/img-14.jpg", alt:"Long almond acrylic nails on dark skin", title:"Acrylic Set", sub:"Chiamaka · from ₦28,000"},
  {photo:"assets/img-15.jpg", alt:"Balayage waves seen from behind", title:"Colour & Balayage", sub:"Tobi · from ₦55,000"},
  {photo:"assets/img-16.jpg", alt:"Feet soaking in a warm pedicure bowl with petals", title:"Pedicure & Soak", sub:"The spa room · from ₦18,000"},
  {photo:"assets/img-17.jpg", alt:"Bride adjusting her earring in soft window light", title:"Bridal Morning", sub:"The glam team · from ₦120,000"},
  {photo:"assets/img-18.jpg", alt:"Curly lace-front wig being installed", title:"Wig Install", sub:"Lace melted · from ₦30,000"}
];
var TIERS = [
  {name:"The Regular", tag:"Start here", monthly:45000, featured:false,
   features:["1 silk press every month","1 gel manicure every month","Your regular slot held for you","10% off everything else"]},
  {name:"The Ritual", tag:"The full ritual", monthly:85000, featured:true,
   features:["2 hair visits every month","2 nail visits every month","1 signature facial monthly","Priority weekend booking","15% off everything else"]},
  {name:"The Muse", tag:"Full access", monthly:150000, featured:false,
   features:["Unlimited manicures","4 hair visits every month","2 facials every month","First call on new slots","A guest pass every quarter"]}
];
var TIME_SLOTS = ["9:00","10:30","12:00","13:30","15:00","16:30","18:00"];

/* ---------- state ---------- */
var state = { step:1, services:[], specialist:"any", date:null, time:null, billing:"monthly" };
function serviceById(id){ for(var i=0;i<SERVICES.length;i++) if(SERVICES[i].id===id) return SERVICES[i]; return null; }
function specById(id){ for(var i=0;i<SPECIALISTS.length;i++) if(SPECIALISTS[i].id===id) return SPECIALISTS[i]; return null; }
function total(){ return state.services.reduce(function(s,id){ return s+serviceById(id).price; },0); }
function totalMins(){ return state.services.reduce(function(s,id){ return s+serviceById(id).mins; },0); }
var CLOSE_MINS = 19*60; /* 7pm close */
function slotStartMins(slot){
  var parts=slot.split(":");
  return parseInt(parts[0],10)*60+parseInt(parts[1],10);
}
function slotFits(slot,mins){
  return slotStartMins(slot)+(mins||0) <= CLOSE_MINS;
}
function latestFittingSlot(mins){
  var latest=null;
  for(var i=0;i<TIME_SLOTS.length;i++){ if(slotFits(TIME_SLOTS[i],mins)) latest=TIME_SLOTS[i]; }
  return latest;
}
function isClosedDay(d){
  return d.getDay()===1 ||
    (d.getMonth()===11 && (d.getDate()===25 || d.getDate()===26)) ||
    (d.getMonth()===0 && d.getDate()===1);
}
function fmtDuration(mins){
  if(!mins) return "—";
  if(mins>=480) return "Full day";
  var h=Math.floor(mins/60), m=mins%60;
  if(h&&m) return h+" hrs "+m+" min";
  if(h) return h+(h===1?" hr":" hrs");
  return m+" min";
}

/* ---------- toast ---------- */
var toastTimer=null;
function toast(html){
  var t=$("#toast"); t.innerHTML=html; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ t.classList.remove("show"); },3200);
}

/* ---------- header / menu ---------- */
var header=$("#siteHeader");
function onScroll(){ header.classList.toggle("scrolled", window.scrollY>40); }
window.addEventListener("scroll",onScroll,{passive:true}); onScroll();

var burger=$("#burger"), mobileMenu=$("#mobileMenu");
burger.addEventListener("click",function(){
  var open=mobileMenu.classList.toggle("open");
  burger.setAttribute("aria-expanded",open?"true":"false");
  burger.setAttribute("aria-label",open?"Close menu":"Open menu");
  document.body.style.overflow=open?"hidden":"";
});
$$("#mobileMenu a").forEach(function(a){
  a.addEventListener("click",function(){
    mobileMenu.classList.remove("open"); document.body.style.overflow="";
    burger.setAttribute("aria-expanded","false");
  });
});

/* ---------- marquee ---------- */
(function(){
  var words=["Braids","Silk Press","Wigs","Nails","Facials","Massage"];
  var half=words.map(function(w){ return "<span>"+w+"</span><i>◆</i>"; }).join("");
  $("#marqueeTrack").innerHTML=half+half+half+half;
})();

/* ---------- services menu ---------- */
var activeCat="hair";
function renderTabs(){
  $("#menuTabs").innerHTML=CATEGORIES.map(function(c){
    return '<button type="button" role="tab" aria-selected="'+(c.id===activeCat)+'" class="tab'+(c.id===activeCat?" active":"")+'" data-cat="'+c.id+'">'+c.label+"</button>";
  }).join("");
  $$("#menuTabs .tab").forEach(function(b){
    b.addEventListener("click",function(){ activeCat=b.getAttribute("data-cat"); renderTabs(); renderMenu(); });
  });
}
function renderMenu(){
  var cat=CATEGORIES.filter(function(c){return c.id===activeCat;})[0];
  var photo=$("#menuPhoto");
  photo.style.opacity="0";
  setTimeout(function(){ photo.src=cat.photo; photo.alt=cat.alt; photo.onload=function(){photo.style.opacity="1";};
    setTimeout(function(){photo.style.opacity="1";},350); },160);
  $("#menuCaption").textContent=cat.caption;
  $("#menuList").innerHTML=SERVICES.filter(function(s){return s.cat===activeCat;}).map(function(s){
    var added=state.services.indexOf(s.id)>-1;
    return '<div class="service-row"><div class="service-main">'+
      '<div class="service-name">'+s.name+"</div>"+
      '<div class="service-desc">'+s.desc+"</div>"+
      '<div class="service-meta">'+s.dur+"</div></div>"+
      '<div class="leader" aria-hidden="true"></div>'+
      '<div class="service-price">'+money(s.price)+"</div>"+
      '<button type="button" class="add-btn'+(added?" added":"")+'" data-add="'+s.id+'" aria-pressed="'+added+'">'+(added?"Added ✓":"Add")+"</button></div>";
  }).join("");
  $$("#menuList [data-add]").forEach(function(b){
    b.addEventListener("click",function(){ toggleService(b.getAttribute("data-add"),true); });
  });
}
function toggleService(id,announce){
  var i=state.services.indexOf(id), s=serviceById(id);
  if(i>-1){ state.services.splice(i,1); if(announce) toast(s.name+" removed from your booking."); }
  else { state.services.push(id); if(announce) toast("<b>"+s.name+"</b> added · "+money(s.price)+" · total "+money(total())); }
  var clearedTime=null;
  if(state.time && !slotFits(state.time,totalMins())){ clearedTime=state.time; state.time=null; }
  renderMenu(); renderServicePicker(); renderSlots(); renderSummary();
  if(clearedTime){
    var msg="Your "+fmtTime(clearedTime)+" start no longer works. Your services need "+
      fmtDuration(totalMins())+" and must finish by 7pm, so please pick an earlier time.";
    showError(msg); toast(msg);
  } else {
    clearError();
  }
}

/* ---------- specialists ---------- */
function renderSpecialists(){
  $("#specGrid").innerHTML=SPECIALISTS.map(function(sp){
    return '<article class="spec-card reveal"><div class="arch"><img src="'+sp.photo+'" alt="'+sp.alt+'" loading="lazy"></div>'+
      '<h3 class="spec-name">'+sp.name+"</h3>"+
      '<div class="spec-role">'+sp.role+"</div>"+
      '<div class="spec-meta"><span>'+sp.years+" experience</span></div>"+
      '<p class="spec-note">'+sp.note+"</p>"+
      '<button type="button" class="book-with" data-book-with="'+sp.id+'">Book with '+sp.name.split(" ")[0]+"</button></article>";
  }).join("");
  $$("[data-book-with]").forEach(function(b){
    b.addEventListener("click",function(){
      var sp=specById(b.getAttribute("data-book-with"));
      state.specialist=sp.id; renderSpecPicker(); renderSummary();
      goStep(state.services.length?2:1);
      document.getElementById("booking").scrollIntoView({behavior:"smooth"});
      toast("Booking with <b>"+sp.name+"</b>, "+sp.role+".");
    });
  });
}

/* ---------- gallery ---------- */
function renderGallery(){
  $("#galleryGrid").innerHTML=GALLERY.map(function(g){
    return '<figure class="g-item reveal"><img src="'+g.photo+'" alt="'+g.alt+'" loading="lazy">'+
      "<figcaption><b>"+g.title+"</b><span>"+g.sub+"</span></figcaption></figure>";
  }).join("");
}
(function(){
  var ba=$("#baSlider"), after=$("#baAfter"), handle=$("#baHandle"), dragging=false;
  function setPos(clientX){
    var r=ba.getBoundingClientRect();
    var pct=Math.max(4,Math.min(96,((clientX-r.left)/r.width)*100));
    after.style.clipPath="inset(0 0 0 "+pct+"%)";
    handle.style.left=pct+"%";
  }
  function init(){ var r=ba.getBoundingClientRect(); setPos(r.left+r.width*0.55); }
  ba.addEventListener("pointerdown",function(e){ dragging=true; ba.setPointerCapture(e.pointerId); setPos(e.clientX); });
  ba.addEventListener("pointermove",function(e){ if(dragging) setPos(e.clientX); });
  ba.addEventListener("pointerup",function(){ dragging=false; });
  ba.addEventListener("pointercancel",function(){ dragging=false; });
  window.addEventListener("resize",init);
  init();
})();

/* ---------- booking wizard ---------- */
var STEP_LABELS=["Service","Specialist","Date & time","Details"];
function renderStepDots(){
  $("#stepDots").innerHTML=STEP_LABELS.map(function(lbl,i){
    var n=i+1, cls=n===state.step?" active":(n<state.step?" done":"");
    return '<button type="button" class="step-dot'+cls+'" data-goto="'+n+'" aria-label="Step '+n+": "+lbl+'">'+
      '<span class="num">'+(n<state.step?"✓":n)+'</span><span class="lbl">'+lbl+"</span></button>";
  }).join("");
  $$("#stepDots [data-goto]").forEach(function(b){
    b.addEventListener("click",function(){
      var n=parseInt(b.getAttribute("data-goto"),10);
      if(n<state.step) goStep(n);
    });
  });
  $$(".panel").forEach(function(p){
    p.classList.toggle("active",parseInt(p.getAttribute("data-panel"),10)===state.step);
  });
  $("#backBtn").style.visibility=state.step===1?"hidden":"visible";
  $("#nextBtn").textContent=state.step===4?"Confirm booking":"Continue";
}
function goStep(n){ state.step=n; clearError(); renderStepDots(); }
function showError(msg){ var e=$("#wizardError"); e.textContent=msg; e.classList.add("show"); }
function clearError(){ $("#wizardError").classList.remove("show"); }

function renderServicePicker(){
  $("#servicePicker").innerHTML=SERVICES.map(function(s){
    var sel=state.services.indexOf(s.id)>-1;
    var cat=CATEGORIES.filter(function(c){return c.id===s.cat;})[0].label;
    return '<button type="button" class="pick-row'+(sel?" selected":"")+'" data-pick="'+s.id+'" aria-pressed="'+sel+'">'+
      '<span class="check">'+(sel?"✓":"")+"</span>"+
      '<span><span class="p-name">'+s.name+'</span><span class="p-sub" style="display:block">'+cat+" · "+s.dur+"</span></span>"+
      '<span class="p-price">'+money(s.price)+"</span></button>";
  }).join("");
  $$("#servicePicker [data-pick]").forEach(function(b){
    b.addEventListener("click",function(){ toggleService(b.getAttribute("data-pick"),false); });
  });
}
function renderSpecPicker(){
  var any='<button type="button" class="spec-option'+(state.specialist==="any"?" selected":"")+'" data-spec="any" aria-pressed="'+(state.specialist==="any")+'">'+
    '<span class="any-badge">Any</span><span><b>Any specialist</b><span>First free chair, matched to your service</span></span></button>';
  $("#specPicker").innerHTML=any+SPECIALISTS.map(function(sp){
    var sel=state.specialist===sp.id;
    return '<button type="button" class="spec-option'+(sel?" selected":"")+'" data-spec="'+sp.id+'" aria-pressed="'+sel+'">'+
      '<img src="'+sp.photo+'" alt="">'+
      "<span><b>"+sp.name+"</b><span>"+sp.role+"<br>"+sp.note+"</span></span></button>";
  }).join("");
  $$("#specPicker [data-spec]").forEach(function(b){
    b.addEventListener("click",function(){
      state.specialist=b.getAttribute("data-spec");
      renderSpecPicker(); renderSummary(); renderSlots(); clearError();
    });
  });
}

/* dates: next 14 days from today, Mondays closed */
var DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
var MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var DATES=[];
(function(){
  var today=new Date(); today.setHours(0,0,0,0);
  for(var i=0;i<14;i++){
    var d=new Date(today); d.setDate(today.getDate()+i);
    DATES.push(d);
  }
  for(var j=0;j<DATES.length;j++){ if(!isClosedDay(DATES[j])){ state.date=DATES[j]; break; } }
})();
function dateKey(d){ return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function fmtDate(d){
  return DAYS[d.getDay()]+" "+d.getDate()+" "+MONTHS[d.getMonth()]+" "+d.getFullYear();
}
function renderDates(){
  $("#dateGrid").innerHTML=DATES.map(function(d,i){
    var closed=isClosedDay(d);
    var sel=state.date&&dateKey(state.date)===dateKey(d);
    return '<button type="button" class="date-chip'+(sel?" selected":"")+'" data-date="'+i+'" '+(closed?"disabled":"")+
      ' aria-pressed="'+!!sel+'" aria-label="'+fmtDate(d)+(closed?", closed":"")+'">'+
      '<span class="dow">'+(i===0?"Today":DAYS[d.getDay()])+'</span>'+
      '<span class="dnum">'+d.getDate()+"</span>"+
      '<span class="dmon">'+(closed?"Closed":MONTHS[d.getMonth()])+"</span></button>";
  }).join("");
  $$("#dateGrid [data-date]").forEach(function(b){
    b.addEventListener("click",function(){
      state.date=DATES[parseInt(b.getAttribute("data-date"),10)];
      state.time=null;
      renderDates(); renderSlots(); renderSummary(); clearError();
    });
  });
}
function slotBooked(d,slot){
  var seed=dateKey(d)+"|"+slot+"|"+state.specialist, h=0;
  for(var i=0;i<seed.length;i++){ h=((h<<5)-h+seed.charCodeAt(i))|0; }
  var mod=Math.abs(h)%10;
  return d.getDay()===0 ? mod<4 : mod<3;
}
function slotPast(d,slot){
  var now=new Date();
  if(dateKey(d)!==dateKey(now)) return false;
  var parts=slot.split(":"), t=new Date(now);
  t.setHours(parseInt(parts[0],10),parseInt(parts[1],10),0,0);
  return t.getTime()<=now.getTime()+30*60000;
}
function fmtTime(slot){
  var p=slot.split(":"), h=parseInt(p[0],10);
  var suffix=h>=12?"pm":"am", h12=h%12===0?12:h%12;
  return h12+":"+p[1]+" "+suffix;
}
function renderSlots(){
  if(!state.date){ $("#slotGrid").innerHTML=""; return; }
  var mins=totalMins();
  if(state.time && !slotFits(state.time,mins)) state.time=null;
  $("#slotGrid").innerHTML=TIME_SLOTS.map(function(slot){
    var booked=slotBooked(state.date,slot), past=slotPast(state.date,slot), fits=slotFits(slot,mins);
    var dis=booked||past||!fits, sel=state.time===slot;
    var reason=!fits?", too late for your services to finish by 7pm":booked?", booked":past?", past":"";
    return '<button type="button" class="slot'+(sel?" selected":"")+'" data-slot="'+slot+'" '+(dis?"disabled":"")+
      ' aria-pressed="'+sel+'" aria-label="'+fmtTime(slot)+reason+'">'+fmtTime(slot)+"</button>";
  }).join("");
  var note=$("#slotNote span");
  if(note){
    var latest=latestFittingSlot(mins);
    if(mins && !latest){
      note.textContent="Your services need "+fmtDuration(mins)+", which cannot finish by 7pm from any start time here. Remove a service or split the visit across two days.";
    } else if(mins){
      note.textContent="Your services take "+fmtDuration(mins)+", so the latest start we can offer is "+fmtTime(latest)+". Greyed-out times are taken, past, or too late to finish by 7pm.";
    } else {
      note.textContent="Pick a start time that lets your services finish by 7pm.";
    }
  }
  $$("#slotGrid [data-slot]").forEach(function(b){
    b.addEventListener("click",function(){
      state.time=b.getAttribute("data-slot");
      renderSlots(); renderSummary(); clearError();
    });
  });
}
function renderSummary(){
  var box=$("#sumServices");
  if(!state.services.length){
    box.innerHTML='<div class="sum-empty">Nothing chosen yet. Start with a service.</div>';
  } else {
    box.innerHTML=state.services.map(function(id){
      var s=serviceById(id);
      return '<div class="sum-row"><span class="k" style="color:var(--cream)">'+s.name+' <span style="color:var(--cream-70)">· '+s.dur+'</span></span><span class="v">'+money(s.price)+"</span></div>";
    }).join("");
  }
  var sp=specById(state.specialist);
  $("#sumSpec").textContent=sp?sp.name:"Any specialist";
  $("#sumDate").textContent=state.date?fmtDate(state.date):"Not chosen";
  $("#sumTime").textContent=state.time?fmtTime(state.time):"Not chosen";
  $("#sumDuration").textContent=fmtDuration(totalMins());
  $("#sumTotal").textContent=money(total());
}

$("#backBtn").addEventListener("click",function(){ if(state.step>1) goStep(state.step-1); });
$("#nextBtn").addEventListener("click",function(){
  if(state.step===1){
    if(!state.services.length){ showError("Choose at least one service to continue."); return; }
    goStep(2);
  } else if(state.step===2){
    goStep(3);
  } else if(state.step===3){
    if(!state.date || isClosedDay(state.date)){ showError("Pick an open day for your visit. We are closed on Mondays, 25 and 26 December and 1 January."); return; }
    if(!state.time){ showError("Pick a time. Greyed-out slots are taken, past, or too late to finish by 7pm."); return; }
    if(!slotFits(state.time,totalMins())){
      state.time=null; renderSlots(); renderSummary();
      showError("That start time no longer works. Your services must finish by 7pm, so please pick an earlier time.");
      return;
    }
    goStep(4);
  } else if(state.step===4){
    confirmBooking();
  }
  var wiz=$(".wizard");
  if(wiz && window.innerWidth<860) wiz.scrollIntoView({behavior:"smooth",block:"start"});
});

function confirmBooking(){
  if(!state.date || isClosedDay(state.date) || !state.time || !slotFits(state.time,totalMins())){
    state.time=null; renderSlots(); renderSummary(); goStep(3);
    showError("Please pick an open day and a start time that lets your services finish by 7pm.");
    return;
  }
  var name=$("#bkName").value.trim(), phone=$("#bkPhone").value.trim();
  if(name.length<2){ showError("Please add your name so we know whose chair to hold."); $("#bkName").focus(); return; }
  if(phone.replace(/\D/g,"").length<10){ showError("Please add a valid phone or WhatsApp number."); $("#bkPhone").focus(); return; }
  var ref="CC-"+Math.floor(1000+Math.random()*9000);
  var sp=specById(state.specialist);
  var specName=sp?sp.name+" ("+sp.role+")":"Any specialist";
  var services=state.services.map(function(id){return serviceById(id).name;}).join(", ");
  $("#confirmRef").textContent=ref;
  $("#confirmIntro").textContent="Thank you, "+name.split(" ")[0]+". Here is the booking summary a real salon would receive and confirm on WhatsApp.";
  var rows=[
    ["Booking reference",ref],
    ["Service",services],
    ["Specialist",specName],
    ["Day",fmtDate(state.date)],
    ["Time",fmtTime(state.time)],
    ["Chair time",fmtDuration(totalMins())],
    ["Total",money(total())],
    ["Deposit (live version)","₦5,000"],
    ["Balance at the salon",money(Math.max(0,total()-5000))]
  ];
  $("#confirmDetails").innerHTML=rows.map(function(r){
    return '<div class="sum-row"><span class="k">'+r[0]+'</span><span class="v">'+r[1]+"</span></div>";
  }).join("");
  $("#bookingGrid").style.display="none";
  $("#confirmCard").classList.add("show");
  $("#confirmCard").scrollIntoView({behavior:"smooth",block:"center"});
}
$("#bookAnother").addEventListener("click",function(){
  state.services=[]; state.specialist="any"; state.time=null; state.step=1;
  $("#bkName").value=""; $("#bkPhone").value=""; $("#bkNote").value="";
  $("#confirmCard").classList.remove("show");
  $("#bookingGrid").style.display="";
  renderMenu(); renderServicePicker(); renderSpecPicker(); renderDates(); renderSlots(); renderSummary(); renderStepDots();
  document.getElementById("booking").scrollIntoView({behavior:"smooth"});
});

/* ---------- membership ---------- */
function renderTiers(){
  $("#tierGrid").innerHTML=TIERS.map(function(t){
    var price=state.billing==="monthly"?t.monthly:Math.round(t.monthly*3*0.9);
    var per=state.billing==="monthly"?"per month, cancel anytime":"per quarter, one payment";
    return '<article class="tier'+(t.featured?" featured":"")+' reveal">'+
      '<div class="t-tag">'+t.tag+"</div>"+
      '<div class="t-name">'+t.name+"</div>"+
      '<div class="t-price">'+money(price)+"</div>"+
      '<div class="t-per">'+per+"</div><ul>"+
      t.features.map(function(f){ return "<li><i>◆</i><span>"+f+"</span></li>"; }).join("")+
      '</ul><button type="button" class="pill '+(t.featured?"pill-copper":"pill-outline")+'" data-join="'+t.name+'" style="width:100%">Join '+t.name+"</button></article>";
  }).join("");
  $$("[data-join]").forEach(function(b){
    b.addEventListener("click",function(){
      var tier=b.getAttribute("data-join");
      var note=$("#bkNote");
      if(note.value.indexOf(tier)===-1) note.value=("I would like to join "+tier+" membership. "+note.value).trim();
      document.getElementById("booking").scrollIntoView({behavior:"smooth"});
      toast("<b>"+tier+"</b> noted. Book your first visit to start.");
    });
  });
  observeReveals();
}
$$(".billing-toggle button").forEach(function(b){
  b.addEventListener("click",function(){
    state.billing=b.getAttribute("data-billing");
    $$(".billing-toggle button").forEach(function(x){ x.classList.toggle("active",x===b); });
    renderTiers();
  });
});

/* ---------- newsletter ---------- */
$("#newsForm").addEventListener("submit",function(e){
  e.preventDefault();
  var email=$("#newsEmail").value.trim();
  if(!email||email.indexOf("@")===-1) return;
  $("#newsForm").style.display="none";
  $("#newsThanks").style.display="block";
  toast("Thanks. In a live version, <b>The Sunday Letter</b> signup would confirm here.");
});

/* ---------- reveal + mobile book bar ---------- */
var revealIO=null;
function observeReveals(){
  if(!("IntersectionObserver" in window)){
    $$(".reveal").forEach(function(el){ el.classList.add("in"); }); return;
  }
  if(!revealIO){
    revealIO=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add("in"); revealIO.unobserve(en.target); }
      });
    },{threshold:.12});
  }
  $$(".reveal:not(.in)").forEach(function(el){ revealIO.observe(el); });
}
(function(){
  var bar=$("#mobileBook"), booking=document.getElementById("booking");
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(entries){
      bar.classList.toggle("hidden",entries[0].isIntersecting);
    },{threshold:.08}).observe(booking);
  }
})();

/* ---------- init ---------- */
$("#year").textContent=new Date().getFullYear();
renderTabs(); renderMenu(); renderSpecialists(); renderGallery();
renderServicePicker(); renderSpecPicker(); renderDates(); renderSlots();
renderSummary(); renderStepDots(); renderTiers();
observeReveals();
})();
