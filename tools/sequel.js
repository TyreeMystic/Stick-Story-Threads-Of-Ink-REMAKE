// Part V grew into its own game. This opens the page to get it. Old Threadways progress stays in the save, untouched.
const SEQUEL_URL='https://github.com/TyreeMystic/Stick-Story-2-Threads/releases/tag/latest';
{const entry=()=>({label:'Stick Story 2 • Threads',detail:'New game',act(){window.open(SEQUEL_URL,'_blank','noopener');toast('Opening the Stick Story 2 page in your browser','#ff7a86');}});
const title=titleItems,house=hubMenuItems;
titleItems=function(){const a=title.apply(this,arguments);if(!G.inkExtras)a.splice(1,0,entry());return a;};
hubMenuItems=function(){const a=house.apply(this,arguments);a.splice(1,0,entry());return a;};}
