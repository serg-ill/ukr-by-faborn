'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),factory=require('../lib/faborn-hub');
function env(){
 const storage={},marks={},calls=[],timers=new Map(),history=[],viewed={};let profile='file_view',serial=0;
 const L={Storage:{get:(k,f)=>Object.hasOwn(storage,k)?storage[k]:f,set:(k,v)=>{storage[k]=v;}},Timeline:{filename:()=>profile,view:k=>marks[profile+'|'+k]||{}},Utils:{hash:k=>k},Favorite:{get:()=>history,check:m=>({viewed:!!viewed[m.id]})},Api:{sources:{tmdb:{get:(path,params,ok,fail)=>calls.push({path,params,ok,fail})}}}};
 const root={setTimeout:(fn)=>{timers.set(++serial,fn);return serial;},clearTimeout:id=>timers.delete(id)};
 const api=factory(root,L,null);
 return {api,L,root,storage,calls,timers,history,viewed,profile:p=>profile=p,put:(k,v)=>marks[profile+'|'+k]=v};
}
const show={id:71728,name:'Юний Шелдон',original_name:'Young Sheldon',first_air_date:'2017-09-25',media_type:'tv',source:'tmdb'};
const film={id:100,title:'Фільм',original_title:'Movie',release_date:'2023-01-01',vote_average:8,runtime:89,source:'tmdb'};
const episodes=[1,2,3,4].map(n=>({season_number:2,episode_number:n,name:'Серія '+n,air_date:n===4?'2099-01-01':'2023-01-01'}));
test('library updates preserve an unchanged card icon but repaint real state and profile changes',()=>{
 const e=env(),nodes=[];
 function element(){const attrs={},classes=new Set();return {writes:0,className:'',set innerHTML(value){this.html=value;this.writes++;},setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],classList:{toggle(c,on){if(on)classes.add(c);else classes.delete(c);}}};}
 const row={querySelector:()=>nodes.find(n=>n.className.includes('view--faborn-follow')),appendChild:n=>nodes.push(n)},card={querySelector:()=>row};
 e.root.document={createElement:element,documentElement:{contains:n=>nodes.includes(n)}};
 const jq=()=>({on(){return this;}}),api=factory(e.root,e.L,jq);
 api.full({type:'complite',data:{movie:film},object:{activity:{render:()=>card}}});const button=nodes[0];assert.equal(button.writes,1);
 for(let i=0;i<5;i++)api.saveMovie({...film,id:film.id+10+i},'wanted');assert.equal(button.writes,1);
 api.saveMovie(film,'wanted');assert.equal(button.writes,2);assert.match(button.getAttribute('aria-label'),/Хочу подивитися/);
 api.saveMovie(film,'wanted');assert.equal(button.writes,2);
 api.saveMovie(film,'watched');assert.equal(button.writes,3);assert.match(button.getAttribute('aria-label'),/Переглянуто/);
 e.profile('other');api.saveMovie({...film,id:999},'wanted');assert.equal(button.writes,4);assert.equal(button.getAttribute('aria-pressed'),'false');
 e.profile('file_view');api.saveMovie({...film,id:998},'wanted');assert.equal(button.writes,5);assert.equal(button.getAttribute('aria-pressed'),'true');
 api.saveMovie(film,'remove');assert.equal(button.writes,6);assert.equal(button.getAttribute('aria-pressed'),'false');
});
test('header continue combines online/torrent history and library with newest progress first, without requests',()=>{
 const e=env();e.history.push(film,show,film);e.api.follow(show,true);
 e.storage.faborn_ukr_poster_episode_index={'tv:71728':{episodes:['2:1']}};
 e.put('Movie',{percent:30,time:900,updated:20});e.put('faborn|tmdb-tv-71728|2|1',{percent:40,time:600,updated:30});
 const rows=e.api.continueItems();assert.deepEqual(rows.map(r=>r.movie.id),[71728,100]);assert.equal(rows[0].season,2);assert.equal(rows[0].progress.time,600);assert.equal(e.calls.length,0);
 e.put('21Young Sheldon',{percent:50,time:750,updated:40});assert.equal(e.api.continueItems()[0].progress.time,750);
});
test('header continue excludes completed, reset, manually watched and unknown titles and reads current profile only',()=>{
 const e=env();e.history.push(film,show,{...film,id:200},{id:0,title:'Invalid'});e.api.follow(show,true);
 e.storage['faborn_ukr_position_tmdb-tv-71728']={season:2,episode:1,time:600,percent:40};
 e.put('Movie',{percent:80,time:900,updated:20});assert.deepEqual(e.api.continueItems(),[]);
 e.put('Movie',{percent:79,time:900,updated:21});e.put('21Young Sheldon',{percent:40,time:600,updated:30});assert.equal(e.api.continueItems().length,3);
 e.viewed[film.id]=true;assert.deepEqual(e.api.continueItems().map(r=>r.movie.id),[71728,200]);
 e.put('21Young Sheldon',{percent:100,time:1500,updated:31});e.put('Movie',{percent:0,time:0,updated:32});assert.deepEqual(e.api.continueItems(),[]);
 e.profile('other');assert.deepEqual(e.api.continueItems(),[]);assert.equal(e.calls.length,0);
});
test('header continue is bounded and never enumerates seasons or fetches metadata',()=>{
 const e=env();e.history.push(...Array.from({length:130},(_,i)=>({...film,id:i+1,original_title:'Film '+i,seasons:[{season_number:1,episode_count:9999}]})));
 for(let i=0;i<130;i++)e.put('Film '+i,{percent:20,time:300,updated:i+1});
 const rows=e.api.continueItems();assert.equal(rows.length,20);assert.equal(rows[0].movie.id,100);assert.equal(e.calls.length,0);
 e.L.Timeline.view=()=>null;assert.deepEqual(e.api.continueItems(),[]);
});
test('new menu module is ES5 for Tizen',()=>{require('../vendor/acorn').parse(fs.readFileSync(require.resolve('../lib/faborn-hub'),'utf8'),{ecmaVersion:5});});
test('following is explicit, idempotent and persists through module recreation',()=>{
 const e=env();assert.equal(e.api.list().length,0);assert.equal(e.api.follow(show,true).changed,true);assert.equal(e.api.follow(show,true).changed,false);
 assert.equal(factory(e.root,e.L,null).has(show),true);assert.equal(e.api.list().length,1);
});
test('personal lists isolate profiles; removing never writes timeline or native favorites',()=>{
 const e=env();e.api.follow(show,true);e.put('21Young Sheldon',{percent:50,time:600,updated:20});e.profile('file_view_2');assert.equal(e.api.has(show),false);
 e.api.follow({...show,id:2,name:'Інший'},true);e.profile('file_view');e.api.follow(show,false);assert.equal(e.api.road(show,2,1).time,600);assert.equal(e.history.length,0);
 e.profile('file_view_2');assert.equal(e.api.list()[0].id,2);
});
test('list stores public identity only, not source URLs, tokens or credentials',()=>{
 const e=env();e.api.follow({...show,url:'secret-token',password:'secret',episodes:[{url:'secret'}]},true);assert.ok(!JSON.stringify(e.storage).includes('secret'));
 assert.equal(e.api.follow(film,true).ok,false);assert.equal(e.api.follow({...show,source:'other'},true).ok,false);
});
test('history suggestions neither auto-import nor include films, duplicates or already followed shows',()=>{
 const e=env();e.history.push(film,show,show,{...show,id:2});assert.deepEqual(e.api.importCandidates().map(m=>m.id),[71728,2]);assert.equal(e.api.list().length,0);
 e.api.follow(show,true);assert.deepEqual(e.api.importCandidates().map(m=>m.id),[2]);
});
test('a storage failure reports failure instead of claiming the show was followed',()=>{
 const e=env();e.L.Storage.set=()=>{throw Error('full');};assert.equal(e.api.follow(show,true).ok,false);assert.equal(e.api.has(show),false);
});
test('newer reset beats an older watched mark across online and torrent keys',()=>{
 const e=env();e.put('faborn|tmdb-tv-71728|2|1',{percent:100,time:1200,updated:1});e.put('21Young Sheldon',{percent:0,time:0,updated:2});assert.equal(e.api.road(show,2,1).percent,0);
 e.put('21Young Sheldon',{percent:32,time:400,updated:3});assert.equal(e.api.road(show,2,1).time,400);
});
test('latest episode reads native later-season progress and obeys current profile',()=>{
 const e=env(),details={seasons:[{season_number:11,episode_count:2}]};e.put('11:2Young Sheldon',{percent:40,time:300,updated:10});
 assert.equal(e.api.latestEpisode(show,details).season,11);e.profile('other');assert.equal(e.api.latestEpisode(show,details),null);
});
test('series summary counts only actually dated released episodes of this season',()=>{
 const e=env();e.put('21Young Sheldon',{percent:95,updated:1});
 const season={season_number:2,episodes:episodes.concat([{season_number:3,episode_number:1,air_date:'2020-01-01'},{season_number:2,episode_number:8,air_date:'2026-02-30'},episodes[0]])};
 const result=e.api.summary(show,{seasons:[{season_number:2,episode_count:4}]},season,'2026-10-02');
 assert.equal(result.pending,2);assert.equal(result.watched,1);assert.equal(result.next.episode,2);assert.equal(result.upcoming.episode,4);
 assert.ok(!Object.hasOwn(result,'streamAvailable'));
});
test('earlier next-season air date wins; missing release dates do not invent availability',()=>{
 const e=env(),details={next_episode_to_air:{season_number:3,episode_number:1,air_date:'2027-01-01'}};
 const r=e.api.summary(show,details,{season_number:2,episodes},'2026-10-02');assert.equal(r.upcoming.season,3);
 const empty=e.api.summary(show,{status:'Ended'},{season_number:1,episodes:[{season_number:1,episode_number:1,air_date:null}]},'2026-10-02');assert.equal(empty.pending,0);assert.equal(empty.ended,true);
});
test('discovery query uses duration, mood and genuine TMDB rating without treating original language as dubbing',()=>{
 const e=env(),q=e.api.discoveryRequest({mood:'tense',minutes:90,rating:7},1,'2026-10-02');
 assert.equal(q.filter.with_genres,'53|9648');assert.equal(q.filter['with_runtime.lte'],90);assert.equal(q.filter['with_runtime.gte'],1);assert.equal(q.filter['vote_average.gte'],7);assert.equal(q.filter['vote_count.gte'],100);
 assert.ok(!('with_original_language' in q.filter));assert.equal(q.filter.include_adult,'false');
});
test('malformed filters cannot add arbitrary API keys or unbounded pages',()=>{
 const e=env(),q=e.api.discoveryRequest({mood:'x&api_key=bad',minutes:-3,rating:99},900,'2026-10-02');
 assert.equal(q.page,1);assert.equal(q.filter['with_runtime.lte'],120);assert.ok(!JSON.stringify(q).includes('bad'));
});
test('request queue bounds concurrency, ignores cancelled results and does not start obsolete work',()=>{
 const e=env(),s=e.api.scope(),seen=[];for(let i=1;i<=5;i++)e.api.request(s,'movie/'+i,{},(err,data)=>seen.push(data));assert.equal(e.calls.length,2);
 s.cancel();e.calls[0].ok({id:1});e.calls[1].ok({id:2});assert.equal(e.calls.length,2);assert.equal(seen.length,0);assert.equal(e.timers.size,0);
});
test('profile change blocks late results and future requests from the old profile',()=>{
 const e=env(),s=e.api.scope();let painted=0;e.api.request(s,'tv/1',{},()=>painted++);e.profile('new');e.calls[0].ok({id:1});e.api.request(s,'tv/2',{},()=>painted++);assert.equal(painted,0);assert.equal(e.calls.length,1);
});
test('network timeout completes once, frees queue slot, and late success cannot repaint',()=>{
 const e=env(),s=e.api.scope(),events=[];for(let i=0;i<3;i++)e.api.request(s,'tv/'+i,{},(err)=>events.push(err));
 const timeout=[...e.timers.values()][0];timeout();assert.equal(e.calls.length,3);e.calls[0].ok({id:0});assert.equal(events.length,1);assert.match(events[0],/TMDB/);
 e.calls[1].fail();e.calls[2].fail();assert.equal(e.timers.size,0);
});
test('metadata cache is reused, while live profile progress is recomputed independently',()=>{
 const e=env(),s=e.api.scope();let n=0;e.api.request(s,'tv/1',{},()=>n++);e.calls[0].ok({id:1});e.api.request(s,'tv/1',{},()=>n++);assert.equal(n,2);assert.equal(e.calls.length,1);
});
test('series loading validates identity before requesting a season',()=>{
 const e=env();let error;e.api.loadSeries(e.api.scope(),show,(err)=>error=err);e.calls[0].ok({id:999,seasons:[{season_number:1,episode_count:2}]});assert.match(error,/інший/);assert.equal(e.calls.length,1);
});
test('incomplete season metadata does not leave the series page stuck loading',()=>{
 const e=env();let result;
 e.api.loadSeries(e.api.scope(),show,(err,data)=>{assert.equal(err,null);result=data;});
 e.calls[0].ok({id:show.id,seasons:{unavailable:true}});
 e.calls[1].ok({season_number:1,episodes:[null,{season_number:1,episode_number:1,air_date:'2020-01-01'}]});
 assert.equal(result.state.pending,1);assert.equal(e.timers.size,0);
 assert.equal(e.api.latestEpisode(show,{seasons:[null]}),null);
});
test('completed season moves to the next released season, never to an undated or future one',()=>{
 const e=env();e.put('21Young Sheldon',{percent:100,updated:1});let result;
 e.api.loadSeries(e.api.scope(),show,(err,data)=>{assert.equal(err,null);result=data;});e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:1,air_date:'2020-01-01'},{season_number:3,episode_count:1,air_date:'2021-01-01'},{season_number:4,episode_count:1,air_date:'2099-01-01'}]});
 assert.match(e.calls[1].path,/season\/2$/);e.calls[1].ok({season_number:2,episodes:[episodes[0]]});assert.match(e.calls[2].path,/season\/3$/);
 e.calls[2].ok({season_number:3,episodes:[{season_number:3,episode_number:1,air_date:'2021-01-01'}]});assert.equal(result.state.pending,1);assert.equal(result.state.season,3);
});
test('discovery skips history, manual viewed, duplicate suggestions and runtime mismatches',()=>{
 const e=env();e.history.push({...film,id:1});e.viewed[2]=true;let result;
 const movies=[1,2,3,4,5,6,7].map(id=>({...film,id}));
 e.api.recommendations(e.api.scope(),e.api.normalizeFilters({minutes:90,rating:7}),[3],(err,data)=>result=data);
 e.calls[0].ok({results:movies,total_pages:1});let i=1;
 while(i<e.calls.length){const c=e.calls[i++],id=+c.path.split('/')[1];c.ok({...film,id,runtime:id===4?190:89});}
 assert.deepEqual(result.map(m=>m.id).sort(),[5,6,7]);assert.ok(e.calls.every(c=>!/^movie\/[123]$/.test(c.path)));
});
test('cancelled discovery cannot start follow-up metadata queries or return cards',()=>{
 const e=env(),s=e.api.scope();let done=false;e.api.recommendations(s,e.api.normalizeFilters({}),[],()=>done=true);s.cancel();e.calls[0].ok({results:[film],total_pages:1});assert.equal(done,false);assert.equal(e.calls.length,1);
});
test('recommendation failure returns a recoverable error and no invented results',()=>{
 const e=env();let error,cards;e.api.recommendations(e.api.scope(),e.api.normalizeFilters({}),[],(err,data)=>{error=err;cards=data;});e.calls[0].fail();assert.match(error,/TMDB/);assert.deepEqual(cards,[]);
});
test('untrusted titles and descriptions cannot inject UI markup',()=>{
 const e=env();assert.equal(e.api.esc('<img onerror="bad">&'), '&lt;img onerror=&quot;bad&quot;&gt;&amp;');
});
const ep=(n,day,season=2)=>({season_number:season,episode_number:n,air_date:day});
test('release countdown uses calendar days across months, leap days and DST, with Ukrainian labels',()=>{
 const e=env(),info=(day,next)=>e.api.releaseInfo({next_episode_to_air:ep(4,next)},day);
 assert.equal(info('2026-10-24','2026-10-25').label,'Нова серія завтра');
 assert.equal(info('2028-02-28','2028-03-01').label,'Нова серія через 2 дні');
 assert.equal(info('2026-12-31','2027-01-21').label,'Нова серія через 21 день');
 assert.equal(info('2026-10-02','2026-10-13').label,'Нова серія через 11 днів');
 assert.equal(info('2026-10-02','2026-10-02').kind,'today');
 assert.equal(e.api.releaseInfo({last_episode_to_air:ep(3,'2026-10-02'),next_episode_to_air:ep(4,'2026-10-09')},'2026-10-02').episode,3);
 assert.equal(info('2026-10-02','2026-02-30'),null);assert.equal(info('2026-10-02',null),null);
});
test('first release check seeds a baseline, later episodes notify once even after module restart',()=>{
 const e=env(),messages=[];e.L.Noty={show:s=>messages.push(s)};e.api.follow(show,true);
 const details=n=>({id:show.id,last_episode_to_air:ep(n,'2026-10-02')});
 assert.equal(e.api.observeRelease(show,details(1),'2026-10-02'),false);assert.equal(e.api.flushReleases(),false);
 assert.equal(e.api.observeRelease(show,details(2),'2026-10-02'),true);assert.equal(e.api.flushReleases(),true);assert.match(messages[0],/S2E2/);
 const again=factory(e.root,e.L,null);again.observeRelease(show,details(2),'2026-10-02');assert.equal(again.flushReleases(),false);assert.equal(messages.length,1);
});
test('future, mismatched and unfollowed series never produce a release alert',()=>{
 const e=env();e.api.follow(show,true);
 e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(1,'2026-10-01')},'2026-10-02');
 e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(2,'2026-10-03')},'2026-10-02');
 e.api.observeRelease(show,{id:999,last_episode_to_air:ep(3,'2026-10-02')},'2026-10-02');
 e.api.observeRelease({...show,id:999},{id:999,last_episode_to_air:ep(4,'2026-10-02')},'2026-10-02');
 assert.equal(e.api.flushReleases(),false);assert.equal(e.storage.faborn_ukr_series_releases_v1_file_view[show.id].last.episode,1);
});
test('release notifications wait for the player and dialogs to close; marked episodes are skipped',()=>{
 const e=env(),messages=[];let playing=true,dialog=false;e.L.Player={opened:()=>playing};e.L.Select={opened:()=>dialog};e.L.Noty={show:s=>messages.push(s)};e.api.follow(show,true);
 e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(1,'2026-10-01')},'2026-10-02');e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(2,'2026-10-02')},'2026-10-02');
 assert.equal(e.api.flushReleases(),false);playing=false;dialog=true;assert.equal(e.api.flushReleases(),false);dialog=false;assert.equal(e.api.flushReleases(),true);
 e.put('23Young Sheldon',{percent:100});e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(3,'2026-10-02')},'2026-10-02');assert.equal(e.api.flushReleases(),false);assert.equal(messages.length,1);
});
test('notifications honor disabled setting, removal and profile boundaries',()=>{
 const e=env();e.L.Noty={show:()=>{throw Error('unexpected notification');}};e.api.follow(show,true);e.storage.faborn_ukr_episode_notifications='off';
 e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(1,'2026-10-01')},'2026-10-02');e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(2,'2026-10-02')},'2026-10-02');
 e.storage.faborn_ukr_episode_notifications='on';assert.equal(e.api.flushReleases(),false);
 e.profile('other');e.api.follow(show,true);e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(3,'2026-10-02')},'2026-10-02');assert.equal(e.api.flushReleases(),false);
 e.profile('file_view');e.api.follow(show,false);assert.equal(Object.keys(e.storage.faborn_ukr_series_releases_v1_file_view).length,0);
 e.api.follow(show,true);e.api.observeRelease(show,{id:show.id,last_episode_to_air:ep(3,'2026-10-02')},'2026-10-02');assert.equal(e.api.flushReleases(),false);
});
test('background checks are cached for six hours, never run during playback and reject old-profile replies',()=>{
 const e=env();let playing=true;e.L.Player={opened:()=>playing};e.api.follow(show,true);e.api.checkReleases();assert.equal(e.calls.length,0);
 playing=false;e.api.checkReleases();assert.equal(e.calls.length,1);e.calls[0].ok({id:show.id,last_episode_to_air:ep(1,'2026-10-01')});
 e.api.checkReleases();assert.equal(e.calls.length,1);e.profile('other');e.api.follow({...show,id:5},true);e.api.checkReleases();assert.equal(e.calls.length,2);
 e.profile('file_view');e.calls[1].ok({id:5,last_episode_to_air:ep(1,'2026-10-01')});assert.equal(e.storage.faborn_ukr_series_releases_v1_other[5],undefined);
});

test('series list reuses calculated state across pages without reading Timeline again',()=>{
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();let reads=0,result;
 const view=e.L.Timeline.view;e.L.Timeline.view=k=>{reads++;return view(k);};
 e.put('21Young Sheldon',{percent:40,updated:10});
 cache.load(task,show,(err,data)=>{assert.equal(err,null);result=data;});
 e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:100}]});
 e.calls[1].ok({season_number:2,episodes});
 assert.equal(reads,208,'one full season scan and one current-season summary');
 const before=reads;
 for(let i=0;i<120;i++)cache.load(task,show,(err,data)=>assert.equal(data,result));
 assert.equal(reads,before);assert.equal(e.calls.length,2);assert.equal(cache.get(show).state.last.episode,1);
});
test('Timeline invalidation refreshes progress from retained metadata without network calls',()=>{
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();let result;
 cache.load(task,show,(err,data)=>result=data);
 e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:4}]});e.calls[1].ok({season_number:2,episodes});
 assert.equal(result.state.pending,3);
 e.put('21Young Sheldon',{percent:100,updated:20});cache.invalidate();cache.load(task,show,(err,data)=>result=data);
 assert.equal(e.calls.length,2);assert.equal(result.state.pending,2);assert.equal(result.state.watched,1);
 e.put('21Young Sheldon',{percent:0,updated:30});cache.invalidate();cache.load(task,show,(err,data)=>result=data);
 assert.equal(result.state.pending,3);assert.equal(result.state.last,null);
});
test('cached completed season still loads the next released season after progress changes',()=>{
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();let result;
 cache.load(task,show,(err,data)=>result=data);
 e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:1,air_date:'2020-01-01'},{season_number:3,episode_count:1,air_date:'2021-01-01'}]});
 e.calls[1].ok({season_number:2,episodes:[episodes[0]]});
 e.put('21Young Sheldon',{percent:100,updated:20});cache.invalidate();cache.load(task,show,(err,data)=>result=data);
 assert.equal(e.calls.length,3);assert.equal(e.calls[2].path,'tv/'+show.id+'/season/3');
 e.calls[2].ok({season_number:3,episodes:[{season_number:3,episode_number:1,air_date:'2021-01-01'}]});
 assert.equal(result.state.season,3);assert.equal(result.state.pending,1);
});
test('series cache cannot mix profiles or accept obsolete progress calculations',()=>{
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();let delivered=0;
 cache.load(task,show,()=>delivered++);cache.invalidate();
 e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:4}]});e.calls[1].ok({season_number:2,episodes});
 assert.equal(delivered,0);assert.equal(cache.get(show),undefined);
 cache.load(task,show,()=>delivered++);assert.equal(delivered,1);assert.ok(cache.get(show));
 e.profile('other');assert.equal(cache.get(show),undefined);cache.load(task,show,()=>delivered++);assert.equal(delivered,1);
});
test('failed series metadata is retryable and cache clear releases saved rows',()=>{
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();
 cache.load(task,show,()=>{});e.calls[0].fail();assert.ok(cache.get(show).error);
 cache.load(task,show,()=>{});assert.equal(e.calls.length,2);
 e.calls[1].ok({id:show.id,seasons:[{season_number:2,episode_count:4}]});e.calls[2].ok({season_number:2,episodes});
 assert.ok(cache.get(show).state);cache.clear();assert.equal(cache.get(show),undefined);
});
test('a new calendar day recomputes release counts even within the metadata TTL',t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date(2026,9,2,23,59).getTime()});
 const e=env(),cache=e.api.seriesCache(),task=e.api.scope();let result;
 cache.load(task,show,(err,data)=>result=data);
 e.calls[0].ok({id:show.id,seasons:[{season_number:2,episode_count:2}]});
 e.calls[1].ok({season_number:2,episodes:[{season_number:2,episode_number:1,air_date:'2026-10-02'},{season_number:2,episode_number:2,air_date:'2026-10-03'}]});
 assert.equal(result.state.pending,1);t.mock.timers.tick(120000);
 cache.load(task,show,(err,data)=>result=data);assert.equal(result.state.pending,2);
});

test('film groups persist, keep wanted first, and never change series or playback progress',()=>{
 const e=env();e.api.follow(show,true);e.put('Movie',{percent:35,time:300,updated:1});
 assert.equal(e.api.saveMovie(film,'wanted').ok,true);e.api.saveMovie({...film,id:2},'watched');e.api.saveMovie({...film,id:3},'wanted');
 const again=factory(e.root,e.L,null);assert.deepEqual(again.movieList().map(m=>m.libraryState),['wanted','wanted','watched']);
 assert.equal(again.has(show),true);assert.equal(again.road(film,0,0).time,300);
 assert.equal(again.saveMovie(film,'watched').changed,true);assert.equal(again.saveMovie(film,'watched').changed,false);
 assert.equal(again.saveMovie(film,'remove').ok,true);assert.equal(again.road(film,0,0).time,300);assert.equal(e.history.length,0);
});
test('film library is profile-specific, validates media identity, and stores no playback credentials',()=>{
 const e=env();assert.equal(e.api.saveMovie(show,'wanted').ok,false);assert.equal(e.api.saveMovie({...film,source:'other'},'wanted').ok,false);
 assert.equal(e.api.saveMovie({...film,media_type:'person'},'wanted').ok,false);assert.equal(e.api.saveMovie(film,'invalid').ok,false);
 e.api.saveMovie({...film,url:'secret',timeline:{token:'secret'}},'wanted');assert.ok(!JSON.stringify(e.storage).includes('secret'));
 e.profile('other');assert.equal(e.api.movieList().length,0);e.api.saveMovie(film,'watched');e.profile('file_view');assert.equal(e.api.movieList()[0].libraryState,'wanted');
 e.L.Storage.set=()=>{throw Error('full');};assert.equal(e.api.saveMovie({...film,id:9},'watched').ok,false);
});
test('film history is an explicit choice and excludes series, duplicates and existing entries',()=>{
 const e=env();e.history.push(show,film,film,{...film,id:2});assert.deepEqual(e.api.importMovies().map(m=>m.id),[100,2]);assert.equal(e.api.movieList().length,0);
 e.api.saveMovie(film,'wanted');assert.deepEqual(e.api.importMovies().map(m=>m.id),[2]);
});
function playback(e,data={card:film,timeline:{hash:'movie'}}){e.L.Player={playdata:()=>data};e.api.startMoviePlayback(data);return data;}
test('80 percent adds an unlisted film once; 79.9 percent never adds it',()=>{
 const e=env();let writes=0;const set=e.L.Storage.set;e.L.Storage.set=(k,v)=>{if(k.includes('my_movies_'))writes++;set(k,v);};
 playback(e);e.api.updateMoviePlayback({current:799,duration:1000});assert.equal(e.api.movieList().length,0);
 e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList()[0].libraryState,'watched');
 for(let i=0;i<100;i++)e.api.updateMoviePlayback({current:850,duration:1000});assert.equal(writes,1);assert.equal(e.calls.length,0);
});
test('online and torrent playback share film identity and move a wanted film into watched',()=>{
 const e=env();e.api.saveMovie(film,'wanted');
 playback(e,{card:film,isonline:true,timeline:{hash:'online'}});e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList()[0].libraryState,'watched');
 e.api.finishMoviePlayback();playback(e,{card:film,torrent_hash:'hash',timeline:{hash:'torrent'}});e.api.movieTimelineUpdated({data:{hash:'unrelated',road:{time:800,duration:1000}}});
 e.api.movieTimelineUpdated({data:{hash:'torrent',road:{time:800,duration:1000}}});assert.equal(e.api.movieList().length,1);
});
test('autowatched ignores series, IPTV, trailers, missing identity and invalid time data',()=>{
 for(const data of [{card:show,timeline:{}},{card:film,episode:1,timeline:{}},{card:film,iptv:true,timeline:{}},{card:film,trailer:true,timeline:{}},{title:'Unknown',timeline:{}},{card:film}]){
  const e=env();playback(e,data);e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList().length,0);
 }
 for(const event of [{current:800,duration:0},{current:Infinity,duration:1000},{current:800,duration:NaN},{current:2000,duration:1000}]){const e=env();playback(e);e.api.updateMoviePlayback(event);assert.equal(e.api.movieList().length,0);}
});
test('late playback events cannot write into another profile or a new player session',()=>{
 const e=env();playback(e);e.profile('other');e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList().length,0);e.profile('file_view');assert.equal(e.api.movieList().length,0);
 const f=env();playback(f);f.L.Player.playdata=()=>({});f.api.updateMoviePlayback({current:800,duration:1000});assert.equal(f.api.movieList().length,0);
 const g=env();playback(g);g.api.finishMoviePlayback();g.api.updateMoviePlayback({current:800,duration:1000});assert.equal(g.api.movieList().length,0);
});
test('resume confirmation and stopped timecodes do not create autowatched entries',()=>{
 const e=env(),data=playback(e);data.timeline.waiting_for_user=true;e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList().length,0);
 data.timeline.waiting_for_user=false;data.timeline.stop_recording=true;e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList().length,0);
 data.timeline.stop_recording=false;e.api.updateMoviePlayback({current:800,duration:1000});assert.equal(e.api.movieList().length,1);
});

test('series catalogue sorts every TMDB page before pagination, with all countries and 100 votes by default',()=>{
 const {api}=env(),q=api.catalogRequest({},3,'2026-10-03');
 assert.equal(q.url,'discover/tv');assert.equal(q.source,'tmdb');assert.equal(q.page,3);assert.equal(q.sort_by,'popularity.desc');assert.equal(q.filter['vote_count.gte'],100);
 assert.equal(q.filter['first_air_date.lte'],'2026-10-03');assert.ok(!q.filter.with_origin_country);assert.ok(!q.filter.with_original_language);assert.equal(q.filter.with_type,'2|4');assert.ok(!api.catalogRequest({format:'all'},1,'2026-10-03').filter.with_type);
 assert.equal(api.catalogRequest({sort:'rating'},1,'2026-10-03').sort_by,'vote_average.desc');assert.equal(api.catalogRequest({sort:'new'},1,'2026-10-03').sort_by,'first_air_date.desc');
});
test('series catalogue preferences persist and reject injected or malformed filters',()=>{
 const e=env(),prefs={sort:'rating',votes:500,country:'UA',format:'series'};e.storage.faborn_ukr_catalog_tv=prefs;
 assert.deepEqual(factory(e.root,e.L,null).catalogPreferences(e.storage.faborn_ukr_catalog_tv),prefs);
 const q=e.api.catalogRequest({sort:'x&api_key=bad',votes:-2,country:'US|bad'},9999,'2026-99-99');
 assert.equal(q.page,1);assert.equal(q.sort_by,'popularity.desc');assert.equal(q.filter['vote_count.gte'],100);assert.ok(!JSON.stringify(q).includes('bad'));
 assert.equal(e.api.catalogRequest(prefs,2,'2026-10-03').filter.with_origin_country,'UA');assert.equal(e.api.catalogPreferences({votes:null}).votes,100);assert.equal(e.api.catalogPreferences({votes:0}).votes,0);
});
test('series menu routing respects native mode and other catalogues without changing the library',()=>{
 const e=env(),calls=[];e.L.Activity={push:o=>calls.push(o)};let aborted=0;const event={type:'action',action:'tv',abort(){aborted++;}};
 e.api.catalogMenu({...event,action:'anime'});e.api.catalogMenu({...event,action:'faborn_series'});assert.equal(calls.length,0);
 e.storage.source='cub';e.api.catalogMenu(event);assert.equal(calls.length,0);
 e.storage.source='tmdb';e.storage.faborn_ukr_catalog_series='off';e.api.catalogMenu(event);assert.equal(calls.length,0);
 e.storage.faborn_ukr_catalog_series='on';e.storage.faborn_ukr_catalog_tv={sort:'new',votes:20,country:'all'};e.api.catalogMenu(event);
 assert.equal(aborted,1);assert.equal(calls.length,1);assert.equal(calls[0].component,'faborn_catalog');assert.equal(calls[0].sort_by,'first_air_date.desc');assert.equal(calls[0].page,1);assert.equal(e.api.list().length,0);
});
test('film catalogue uses the movie endpoint and release dates with the same vote and country filters',()=>{
 const {api}=env(),q=api.catalogRequest({},3,'2026-10-03','movie');
 assert.equal(q.url,'discover/movie');assert.equal(q.fabornCatalogType,'movie');assert.equal(q.title,'Фільми · Популярні');
 assert.equal(q.page,3);assert.equal(q.sort_by,'popularity.desc');assert.equal(q.filter['vote_count.gte'],100);assert.equal(q.filter['primary_release_date.lte'],'2026-10-03');
 assert.equal(q.filter.include_video,'false');assert.equal(q.filter.include_adult,'false');
 assert.ok(!q.filter.with_type);assert.ok(!q.filter['first_air_date.lte']);assert.ok(!q.filter.include_null_first_air_dates);assert.ok(!q.filter.with_origin_country);
 assert.equal(api.catalogRequest({sort:'rating'},1,'2026-10-03','movie').sort_by,'vote_average.desc');
 assert.equal(api.catalogRequest({sort:'new'},1,'2026-10-03','movie').sort_by,'primary_release_date.desc');
 const selected={sort:'rating',votes:500,country:'GB',format:'series'};
 const first=api.catalogRequest(selected,1,'2026-10-03','movie'),next=api.catalogRequest(selected,2,'2026-10-03','movie');
 assert.deepEqual(first.filter,next.filter);assert.equal(next.filter.with_origin_country,'GB');assert.equal(next.filter['vote_count.gte'],500);assert.ok(!next.fabornCatalog.format);
});
test('movie and series catalogues restore independent saved filters without touching library groups',()=>{
 const e=env(),calls=[];e.L.Activity={push:o=>calls.push(o)};e.storage.source='tmdb';
 e.storage.faborn_ukr_catalog_movie={sort:'rating',votes:500,country:'US'};e.storage.faborn_ukr_catalog_tv={sort:'new',votes:20,country:'GB',format:'all'};
 e.api.saveMovie(film,'wanted');let aborted=0;const event=action=>({type:'action',action,abort(){aborted++;}});
 e.api.catalogMenu(event('movie'));e.api.catalogMenu(event('tv'));
 assert.equal(aborted,2);assert.equal(calls[0].url,'discover/movie');assert.equal(calls[0].sort_by,'vote_average.desc');assert.equal(calls[0].filter.with_origin_country,'US');
 assert.equal(calls[1].url,'discover/tv');assert.equal(calls[1].sort_by,'first_air_date.desc');assert.equal(calls[1].filter.with_origin_country,'GB');assert.ok(!calls[1].filter.with_type);
 assert.equal(e.api.movieList()[0].libraryState,'wanted');
 const reloaded=factory(e.root,e.L,null);assert.deepEqual(reloaded.catalogPreferences(e.storage.faborn_ukr_catalog_movie,'movie'),calls[0].fabornCatalog);
});
test('movie catalogue native switch is independent and does not intercept other sources or actions',()=>{
 const e=env(),calls=[];e.L.Activity={push:o=>calls.push(o)};let aborted=0;const event={type:'action',action:'movie',abort(){aborted++;}};
 e.storage.source='cub';e.api.catalogMenu(event);assert.equal(calls.length,0);
 e.storage.source='tmdb';e.storage.faborn_ukr_catalog_movies='off';e.api.catalogMenu(event);assert.equal(calls.length,0);
 e.storage.faborn_ukr_catalog_movies='on';e.storage.faborn_ukr_catalog_series='off';e.api.catalogMenu(event);assert.equal(calls.length,1);
 e.api.catalogMenu({...event,action:'tv'});e.api.catalogMenu({...event,action:'faborn_series'});e.api.catalogMenu({...event,type:'focus'});assert.equal(calls.length,1);assert.equal(aborted,1);
 const invalid=e.api.catalogRequest({sort:'bad',votes:-1,country:'US|bad'},9000,'2026-99-99','movie');
 assert.equal(invalid.page,1);assert.equal(invalid.sort_by,'popularity.desc');assert.equal(invalid.filter['vote_count.gte'],100);assert.ok(!invalid.filter.with_origin_country);
});

const studios=[['netflix','213','8'],['apple','2552','350'],['prime','1024','9'],['disney','2739','337'],['hbo','49|3186|6783','1899'],['paramount','1709|4330','2303|2616'],['hulu','453','15']];
for(const [id,network,provider] of studios)for(const kind of ['movie','tv'])test(id+' '+kind+' keeps its platform on every sort and next page',()=>{
 const e=env(),first=e.api.studioRequest(id,kind);
 assert.equal(first.fabornStudio,id);assert.equal(first.fabornCatalog.sort,'new');assert.equal(first.page,1);
 assert.equal(first.filter['vote_count.gte'],100);assert.ok(first.filter[kind==='movie'?'primary_release_date.lte':'first_air_date.lte']);
 for(const sort of ['popular','rating','new']){
  const request=e.api.catalogRequest({sort,votes:500,country:'GB'},2,'2026-11-01',kind,id);
  assert.equal(request.page,2);assert.equal(request.fabornStudio,id);assert.equal(request.filter.with_origin_country,'GB');assert.equal(request.filter['vote_count.gte'],500);
  assert.equal(request.sort_by,sort==='popular'?'popularity.desc':sort==='rating'?'vote_average.desc':kind==='movie'?'primary_release_date.desc':'first_air_date.desc');
  if(kind==='tv'){assert.equal(request.filter.with_networks,network);assert.equal(request.filter.with_type,'2|4');assert.ok(!request.filter.with_watch_providers);}
  else {assert.equal(request.filter.with_watch_providers,provider);assert.equal(request.filter.watch_region,'US');assert.equal(request.filter.with_watch_monetization_types,'flatrate');assert.ok(!request.filter.with_networks);}
  assert.equal(request.filter[kind==='movie'?'primary_release_date.lte':'first_air_date.lte'],'2026-11-01');
 }
});
test('studio settings are independent of other studios, media types and the main catalogs',()=>{
 const e=env();e.storage.faborn_ukr_catalog_movie={sort:'popular',votes:1000,country:'US'};
 e.storage.faborn_ukr_catalog_studio_netflix_movie={sort:'rating',votes:500,country:'GB'};
 e.storage.faborn_ukr_catalog_studio_netflix_tv={sort:'popular',votes:20,country:'KR',format:'all'};
 const api=factory(e.root,e.L,null),film=api.studioRequest('netflix','movie'),tv=api.studioRequest('netflix','tv'),other=api.studioRequest('apple','movie');
 assert.equal(film.sort_by,'vote_average.desc');assert.equal(film.filter['vote_count.gte'],500);assert.equal(film.filter.with_origin_country,'GB');
 assert.equal(tv.sort_by,'popularity.desc');assert.equal(tv.filter['vote_count.gte'],20);assert.ok(!tv.filter.with_type);
 assert.equal(other.fabornCatalog.sort,'new');assert.equal(other.filter['vote_count.gte'],100);assert.ok(!other.filter.with_origin_country);
 film.page=7;film.filter.with_watch_providers='999';assert.equal(api.studioRequest('netflix','movie').filter.with_watch_providers,'8');assert.equal(api.studioRequest('netflix','movie').page,1);
 assert.deepEqual(e.storage.faborn_ukr_catalog_movie,{sort:'popular',votes:1000,country:'US'});
 for(const id of ['__proto__','netflix&x=y','Netflix',null])assert.equal(api.studioRequest(id,'movie'),null);
 for(const kind of ['person','movie?x=y',null])assert.equal(api.studioRequest('netflix',kind),null);
});
test('a restored studio activity rebuilds the platform filter instead of trusting stale query fields',()=>{
 const e=env();e.L.Component={get:()=>function(object){this.use=()=>{};this.object=object;}};
 const object={component:'faborn_catalog',fabornStudio:'hbo',fabornCatalogType:'tv',page:3,fabornCatalog:{sort:'rating',votes:100,country:'all',format:'all'},filter:{with_networks:'999'},title:'Wrong title'};
 const comp=e.api.catalogPage(object);
 assert.equal(comp.object.fabornStudio,'hbo');assert.equal(comp.object.filter.with_networks,'49|3186|6783');assert.equal(comp.object.page,3);assert.equal(comp.object.sort_by,'vote_average.desc');assert.equal(comp.object.title,'HBO Max · Серіали · За рейтингом');
 assert.ok(!comp.object.filter.with_type);
});
