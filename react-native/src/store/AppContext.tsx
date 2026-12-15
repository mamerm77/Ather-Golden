
import React,{createContext,useContext,useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ThemePack,themeById} from '../theme/themes';
export type Route={name:string;params?:any};
type State={themeId:string;bookmarks:string[];notes:Record<string,string>;marks:Record<string,string>;prayed:Record<string,boolean>;qada:Record<string,number>;fasts:number;istighfar:number;personalDuas:string[];customAzkar:string[];lovedOnes:string[];ledger:{label:string;amount:number}[];lastRead:string;playlist:string[];mushafPositions:Record<string,number>;journal:string[]};
const init:State={themeId:'golden',bookmarks:[],notes:{},marks:{},prayed:{},qada:{Fajr:0,Dhuhr:0,Asr:0,Maghrib:0,Isha:0},fasts:0,istighfar:0,personalDuas:[],customAzkar:[],lovedOnes:[],ledger:[],lastRead:'Al-Faatiha 1:1',playlist:[],mushafPositions:{hafs:28,warsh:18,fahd:1,qaloon:1,indopak:1},journal:[]};
const Ctx=createContext<any>(null);
export function AppProvider({children}:{children:React.ReactNode}){
 const [s,setS]=useState<State>(init); const [route,setRoute]=useState<Route>({name:'Home'}); const [tab,setTab]=useState('Home');
 useEffect(()=>{AsyncStorage.getItem('athar-golden').then(v=>{if(v)setS({...init,...JSON.parse(v)})})},[]);
 const update=(p:Partial<State>)=>setS(prev=>{const n={...prev,...p};AsyncStorage.setItem('athar-golden',JSON.stringify(n));return n});
 const go=(name:string,params?:any)=>setRoute({name,params});
 return <Ctx.Provider value={{s,update,theme:themeById(s.themeId) as ThemePack,route,go,tab,setTab}}>{children}</Ctx.Provider>;
}
export const useApp=()=>useContext(Ctx);
