
import React,{useState} from 'react';
import {Text,TextInput,TouchableOpacity} from 'react-native';
import {Screen,Card,H,P,Muted,Ar,Btn,Row,Tile} from '../components/ui';
import {AZKAR_SETS,RABBANA,NAMES,HADITH} from '../data/content'; import {useApp} from '../store/AppContext';
export function Dhikr(){
 const {go}=useApp();
 return <Screen title="Dhikr & Dua" sub="Due-now first · simplified listing and counting">
  <Row><Tile icon="📿" label="Tasbih" route="Tasbih"/><Tile icon="📚" label="Hisn 132" route="Feature" params={{name:'Hisn al-Muslim 132 chapters',app:'ATHAR'}}/><Tile icon="🤲" label="Rabbana 40" route="Rabbana"/><Tile icon="✨" label="99 Names" route="Names"/><Tile icon="📜" label="Hadith" route="Hadith"/><Tile icon="🛡️" label="Ruqyah" route="AzkarSet" params={{id:'ruqyah'}}/></Row>
  {AZKAR_SETS.map(s=><TouchableOpacity key={s.id} onPress={()=>go('AzkarSet',{id:s.id})}><Card><H>{s.title}</H><Muted>{s.when} · {s.items.length} items · tap anywhere to count</Muted></Card></TouchableOpacity>)}
  <Card><H>Custom Athkar · Loved Ones · Personal Duas</H><P>Build your own sets, dua files for loved ones (encrypted, free), personal duas with restore.</P><Btn label="Open personal" onPress={()=>go('Personal')}/></Card>
 </Screen>;
}
export function AzkarSet({params}:any){
 const set=AZKAR_SETS.find(s=>s.id===params?.id)||AZKAR_SETS[0]; const [i,setI]=useState(0); const [c,setC]=useState(0);
 const item=set.items[Math.min(i,set.items.length-1)];
 const tap=()=>{const n=c+1; if(n>=item.count){setC(0);setI(Math.min(i+1,set.items.length-1))}else setC(n)};
 return <Screen title={set.title} sub={`${set.when} · ${i+1} of ${set.items.length} · tap card to count down`}>
  <TouchableOpacity onPress={tap}><Card style={{minHeight:280,justifyContent:'center'}}><Ar size={30}>{item.ar}</Ar><P>{item.tr}</P><Muted>Source: {item.src}</Muted><Text style={{fontSize:44,fontWeight:'800',textAlign:'center'}}>{item.count-c}</Text></Card></TouchableOpacity>
  <Row><Btn label="Reset" onPress={()=>{setI(0);setC(0)}}/></Row></Screen>;
}
export function Tasbih(){
 const {s,update}=useApp(); const [c,setC]=useState(0); const [dhikr,setDhikr]=useState('Astaghfirullah');
 return <Screen title="Tasbih & Istighfar" sub="Walking / car mode in Feature Index · haptics on device">
  <Row>{['Astaghfirullah','SubhanAllah','Alhamdulillah','Allahu Akbar'].map(d=><Btn key={d} ghost={dhikr!==d} label={d} onPress={()=>{setDhikr(d);setC(0)}}/>)}</Row>
  <TouchableOpacity onPress={()=>{setC(c+1); if(dhikr==='Astaghfirullah')update({istighfar:s.istighfar+1})}}><Card style={{minHeight:260,justifyContent:'center',alignItems:'center'}}><Text style={{fontSize:64,fontWeight:'800'}}>{c}</Text><P>Tap anywhere · {dhikr} · lifetime istighfar {s.istighfar}</P></Card></TouchableOpacity>
  <Btn label="Reset" onPress={()=>setC(0)}/></Screen>;
}
export function Rabbana(){return <Screen title="40 Rabbana Duas" sub="Quranic Rabbana supplications">{RABBANA.slice(0,10).map(d=><Card key={d.n}><Ar>{d.ar}</Ar><P>{d.tr}</P><Muted>{d.src}</Muted></Card>)}<Muted>Showing 10 of 40 — full licensed corpus placeholder.</Muted></Screen>}
export function Names(){const [q,setQ]=useState('');return <Screen title="99 Names of Allah" sub="Search · meanings placeholder, sourced edition required"><TextInput value={q} onChangeText={setQ} placeholder="Search name…" style={{borderWidth:1,borderRadius:12,padding:12}}/>
 {NAMES.filter(n=>n.toLowerCase().includes(q.toLowerCase())).map((n,i)=><Card key={n}><H>{i+1}. {n}</H><Muted>Meaning & virtue — licensed sourced placeholder</Muted></Card>)}</Screen>}
export function Hadith(){return <Screen title="Hadith" sub="Grading shown per hadith · 9 collections target">{HADITH.map((h,i)=><Card key={i}><P>{h.text}</P><Muted>{h.src}</Muted></Card>)}</Screen>}
export function Personal(){
 const {s,update}=useApp(); const [t,setT]=useState('');
 return <Screen title="My Duas & Loved Ones" sub="Private · encrypted on device target · never endangered by updates">
  <TextInput value={t} onChangeText={setT} placeholder="Write a personal dua / loved one name…" style={{borderWidth:1,borderRadius:12,padding:12}}/>
  <Row><Btn label="Add dua" onPress={()=>{if(t)update({personalDuas:[...s.personalDuas,t]});setT('')}}/><Btn ghost label="Add loved one" onPress={()=>{if(t)update({lovedOnes:[...s.lovedOnes,t]});setT('')}}/><Btn ghost label="Add custom dhikr" onPress={()=>{if(t)update({customAzkar:[...s.customAzkar,t]});setT('')}}/></Row>
  <H>Personal duas</H>{s.personalDuas.map((d,i)=><Card key={i}><P>{d}</P></Card>)}
  <H>Loved ones</H>{s.lovedOnes.map((d,i)=><Card key={i}><P>{d} — sourced dua file placeholder</P></Card>)}
  <H>Custom azkar</H>{s.customAzkar.map((d,i)=><Card key={i}><P>{d}</P></Card>)}
 </Screen>;
}
