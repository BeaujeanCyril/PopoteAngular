let R = [];
const DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const EMOJIS={Lundi:"🌙",Mardi:"🔥",Mercredi:"💧",Jeudi:"⚡",Vendredi:"🌟",Samedi:"🎉",Dimanche:"☀️"};
const CUISINE_MAP={"c-fr":"Française","c-it":"Italienne","c-as":"Asiatique","c-mx":"Mexicaine","c-me":"Méditerranéenne","c-in":"Indienne","c-us":"Américaine","c-mo":"Moyen-Orient","c-cl":"Classique"};
const BUDGET_MAP={"économique":1,"modéré":2,"confort":3,"999":999};
const DAIRY=["crème","crème fraîche","lait","beurre","fromage","gruyère","parmesan","mozzarella","cheddar","feta","chèvre","pecorino","yaourt","lait de coco","paneer","mayonnaise","cream cheese","béchamel","ricotta","mascarpone","fontina","comté","beaufort","reblochon","blue cheese","provolone","raclette","halloumi","fromage akkawi","cotija","jameed"];
const GLUTEN=["farine","pain","pâte brisée","pâte feuilletée","pain de mie","spaghetti","penne","macaroni","nouilles","tortillas","pain pita","chapelure","croûtons","pain burger","pain plat","pâtes","nouilles ramen","semoule","farine de sarrasin","boulgour","tagliatelles","fettuccine","linguine","orecchiette","gnocchi","feuilles de lasagne","pâtes courtes","pâtes de sarrasin","tortellini","biscuits","pain rond","baguette","pain de seigle","muffin anglais","kadaif","cheveux d'ange","galettes de riz","masa","pâte filo","pain rassis","biscuits graham","chapelure panko","galette de riz"];
const PORK=["porc","lardons","jambon","jambon de Parme","jambon cru","saucisses","chorizo","bacon","confit de canard","saindoux","épaule de porc","travers de porc","porc haché","saucisse"];

// Seasonal produce by month (Belgium/France climate)
const SEASONAL={
  0:["poireaux","chou","chou-fleur","endives","navet","butternut","pommes de terre","carottes","oignon","ail","pommes","poires","champignons","épinards","céleri","betterave","topinambour","mâche","clémentines","orange"],
  1:["poireaux","chou","chou-fleur","endives","navet","butternut","pommes de terre","carottes","oignon","ail","pommes","champignons","épinards","céleri","betterave","topinambour","mâche","radis"],
  2:["poireaux","chou","chou-fleur","endives","navet","carottes","oignon","ail","pommes","champignons","épinards","radis","cresson","blettes"],
  3:["radis","épinards","asperges","petits pois","carottes","oignon","ail","salade","cresson","poireaux","champignons","roquette","fraises"],
  4:["asperges","petits pois","radis","épinards","salade","fraises","roquette","concombre","courgette","fèves","oignon","ail","cerises","menthe","persil","ciboulette"],
  5:["courgette","tomates","concombre","poivron","aubergine","haricots verts","petits pois","fraises","cerises","abricots","melon","radis","salade","oignon","ail","basilic","menthe","persil","brocoli"],
  6:["tomates","courgette","concombre","poivron","aubergine","haricots verts","melon","abricots","pêches","framboises","myrtilles","cerises","basilic","menthe","maïs","brocoli","salade","oignon","ail"],
  7:["tomates","courgette","concombre","poivron","aubergine","melon","pêches","framboises","myrtilles","figues","maïs","haricots verts","basilic","menthe","oignon","ail","salade","brocoli"],
  8:["tomates","courgette","aubergine","poivron","raisin","figues","pommes","poires","champignons","haricots verts","épinards","brocoli","maïs","oignon","ail","basilic","butternut"],
  9:["butternut","champignons","pommes","poires","raisin","épinards","poireaux","chou","brocoli","carottes","navet","oignon","ail","endives","betterave","céleri"],
  10:["butternut","poireaux","chou","chou-fleur","champignons","pommes","poires","endives","épinards","carottes","navet","oignon","ail","betterave","céleri","topinambour"],
  11:["chou","chou-fleur","poireaux","endives","butternut","pommes de terre","carottes","navet","oignon","ail","pommes","champignons","épinards","céleri","betterave","topinambour","clémentines","orange","mâche"]
};

let openDays=new Set([0]); // Track which day cards are open by index
let shopViewMode='category'; // 'category' or 'recipe'

let ST={people:2,days:7,al:[],ig:[]};
let currentMenu=null;
let catPage=0;
const CAT_PER_PAGE=20;
let refreshHistory={}; // Track recently shown recipes per slot to avoid repetition

// ===== LOCALSTORAGE PREFS =====
function loadPrefs(){try{return JSON.parse(localStorage.getItem('menuPrefs'))||{};}catch(e){return {};}}
function savePrefs(p){localStorage.setItem('menuPrefs',JSON.stringify(p));}
function getLike(idx){const p=loadPrefs();return p[idx]||null;} // 'like','dislike',or null
function setLike(idx,val){const p=loadPrefs();if(val)p[idx]=val;else delete p[idx];savePrefs(p);}
function getLikedSet(){const p=loadPrefs();const s=new Set();Object.keys(p).forEach(k=>{if(p[k]==='like')s.add(parseInt(k));});return s;}
function getDislikedSet(){const p=loadPrefs();const s=new Set();Object.keys(p).forEach(k=>{if(p[k]==='dislike')s.add(parseInt(k));});return s;}

// ===== PAGE NAVIGATION =====
function showPage(page,btn){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  if(page==='catalog'){catPage=0;renderCatalog();}
  if(page==='discovery'){renderDiscovery();}
}

// Auto-select current month
document.addEventListener('DOMContentLoaded',()=>{document.getElementById('month').value=new Date().getMonth();});

function adj(f,d){
  if(f==='people'){ST.people=Math.max(1,Math.min(12,ST.people+d));document.getElementById('people-v').textContent=ST.people;}
  if(f==='days'){ST.days=Math.max(1,Math.min(14,ST.days+d));document.getElementById('days-v').textContent=ST.days;}
}
function tagK(e,f,cls){
  if(e.key!=='Enter')return;e.preventDefault();
  const v=e.target.value.trim();if(!v||ST[f].includes(v.toLowerCase())){e.target.value='';return;}
  ST[f].push(v.toLowerCase());
  const t=document.createElement('span');t.className='tag '+cls;
  t.innerHTML=`${v} <span class="rm" onclick="rmT(this,'${f}','${v.toLowerCase()}')">&times;</span>`;
  document.getElementById(f+'-box').insertBefore(t,e.target);e.target.value='';
}
function rmT(el,f,v){ST[f]=ST[f].filter(x=>x!==v);el.parentElement.remove();}
function parseTime(t){const m=t.match(/(\d+)/);if(!m)return 30;const v=parseInt(m[1]);return t.includes('h')&&v<10?v*60:v;}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}

function getConfig(){
  const diets=[],cuisines=[],meals=[];
  let favOnly=false;
  document.querySelectorAll('.pill input:checked').forEach(c=>diets.push(c.nextElementSibling.textContent.trim()));
  Object.keys(CUISINE_MAP).forEach(id=>{if(document.getElementById(id)?.checked)cuisines.push(CUISINE_MAP[id]);});
  if(document.getElementById('c-fav')?.checked)favOnly=true;
  if(document.getElementById('m-dej').checked)meals.push('Dîner');
  if(document.getElementById('m-din').checked)meals.push('Souper');
  if(document.getElementById('m-gou').checked)meals.push('Goûter');
  const budgetVal=document.getElementById('budget').value;
  const timeVal=parseInt(document.getElementById('cook-time').value)||999;
  const month=parseInt(document.getElementById('month').value);
  return{diets,cuisines,meals,maxBudget:BUDGET_MAP[budgetVal]||999,maxTime:timeVal,month:isNaN(month)?-1:month,favOnly};
}

function filterRecipes(mealType,cfg,exclude){
  const disliked=getDislikedSet();
  const liked=cfg.favOnly?getLikedSet():null;
  const sansGluten=cfg.diets.includes('Sans gluten');
  return R.filter((r,idx)=>{
    if(exclude.has(idx))return false;
    if(disliked.has(idx))return false;
    if(liked&&!liked.has(idx))return false;
    if(!r.tp.includes(mealType))return false;
    if(r.b>cfg.maxBudget)return false;
    if(parseTime(r.t)>cfg.maxTime)return false;
    if(cfg.cuisines.length>0&&!cfg.cuisines.includes(r.c)&&r.c!=='Autre')return false;
    if(cfg.diets.includes('Végan')&&!r.tags.includes('vegan'))return false;
    if(cfg.diets.includes('Végétarien')&&!r.tags.includes('végétarien')&&!r.tags.includes('vegan'))return false;
    // Sans gluten: exclude any recipe containing a gluten ingredient
    if(sansGluten&&r.ing.some(i=>GLUTEN.some(g=>i.toLowerCase().includes(g))&&!i.toLowerCase().includes('riz')))return false;
    if(ST.al.length>0){
      const al=ST.al;
      for(const ing of r.ing){if(al.some(a=>ing.toLowerCase().includes(a)||a.includes(ing.toLowerCase())))return false;}
      if(al.some(a=>a.includes('lactose')||a.includes('lait'))&&r.ing.some(i=>DAIRY.includes(i)))return false;
      if(al.some(a=>a.includes('gluten')||a.includes('blé'))&&r.ing.some(i=>GLUTEN.some(g=>i.toLowerCase().includes(g))&&!i.toLowerCase().includes('riz')))return false;
      if(al.some(a=>a.includes('œuf')||a.includes('oeuf'))&&r.ing.includes('œufs'))return false;
    }
    return true;
  });
}

function prioritize(recipes,cfg){
  const s=shuffle(recipes);
  const seasonal=(cfg?.month!==-1)?SEASONAL[cfg?.month??new Date().getMonth()]||[]:[];
  if(seasonal.length===0&&ST.ig.length===0)return s;
  // Season and available ingredients are light bonuses, not dominant
  // Random factor (0-10) dominates, seasonal/ingredients just nudge (0-2 max)
  return s.map(r=>{
    const sS=seasonal.length>0?Math.min(r.ing.filter(i=>seasonal.some(v=>i.toLowerCase().includes(v))).length,2):0;
    const sI=ST.ig.length>0?Math.min(r.ing.filter(i=>ST.ig.some(v=>i.toLowerCase().includes(v)||v.includes(i.toLowerCase()))).length,2):0;
    return{r,score:Math.random()*10+sS+sI};
  }).sort((a,b)=>b.score-a.score).map(x=>x.r);
}

function pickRecipe(mealType,cfg,usedSet){
  let pool=prioritize(filterRecipes(mealType,cfg,usedSet),cfg);
  if(pool.length===0)pool=prioritize(filterRecipes(mealType,cfg,new Set()),cfg);
  if(pool.length===0)return null;
  const recipe=pool[0];
  const idx=R.indexOf(recipe);
  return{type:mealType,nom:recipe.n,description:recipe.d,temps:recipe.t,_idx:idx};
}

function buildShoppingList(jours){
  const all={};
  const avail=ST.ig.map(i=>i.toLowerCase());
  jours.forEach(j=>j.repas.forEach(r=>{
    const rec=R[r._idx];if(!rec)return;
    rec.ing.forEach(i=>{if(!avail.some(a=>i.toLowerCase().includes(a)||a.includes(i.toLowerCase())))all[i]=true;});
  }));
  const vegs=["tomates","carottes","oignon","courgette","aubergine","poivron","épinards","brocoli","concombre","salade","roquette","romaine","radis","chou","haricots verts","bambou","persil","menthe","ciboulette","basilic","coriandre","avocat","citron","citron vert","banane","bananes","myrtilles","fruits rouges","petits pois","ail","champignons","dattes","butternut","poireaux","edamame","noix","noisettes","amandes","cacahuètes","maïs","gingembre","piment","ananas","mangue","papaye verte","cerises","pommes","navet","échalotes","oignons verts","oignon rouge","céleri","patate douce","gombos","endives","chou-fleur","chou noir","tomates cerises","piment vert","feuilles de vigne","nopales","tomatilles","daikon","wakame","mini aubergines","chicorée","grenade","feuilles de fenugrec","poivrons rouges","oignons grelots","pignons"];
  const prots=["poulet","bœuf","bœuf haché","veau","porc","agneau","crevettes","thon","saumon","saumon fumé","escalope","lardons","jambon","tofu","pois chiches","lentilles","lentilles corail","haricots noirs","haricots rouges","haricots","haricots blancs","anchois","œufs","poisson blanc","palourdes","poulpe","homard","moules","morue","canard","magret de canard","confit de canard","escalope de veau","jarret de veau","rôti de veau","porc haché","jambon de Parme","bacon","saucisses","chorizo","pastrami","sujuk","ailes de poulet","fèves","paneer","merguez","haricots pinto","lentilles vertes","lentilles noires","nori","freekeh","dashi","shanklish"];
  const cats={"Fruits & Légumes":[],"Protéines":[],"Épicerie":[],"Crémerie":[],"Autres":[]};
  Object.keys(all).forEach(i=>{const l=i.toLowerCase();
    if(vegs.some(v=>l.includes(v)))cats["Fruits & Légumes"].push(i);
    else if(prots.some(p=>l.includes(p)))cats["Protéines"].push(i);
    else if(DAIRY.some(d=>l.includes(d)))cats["Crémerie"].push(i);
    else cats["Épicerie"].push(i);
  });
  return cats;
}

function generate(){
  const cfg=getConfig();
  const startIdx=parseInt(document.getElementById('start-day').value);
  const numDays=ST.days;
  const used=new Set();
  const jours=[];
  openDays=new Set([0]);
  for(let i=0;i<numDays;i++){
    const dayName=DAYS[(startIdx+i)%7];
    const repas=[];
    cfg.meals.forEach(mt=>{
      const meal=pickRecipe(mt,cfg,used);
      if(meal){used.add(meal._idx);repas.push(meal);}
    });
    if(repas.length>0)jours.push({jour:dayName,repas});
  }
  currentMenu={jours,liste_courses:buildShoppingList(jours)};
  refreshHistory={};
  renderMenu();
}

function deleteMeal(dayIdx,mealIdx){
  if(!currentMenu)return;
  saveOpenDays();
  currentMenu.jours[dayIdx].repas.splice(mealIdx,1);
  currentMenu.liste_courses=buildShoppingList(currentMenu.jours);
  renderMenu(false);
}

function refreshMeal(dayIdx,mealIdx){
  if(!currentMenu)return;
  saveOpenDays();
  const cfg=getConfig();
  const jour=currentMenu.jours[dayIdx];
  const oldMeal=jour.repas[mealIdx];
  const slotKey=`${dayIdx}-${mealIdx}`;
  // Track history for this slot
  if(!refreshHistory[slotKey])refreshHistory[slotKey]=[];
  refreshHistory[slotKey].push(oldMeal._idx);
  // Exclude all currently used recipes + all recently seen in this slot
  const used=new Set();
  currentMenu.jours.forEach(j=>j.repas.forEach(r=>{used.add(r._idx);}));
  refreshHistory[slotKey].forEach(idx=>used.add(idx));
  let newMeal=pickRecipe(oldMeal.type,cfg,used);
  // If no result (all exhausted), reset history for this slot and try with less exclusions
  if(!newMeal){
    refreshHistory[slotKey]=[];
    const usedCurrent=new Set();
    currentMenu.jours.forEach(j=>j.repas.forEach(r=>{if(r!==oldMeal)usedCurrent.add(r._idx);}));
    usedCurrent.add(oldMeal._idx);
    newMeal=pickRecipe(oldMeal.type,cfg,usedCurrent);
  }
  if(newMeal){
    jour.repas[mealIdx]=newMeal;
    currentMenu.liste_courses=buildShoppingList(currentMenu.jours);
    renderMenu(false);
  }
}

function saveOpenDays(){
  openDays=new Set();
  document.querySelectorAll('.day-hdr').forEach((el,i)=>{if(el.classList.contains('open'))openDays.add(i);});
}

function renderMenu(scrollToTop=true){
  if(!currentMenu)return;
  const m=currentMenu;
  const total=m.jours.reduce((a,j)=>a+j.repas.length,0);
  const monthNames=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  const selMonth=parseInt(document.getElementById('month').value);
  const seasonLabel=selMonth>=0?`🌿 Produits de saison : ${monthNames[selMonth]}`:'📋 Sans filtre saisonnier';
  let h=`<div style="margin-top:24px"><div class="summary"><p>✅ Menu généré — ${total} repas pour ${ST.people} personne${ST.people>1?'s':''} sur ${m.jours.length} jour${m.jours.length>1?'s':''}</p><p style="font-size:.8rem;color:var(--muted);margin-top:4px">${seasonLabel}</p></div>`;
  m.jours.forEach((j,di)=>{
    const em=EMOJIS[j.jour]||'📅';const open=openDays.has(di);
    h+=`<div class="day-card" style="animation-delay:${di*.07}s"><div class="day-hdr ${open?'open':''}" onclick="toggleDay(this,${di})"><span>${em} ${j.jour}</span><span class="arrow">▼</span></div><div class="day-body ${open?'open':''}">`;
    j.repas.forEach((r,mi)=>{
      const searchName=encodeURIComponent(r.nom+' recette');
      h+=`<div class="meal-block"><button class="meal-delete" onclick="event.stopPropagation();deleteMeal(${di},${mi})" title="Supprimer ce repas">✕</button><button class="meal-refresh" onclick="event.stopPropagation();refreshMeal(${di},${mi})" title="Changer ce repas">🔄</button><div class="meal-type">${r.type} · ${r.temps}</div><div class="meal-name">${r.nom}</div><div class="meal-desc">${r.description}</div><div class="meal-links"><a href="https://www.google.com/search?q=${searchName}" target="_blank">🔍 Voir la recette</a></div></div>`;
    });
    h+=`</div></div>`;
  });
  if(m.liste_courses){
    const catActive=shopViewMode==='category'?'active':'';
    const recActive=shopViewMode==='recipe'?'active':'';
    h+=`<div class="shop-section">`;
    h+=`<h2>🛒 Liste de courses<div class="shop-view-toggle"><button class="shop-view-btn ${catActive}" onclick="setShopView('category')">🗂 Catégories</button><button class="shop-view-btn ${recActive}" onclick="setShopView('recipe')">🍽 Par recette</button></div></h2>`;
    if(shopViewMode==='category'){
      // All existing categories + always show all 4 even if empty so user can add to them
      const allCats=['Fruits & Légumes','Protéines','Crémerie','Épicerie'];
      const catsToShow=new Set([...allCats,...Object.keys(m.liste_courses)]);
      catsToShow.forEach(cat=>{
        const items=(m.liste_courses[cat]||[]);
        if(!items.length&&!allCats.includes(cat))return; // hide unknown empty cats
        const catId=cat.replace(/\W/g,'');
        h+=`<div class="shop-cat"><h3>${cat}</h3>`;
        items.forEach((item,i)=>{
          const id=`si-${catId}-${i}`;
          const display=currentMenu._edits?.[item]||item;
          h+=`<div class="shop-item" id="${id}"><input type="checkbox" onchange="document.getElementById('${id}').classList.toggle('done')"><span class="shop-item-text" onclick="inlineEdit(this,'gen','${item.replace(/'/g,"\\'")}')">${display}</span><button class="shop-mini-btn del" onclick="removeShopItem('${item.replace(/'/g,"\\'")}')">✕</button></div>`;
        });
        h+=`<div class="shop-inline-add"><input type="text" placeholder="+ Ajouter dans ${cat}…" onkeydown="if(event.key==='Enter'&&this.value.trim()){addShopItemTo('cat:${cat}',this.value.trim());this.value='';}"><button onclick="const i=this.previousElementSibling;if(i.value.trim()){addShopItemTo('cat:${cat}',i.value.trim());i.value='';}">+</button></div>`;
        h+=`</div>`;
      });
    } else {
      const avail=ST.ig.map(i=>i.toLowerCase());
      const extras=currentMenu._recipeExtras||{};
      m.jours.forEach((j,di)=>{
        j.repas.forEach((r,mi)=>{
          const rec=R[r._idx];if(!rec)return;
          const ings=rec.ing.filter(i=>!avail.some(a=>i.toLowerCase().includes(a)||a.includes(i.toLowerCase())));
          const extraKey=`${di}:${mi}`;
          const extraItems=extras[extraKey]||[];
          const blockId=`rb-${di}-${mi}`;
          h+=`<div class="shop-recipe-block">`;
          h+=`<div class="shop-recipe-hdr"><span>${EMOJIS[j.jour]||'📅'} ${r.nom}</span><span class="shop-recipe-meta">${j.jour} · ${r.type}</span></div>`;
          h+=`<div class="shop-recipe-body">`;
          ings.forEach((item,i)=>{
            const id=`${blockId}-${i}`;
            const display=currentMenu._edits?.[item]||item;
            h+=`<div class="shop-item" id="${id}"><input type="checkbox" onchange="document.getElementById('${id}').classList.toggle('done')"><span class="shop-item-text" onclick="inlineEdit(this,'gen','${item.replace(/'/g,"\\'")}')">${display}</span><button class="shop-mini-btn del" onclick="removeShopItem('${item.replace(/'/g,"\\'")}')">✕</button></div>`;
          });
          extraItems.forEach((item,i)=>{
            const id=`${blockId}-extra-${i}`;
            h+=`<div class="shop-item" id="${id}"><input type="checkbox" onchange="document.getElementById('${id}').classList.toggle('done')"><span class="shop-item-text" onclick="inlineEdit(this,'recipeextra','${extraKey}|${i}|${item.replace(/'/g,"\\'")}')">${item}</span><button class="shop-mini-btn del" onclick="removeRecipeExtra('${extraKey}',${i})">✕</button></div>`;
          });
          h+=`<div class="shop-inline-add"><input type="text" placeholder="+ Ajouter pour cette recette…" onkeydown="if(event.key==='Enter'&&this.value.trim()){addShopItemTo('rec:${di}:${mi}',this.value.trim());this.value='';}"><button onclick="const i=this.previousElementSibling;if(i.value.trim()){addShopItemTo('rec:${di}:${mi}',i.value.trim());i.value='';}">+</button></div>`;
          h+=`</div></div>`;
        });
      });
    }
    // "Ajoutés manuellement" section — always visible as a catch-all
    const customLabel=shopViewMode==='recipe'?'Divers (hors recette)':'Ajoutés manuellement';
    h+=`<div class="shop-cat"><h3>${customLabel}</h3>`;
    if(currentMenu._customItems){
      currentMenu._customItems.forEach((item,i)=>{
        const id=`si-custom-${i}`;
        h+=`<div class="shop-item" id="${id}"><input type="checkbox" onchange="document.getElementById('${id}').classList.toggle('done')"><span class="shop-item-text" onclick="inlineEdit(this,'custom',${i})">${item}</span><button class="shop-mini-btn del" onclick="removeCustomItem(${i})" title="Retirer">✕</button></div>`;
      });
    }
    h+=`<div class="shop-inline-add"><input type="text" placeholder="+ Ajouter un article divers…" onkeydown="if(event.key==='Enter'&&this.value.trim()){addShopItemTo('custom',this.value.trim());this.value='';}"><button onclick="const i=this.previousElementSibling;if(i.value.trim()){addShopItemTo('custom',i.value.trim());i.value='';}">+</button></div>`;
    h+=`</div>`;
    h+=`</div>`;
    h+=`<p style="text-align:center;font-size:.78rem;color:var(--muted);margin-top:8px;font-style:italic">📝 Liste indicative basée sur les ingrédients principaux — consultez les recettes pour les quantités exactes</p>`;
  }
  h+=`<div class="export-bar"><button class="exp-btn" onclick="copyMenu()">📋 Copier en texte</button><button class="exp-btn" onclick="generate()">🔄 Tout régénérer</button><button class="exp-btn" onclick="saveMenu()">💾 Sauvegarder ce menu</button></div>`;
  h+=`<div class="export-bar"><button class="exp-btn" onclick="exportMenusJSON()">📥 Exporter les menus (JSON)</button><label class="exp-btn" style="cursor:pointer;position:relative">📤 Importer des menus (JSON)<input type="file" accept=".json" onchange="importMenusJSON(event)" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>`;
  // Saved menus
  h+=renderSavedMenus();
  h+=`</div>`;
  document.getElementById('results').innerHTML=h;
  if(scrollToTop)document.getElementById('results').scrollIntoView({behavior:'smooth',block:'start'});
}
function toggleDay(el,idx){el.classList.toggle('open');el.nextElementSibling.classList.toggle('open');if(openDays.has(idx))openDays.delete(idx);else openDays.add(idx);}
function copyMenu(){
  if(!currentMenu)return;
  let t=`🍽️ MENU (${ST.people} pers.)\n${'═'.repeat(28)}\n\n`;
  currentMenu.jours.forEach(j=>{t+=`${EMOJIS[j.jour]||''} ${j.jour.toUpperCase()}\n${'─'.repeat(20)}\n`;j.repas.forEach(r=>{t+=`  ${r.type} · ${r.temps}\n  ${r.nom}\n  ${r.description}\n\n`;});});
  if(currentMenu.liste_courses){t+=`\n🛒 LISTE DE COURSES\n${'═'.repeat(28)}\n`;Object.entries(currentMenu.liste_courses).forEach(([c,items])=>{if(items?.length){t+=`\n${c}\n`;items.forEach(i=>{const display=currentMenu._edits?.[i]||i;t+=`  ☐ ${display}\n`;});}});
  if(currentMenu._customItems?.length){t+=`\nAjoutés\n`;currentMenu._customItems.forEach(i=>{t+=`  ☐ ${i}\n`;});}}
  navigator.clipboard.writeText(t).then(()=>{const b=document.querySelectorAll('.exp-btn')[0];const o=b.textContent;b.textContent='✅ Copié !';setTimeout(()=>b.textContent=o,2000);});
}

// ===== EDITABLE SHOPPING LIST =====
function setShopView(mode){
  shopViewMode=mode;
  saveOpenDays();renderMenu(false);
}

function addShopItemTo(dest,val){
  if(!currentMenu||!val)return;
  if(dest.startsWith('cat:')){
    const cat=dest.slice(4);
    if(!currentMenu.liste_courses[cat])currentMenu.liste_courses[cat]=[];
    currentMenu.liste_courses[cat].push(val);
  } else if(dest.startsWith('rec:')){
    const parts=dest.split(':');
    const key=`${parts[1]}:${parts[2]}`;
    if(!currentMenu._recipeExtras)currentMenu._recipeExtras={};
    if(!currentMenu._recipeExtras[key])currentMenu._recipeExtras[key]=[];
    currentMenu._recipeExtras[key].push(val);
  } else {
    // 'custom' or fallback
    if(!currentMenu._customItems)currentMenu._customItems=[];
    currentMenu._customItems.push(val);
  }
  saveOpenDays();renderMenu(false);
}
function removeRecipeExtra(key,idx){
  if(!currentMenu||!currentMenu._recipeExtras||!currentMenu._recipeExtras[key])return;
  currentMenu._recipeExtras[key].splice(idx,1);
  saveOpenDays();renderMenu(false);
}
function removeShopItem(item){
  if(!currentMenu)return;
  Object.keys(currentMenu.liste_courses).forEach(cat=>{
    currentMenu.liste_courses[cat]=currentMenu.liste_courses[cat].filter(i=>i!==item);
  });
  if(currentMenu._edits)delete currentMenu._edits[item];
  saveOpenDays();renderMenu(false);
}
function removeCustomItem(idx){
  if(!currentMenu||!currentMenu._customItems)return;
  currentMenu._customItems.splice(idx,1);
  saveOpenDays();renderMenu(false);
}
function inlineEdit(span,type,key){
  if(span.querySelector('input'))return; // already editing
  const current=span.textContent;
  const input=document.createElement('input');
  input.type='text';
  input.value=current;
  input.className='shop-edit-input';
  span.textContent='';
  span.style.padding='0';
  span.style.border='none';
  span.appendChild(input);
  input.focus();
  input.select();
  function commit(){
    const val=input.value.trim();
    if(!val){span.textContent=current;span.style.padding='';span.style.border='';return;}
    if(type==='gen'){
      if(!currentMenu._edits)currentMenu._edits={};
      currentMenu._edits[key]=val;
    } else if(type==='custom'){
      currentMenu._customItems[key]=val;
    } else if(type==='recipeextra'){
      // key format: "di:mi|idx|originalValue"
      const parts=key.split('|');
      const rKey=parts[0]; const rIdx=parseInt(parts[1]);
      if(currentMenu._recipeExtras&&currentMenu._recipeExtras[rKey])
        currentMenu._recipeExtras[rKey][rIdx]=val;
    }
    span.textContent=val;
    span.style.padding='';
    span.style.border='';
  }
  input.addEventListener('blur',commit);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();input.blur();}
    if(e.key==='Escape'){input.value=current;input.blur();}
  });
}

// ===== SAVED MENUS =====
function loadSavedMenus(){try{return JSON.parse(localStorage.getItem('savedMenus'))||[];}catch(e){return [];}}
function saveSavedMenus(menus){localStorage.setItem('savedMenus',JSON.stringify(menus));}

function saveMenu(){
  if(!currentMenu)return;
  const defaultName=`Menu ${currentMenu.jours[0]?.jour||''} — ${currentMenu.jours.length} jours`;
  const name=prompt('Nom de la sauvegarde :',defaultName);
  if(!name)return;
  const menus=loadSavedMenus();
  menus.unshift({
    name,
    date:new Date().toISOString().split('T')[0],
    people:ST.people,
    menu:JSON.parse(JSON.stringify(currentMenu))
  });
  // Keep max 20 saved menus
  if(menus.length>20)menus.length=20;
  saveSavedMenus(menus);
  saveOpenDays();renderMenu(false);
}

function loadMenu(idx){
  const menus=loadSavedMenus();
  if(!menus[idx])return;
  currentMenu=JSON.parse(JSON.stringify(menus[idx].menu));
  ST.people=menus[idx].people||ST.people;
  document.getElementById('people-v').textContent=ST.people;
  openDays=new Set([0]);
  renderMenu(true);
}

function deleteMenu(idx){
  const menus=loadSavedMenus();
  if(!menus[idx])return;
  if(!confirm(`Supprimer "${menus[idx].name}" ?`))return;
  menus.splice(idx,1);
  saveSavedMenus(menus);
  saveOpenDays();renderMenu(false);
}

function renderSavedMenus(){
  const menus=loadSavedMenus();
  if(menus.length===0)return '';
  let h=`<div class="saved-menus"><h3 style="font-family:'Playfair Display',serif;font-size:1.1rem;color:var(--accent-dark);margin-bottom:12px">📁 Menus sauvegardés</h3>`;
  menus.forEach((m,i)=>{
    const nbRepas=m.menu.jours.reduce((a,j)=>a+j.repas.length,0);
    h+=`<div class="saved-menu-item">
      <div class="saved-menu-info">
        <h4>${m.name}</h4>
        <p>${m.date} · ${m.people} pers. · ${m.menu.jours.length} jours · ${nbRepas} repas</p>
      </div>
      <button class="saved-menu-btn" onclick="loadMenu(${i})" title="Charger">📂</button>
      <button class="saved-menu-btn del" onclick="deleteMenu(${i})" title="Supprimer">🗑️</button>
    </div>`;
  });
  h+=`</div>`;
  return h;
}

// ===== MENU EXPORT/IMPORT JSON =====
function exportMenusJSON(){
  const menus=loadSavedMenus();
  // Also include the current menu if it exists
  const data={
    version:1,
    type:'menus',
    date:new Date().toISOString().split('T')[0],
    menuActuel:currentMenu?{name:'Menu en cours',date:new Date().toISOString().split('T')[0],people:ST.people,menu:currentMenu}:null,
    menusSauvegardes:menus
  };
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=`menus-${data.date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importMenusJSON(event){
  const file=event.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=function(e){
    try{
      const data=JSON.parse(e.target.result);
      if(data.type!=='menus'||!data.menusSauvegardes){
        alert('❌ Ce fichier ne contient pas de menus sauvegardés.\nUtilisez un fichier exporté via "Exporter les menus (JSON)".');
        return;
      }
      const existing=loadSavedMenus();
      const existingNames=new Set(existing.map(m=>m.name+m.date));
      let added=0;
      data.menusSauvegardes.forEach(m=>{
        if(!existingNames.has(m.name+m.date)){
          existing.push(m);
          added++;
        }
      });
      // Also import current menu from file if present
      if(data.menuActuel&&data.menuActuel.menu){
        const key=data.menuActuel.name+(data.menuActuel.date||'');
        if(!existingNames.has(key)){
          existing.unshift(data.menuActuel);
          added++;
        }
      }
      if(existing.length>20)existing.length=20;
      saveSavedMenus(existing);
      if(currentMenu)renderMenu(false);
      alert(`✅ Importation réussie !\n📁 ${added} menu${added>1?'s':''} ajouté${added>1?'s':''}\n📂 ${existing.length} menu${existing.length>1?'s':''} au total`);
    }catch(err){
      alert('❌ Fichier invalide : '+err.message);
    }
  };
  reader.readAsText(file);
  event.target.value='';
}

// ===== CATALOG =====
function toggleLike(idx,val){
  const current=getLike(idx);
  if(current===val)setLike(idx,null); // toggle off
  else setLike(idx,val);
  renderCatalog();
  
}

function getFilteredCatalog(){
  const search=(document.getElementById('cat-search')?.value||'').toLowerCase();
  const cuisine=document.getElementById('cat-cuisine')?.value||'';
  const pref=document.getElementById('cat-pref')?.value||'';
  const maxTime=parseInt(document.getElementById('cat-time')?.value)||999;
  const mealType=document.getElementById('cat-meal')?.value||'';
  const maxBudget=parseInt(document.getElementById('cat-budget')?.value)||999;
  const tag=document.getElementById('cat-tag')?.value||'';
  const ingredient=(document.getElementById('cat-ingredient')?.value||'').toLowerCase();
  const sort=document.getElementById('cat-sort')?.value||'alpha';
  const prefs=loadPrefs();

  let filtered=R.map((r,i)=>({...r,_idx:i,_pref:prefs[i]||null})).filter(r=>{
    if(search&&!r.n.toLowerCase().includes(search)&&!r.d.toLowerCase().includes(search)&&!r.ing.some(i=>i.toLowerCase().includes(search)))return false;
    if(cuisine&&r.c!==cuisine)return false;
    if(pref==='liked'&&r._pref!=='like')return false;
    if(pref==='disliked'&&r._pref!=='dislike')return false;
    if(pref==='unrated'&&r._pref!==null)return false;
    if(parseTime(r.t)>maxTime)return false;
    if(mealType&&!r.tp.includes(mealType))return false;
    if(r.b>maxBudget)return false;
    if(tag){
      if(tag==='végétarien'&&!r.tags.includes('végétarien')&&!r.tags.includes('vegan'))return false;
      else if(tag!=='végétarien'&&!r.tags.includes(tag))return false;
    }
    if(ingredient&&!r.ing.some(i=>i.toLowerCase().includes(ingredient)))return false;
    return true;
  });

  // Sort
  filtered.sort((a,b)=>{
    switch(sort){
      case 'alpha': return a.n.localeCompare(b.n,'fr');
      case 'alpha-desc': return b.n.localeCompare(a.n,'fr');
      case 'time-asc': return parseTime(a.t)-parseTime(b.t);
      case 'time-desc': return parseTime(b.t)-parseTime(a.t);
      case 'budget-asc': return a.b-b.b;
      case 'budget-desc': return b.b-a.b;
      default: return 0;
    }
  });

  return filtered;
}

function resetCatalogFilters(){
  document.getElementById('cat-search').value='';
  document.getElementById('cat-cuisine').value='';
  document.getElementById('cat-pref').value='';
  document.getElementById('cat-time').value='999';
  document.getElementById('cat-meal').value='';
  document.getElementById('cat-budget').value='999';
  document.getElementById('cat-tag').value='';
  document.getElementById('cat-ingredient').value='';
  document.getElementById('cat-sort').value='alpha';
  catPage=0;
  renderCatalog();
}

function exportPrefs(){
  const prefs=loadPrefs();
  const liked=[], disliked=[];
  Object.keys(prefs).forEach(k=>{
    const idx=parseInt(k);
    const recipe=R[idx];
    if(!recipe)return;
    const entry={index:idx, nom:recipe.n, cuisine:recipe.c};
    if(prefs[k]==='like') liked.push(entry);
    else if(prefs[k]==='dislike') disliked.push(entry);
  });
  const data={
    version:1,
    date:new Date().toISOString().split('T')[0],
    totalRecettes:R.length,
    aimées:liked.length,
    exclues:disliked.length,
    favoris:liked,
    exclus:disliked,
    _raw:prefs
  };
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=`menu-avis-${data.date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importPrefs(event){
  const file=event.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=function(e){
    try{
      const data=JSON.parse(e.target.result);
      let prefs={};
      if(data._raw){
        // Full restore from raw data
        prefs=data._raw;
      } else if(data.favoris||data.exclus){
        // Restore from named entries
        (data.favoris||[]).forEach(entry=>{
          // Try to match by index first, then by name
          if(entry.index!==undefined&&R[entry.index]&&R[entry.index].n===entry.nom){
            prefs[entry.index]='like';
          } else {
            const idx=R.findIndex(r=>r.n===entry.nom);
            if(idx>=0) prefs[idx]='like';
          }
        });
        (data.exclus||[]).forEach(entry=>{
          if(entry.index!==undefined&&R[entry.index]&&R[entry.index].n===entry.nom){
            prefs[entry.index]='dislike';
          } else {
            const idx=R.findIndex(r=>r.n===entry.nom);
            if(idx>=0) prefs[idx]='dislike';
          }
        });
      }
      savePrefs(prefs);
      renderCatalog();
      
      alert(`✅ Restauration réussie !\n❤️ ${Object.values(prefs).filter(v=>v==='like').length} aimées\n👎 ${Object.values(prefs).filter(v=>v==='dislike').length} exclues`);
    }catch(err){
      alert('❌ Fichier invalide : '+err.message);
    }
  };
  reader.readAsText(file);
  event.target.value='';
}

function renderCatalog(){
  const filtered=getFilteredCatalog();
  const prefs=loadPrefs();
  const totalLiked=Object.values(prefs).filter(v=>v==='like').length;
  const totalDisliked=Object.values(prefs).filter(v=>v==='dislike').length;

  document.getElementById('cat-stats').innerHTML=
    `<span>📊 ${filtered.length} recette${filtered.length>1?'s':''} trouvée${filtered.length>1?'s':''}</span>`+
    `<span>❤️ ${totalLiked} aimée${totalLiked>1?'s':''}</span>`+
    `<span>👎 ${totalDisliked} exclue${totalDisliked>1?'s':''}</span>`;

  const start=catPage*CAT_PER_PAGE;
  const pageItems=filtered.slice(start,start+CAT_PER_PAGE);
  const totalPages=Math.ceil(filtered.length/CAT_PER_PAGE);

  const cuisineEmojis={"Française":"🇫🇷","Italienne":"🇮🇹","Asiatique":"🌏","Mexicaine":"🇲🇽","Méditerranéenne":"🫒","Indienne":"🇮🇳","Américaine":"🇺🇸","Moyen-Orient":"🧆","Classique":"🍟"};

  let h='';
  pageItems.forEach(r=>{
    const likeClass=r._pref==='like'?'liked':'';
    const dislikeClass=r._pref==='dislike'?'disliked':'';
    h+=`<div class="recipe-card">
      <div class="recipe-info">
        <h3>${r.n}</h3>
        <p>${r.d}</p>
        <p style="font-size:.78rem;color:var(--accent);margin-bottom:4px">🧾 ${r.ing.join(' · ')}</p>
        <div class="recipe-meta">
          <span>${cuisineEmojis[r.c]||''} ${r.c}</span>
          <span>⏱ ${r.t}</span>
          <span>${r.tp.join(', ')}</span>
          <span>${'💰'.repeat(r.b)}</span>
          <a href="https://www.google.com/search?q=${encodeURIComponent(r.n+' recette')}" target="_blank" class="recipe-meta-link">🔍 Voir la recette</a>
        </div>
      </div>
      <div class="like-btns">
        <button class="like-btn ${likeClass}" onclick="toggleLike(${r._idx},'like')" title="J'aime">❤️</button>
        <button class="like-btn ${dislikeClass}" onclick="toggleLike(${r._idx},'dislike')" title="Je n'aime pas">👎</button>
        <button class="add-to-menu-btn" onclick="openAddToMenu(${r._idx})" title="Ajouter au menu">🗓️</button>
      </div>
    </div>`;
  });

  if(filtered.length===0){
    h=`<div style="text-align:center;padding:40px;color:var(--muted)"><p style="font-size:1.2rem;margin-bottom:8px">🔍</p><p>Aucune recette trouvée</p></div>`;
  }

  document.getElementById('catalog-list').innerHTML=h;

  // Pagination
  if(totalPages>1){
    document.getElementById('cat-pages').innerHTML=
      `<button onclick="catPage=Math.max(0,catPage-1);renderCatalog()" ${catPage===0?'disabled':''}>← Précédent</button>`+
      `<span>Page ${catPage+1} / ${totalPages}</span>`+
      `<button onclick="catPage=Math.min(${totalPages-1},catPage+1);renderCatalog()" ${catPage>=totalPages-1?'disabled':''}>Suivant →</button>`;
  } else {
    document.getElementById('cat-pages').innerHTML='';
  }
}

// ===== ADD TO MENU FROM CATALOG =====
let _pendingRecipeIdx=null;

function openAddToMenu(recipeIdx){
  _pendingRecipeIdx=recipeIdx;
  const recipe=R[recipeIdx];
  const modal=document.getElementById('add-menu-modal');
  const noMenu=document.getElementById('modal-no-menu');
  const selectors=document.getElementById('modal-selectors');
  const confirmBtn=document.getElementById('modal-confirm-btn');

  document.getElementById('modal-recipe-name').textContent=`« ${recipe.n} »`;

  if(!currentMenu||!currentMenu.jours||currentMenu.jours.length===0){
    noMenu.style.display='block';
    selectors.style.display='none';
    confirmBtn.style.display='none';
  } else {
    noMenu.style.display='none';
    selectors.style.display='block';
    confirmBtn.style.display='block';
    // Populate day selector
    const daySelect=document.getElementById('modal-day');
    daySelect.innerHTML='';
    currentMenu.jours.forEach((j,i)=>{
      const opt=document.createElement('option');
      opt.value=i;
      opt.textContent=(EMOJIS[j.jour]||'📅')+' '+j.jour;
      daySelect.appendChild(opt);
    });
    // Pre-select meal type based on recipe's supported types
    const mealTypeSelect=document.getElementById('modal-meal-type');
    const supported=recipe.tp;
    Array.from(mealTypeSelect.options).forEach(opt=>{opt.disabled=!supported.includes(opt.value);});
    // Pick first enabled option
    const first=Array.from(mealTypeSelect.options).find(o=>!o.disabled);
    if(first)mealTypeSelect.value=first.value;
  }

  modal.style.display='flex';
  document.body.style.overflow='hidden';
}

function closeAddToMenu(){
  document.getElementById('add-menu-modal').style.display='none';
  document.body.style.overflow='';
  _pendingRecipeIdx=null;
}

function confirmAddToMenu(){
  if(_pendingRecipeIdx===null||!currentMenu)return;
  const dayIdx=parseInt(document.getElementById('modal-day').value);
  const mealType=document.getElementById('modal-meal-type').value;
  const recipe=R[_pendingRecipeIdx];

  const newMeal={
    type:mealType,
    nom:recipe.n,
    description:recipe.d,
    temps:recipe.t,
    _idx:_pendingRecipeIdx
  };

  // Add to selected day's repas
  currentMenu.jours[dayIdx].repas.push(newMeal);
  // Sort repas: Dîner → Souper → Goûter
  const order={Dîner:0,Souper:1,Goûter:2};
  currentMenu.jours[dayIdx].repas.sort((a,b)=>(order[a.type]||0)-(order[b.type]||0));
  // Rebuild shopping list
  currentMenu.liste_courses=buildShoppingList(currentMenu.jours);

  // Keep that day open in planificateur
  saveOpenDays();
  openDays.add(dayIdx);

  closeAddToMenu();

  // Switch to planner and re-render
  showPage('planner',document.querySelectorAll('.nav-btn')[0]);
  renderMenu(false);

  // Scroll to day card after render
  setTimeout(()=>{
    const dayCards=document.querySelectorAll('.day-card');
    if(dayCards[dayIdx])dayCards[dayIdx].scrollIntoView({behavior:'smooth',block:'center'});
  },300);
}
// ===== DISCOVERY OF THE DAY =====
// Recipes considered "common/well-known" — excluded from discovery
const COMMON_RECIPES=new Set([
  "Pâtes carbonara","Spaghetti bolognaise","Pizza margherita","Quiche lorraine",
  "Poulet rôti aux herbes","Croque-monsieur","Omelette fines herbes","Crêpes au sucre",
  "Salade grecque","Burger maison","Mac and cheese","Caesar salad","Pancakes",
  "Cookies chocolat","Brownies","Cheesecake","Tiramisu","Salade niçoise",
  "Gratin dauphinois","Ratatouille provençale","Hachis parmentier","Lasagnes bolognaise",
  "Penne arrabbiata","Pesto alla genovese","Steak frites","Chili con carne",
  "Tacos al pastor","Guacamole frais","Butter chicken","Pad thaï crevettes",
  "Riz sauté aux légumes","Poulet teriyaki","Maki sushi","Soupe miso",
  "Falafel pita","Houmous et crudités","Shakshuka","Taboulé libanais",
  "Salade composée","Crêpes jambon-fromage","Spaghetti aglio e olio",
  "Pâtes au pesto","Grilled cheese","Hot dog","Nuggets de poulet maison",
  "Steak haché frites","Poulet rôti frites","Purée jambon","Soupe de légumes",
  "Omelette jambon-fromage","Riz cantonnais","Pâtes carbonara classique",
  "Croque-monsieur classique","Salade César poulet","Wrap poulet crudités",
  "Tarte aux pommes","Mousse au chocolat","Riz au lait","Crêpes Nutella",
  "Gâteau au yaourt","Quatre-quarts","Smoothie banane-fraise"
]);

// Seed-based random (deterministic per day)
function seededRandom(seed){
  let s=seed;
  return function(){s=(s*1664525+1013904223)&0xffffffff;return(s>>>0)/0xffffffff;};
}

function getTodayDateKey(){
  const d=new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function getTodaySeed(){
  const key=getTodayDateKey();
  let hash=0;
  for(let i=0;i<key.length;i++){hash=((hash<<5)-hash)+key.charCodeAt(i);hash|=0;}
  return Math.abs(hash);
}

function getDiscoveryPool(){
  // Original, less-known recipes only
  return R.map((r,i)=>({...r,_idx:i})).filter(r=>!COMMON_RECIPES.has(r.n));
}

function getDailyRecipe(){
  const pool=getDiscoveryPool();
  const seed=getTodaySeed();
  const rng=seededRandom(seed);
  const idx=Math.floor(rng()*pool.length);
  return pool[idx];
}

function loadDiscoveryHistory(){
  try{return JSON.parse(localStorage.getItem('discHistory'))||{};}catch(e){return {};}
}
function saveDiscoveryHistory(h){localStorage.setItem('discHistory',JSON.stringify(h));}

function getDiscoveryStreak(){
  const history=loadDiscoveryHistory();
  const today=getTodayDateKey();
  // Mark today as visited
  if(!history[today])history[today]=true;
  saveDiscoveryHistory(history);
  // Count consecutive days ending today
  let streak=0;
  const d=new Date();
  while(true){
    const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if(history[key]){streak++;d.setDate(d.getDate()-1);}
    else break;
    if(streak>365)break;
  }
  return streak;
}

function renderDiscovery(){
  const recipe=getDailyRecipe();
  if(!recipe)return;

  // Date display
  const now=new Date();
  const dateStr=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  document.getElementById('disc-date').textContent=dateStr.charAt(0).toUpperCase()+dateStr.slice(1);

  // Cuisine badge
  const cuisineEmojis={"Française":"🇫🇷","Italienne":"🇮🇹","Asiatique":"🌏","Mexicaine":"🇲🇽","Méditerranéenne":"🫒","Indienne":"🇮🇳","Américaine":"🇺🇸","Moyen-Orient":"🧆","Classique":"🍟"};
  document.getElementById('disc-cuisine').textContent=(cuisineEmojis[recipe.c]||'🍽️')+' '+recipe.c;

  // Name & desc
  document.getElementById('disc-name').textContent=recipe.n;
  document.getElementById('disc-desc').textContent=recipe.d;

  // Meta
  const tagLabels={'viande':'🥩 Viande','poisson':'🐟 Poisson','végétarien':'🥬 Végétarien','vegan':'🌱 Végan','halal':'☪️ Halal'};
  const metaHtml=`<span>⏱ ${recipe.t}</span>`+
    `<span>${'💰'.repeat(recipe.b)}</span>`+
    recipe.tp.map(t=>`<span>${t}</span>`).join('')+
    (recipe.tags||[]).map(t=>`<span>${tagLabels[t]||t}</span>`).join('');
  document.getElementById('disc-meta').innerHTML=metaHtml;

  // Ingredients
  document.getElementById('disc-ing').innerHTML=recipe.ing.map(i=>`<span>${i}</span>`).join('');

  // Search link
  document.getElementById('disc-search-link').href=`https://www.google.com/search?q=${encodeURIComponent(recipe.n+' recette')}`;

  // Fav button state
  const prefs=loadPrefs();
  const isFav=prefs[recipe._idx]==='like';
  const favBtn=document.getElementById('disc-fav-btn');
  favBtn.className='disc-btn disc-btn-fav'+(isFav?' active':'');
  favBtn.textContent=isFav?'❤️ Dans vos favoris':'🤍 Ajouter aux favoris';

  // Streak
  const streak=getDiscoveryStreak();
  const streakEl=document.getElementById('disc-streak');
  if(streak>=2){
    const fire=streak>=7?'🔥':'✨';
    streakEl.innerHTML=`${fire} <strong>${streak} jours</strong> de découverte consécutifs !`;
  } else {
    streakEl.innerHTML=`Revenez demain pour une nouvelle découverte !`;
  }

  // Store today's recipe idx for actions
  window._discRecipeIdx=recipe._idx;
}

function discToggleFav(){
  const idx=window._discRecipeIdx;
  if(idx===undefined)return;
  const current=getLike(idx);
  setLike(idx,current==='like'?null:'like');
  renderDiscovery();
}

function discAddToMenu(){
  const idx=window._discRecipeIdx;
  if(idx===undefined)return;
  openAddToMenu(idx);
}
</script>

// Load recipes
fetch("/assets/recipes.json").then(r=>r.json()).then(d=>{R=d;renderCatalog();renderDiscovery();});
