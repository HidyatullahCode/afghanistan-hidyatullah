import {useEffect} from "react";
import {useLocation} from "react-router-dom";
import {destinations,tours} from "./data";

const copy={
en:{
 "/":["Afghanistan Tours | Discover Afghanistan with Local Travel Guides","Explore Afghanistan tours, destination guides and cultural heritage. Discover Bamiyan, Band-e-Amir, Kabul and Herat, then send a travel enquiry."],
 "/tours":["Afghanistan Tour Packages | Private & Group Tours","Compare Afghanistan tour packages, private tours, group tour ideas, destinations and sample itineraries. Ask about current availability, inclusions and travel arrangements."],
 "/afghanistan-travel-guide":["Afghanistan Travel Guide | Places to Visit, Things to Do & Tours","Explore Afghanistan tourist attractions, things to do, Kabul and Bamiyan travel guides, Band-e-Amir, Afghan culture and food, historic sites, local guides and practical travel information."],
 "/destinations":["Places to Visit in Afghanistan | Travel Destination Guides","Explore Afghanistan destination guides for Bamiyan, Band-e-Amir, Kabul, Herat, Mazar-i-Sharif and more. Learn about heritage, landscapes and local travel planning."],
 "/guides":["Tour Guides in Afghanistan | Guide & Trip Planning","Learn what to confirm when enquiring about a local guide in Afghanistan, including language, experience, itinerary, costs and arrangements."],
 "/tourism":["Afghanistan Tourism | Culture, Landscapes & Heritage","Discover Afghanistan's historic cities, cultural heritage, mountain valleys and natural landscapes. Find destination information and travel planning ideas."],
 "/historical-places":["Historical Places in Afghanistan | Heritage Guide","Explore information about Afghanistan's historic places, architecture and cultural heritage, including Herat, Bamiyan, Balkh and Ghazni."],
 "/gallery":["Afghanistan Travel Photo Gallery | Landscapes & Places","Explore photographs of Afghanistan's mountains, lakes, historic architecture, valleys and cultural places."],
 "/blog":["Afghanistan Travel Blog | Guides, Culture & Ideas","Read destination guides, cultural background and practical information to help you learn about Afghanistan and plan responsibly."],
 "/team":["About Our Team | Afghanistan Tours","Find out how to contact Afghanistan Tours and what to verify about trip coordinators and local guides before confirming arrangements."],
 "/faq":["Afghanistan Travel FAQ | Visas, Tours & Planning","Read travel planning FAQs about visas, local arrangements, tour enquiries, payment confirmation, cultural etiquette and current travel advice."],
 "/about":["About Afghanistan Tours | Our Travel Information Service","Learn about Afghanistan Tours, our destination information, sample itineraries and enquiry process for exploring Afghanistan's heritage and landscapes."],
 "/contact":["Contact Afghanistan Tours | Travel Enquiries","Contact Afghanistan Tours with your preferred destination, travel dates, group size and questions about possible travel arrangements."],
 "/book":["Tour Enquiry | Plan an Afghanistan Tour","Send an enquiry about an Afghanistan tour. Share your preferred itinerary, dates, group size and interests for a follow-up."],
 "/terms":["Terms & Conditions | Afghanistan Tours","Read the terms and conditions for using the Afghanistan Tours website and submitting a travel enquiry."],
 "/privacy":["Privacy Policy | Afghanistan Tours","Learn how information submitted through Afghanistan Tours website forms and enquiries is handled."]
},
ps:{
 "/":["د افغانستان سفرونه | د افغانستان سفر او ځایونه وپېژنئ","د افغانستان سفرونه، تاریخي ځایونه او کلتوري میراث وپېژنئ. بامیان، بند امیر، کابل او هرات وګورئ او د سفر غوښتنه واستوئ."],
 "/tours":["د افغانستان سیاحتي سفرونه | شخصي او ډله‌ییز سفرونه","د افغانستان د سفرونو نمونې، ځایونه او پیل بیې پرتله کړئ. د موجودیت، خدماتو او ترتیباتو په اړه پوښتنه وکړئ."],
 "/afghanistan-travel-guide":["د افغانستان د سفر لارښود | د لیدو ځایونه، کلتور او سفرونه","د افغانستان د لیدو ځایونه، تاریخي میراث، افغاني خواړه، ځايي لارښودان او د سفر د پلان معلومات وپېژنئ."],
 "/destinations":["په افغانستان کې د لیدو ځایونه | د سیمو لارښود","د بامیان، بند امیر، کابل، هرات او نورو سیمو په اړه معلومات، کلتوري میراث او د سفر لارښوونې ولولئ."],
 "/guides":["په افغانستان کې د سفر لارښودان | د سفر پلان","د ځايي لارښود د ژبې، تجربې، مهالوېش، لګښتونو او ترتیباتو په اړه د پوښتنې مهم ټکي زده کړئ."],
 "/tourism":["د افغانستان سیاحت | کلتور، منظرې او میراث","د افغانستان تاریخي ښارونه، کلتوري میراث، غرونه او طبیعي منظرې وپېژنئ."],
 "/historical-places":["د افغانستان تاریخي ځایونه | د میراث لارښود","د افغانستان د تاریخي ځایونو، معمارۍ او کلتوري میراث په اړه معلومات ولولئ."],
 "/gallery":["د افغانستان انځوریزه ګالري | منظرې او تاریخي ځایونه","د افغانستان د غرونو، جهیلونو، تاریخي ودانیو او درو انځورونه وګورئ."],
 "/blog":["د افغانستان د سفر بلاګ | کلتور او لارښوونې","د افغانستان د سیمو لارښودونه، کلتوري معلومات او د سفر عملي لارښوونې ولولئ."],
 "/faq":["د افغانستان سفر پوښتنې | ویزه، سفر او پلان","د ویزې، سفر، ځايي ترتیباتو، تادیاتو او کلتوري دودونو په اړه عامې پوښتنې ولولئ."],
 "/about":["زموږ په اړه | د افغانستان سفرونه","د افغانستان سفرونو، د ځایونو معلوماتو، نمونوي سفرونو او د اړیکې د لارې په اړه ولولئ."],
 "/contact":["اړیکه | د افغانستان د سفر غوښتنې","د خپلې خوښې سیمې، نېټې، د ډلې شمېر او پوښتنې له موږ سره شریکې کړئ."],
 "/book":["د سفر غوښتنه | خپل د افغانستان سفر پلان کړئ","د افغانستان د سفر په اړه غوښتنه واستوئ او د خپلې خوښې نېټې، ډلې شمېر او علاقې شریکې کړئ."]
},
fa:{
 "/":["تورهای افغانستان | کشف افغانستان و مقصدهای دیدنی","تورهای افغانستان، راهنمای مقصدها و میراث فرهنگی را کشف کنید. بامیان، بند امیر، کابل و هرات را بشناسید و درخواست سفر بفرستید."],
 "/tours":["پکیج‌های تور افغانستان | سفرهای خصوصی و گروهی","برنامه‌های نمونه سفر افغانستان، مقصدها و قیمت آغازین را مقایسه کنید و درباره موجودیت و جزئیات سفر بپرسید."],
 "/afghanistan-travel-guide":["راهنمای سفر افغانستان | مکان‌های دیدنی، فرهنگ و تورها","با مکان‌های دیدنی افغانستان، میراث تاریخی، غذاهای افغانی، راهنمایان محلی و اطلاعات برنامه‌ریزی سفر آشنا شوید."],
 "/destinations":["جاهای دیدنی افغانستان | راهنمای مقصدهای سفر","با راهنمای مقصدهای بامیان، بند امیر، کابل، هرات و دیگر مناطق افغانستان آشنا شوید."],
 "/guides":["راهنمایان تور در افغانستان | برنامه‌ریزی سفر","درباره زبان، تجربه، برنامه سفر، هزینه و ترتیبات راهنمای محلی پرسش‌های لازم را بدانید."],
 "/tourism":["گردشگری افغانستان | فرهنگ، طبیعت و میراث","شهرهای تاریخی، میراث فرهنگی، دره‌های کوهستانی و مناظر طبیعی افغانستان را کشف کنید."],
 "/historical-places":["مکان‌های تاریخی افغانستان | راهنمای میراث","درباره مکان‌های تاریخی، معماری و میراث فرهنگی افغانستان اطلاعات بخوانید."],
 "/gallery":["گالری عکس افغانستان | طبیعت و مکان‌های دیدنی","تصاویر کوه‌ها، دریاچه‌ها، معماری تاریخی و دره‌های افغانستان را ببینید."],
 "/blog":["وبلاگ سفر افغانستان | راهنما و فرهنگ","راهنمای مقصدها، اطلاعات فرهنگی و نکته‌های عملی برای آشنایی با افغانستان بخوانید."],
 "/faq":["پرسش‌های سفر افغانستان | ویزا، تور و برنامه‌ریزی","پاسخ پرسش‌های رایج درباره ویزا، ترتیبات محلی، تورها و برنامه‌ریزی سفر را بخوانید."],
 "/about":["درباره تورهای افغانستان | اطلاعات سفر","با اطلاعات مقصدها، برنامه‌های نمونه سفر و روش ارسال درخواست در وب‌سایت تورهای افغانستان آشنا شوید."],
 "/contact":["تماس با ما | درخواست سفر افغانستان","مقصد، تاریخ سفر، تعداد مسافران و پرسش‌های خود را با تورهای افغانستان شریک کنید."],
 "/book":["درخواست تور | برنامه‌ریزی سفر افغانستان","برای تور افغانستان درخواست بفرستید و تاریخ، تعداد مسافران و علاقه‌مندی‌های خود را شریک سازید."]
}};
const defaults={
en:["Afghanistan Tours | Discover Afghanistan","Explore Afghanistan destinations, cultural heritage, sample tours and travel information."],
ps:["د افغانستان سفرونه | افغانستان وپېژنئ","د افغانستان د ځایونو، کلتوري میراث او سفرونو په اړه معلومات ترلاسه کړئ."],
fa:["تورهای افغانستان | کشف افغانستان","درباره مقصدها، میراث فرهنگی و سفرهای افغانستان اطلاعات دریافت کنید."]
};
function setMeta(key,value,property=false){
 const selector=property?'meta[property="'+key+'"]':'meta[name="'+key+'"]';
 let node=document.head.querySelector(selector);
 if(!node){node=document.createElement("meta");node.setAttribute(property?"property":"name",key);document.head.appendChild(node);}
 node.setAttribute("content",value);
}
function setCanonical(url){
 let node=document.head.querySelector('link[rel="canonical"]');
 if(!node){node=document.createElement("link");node.rel="canonical";document.head.appendChild(node);}
 node.href=url;
}
export default function SEO({lang="en"}){
 const {pathname}=useLocation();
 useEffect(()=>{
  const language=copy[lang]?lang:"en";
  const path=decodeURI(pathname).replace(/\/+$/,"")||"/";
  const segments=path.split("/").filter(Boolean);
  const tour=segments[0]==="tours"&&segments[1]?tours.find(item=>item.id===segments[1]):null;
  const place=segments[0]==="destinations"&&segments[1]?destinations.find(item=>item.slug===segments[1]):null;
  let [title,description]=copy[language][path]||defaults[language];
  if(segments[0]==="tours"&&segments[1]){
   title=tour?(tour.title[language]||tour.title.en)+" | "+(language==="ps"?"د افغانستان سفر":language==="fa"?"تور افغانستان":"Afghanistan Tour Package"):(language==="ps"?"د سفر جزییات":language==="fa"?"جزئیات تور":"Afghanistan Tour Details");
   description=tour?(tour.description[language]||tour.description.en)+" "+(language==="ps"?"د سفر د نېټو او ترتیباتو په اړه پوښتنه وکړئ.":language==="fa"?"درباره تاریخ و ترتیبات سفر پرسش کنید.":"Enquire about dates and travel arrangements."):"Explore Afghanistan tour information and send an enquiry.";
  }else if(segments[0]==="destinations"&&segments[1]){
   title=place?(language==="ps"?place.name+" | د افغانستان ځایونه":language==="fa"?place.name+" | مقصد افغانستان":place.name+" Afghanistan | Destination Guide"):"Afghanistan Destination Guide";
   description=place?(place.description[language]||place.description.en):"Explore destination information for Afghanistan.";
  }
  const origin=(import.meta.env.VITE_SITE_URL||"https://afghanistan-hidyatullah.vercel.app").replace(/\/$/,"");
  const url=origin+path;
  const isAdmin=path==="/admin";
  document.title=title;
  document.documentElement.lang=language==="zh"?"zh-CN":language;
  document.documentElement.dir=["ps","fa","ar","ur"].includes(language)?"rtl":"ltr";
  setMeta("description",description);
  setMeta("robots",isAdmin?"noindex,nofollow":"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  setMeta("googlebot",isAdmin?"noindex,nofollow":"index,follow,max-image-preview:large");
  setMeta("author","Afghanistan Tours");
  const verification=import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
  if(verification)setMeta("google-site-verification",verification);
  setMeta("og:type","website",true);setMeta("og:site_name","Afghanistan Tours",true);
  setMeta("og:title",title,true);setMeta("og:description",description,true);setMeta("og:url",url,true);
  const shareImage=tour?.image||place?.image||"https://upload.wikimedia.org/wikipedia/commons/e/ee/Band_Amir.jpg";
  setMeta("og:image",shareImage,true);
  setMeta("og:image:width","1280",true);setMeta("og:image:height","720",true);
  setMeta("twitter:image:alt",tour?(tour.title[language]||tour.title.en):place?place.name+" Afghanistan destination":"Afghanistan landscapes, heritage and travel destinations");
  setMeta("og:image:alt",tour?(tour.title[language]||tour.title.en):place?place.name+" Afghanistan destination":"Afghanistan landscapes and travel destinations",true);
  setMeta("og:locale",({en:"en_US",ps:"ps_AF",fa:"fa_AF",ru:"ru_RU",de:"de_DE",nl:"nl_NL",ar:"ar",fr:"fr_FR",zh:"zh_CN",ur:"ur_PK"})[language]||"en_US",true);
  setMeta("twitter:card","summary_large_image");setMeta("twitter:title",title);
  setMeta("twitter:description",description);setMeta("twitter:image",shareImage);
  setCanonical(url);
  const graph={"@context":"https://schema.org","@graph":[
   {"@type":"TravelAgency","@id":origin+"/#organization","name":"Afghanistan Tours","url":origin,"description":"Travel information, destination guides, sample itineraries and tour enquiry information for Afghanistan.","image":shareImage,"email":"hidyatullah602@gmail.com","telephone":"+93770808269","address":{"@type":"PostalAddress","streetAddress":"Shahr-e-Naw, Ansari Square","addressLocality":"Kabul","addressCountry":"AF"}},
   {"@type":"WebSite","@id":origin+"/#website","url":origin,"name":"Afghanistan Tours","inLanguage":["en","ps","fa","ru","de","nl","ar","fr","zh-CN","ur"],"publisher":{"@id":origin+"/#organization"}},
   {"@type":"WebPage","@id":url+"#webpage","url":url,"name":title,"description":description,"isPartOf":{"@id":origin+"/#website"},"inLanguage":language,"primaryImageOfPage":{"@type":"ImageObject","url":shareImage},"mainEntityOfPage":url}
  ]};
  if(path==="/afghanistan-travel-guide"){
   graph["@graph"].push({"@type":"Article","headline":title,"description":description,"mainEntityOfPage":url,"author":{"@id":origin+"/#organization"},"publisher":{"@id":origin+"/#organization"}});
  }
  if(place){
   graph["@graph"].push({"@type":"TouristDestination","name":place.name,"description":place.description[language]||place.description.en,"url":url,"image":place.image,"touristType":["Cultural tourism","Heritage tourism","Nature tourism"],"containedInPlace":{"@type":"Country","name":"Afghanistan"}});
  }
  if(tour){
   graph["@graph"].push({"@type":"TouristTrip","name":tour.title[language]||tour.title.en,"description":tour.description[language]||tour.description.en,"url":url,"image":tour.image,"touristType":["Cultural tourism","Heritage tourism","Nature tourism"],"itinerary":{"@type":"ItemList","name":"Sample itinerary information","itemListElement":[{"@type":"ListItem","position":1,"name":"Review the proposed itinerary"},{"@type":"ListItem","position":2,"name":"Confirm dates, access and arrangements"},{"@type":"ListItem","position":3,"name":"Request written pricing and inclusions"}]}});
  }
  if(path==="/destinations"||path==="/tours"){
   const collection=path==="/destinations"?destinations:tours;
   const collectionName=path==="/destinations"?"Afghanistan travel destinations":"Afghanistan tour ideas";
   graph["@graph"].push({"@type":"ItemList","name":collectionName,"itemListOrder":"https://schema.org/ItemListOrderAscending","numberOfItems":collection.length,"itemListElement":collection.map((item,index)=>({"@type":"ListItem","position":index+1,"name":path==="/destinations"?item.name:(item.title[language]||item.title.en),"url":origin+(path==="/destinations"?"/destinations/"+item.slug:"/tours/"+item.id)}))});
  }
  if(segments.length>0){
   const section=segments[0];
   const sectionName=section==="tours"?(language==="ps"?"سفرونه":language==="fa"?"تورها":"Tours"):section==="destinations"?(language==="ps"?"ځایونه":language==="fa"?"مقصدها":"Destinations"):title;
   const items=[{"@type":"ListItem","position":1,"name":language==="ps"?"کور":language==="fa"?"خانه":"Home","item":origin+"/"}];
   if(segments.length>1)items.push({"@type":"ListItem","position":2,"name":sectionName,"item":origin+"/"+section});
   items.push({"@type":"ListItem","position":items.length+1,"name":tour?(tour.title[language]||tour.title.en):place?place.name:title,"item":url});
   graph["@graph"].push({"@type":"BreadcrumbList","itemListElement":items});
  }
  let script=document.getElementById("site-structured-data");
  if(!script){script=document.createElement("script");script.id="site-structured-data";script.type="application/ld+json";document.head.appendChild(script);}
  script.textContent=JSON.stringify(graph);
 },[pathname,lang]);
 return null;
}
