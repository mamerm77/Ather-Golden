
import React,{useEffect,useState} from 'react';
import {Text} from 'react-native';
import {Screen,Card,H,P,Muted,Btn,Row,Tile} from '../components/ui';
import {fetchPrayer,QIBLA_DUBAI} from '../services/api'; import {useApp} from '../store/AppContext';
export function Prayer(){
 const {go}=useApp(); const [d,setD]=useState<any>(null);
 useEffect(()=>{fetchPrayer().then(setD).catch(()=>{})},[]);
 const t=d?.timings||{Fajr:'05:33',Sunrise:'06:53',Dhuhr:'12:16',Asr:'15:14',Maghrib:'17:34',Isha:'18:54'};
 return <Screen title="Prayer" sub="Methods · madhab · high-latitude · per-prayer reminders (Settings)">
  {Object.entries(t).filter(([k])=>['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].includes(k)).map(([k,v]:any)=><Card key={k}><Row><Text style={{fontWeight:'800',fontSize:18}}>{k}</Text><Text style={{marginLeft:'auto',fontSize:18}}>{v}</Text></Row></Card>)}
  <Card><H>Forbidden prayer windows</H><P>After Fajr until sunrise+15m · at zenith · after Asr until Maghrib. Sourced explainer with exceptions.</P></Card>
  <Row><Tile icon="🧭" label="Qibla" route="Qibla"/><Tile icon="⏰" label="Fajr Alarm" route="Fajr"/><Tile icon="🌙" label="Ramadan" route="Ramadan"/><Tile icon="🕌" label="Mosques" route="Feature" params={{name:'Nearby mosques',app:'Huzur'}}/><Tile icon="🥙" label="Halal" route="Feature" params={{name:'Halal food finder',app:'Islambook'}}/><Tile icon="📅" label="Hijri Events" route="Feature" params={{name:'Islamic events',app:'Islambook'}}/></Row>
  <Muted>Source: Aladhan, UAE method default. Authority-verified provenance, imsakiyah and timetable PDF in Feature Index.</Muted>
 </Screen>;
}
export function Qibla(){
 const [mode,setMode]=useState('Compass');
 return <Screen title="Qibla" sub="Compass · satellite map · AR · 3D globe · blind audio/haptic">
  <Row>{['Compass','Satellite','AR','Globe','Blind'].map(m=><Btn key={m} ghost={mode!==m} label={m} onPress={()=>setMode(m)}/>)}</Row>
  <Card style={{minHeight:320,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:80}}>🕋</Text><H>{QIBLA_DUBAI.bearing}° from Dubai</H><P>{QIBLA_DUBAI.distanceKm.toLocaleString()} km to Kaaba · {mode} mode</P><Muted>Live compass uses device magnetometer (expo-sensors in native build); satellite tiles only while visible, location never leaves device by design.</Muted></Card>
 </Screen>;
}
export function Fajr(){
 const [challenge,setChallenge]=useState('Dhikr tap');
 return <Screen title="Fajr Alarm" sub="Honest reminder vs alarm labelling under iOS limits">
  <Row>{['Dhikr tap','Daily ayah','Type phrase','Shake','Maths','None'].map(c=><Btn key={c} ghost={challenge!==c} label={c} onPress={()=>setChallenge(c)}/>)}</Row>
  <Card><H>Wake 05:10 · repeat daily · mercy snooze</H><P>Challenge: {challenge}. Accessible equivalents always offered. Ramadan suhoor mode, sleep-side routine, progress without shame.</P><Btn label="Enable (notifications permission)" onPress={()=>{}}/></Card>
 </Screen>;
}
export function Ramadan(){
 return <Screen title="Ramadan" sub="Countdown · suhoor/iftar · fast & taraweeh tracker · last ten nights">
  <Card><H>Ramadan expected ~8 Feb 2027 (UAE)</H><P>Freeze target 5 Feb 2027. Imsakiyah, khatmah plan, Laylat al-Qadr duas, make-up fasts, Eid countdown.</P></Card>
 </Screen>;
}
