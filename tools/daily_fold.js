// A daily route assembled from short, tested platform arrangements.
function dailyFoldDate(){return new Date().toISOString().slice(0,10);}
function makeDailyFold(day){
 const seed=Number(day.replace(/-/g,'')),next=srand(seed),spec=[['start',3],['g',0,10,15]];
 let previous=15;
 for(let i=0;i<6;i++){
  const start=13+i*9,row=14+Math.floor(next()*2),width=6+Math.floor(next()*2);
  spec.push(['g',start,start+width,row]);
  // A low stepping stone spans each gap, with a higher optional landing.
  spec.push(['p',start-4,Math.min(previous,row)-2,5]);
  if(next()>.35)spec.push(['p',start+1,row-5,4]);
  if(i===1||i===3||i===5)spec.push(['c',start+2]);
  previous=row;
 }
 spec.push(['g',69,82,15],['p',64,Math.min(previous,15)-2,6],['p',74,10,5]);
 return {name:'Daily Fold · '+day,day,theme:'sketch',gold:18,w:82,cache:[76,10],spec};
}
const DAILY_FOLD=makeDailyFold(dailyFoldDate());
ROUTE_COURSES.push(DAILY_FOLD);
function routeRecordKey(i){const c=ROUTE_COURSES[i];return c&&c.day?'daily-'+c.day:i;}
