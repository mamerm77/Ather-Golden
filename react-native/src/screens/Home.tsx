
import React,{useEffect,useState} from 'react';
import {View,Text} from 'react-native';
import {Screen,Card,H,P,Muted,Ar,Btn,Row,Tile,Badge} from '../components/ui';
import {useApp} from '../store/AppContext';
import {fetchPrayer,fetchDailyAyah} from '../services/api';
export default function Home(){
 const {theme,s,go}=useApp(); const [prayer,setPrayer]=useState<any>(null); const [ayah,setAyah]=useState<any>(null);
 useEffect(()=>{fetchPrayer().then(setPrayer).catch(()=>{});fetchDailyAyah().then(setAyah).catch(()=>{})},[]);
 const t=prayer?.timings||{Fajr:'05:33',Sunrise:'06:53',Dhuhr:'12:16',Asr:'15:14',Maghrib:'17:34',Isha:'18:54'};
 return <Screen title="ATHAR Golden" sub="أثر — Golden main design · all good features, one best app">
  <Card style={{backgroundColor:theme.deep}}><Badge label="NEXT PRAYER · DUBAI"/>
   <Text style={{color:'#fff',fontSize:30,fontWeight:'800',marginTop:8}}>Maghrib {t.Maghrib}</Text>
   <Text style={{color:'#E8C766'}}>{prayer?`${prayer.date.hijri.day} ${prayer.date.hijri.month.en} ${prayer.date.hijri.year} AH`:'5 Rajab 1448 AH'} · Source: Aladhan (UAE method)</Text>
   <Row>{Object.entries(t).filter(([k])=>['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].includes(k)).map(([k,v]:any)=><Text key={k} style={{color:'#fff',marginRight:12,marginTop:8}}>{k} {v}</Text>)}</Row>
  </Card>
  <Card><H>Daily Ayah</H>{ayah?<><Ar>{ayah.ar}</Ar><P>{ayah.en}</P><Muted>{ayah.ref} · Translation: Saheeh International via AlQuran Cloud · Past-days archive in Feature Index</Muted></>:<P>Loading daily ayah…</P>}
   <Row><Btn label="Ayah Deck" onPress={()=>go('Deck')}/><Btn ghost label="Archive" onPress={()=>go('Feature',{name:'Past-days archive',app:'NihAyet'})}/></Row></Card>
  <Card><H>Today's Wird</H><P>Last read: {s.lastRead} · Khatmah wird, due-now azkar and tracker in one hierarchy.</P>
   <Row><Btn label="Continue Quran" onPress={()=>go('Quran')}/><Btn ghost label="Khatmah" onPress={()=>go('Khatmah')}/><Btn ghost label="Azkar due now" onPress={()=>go('Dhikr')}/></Row></Card>
  <H>Everything, reachable</H><View style={{flexDirection:'row',flexWrap:'wrap'}}>
   <Tile icon="📖" label="Quran" route="Quran"/><Tile icon="🕌" label="Mushafs" route="Mushaf"/><Tile icon="🤲" label="Dhikr & Dua" route="Dhikr"/>
   <Tile icon="🕋" label="Prayer & Qibla" route="Prayer"/><Tile icon="🌙" label="Ramadan" route="Ramadan"/><Tile icon="🎨" label="Designs" route="Designs"/>
   <Tile icon="🧭" label="Feature Index" route="Index"/><Tile icon="❤️" label="Sadaqa" route="Sadaqa"/><Tile icon="⏰" label="Fajr Alarm" route="Fajr"/>
  </View>
  <Card><H>Istighfar Journey</H><P>{s.istighfar.toLocaleString()} istighfar — optional lifetime journey, counts hidden in share cards. No streak shame.</P><Btn label="Count istighfar" onPress={()=>go('Tasbih')}/></Card>
 </Screen>;
}
