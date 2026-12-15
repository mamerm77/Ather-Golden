import React,{useState} from 'react';
import {Share,Text,TextInput,TouchableOpacity,View} from 'react-native';
import {Screen,Card,Btn,Row,Muted,P,Chip,SectionTitle,ListRow,ToggleRow,BROWN} from '../components/ui';
import {useApp} from '../store/AppContext';
import {PRAYER_CITIES,prayerCity} from '../data/imuslim360';
import {COLOR_SCHEMES,DARK_MODES,READING_LAYOUTS,PAGE_COLORS,searchLanguages,PRAYER_METHODS,ASR_METHODS,PRAYERS,ADHAN_SOUNDS,clampOffset,searchSettings,PREMIUM_FEATURES,SACRED_FREE,storageLabel} from '../data/video6Logic';
const shareApp=async()=>{try{await Share.share({message:'Quran Tayiba — sacred content free forever.'});return 'Share sheet opened.';}catch{return 'Sharing unavailable here.';}};

const input={borderWidth:1,borderColor:'#DDD6C4',borderRadius:14,padding:12,marginVertical:8,backgroundColor:'#fff'} as const;
function Chips({items,value,onPick}:{items:readonly string[];value:string;onPick:(v:string)=>void}){
 return <Row>{items.map(x=><Chip key={x} label={x} selected={value===x} onPress={()=>onPick(x)}/>)}</Row>;}

export function SettingsSearchGuest(){
 const {s,go,theme}=useApp(); const [q,setQ]=useState('');
 return <><Card><Text style={{fontWeight:'900',fontSize:18,color:theme.text}}>Guest</Text>
 <Muted>{s.prefs.accountSync?'Sync preference on — no backend yet':'Guest profile — everything stays on this device. No account needed for sacred content.'}</Muted>
 <TextInput value={q} onChangeText={setQ} placeholder="Search settings" accessibilityLabel="Search settings" style={input}/>
 {searchSettings(q).map(([label,route])=><ListRow key={route} glyph="›" label={label} value="" route={route}/>)}
 {searchSettings(q).length===0&&<Muted>No settings match “{q}”.</Muted>}</Card></>;
}
export function AppearanceVideo6(){
 const {s,setPref,theme}=useApp();
 return <><SectionTitle>Colour scheme</SectionTitle><Card><Row>{COLOR_SCHEMES.map(c=>
  <TouchableOpacity key={c.id} accessibilityLabel={`${c.label} colour scheme`} onPress={()=>setPref('colorScheme',c.id)}
   style={{alignItems:'center',margin:6}}><View style={{width:44,height:44,borderRadius:22,backgroundColor:c.color,borderWidth:s.prefs.colorScheme===c.id?3:1,borderColor:s.prefs.colorScheme===c.id?BROWN:'#CCC'}}/>
   <Text style={{fontSize:11,color:theme.text}}>{c.label}</Text></TouchableOpacity>)}</Row>
  <Muted>App icon colour follows the scheme in the native app.</Muted>
  <Chips items={COLOR_SCHEMES.map(c=>c.label)} value={COLOR_SCHEMES.find(c=>c.id===s.prefs.appIconColor)?.label||'Beige'}
   onPick={v=>setPref('appIconColor',COLOR_SCHEMES.find(c=>c.label===v)?.id||'beige')}/></Card>
 <SectionTitle>Dark mode</SectionTitle><Card><Chips items={DARK_MODES} value={String(s.prefs.darkMode||'Off')} onPick={v=>setPref('darkMode',v)}/>
 <Muted>Auto at sunset uses your city’s Maghrib in the native app; preview stores the choice.</Muted></Card></>;
}
export function ReadingVideo6(){
 const {s,setPref}=useApp();
 return <><SectionTitle>Layout</SectionTitle><Card><Chips items={READING_LAYOUTS} value={String(s.prefs.readingLayout||'Pages')} onPick={v=>setPref('readingLayout',v)}/></Card>
 <SectionTitle>Page colour</SectionTitle><Card><Row>{PAGE_COLORS.map(c=><Chip key={c.id} label={c.label} selected={s.prefs.pageColor===c.id} onPress={()=>{setPref('pageColor',c.id);setPref('mushafTint',c.color);}}/>)}</Row></Card>
 <ToggleRow glyph="✦" label="Tajweed colours" pref="tajweed" detail="Colour-coded rules (licensed data)"/>
 <ToggleRow glyph="◆" label="Verse marks" pref="verseMarks" detail="Show ayah markers and section marks"/>
 <ToggleRow glyph="☀" label="Keep screen awake" pref="keepScreenOn" detail="While reading"/>
 <ToggleRow glyph="◷" label="Visible clock" pref="visibleClock" detail="Show time in reader"/>
 <ToggleRow glyph="↓" label="Auto next page" pref="autoNextPage" detail="Advance after recitation finishes the page"/></>;
}
export function AudioSettings(){
 const {s,setPref,update}=useApp(); const [msg,setMsg]=useState('');
 const cacheMb=Number(s.prefs.cacheMb)||128; const audioMb=(s.downloaded?.length||0)*180;
 return <Screen title="Audio & Downloads" context="Offline recitation and storage">
 <Card><P>Downloaded copies: {s.downloaded?.length||0} · Audio {storageLabel(audioMb)} · Cache {storageLabel(cacheMb)}</P>
 <Btn label="Download all (simulated in preview)" onPress={()=>{update({downloaded:['hafs','warsh','qaloon']});setMsg('Marked for offline download; native app downloads licensed packs with sizes.');}}/>
 <Btn ghost label="Delete cache" onPress={()=>{setPref('cacheMb',0);setMsg('Cache cleared. Downloaded Quran copies are kept.');}}/>
 {!!msg&&<Muted>{msg}</Muted>}</Card>
 <ToggleRow glyph="↓" label="Offline recitation" pref="offlineRecitation" detail="Prefer downloaded audio"/>
 <ToggleRow glyph="♪" label="Download on Wi-Fi only" pref="wifiOnlyDownloads" detail="Protect mobile data"/></Screen>;
}
export function LanguageSettings(){
 const {s,setPref}=useApp(); const [q,setQ]=useState('');
 return <Screen title="Language" context="18 languages · Arabic mirrors the app RTL in native">
 <TextInput value={q} onChangeText={setQ} placeholder="Search language" accessibilityLabel="Search language" style={input}/>
 {searchLanguages(q).map(l=><ListRow key={l} glyph="文" label={l} value={s.prefs.language===l?'● Current':''} onPress={()=>setPref('language',l)}/>)}
 {searchLanguages(q).length===0&&<Muted>No language matches.</Muted>}</Screen>;
}
export function AboutPremium(){
 const [msg,setMsg]=useState('');
 return <Screen title="About & Premium" context="Quran Tayiba · version 1.0.0 (preview)">
 <Card><P>{SACRED_FREE}</P><Muted>Premium supports development with extras only:</Muted>
 {PREMIUM_FEATURES.map(f=><P key={f}>• {f}</P>)}
 <Btn label="Premium plans (native store)" onPress={()=>setMsg('Plans open in the native store once published — no purchase is simulated here.')}/>
 {!!msg&&<Muted>{msg}</Muted>}</Card>
 <ListRow glyph="✎" label="Contact us" value="WhatsApp / email when published" route="Contact"/>
 <ListRow glyph="⇪" label="Share the app" value="" onPress={()=>shareApp().then(setMsg)}/>
 <ListRow glyph="★" label="Rate the app" value="Native store" onPress={()=>setMsg('Rating opens in the native store after publication.')}/>
 <ListRow glyph="§" label="Privacy policy" value="On-device first" route="Credits"/>
 <ListRow glyph="§" label="Terms" value="" route="Credits"/>
 <ListRow glyph="◎" label="Website & socials" value="When published" route="Follow"/>
 <ListRow glyph="✦" label="Credits & sources" value="" route="Credits"/></Screen>;
}
export function PrayerSettings(){
 const {s,setPref,go}=useApp(); const city=prayerCity(s.location);
 const method=PRAYER_METHODS.find(m=>m.id===s.prefs.prayerMethod)||PRAYER_METHODS[0];
 return <Screen title="Prayer Settings" context={`${city.name} · ${city.timeZone}`}>
 <SectionTitle>Calculation method</SectionTitle><Card>
 {PRAYER_METHODS.map(m=><ListRow key={m.id} glyph="☾" label={m.label} value={`Fajr ${m.fajr}° · Isha ${m.isha}${m.id==='ummalqura'?' min':'°'}${method.id===m.id?' · ●':''}`} onPress={()=>setPref('prayerMethod',m.id)}/>)}
 </Card><SectionTitle>Asr</SectionTitle><Card><Chips items={ASR_METHODS} value={String(s.prefs.asrMethod||ASR_METHODS[0])} onPick={v=>setPref('asrMethod',v)}/></Card>
 <Card><P>Timezone: {city.timeZone} (from location)</P><P>Hijri adjustment: {Number(s.prefs.hijriAdjust)||0} day(s) — change in Settings</P></Card>
 <SectionTitle>Per-prayer sound & offset</SectionTitle>
 {PRAYERS.map(p=>{const off=clampOffset(Number(s.prefs[`offset_${p}`])||0);return <Card key={p}><P>{p} · offset {off>0?'+':''}{off} min</P>
 <Row><Chip label="−5" onPress={()=>setPref(`offset_${p}`,clampOffset(off-5))}/><Chip label="+5" onPress={()=>setPref(`offset_${p}`,clampOffset(off+5))}/></Row>
 <Chips items={ADHAN_SOUNDS} value={String(s.prefs[`sound_${p}`]||ADHAN_SOUNDS[0])} onPick={v=>setPref(`sound_${p}`,v)}/></Card>;})}
 <Btn ghost label="Open prayer times" onPress={()=>go('Prayer')}/></Screen>;
}
export function LocationSettings(){
 const {s,update,go}=useApp(); const [q,setQ]=useState('');
 const hits=PRAYER_CITIES.filter(c=>!q.trim()||`${c.name} ${c.country}`.toLowerCase().includes(q.trim().toLowerCase()));
 return <Screen title="Location" context="City for prayer, Qibla and sunset dark mode">
 <TextInput value={q} onChangeText={setQ} placeholder="Search city" accessibilityLabel="Search city" style={input}/>
 {hits.map(c=><ListRow key={c.name} glyph="◎" label={`${c.name}, ${c.country}`} value={s.location===c.name?'● Current':c.timeZone} onPress={()=>update({location:c.name})}/>)}
 {hits.length===0&&<Muted>No city in the preview catalogue matches.</Muted>}
 <Btn label="Pick on map" onPress={()=>go('MapPicker')}/></Screen>;
}
