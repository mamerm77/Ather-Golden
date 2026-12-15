
import React,{useState} from 'react';
import {Text,TextInput} from 'react-native';
import {Screen,Card,H,P,Muted,Btn,Row,Tile} from '../components/ui';
import {useApp} from '../store/AppContext'; import {FOUNDATIONS,CALM,SEERAH} from '../data/content';
export function Me(){
 const {go}=useApp();
 return <Screen title="Me" sub="Tracker · qada · khatmah · zakat · calm · legacy">
  <Row><Tile icon="✅" label="Tracker" route="Tracker"/><Tile icon="📖" label="Khatmah" route="Khatmah"/><Tile icon="💰" label="Zakat" route="Zakat"/><Tile icon="🧘" label="Calm" route="Calm"/><Tile icon="🎓" label="Foundations" route="Foundations"/><Tile icon="❤️" label="Sadaqa" route="Sadaqa"/><Tile icon="✉️" label="Legacy" route="Feature" params={{name:'Legacy letters',app:'ATHAR'}}/><Tile icon="🧒" label="Kids" route="Feature" params={{name:'Kids stories',app:'ATHAR'}}/><Tile icon="⚙️" label="Settings" route="Settings"/></Row>
  <Card><H>Companion</H><P>Modest companion with safe zones — never overlays controls. Studio outfits/animations placeholder.</P></Card>
 </Screen>;
}
export function Tracker(){
 const {s,update}=useApp(); const prayers=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
 return <Screen title="Worship Tracker & Qada" sub="Honest denominators · mercy for illness/travel/menses/grief">
  {prayers.map(p=><Card key={p}><Row><Text style={{fontWeight:'800'}}>{p}</Text><Btn ghost={!s.prayed[p]} label={s.prayed[p]?'Prayed ✓':'Mark prayed'} onPress={()=>update({prayed:{...s.prayed,[p]:!s.prayed[p]}})}/></Row>
   <Row><P>Qada owed: {s.qada[p]||0}</P><Btn ghost label="+1 owed" onPress={()=>update({qada:{...s.qada,[p]:(s.qada[p]||0)+1}})}/><Btn ghost label="Made up" onPress={()=>update({qada:{...s.qada,[p]:Math.max(0,(s.qada[p]||0)-1)}})}/></Row></Card>)}
  <Card><H>Fasting</H><P>Make-up fasts owed: {s.fasts}</P><Row><Btn ghost label="+1" onPress={()=>update({fasts:s.fasts+1})}/><Btn ghost label="Fasted" onPress={()=>update({fasts:Math.max(0,s.fasts-1)})}/></Row></Card>
 </Screen>;
}
export function Khatmah(){
 const [days,setDays]=useState(30); const per=Math.ceil(604/days);
 return <Screen title="Khatmah Planner" sub="Duration or portion · mercy catch-up · group slots">
  <Row>{[7,10,15,30,60,90].map(d=><Btn key={d} ghost={days!==d} label={`${d}d`} onPress={()=>setDays(d)}/>)}</Row>
  <Card><H>{days} days → ~{per} pages/day</H><P>604-page Mushaf. Missed day? Extend by default — never auto-escalate. Ramadan juz alignment, dua al-khatm on completion.</P></Card>
 </Screen>;
}
export function Zakat(){
 const [cash,setCash]=useState('100000'); const [gold,setGold]=useState('0'); const [debts,setDebts]=useState('0');
 const total=Math.max(0,(+cash||0)+(+gold||0)-(+debts||0)); const due=total*0.025;
 return <Screen title="Zakat Calculator" sub="2.5% · nisab gold 85g / silver 595g · not a fatwa">
  {[['Cash & savings (AED)',cash,setCash],['Gold/silver/business (AED)',gold,setGold],['Debts owed (AED)',debts,setDebts]].map(([l,v,f]:any)=><Card key={l}><P>{l}</P><TextInput value={v} onChangeText={f} keyboardType="numeric" style={{borderWidth:1,borderRadius:12,padding:12,fontSize:18}}/></Card>)}
  <Card><H>Zakat due: AED {due.toLocaleString(undefined,{maximumFractionDigits:2})}</H><Muted>Hawl, edge cases and zakat-eligible giving require scholarly review.</Muted></Card>
 </Screen>;
}
export function Calm(){return <Screen title="Calm" sub="Meditation · sleep · breathing · grief mercy">{CALM.map(c=><Card key={c}><H>{c}</H><Muted>Licensed audio placeholder</Muted></Card>)}</Screen>}
export function Foundations(){return <Screen title="Foundations & Learn" sub="New-Muslim pathway · madhhab-aware · reviewer-badged">{FOUNDATIONS.map(c=><Card key={c}><H>{c}</H></Card>)}<H>Seerah</H>{SEERAH.map(c=><Card key={c}><P>{c}</P></Card>)}</Screen>}
export function Sadaqa(){
 const {s,update}=useApp(); const [amt,setAmt]=useState('');
 return <Screen title="Sadaqa & Giving Ledger" sub="Vetted partners · ATHAR never holds funds · no commission">
  <Card><H>Give via vetted partner</H><P>External-browser handoff, zakat-eligibility scholarly gate, no donation analytics, no dark patterns.</P><Btn label="Browse partners (placeholder)" onPress={()=>{}}/></Card>
  <Card><H>Private giving ledger</H>{s.ledger.map((l,i)=><P key={i}>{l.label}: AED {l.amount}</P>)}
  <TextInput value={amt} onChangeText={setAmt} placeholder="Amount AED" keyboardType="numeric" style={{borderWidth:1,borderRadius:12,padding:12}}/>
  <Btn label="Log gift privately" onPress={()=>{if(+amt)update({ledger:[...s.ledger,{label:'Sadaqa',amount:+amt}]});setAmt('')}}/></Card>
 </Screen>;
}
export function Settings(){
 const {go}=useApp();
 return <Screen title="Settings" sub="Guest-first · analytics off · exact count off by default">
  {['Designs & themes','Prayer method & reminders','Notifications centre','Language & RTL','Offline packs & storage','Privacy & data export/delete','Accessibility','Write to developer','Supporter / tips (sacred content free)'].map(x=><Card key={x}><P>{x}</P></Card>)}
  <Btn label="Choose design" onPress={()=>go('Designs')}/>
 </Screen>;
}
