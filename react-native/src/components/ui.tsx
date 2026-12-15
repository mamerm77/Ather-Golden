
import React from 'react';
import {View,Text,TouchableOpacity,StyleSheet,ScrollView} from 'react-native';
import {useApp} from '../store/AppContext';
export const Screen=({title,sub,children}:{title:string;sub?:string;children:React.ReactNode})=>{
 const {theme,go,route}=useApp();
 return <ScrollView style={{flex:1,backgroundColor:theme.bg}} contentContainerStyle={{padding:16,paddingBottom:110}}>
  {route.name!=='Home'&&<TouchableOpacity onPress={()=>go('Home')}><Text style={{color:theme.primary,fontWeight:'700',marginBottom:8}}>‹ Home</Text></TouchableOpacity>}
  <Text style={{fontSize:28,fontWeight:'800',color:theme.deep}}>{title}</Text>
  {!!sub&&<Text style={{color:theme.muted,marginVertical:6}}>{sub}</Text>}{children}</ScrollView>};
export const Card=({children,style}:any)=>{const {theme}=useApp();return <View style={[{backgroundColor:theme.card,borderColor:theme.border,borderWidth:1,borderRadius:18,padding:16,marginVertical:8},style]}>{children}</View>};
export const H=({children}:any)=>{const {theme}=useApp();return <Text style={{fontSize:18,fontWeight:'800',color:theme.deep,marginTop:14,marginBottom:6}}>{children}</Text>};
export const P=({children,style}:any)=>{const {theme}=useApp();return <Text style={[{color:theme.text,lineHeight:21},style]}>{children}</Text>};
export const Muted=({children}:any)=>{const {theme}=useApp();return <Text style={{color:theme.muted,fontSize:12,marginTop:4}}>{children}</Text>};
export const Ar=({children,size=26}:any)=>{const {theme}=useApp();return <Text style={{color:theme.text,fontSize:size,lineHeight:size*1.9,textAlign:'right',writingDirection:'rtl'}}>{children}</Text>};
export const Btn=({label,onPress,ghost}:any)=>{const {theme}=useApp();return <TouchableOpacity onPress={onPress} style={{backgroundColor:ghost?'transparent':theme.primary,borderColor:theme.primary,borderWidth:1,borderRadius:999,paddingVertical:10,paddingHorizontal:16,margin:4,alignItems:'center'}}><Text style={{color:ghost?theme.primary:theme.onPrimary,fontWeight:'700'}}>{label}</Text></TouchableOpacity>};
export const Row=({children}:any)=><View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center'}}>{children}</View>;
export const Tile=({icon,label,route,params}:any)=>{const {theme,go}=useApp();return <TouchableOpacity onPress={()=>go(route,params)} style={{width:'31%',backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:16,padding:12,margin:'1%',alignItems:'center'}}><Text style={{fontSize:24}}>{icon}</Text><Text style={{color:theme.text,fontSize:12,textAlign:'center',marginTop:6,fontWeight:'600'}}>{label}</Text></TouchableOpacity>};
export const Badge=({label}:any)=>{const {theme}=useApp();return <View style={{backgroundColor:theme.accent,borderRadius:999,paddingHorizontal:8,paddingVertical:2,alignSelf:'flex-start'}}><Text style={{fontSize:10,fontWeight:'800',color:'#1E2A24'}}>{label}</Text></View>};
