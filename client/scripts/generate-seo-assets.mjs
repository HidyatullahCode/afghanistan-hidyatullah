import {mkdir,readFile,writeFile} from "node:fs/promises";
import {resolve} from "node:path";

const root=process.cwd();
const publicDir=resolve(root,"public");
const source=await readFile(resolve(root,"src/data.js"),"utf8");
const configuredUrl=process.env.SITE_URL||process.env.VITE_SITE_URL;
const productionUrl=process.env.VERCEL_PROJECT_PRODUCTION_URL;
const raw=configuredUrl||(productionUrl?"https://"+productionUrl:"https://afghanistan-hidyatullah.vercel.app");
const siteUrl=new URL(raw).origin.replace(/\/$/,"");
const nl=String.fromCharCode(10);
const languages=["en","ps","fa","ru","de","nl","ar","fr","zh","ur"];
const fixed=["/","/tours","/destinations","/guides","/tourism","/afghanistan-travel-guide","/historical-places","/gallery","/blog","/team","/faq","/about","/contact","/book","/terms","/privacy","/sitemap"];
const extract=(name,field)=>{
 const start=source.indexOf("export const "+name);
 if(start<0)return[];
 const end=source.indexOf("];",start);
 const block=source.slice(start,end<0?undefined:end);
 const pattern=field+"\\s*:\\s*(?:\\x22|\\x27)([^\\x22\\x27]+)(?:\\x22|\\x27)";
 return [...block.matchAll(new RegExp(pattern,"g"))].map(match=>match[1]);
};
const routes=[...new Set([...fixed,...extract("tours","id").map(id=>"/tours/"+id),...extract("destinations","slug").map(slug=>"/destinations/"+slug)])];
const localizedPath=(language,path)=>language==="en"?(path==="/"?"/":path):"/"+language+(path==="/"?"/":path);
const escapeXml=value=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
await mkdir(publicDir,{recursive:true});
await writeFile(resolve(publicDir,"robots.txt"),["User-agent: *","Allow: /","Disallow: /admin","Disallow: /api/","Sitemap: "+siteUrl+"/sitemap.xml"].join(nl)+nl);
const entries=[];
for(const route of routes){
 for(const language of languages){
  const path=localizedPath(language,route);
  const alternates=languages.map(code=>'    <xhtml:link rel="alternate" hreflang="'+({en:"en",ps:"ps-AF",fa:"fa-AF",ru:"ru",de:"de",nl:"nl",ar:"ar",fr:"fr",zh:"zh-CN",ur:"ur-PK"})[code]+'" href="'+escapeXml(siteUrl+localizedPath(code,route))+'"/>');
  alternates.push('    <xhtml:link rel="alternate" hreflang="x-default" href="'+escapeXml(siteUrl+localizedPath("en",route))+'"/>');
  entries.push("  <url>"+nl+"    <loc>"+escapeXml(siteUrl+path)+"</loc>"+nl+alternates.join(nl)+nl+"  </url>");
 }
}
const xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',...entries,"</urlset>"].join(nl)+nl;
await writeFile(resolve(publicDir,"sitemap.xml"),xml);
console.log("Generated sitemap.xml with "+entries.length+" localized public URLs across "+languages.length+" languages for "+siteUrl);
