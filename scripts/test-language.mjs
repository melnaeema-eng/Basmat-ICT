import {readdirSync} from "node:fs";
import assert from "node:assert/strict";
import React from "react";
import {renderToString} from "react-dom/server";
import {MemoryRouter} from "react-router-dom";
import {createServer} from "vite";
const vite=await createServer({server:{middlewareMode:true},appType:"custom"});
try {
 const { LanguageProvider, LanguageSwitch, translateText }=await vite.ssrLoadModule("/src/contexts/LanguageContext.jsx");
 const { CustomerAuthProvider }=await vite.ssrLoadModule("/src/contexts/CustomerAuthContext.jsx");
 const { AdminAuthProvider }=await vite.ssrLoadModule("/src/contexts/AdminAuthContext.jsx");
 assert.equal(translateText("الرئيسية","en"),"Home");
 assert.equal(translateText("الرئيسية","ar"),"الرئيسية");
 assert.equal(translateText("unchanged-record","en"),"unchanged-record");
 const routes=[
 ["Home/Home","بنية رقمية أقوى","Stronger digital infrastructure"],
 ["Contact/Contact","تواصل معنا","Contact us"],
 ["Portal/PortalLogin","بوابة العملاء","Customer portal"],
 ["PortalAuth/PortalRegister","إنشاء حساب عميل","Create a customer account"],
 ["Admin/AdminLogin","دخول لوحة الإدارة","Administrator sign-in"],
 ["Quote/Quote","اطلب عرض سعر","Request a quote"],
 ["Consultation/Consultation","احجز استشارة مجانية","Book a free consultation"],
 ];
 for(const [file,ar,en] of routes){
   const {default:Component}=await vite.ssrLoadModule("/src/pages/"+file+".jsx");
   for(const [language,expected] of [["ar",ar],["en",en]]){
     globalThis.localStorage={getItem:()=>language,setItem:()=>{},removeItem:()=>{}};
     const html=renderToString(React.createElement(MemoryRouter,null,React.createElement(LanguageProvider,null,React.createElement(AdminAuthProvider,null,React.createElement(CustomerAuthProvider,null,React.createElement(Component),React.createElement(LanguageSwitch))))));
     assert(html.includes(expected),file+" "+language+" expected "+expected);
     assert(html.includes('aria-pressed="true"'));
     console.log("PASS",file,language);
   }
 }
 for(const folder of ["Admin","Portal"]){
   for(const file of readdirSync("src/pages/"+folder).filter(s=>s.endsWith(".jsx"))){
     if(routes.some(r=>r[0]===folder+"/"+file.slice(0,-4))) continue;
     const {default:Component}=await vite.ssrLoadModule("/src/pages/"+folder+"/"+file);
     if(typeof Component!=="function") continue;
     for(const language of ["ar","en"]){
       globalThis.localStorage={getItem:()=>language,setItem:()=>{},removeItem:()=>{}};
       const html=renderToString(React.createElement(MemoryRouter,null,React.createElement(LanguageProvider,null,React.createElement(AdminAuthProvider,null,React.createElement(CustomerAuthProvider,null,React.createElement(Component))))));
       assert(typeof html==="string",folder+"/"+file+" "+language);
     }
     console.log("PASS initial render",folder+"/"+file);
   }
 }
}finally{await vite.close();}
