import {mkdir,readFile,writeFile} from "node:fs/promises";
import {resolve} from "node:path";

const root=process.cwd();
const publicDir=resolve(root,"public");
const source=await readFile(resolve(root,"src/data.js"),"utf8");
const configuredUrl=process.env.SITE_URL||process.env.VITE_SITE_URL;
const vercelProductionUrl=process.env.VERCEL_PROJECT_PRODUCTION_URL;
const vercelDeploymentUrl=process.env.VERCEL_URL;
const renderUrl=process.env.RENDER_EXTERNAL_HOSTNAME;
const raw=configuredUrl||(vercelProductionUrl?"https://"+vercelProductionUrl:vercelDeploymentUrl?"https://"+vercelDeploymentUrl:renderUrl?"https://"+renderUrl:"https://afghanistan-hidyatullah.vercel.app");
const siteUrl=raw.replace(/\/$/,"").replace(/\/$/,"");
const nl=String.fromCharCode(10);

const fixed=["/","/tours","/destinations","/guides","/tourism","/afghanistan-travel-guide","/historical-places","/gallery","/blog","/team","/faq","/about","/contact","/book","/terms","/privacy"];
const extract=(name,field)=>{
 const start=source.indexOf("export const "+name);
 if(start<0)return[];
 const end=source.indexOf("];",start);
 const block=source.slice(start,end<0?undefined:end);
 const pattern=field + "\\s*:\\s*[\"']([^\"']+)[\"']";
 return [...block.matchAll(new RegExp(pattern,"g"))].map(match=>match[1]);
};
const tourIds=extract("tours","id");
const slugs=extract("destinations","slug");
const routes=[...new Set([...fixed,...tourIds.map(id=>"/tours/"+id),...slugs.map(slug=>"/destinations/"+slug)])];

await mkdir(publicDir,{recursive:true});
const robots=["User-agent: *","Allow: /","Disallow: /admin",...(siteUrl?["Sitemap: "+siteUrl+"/sitemap.xml"]:[])].join(nl)+nl;
await writeFile(resolve(publicDir,"robots.txt"),robots);

if(siteUrl){
 const date=new Date().toISOString().slice(0,10);
 const entries=routes.map(path=>"  <url><loc>"+siteUrl+path.replace(/&/g,"&amp;")+"</loc><lastmod>"+date+"</lastmod></url>");
 const xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...entries,"</urlset>"].join(nl)+nl;
 await writeFile(resolve(publicDir,"sitemap.xml"),xml);
 console.log("Generated sitemap.xml with "+routes.length+" public routes for "+siteUrl);
}else{
 console.warn("SEO sitemap not generated: set SITE_URL to the canonical HTTPS production domain in the deployment environment.");
}
