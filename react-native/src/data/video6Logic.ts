/** Video 6 settings logic: pure, tested. */
export const COLOR_SCHEMES = [
  { id:'beige',label:'Beige',color:'#E8DCC3' },{ id:'grey',label:'Grey',color:'#D9D9DE' },
  { id:'green',label:'Green',color:'#1E7A4C' },{ id:'turquoise',label:'Turquoise',color:'#159A9C' },
  { id:'red',label:'Red',color:'#B33A3A' },{ id:'blue',label:'Blue',color:'#2B5EA7' },
  { id:'purple',label:'Purple',color:'#6C4AB6' }] as const;
export const DARK_MODES = ['Off','Auto by device','Auto at sunset','Always dark'] as const;
export const READING_LAYOUTS = ['Pages','Vertical','Vertical with translation'] as const;
export const PAGE_COLORS = [
  {id:'cream',label:'Cream',color:'#FDF6E0'},{id:'white',label:'White',color:'#FFFFFF'},
  {id:'sand',label:'Sand',color:'#F7ECD2'},{id:'grey',label:'Grey',color:'#EFEFEF'},
  {id:'night',label:'Night',color:'#1A1A14'}] as const;
export const LANGUAGES18 = ['العربية','English','Indonesia','हिन्दी','اردو','Türkçe','Shqip','Français','Deutsch','Azərbaycanca','বাংলা','کوردی','简体中文','Pulaar','Español','Русский','Português','Bahasa Melayu'] as const;
export const searchLanguages=(q:string)=>LANGUAGES18.filter(l=>!q.trim()||l.toLowerCase().includes(q.trim().toLowerCase()));
export const PRAYER_METHODS=[
 {id:'uae',label:'UAE',fajr:18.2,isha:18.2},{id:'mwl',label:'Muslim World League',fajr:18,isha:17},
 {id:'ummalqura',label:'Umm al-Qura',fajr:18.5,isha:90},{id:'egypt',label:'Egyptian',fajr:19.5,isha:17.5},
 {id:'karachi',label:'Karachi',fajr:18,isha:18},{id:'isna',label:'ISNA',fajr:15,isha:15},
 {id:'custom',label:'Custom angles',fajr:18,isha:18}] as const;
export const ASR_METHODS=['Standard (Shafi‘i)','Hanafi'] as const;
export const PRAYERS=['Fajr','Dhuhr','Asr','Maghrib','Isha'] as const;
export const ADHAN_SOUNDS=['Default adhan','Gentle tone','Silent'] as const;
export const clampOffset=(n:number)=>Math.max(-30,Math.min(30,Math.round(n||0)));
export const SETTINGS_INDEX=[
 ['Appearance','Appearance'],['Reading','ReadingSettings'],['Audio & downloads','AudioSettings'],
 ['Notifications','NotificationsSettings'],['Language','LanguageSettings'],['Prayer settings','PrayerSettings'],
 ['Location','LocationSettings'],['About & Premium','AboutPremium'],['Contact','Contact'],
 ['Credits','Credits'],['Progress Levels','ProgressLevels'],['Statistics','Stats']] as const;
export const searchSettings=(q:string)=>SETTINGS_INDEX.filter(([l])=>!q.trim()||l.toLowerCase().includes(q.trim().toLowerCase()));
export const PREMIUM_FEATURES=['Extra design packs','Offline audio packs','Advanced statistics','Priority support'] as const;
export const SACRED_FREE='Quran, athkar, prayer times, hadith and duas are free forever — never locked behind Premium.';
export const storageLabel=(mb:number)=>mb>=1024?`${(mb/1024).toFixed(1)} GB`:`${Math.round(mb)} MB`;
