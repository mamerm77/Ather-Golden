
import React from 'react';
import {View,Text,TouchableOpacity} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {AppProvider,useApp} from './src/store/AppContext';
import Home from './src/screens/Home';
import {Quran,Reader,Mushaf,Deck,Catalogue} from './src/screens/Quran';
import {Dhikr,AzkarSet,Tasbih,Rabbana,Names,Hadith,Personal} from './src/screens/Dhikr';
import {Prayer,Qibla,Fajr,Ramadan} from './src/screens/Prayer';
import {Me,Tracker,Khatmah,Zakat,Calm,Foundations,Sadaqa,Settings} from './src/screens/Me';
import Designs from './src/screens/Designs';
import {Index,Feature} from './src/screens/FeatureIndex';
const TABS=[['Home','🏠'],['Quran','📖'],['Dhikr','🤲'],['Prayer','🕋'],['Me','🌙'],['Designs','🎨']];
function Shell(){
 const {route,go,theme,tab,setTab}=useApp();
 const screen=()=>{
  switch(route.name){
   case 'Quran':return <Quran/>; case 'Reader':return <Reader params={route.params}/>;
   case 'Mushaf':return <Mushaf/>; case 'Deck':return <Deck/>; case 'Catalogue':return <Catalogue/>;
   case 'Dhikr':return <Dhikr/>; case 'AzkarSet':return <AzkarSet params={route.params}/>;
   case 'Tasbih':return <Tasbih/>; case 'Rabbana':return <Rabbana/>; case 'Names':return <Names/>;
   case 'Hadith':return <Hadith/>; case 'Personal':return <Personal/>;
   case 'Prayer':return <Prayer/>; case 'Qibla':return <Qibla/>; case 'Fajr':return <Fajr/>; case 'Ramadan':return <Ramadan/>;
   case 'Me':return <Me/>; case 'Tracker':return <Tracker/>; case 'Khatmah':return <Khatmah/>;
   case 'Zakat':return <Zakat/>; case 'Calm':return <Calm/>; case 'Foundations':return <Foundations/>;
   case 'Sadaqa':return <Sadaqa/>; case 'Settings':return <Settings/>;
   case 'Designs':return <Designs/>; case 'Index':return <Index/>;
   case 'Feature':return <Feature params={route.params}/>;
   default:return <Home/>;
  }};
 return <View style={{flex:1,backgroundColor:theme.bg}}><StatusBar style={theme.dark?'light':'dark'}/>{screen()}
  <View style={{position:'absolute',bottom:0,left:0,right:0,flexDirection:'row',backgroundColor:theme.deep,paddingVertical:10,paddingBottom:22}}>
   {TABS.map(([name,icon])=><TouchableOpacity key={name} style={{flex:1,alignItems:'center'}} onPress={()=>{setTab(name);go(name)}}>
    <Text style={{fontSize:20}}>{icon}</Text><Text style={{color:tab===name?theme.gold:'#FFFFFF',fontSize:11,fontWeight:'700'}}>{name}</Text></TouchableOpacity>)}
  </View></View>;
}
export default function App(){return <AppProvider><Shell/></AppProvider>}
