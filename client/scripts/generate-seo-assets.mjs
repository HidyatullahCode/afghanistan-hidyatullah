import {mkdir,readFile,writeFile} from "node:fs/promises";
import {resolve} from "node:path";

const root=process.cwd();
const publicDir=resolve(root,"public");
const dataPath=resolve(root,"src/data.js");
const source=await readFile(dataPath,"utf8");
const siteUrlRaw=process.env.SITE_URL||process.env.VITE_SITE_URL||(process.env.VERCEL_URL?"https://"+process.env.VERCEL_URL:process.env.RENDER_EXTERNAL_HOSTNAME?"https://"+process.env.RENDER_EXTERNAL_HOSTNAME:"");
const siteUrl=siteUrlRaw.replace(/\/$/,"");
const fixedRoutes=["/","/tours","/destinations","/guides","/tourism","/historical-places","/gallery","/blog","/team","/faq","/about","/contact","/book","/terms","/privacy"];
const extract=(name,field)=>{const start=source.indexOf("export const "+name);if(start<0)return[];const end=source.indexOf("];",start);const block=source.slice(start,end<0?undefined:end);return [...block.matchAll(new RegExp(field+'\\s*:\\s*["\\']([^"\\']+)["\\']',"g"))].map(m=>m[1]);};
const tourIds=extract("tours","id");
const destinationSlugs=extract("destinations","slug");
const routes=[...new Set([...fixedRoutes,...tourIds.map(id=>"/tours/"+id),...destinationSlugs.map(slug=>"/destinations/"+slug)])];
await mkdir(publicDir,{recursive:true});
await writeFile(resolve(publicDir,"robots.txt"),"User-agent: *\nAllow: /\nDisallow: /admin\n"+(siteUrl?"Sitemap: "+siteUrl+"/sitemap.xml\n":""));
if(siteUrl){
 const today=new Date().toISOString().slice(0,10);
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(path=>'  <url><loc>'+siteUrl+path.replace(/&/g,"&amp;")+'</loc><lastmod>'+today+'</lastmod></url>').join("\n")+'\n</urlset>\n';
 await writeFile(resolve(publicDir,"sitemap.xml"),xml);
 console.log("Generated sitemap.xml with "+routes.length+" public routes for "+siteUrl);
}else{
 console.warn("SITE_URL is not set. Set SITE_URL to the final HTTPS domain to generate an absolute sitemap.");
}
