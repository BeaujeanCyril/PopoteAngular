export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export const EMOJIS: { [key: string]: string } = {
  Lundi: '\u{1F319}', Mardi: '\u{1F525}', Mercredi: '\u{1F4A7}', Jeudi: '\u26A1',
  Vendredi: '\u{1F31F}', Samedi: '\u{1F389}', Dimanche: '\u2600\uFE0F'
};

export const CUISINE_MAP: { [key: string]: string } = {
  'Fran\u00e7aise': '\u{1F1EB}\u{1F1F7}', 'Italienne': '\u{1F1EE}\u{1F1F9}', 'Asiatique': '\u{1F30F}',
  'Mexicaine': '\u{1F1F2}\u{1F1FD}', 'M\u00e9diterran\u00e9enne': '\u{1FAD2}', 'Indienne': '\u{1F1EE}\u{1F1F3}',
  'Am\u00e9ricaine': '\u{1F1FA}\u{1F1F8}', 'Moyen-Orient': '\u{1F9C6}', 'Classique': '\u{1F35F}'
};

export const BUDGET_MAP: { [key: string]: number } = {
  '\u00e9conomique': 1, 'mod\u00e9r\u00e9': 2, 'confort': 3, '999': 999
};

export const DAIRY = ['cr\u00e8me','cr\u00e8me fra\u00eeche','lait','beurre','fromage','gruy\u00e8re','parmesan','mozzarella','cheddar','feta','ch\u00e8vre','pecorino','yaourt','lait de coco','paneer','mayonnaise','cream cheese','b\u00e9chamel','ricotta','mascarpone','fontina','comt\u00e9','beaufort','reblochon','blue cheese','provolone','raclette','halloumi','fromage akkawi','cotija','jameed'];

export const GLUTEN = ['farine','pain','p\u00e2te bris\u00e9e','p\u00e2te feuillet\u00e9e','pain de mie','spaghetti','penne','macaroni','nouilles','tortillas','pain pita','chapelure','cro\u00fbtons','pain burger','pain plat','p\u00e2tes','nouilles ramen','semoule','farine de sarrasin','boulgour','tagliatelles','fettuccine','linguine','orecchiette','gnocchi','feuilles de lasagne','p\u00e2tes courtes','p\u00e2tes de sarrasin','tortellini','biscuits','pain rond','baguette','pain de seigle','muffin anglais','kadaif','cheveux d\'ange','galettes de riz','masa','p\u00e2te filo','pain rassis','biscuits graham','chapelure panko','galette de riz'];

export const PORK = ['porc','lardons','jambon','jambon de Parme','jambon cru','saucisses','chorizo','bacon','confit de canard','saindoux','\u00e9paule de porc','travers de porc','porc hach\u00e9','saucisse'];

export const SEASONAL: { [month: number]: string[] } = {
  0: ['poireaux','chou','chou-fleur','endives','navet','butternut','pommes de terre','carottes','oignon','ail','pommes','poires','champignons','\u00e9pinards','c\u00e9leri','betterave','topinambour','m\u00e2che','cl\u00e9mentines','orange'],
  1: ['poireaux','chou','chou-fleur','endives','navet','butternut','pommes de terre','carottes','oignon','ail','pommes','champignons','\u00e9pinards','c\u00e9leri','betterave','topinambour','m\u00e2che','radis'],
  2: ['poireaux','chou','chou-fleur','endives','navet','carottes','oignon','ail','pommes','champignons','\u00e9pinards','radis','cresson','blettes'],
  3: ['radis','\u00e9pinards','asperges','petits pois','carottes','oignon','ail','salade','cresson','poireaux','champignons','roquette','fraises'],
  4: ['asperges','petits pois','radis','\u00e9pinards','salade','fraises','roquette','concombre','courgette','f\u00e8ves','oignon','ail','cerises','menthe','persil','ciboulette'],
  5: ['courgette','tomates','concombre','poivron','aubergine','haricots verts','petits pois','fraises','cerises','abricots','melon','radis','salade','oignon','ail','basilic','menthe','persil','brocoli'],
  6: ['tomates','courgette','concombre','poivron','aubergine','haricots verts','melon','abricots','p\u00eaches','framboises','myrtilles','cerises','basilic','menthe','ma\u00efs','brocoli','salade','oignon','ail'],
  7: ['tomates','courgette','concombre','poivron','aubergine','melon','p\u00eaches','framboises','myrtilles','figues','ma\u00efs','haricots verts','basilic','menthe','oignon','ail','salade','brocoli'],
  8: ['tomates','courgette','aubergine','poivron','raisin','figues','pommes','poires','champignons','haricots verts','\u00e9pinards','brocoli','ma\u00efs','oignon','ail','basilic','butternut'],
  9: ['butternut','champignons','pommes','poires','raisin','\u00e9pinards','poireaux','chou','brocoli','carottes','navet','oignon','ail','endives','betterave','c\u00e9leri'],
  10: ['butternut','poireaux','chou','chou-fleur','champignons','pommes','poires','endives','\u00e9pinards','carottes','navet','oignon','ail','betterave','c\u00e9leri','topinambour'],
  11: ['chou','chou-fleur','poireaux','endives','butternut','pommes de terre','carottes','navet','oignon','ail','pommes','champignons','\u00e9pinards','c\u00e9leri','betterave','topinambour','cl\u00e9mentines','orange','m\u00e2che']
};

export const CUISINES_LIST = [
  { id: 'Fran\u00e7aise', label: '\u{1F1EB}\u{1F1F7} Fran\u00e7aise' },
  { id: 'Italienne', label: '\u{1F1EE}\u{1F1F9} Italienne' },
  { id: 'Asiatique', label: '\u{1F30F} Asiatique' },
  { id: 'Mexicaine', label: '\u{1F1F2}\u{1F1FD} Mexicaine' },
  { id: 'M\u00e9diterran\u00e9enne', label: '\u{1FAD2} M\u00e9diterran\u00e9enne' },
  { id: 'Indienne', label: '\u{1F1EE}\u{1F1F3} Indienne' },
  { id: 'Am\u00e9ricaine', label: '\u{1F1FA}\u{1F1F8} Am\u00e9ricaine' },
  { id: 'Moyen-Orient', label: '\u{1F9C6} Moyen-Orient' },
  { id: 'Classique', label: '\u{1F35F} Classiques & Belge' }
];

export const COMMON_RECIPES = new Set([
  'P\u00e2tes carbonara','Spaghetti bolognaise','Pizza margherita','Quiche lorraine',
  'Poulet r\u00f4ti aux herbes','Croque-monsieur','Omelette fines herbes','Cr\u00eapes au sucre',
  'Salade grecque','Burger maison','Mac and cheese','Caesar salad','Pancakes',
  'Cookies chocolat','Brownies','Cheesecake','Tiramisu','Salade ni\u00e7oise',
  'Gratin dauphinois','Ratatouille proven\u00e7ale','Hachis parmentier','Lasagnes bolognaise',
  'Penne arrabbiata','Pesto alla genovese','Steak frites','Chili con carne',
  'Tacos al pastor','Guacamole frais','Butter chicken','Pad tha\u00ef crevettes',
  'Riz saut\u00e9 aux l\u00e9gumes','Poulet teriyaki','Maki sushi','Soupe miso',
  'Falafel pita','Houmous et crudit\u00e9s','Shakshuka','Taboul\u00e9 libanais'
]);

export const VEGS = ['tomates','carottes','oignon','courgette','aubergine','poivron','\u00e9pinards','brocoli','concombre','salade','roquette','romaine','radis','chou','haricots verts','bambou','persil','menthe','ciboulette','basilic','coriandre','avocat','citron','citron vert','banane','bananes','myrtilles','fruits rouges','petits pois','ail','champignons','dattes','butternut','poireaux','edamame','noix','noisettes','amandes','cacahu\u00e8tes','ma\u00efs','gingembre','piment','ananas','mangue','papaye verte','cerises','pommes','navet','\u00e9chalotes','oignons verts','oignon rouge','c\u00e9leri','patate douce','gombos','endives','chou-fleur','chou noir','tomates cerises','piment vert','feuilles de vigne','nopales','tomatilles','daikon','wakame','mini aubergines','chicor\u00e9e','grenade','feuilles de fenugrec','poivrons rouges','oignons grelots','pignons'];

export const PROTS = ['poulet','b\u0153uf','b\u0153uf hach\u00e9','veau','porc','agneau','crevettes','thon','saumon','saumon fum\u00e9','escalope','lardons','jambon','tofu','pois chiches','lentilles','lentilles corail','haricots noirs','haricots rouges','haricots','haricots blancs','anchois','\u0153ufs','poisson blanc','palourdes','poulpe','homard','moules','morue','canard','magret de canard','confit de canard','escalope de veau','jarret de veau','r\u00f4ti de veau','porc hach\u00e9','jambon de Parme','bacon','saucisses','chorizo','pastrami','sujuk','ailes de poulet','f\u00e8ves','paneer','merguez','haricots pinto','lentilles vertes','lentilles noires','nori','freekeh','dashi','shanklish'];
