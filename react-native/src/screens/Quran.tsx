
import React,{useEffect,useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,FlatList} from 'react-native';
import {Audio} from 'expo-av';
import {Screen,Card,H,P,Muted,Ar,Btn,Row,Badge} from '../components/ui';
import {SURAHS} from '../data/surahs'; import {MUSHAFS,RECITERS,TRANSLATIONS,TAFSEERS} from '../data/content';
import {fetchSurah} from '../services/api'; import {useApp} from '../store/AppContext';
export function Quran(){
 const {go,theme}=useApp(); const [q,setQ]=useState(''); const [filter,setFilter]=useState('All');
 const list=SURAHS.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())||String(s.n)===q);
 return <Screen title="Quran" sub="114 surahs · search number/name · filters Meccan/Medinan/Juz (metadata placeholder)">
  <TextInput value={q} onChangeText={setQ} placeholder="Search surah…" style={{backgroundColor:theme.card,borderColor:theme.border,borderWidth:1,borderRadius:12,padding:12,color:theme.text}}/>
  <Row>{['All','Meccan','Medinan','Favourites','Memorised','Downloaded'].map(f=><Btn key={f} ghost={filter!==f} label={f} onPress={()=>setFilter(f)}/>)}</Row>
  <Row><Btn label="Mushaf editions" onPress={()=>go('Mushaf')}/><Btn ghost label="Ayah Deck" onPress={()=>go('Deck')}/><Btn ghost label="Catalogue" onPress={()=>go('Catalogue')}/><Btn ghost label="Visual Quran" onPress={()=>go('Feature',{name:'Visual Quran',app:'Quran Majeed'})}/><Btn ghost label="Academy" onPress={()=>go('Feature',{name:'Academy',app:'Quran Majeed'})}/><Btn ghost label="QuranTV" onPress={()=>go('Feature',{name:'QuranTV / Live',app:'Quran Majeed'})}/></Row>
  {list.map(s=><TouchableOpacity key={s.n} onPress={()=>go('Reader',{surah:s.n})}><Card><Row><Badge label={`${s.n}`}/><Text style={{fontWeight:'800',marginLeft:8}}>{s.name}</Text></Row><Muted>{s.ayahs} ayahs · Juz {s.juz} · Mushaf page {s.page}</Muted></Card></TouchableOpacity>)}
 </Screen>;
}
export function Reader({params}:any){
 const n=params?.surah||1; const {s,update,theme,go}=useApp(); const [ayahs,setAyahs]=useState<any[]>([]); const [hide,setHide]=useState(false); const [sound,setSound]=useState<any>(null);
 useEffect(()=>{fetchSurah(n).then(setAyahs).catch(()=>setAyahs([{n:1,ar:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',en:'In the name of Allah, the Most Gracious, the Most Merciful.',audio:''}]));update({lastRead:`${SURAHS[n-1].name} ${n}:1`})},[n]);
 const play=async(url:string)=>{if(!url)return; if(sound)await sound.unloadAsync(); const {sound:so}=await Audio.Sound.createAsync({uri:url},{shouldPlay:true}); setSound(so)};
 const mark=(key:string)=>{const cur=s.marks[key];const next=cur==='known'?'needs':cur==='needs'?'':'known';update({marks:{...s.marks,[key]:next}})};
 return <Screen title={SURAHS[n-1].name} sub="Uthmani · Saheeh International · Alafasy audio · tap ayah to mark hifz green/red">
  <Row><Btn label={hide?'Show verses':'Hide verses (hifz)'} onPress={()=>setHide(!hide)}/><Btn ghost label="Toolbar" onPress={()=>go('Feature',{name:'Customisable toolbar',app:'Quran Majeed'})}/><Btn ghost label="Word by Word" onPress={()=>go('Feature',{name:'Word by Word',app:'Quran Majeed'})}/><Btn ghost label="Linguistics" onPress={()=>go('Feature',{name:"Linguistics i'rab/morphology",app:'Golden Quran'})}/><Btn ghost label="Mutashabihat" onPress={()=>go('Feature',{name:'Mutashabihat',app:'Golden Quran'})}/></Row>
  {ayahs.map(a=>{const key=`${n}:${a.n}`;const m=s.marks[key];return <Card key={a.n} style={{borderColor:m==='known'?'#2E9E5B':m==='needs'?'#E53935':theme.border,borderWidth:m?2:1}}>
   <TouchableOpacity onPress={()=>mark(key)}><Ar>{hide?'••••••••••':a.ar} <Text style={{color:theme.accent}}>﴿{a.n}﴾</Text></Ar></TouchableOpacity>
   <P>{a.en}</P><Muted>Tafseer: Ibn Kathir / As-Saadi — licensed placeholder · {m==='known'?'✓ Known':m==='needs'?'○ Needs work':'Tap Arabic to mark'}</Muted>
   <Row><Btn label="▶ Play" onPress={()=>play(a.audio)}/><Btn ghost label={s.bookmarks.includes(key)?'★ Bookmarked':'☆ Bookmark'} onPress={()=>update({bookmarks:s.bookmarks.includes(key)?s.bookmarks.filter(b=>b!==key):[...s.bookmarks,key]})}/><Btn ghost label="+ Playlist" onPress={()=>update({playlist:[...s.playlist,key]})}/></Row>
  </Card>})}
 </Screen>;
}
export function Mushaf(){
 const {theme,go,s:st,update}=useApp(); const [ed,setEd]=useState(MUSHAFS[0]); const page=(st.mushafPositions&&st.mushafPositions[ed.id])||28; const setPage=(p:number)=>update({mushafPositions:{...(st.mushafPositions||{}),[ed.id]:p}});
 return <Screen title="Mushaf Library — ATHAR Mushafs" sub="Hafs · Warsh · Fahd page editions · flowing reader · tajweed reader · Qaloon · Indo-Pak · positions persist per edition">
  <Row>{MUSHAFS.map(m=><Btn key={m.id} ghost={ed.id!==m.id} label={m.name} onPress={()=>setEd(m)}/>)}</Row>
  <Card style={{backgroundColor:theme.mushafBg,minHeight:420}}><Badge label={ed.riwayah}/><H>{ed.name} — Page {page} / {ed.pages}</H>
   <Ar size={30}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝</Ar>
   <Muted>{ed.note}. Licensed page-image pack plugs in here (config: edition.pageImageUrlTemplate). Line-by-line rendering, spread and line-focus per Golden Quran spec. No copied Mushaf assets bundled.</Muted></Card>
  <Row><Btn label="‹ Prev page" onPress={()=>setPage(Math.max(1,page-1))}/><Btn label="Next page ›" onPress={()=>setPage(Math.min(ed.pages,page+1))}/><Btn ghost label="Go to surah" onPress={()=>go('Quran')}/></Row>
  <Card><H>Reader modes</H><P>Continuous scroll · Ayah cards · Ayah deck · Auto-scroll · Touch Cloth · Snap-to-ayah · Topic colour (opt-in, sourced) · Night / enlarged tajweed.</P></Card>
 </Screen>;
}
export function Deck(){
 const [i,setI]=useState(0); const [flip,setFlip]=useState(false);
 const cards=[{ar:'إِنَّ مَعَ الْعُسْرِ يُسْرًا',en:'Indeed, with hardship comes ease.',ref:'94:6'},{ar:'فَاذْكُرُونِي أَذْكُرْكُمْ',en:'So remember Me; I will remember you.',ref:'2:152'},{ar:'وَقُل رَّبِّ زِدْنِي عِلْمًا',en:'My Lord, increase me in knowledge.',ref:'20:114'}];
 const c=cards[i%cards.length];
 return <Screen title="Ayah Deck" sub="One ayah at a time · swipe/flip · no streaks"><Card style={{minHeight:300,justifyContent:'center'}}><Ar size={34}>{c.ar}</Ar>{flip&&<><P>{c.en}</P><Muted>{c.ref} · tafseer placeholder</Muted></>}</Card>
 <Row><Btn label="Flip" onPress={()=>setFlip(!flip)}/><Btn label="Next card" onPress={()=>{setI(i+1);setFlip(false)}}/></Row></Screen>;
}
export function Catalogue(){
 return <Screen title="Catalogue" sub="Counts derived from manifest — never hard-coded marketing">
  <Card><H>Reciters ({RECITERS.length} wired, 200+ licensed target)</H>{RECITERS.map(r=><P key={r}>• {r}</P>)}</Card>
  <Card><H>Translations</H>{TRANSLATIONS.map(r=><P key={r}>• {r}</P>)}</Card>
  <Card><H>Tafseer</H>{TAFSEERS.map(r=><P key={r}>• {r} — licensed placeholder</P>)}</Card>
  <Card><H>Playlists & repeat ranges</H><P>Ayah / passage / hizb / juz repeat, reading lists, offline packs with sizes and storage manager.</P></Card>
 </Screen>;
}
