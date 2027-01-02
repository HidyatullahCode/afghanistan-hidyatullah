import {useEffect} from "react";
import {useLocation} from "react-router-dom";
import {tours,destinations} from "./data.js";
import {SEO_COPY,SEO_LANGUAGES} from "./localized-seo.js";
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
 en:["Afghanistan Tours | Explore Afghanistan","Discover Afghanistan's destinations, cultural heritage, landscapes and carefully planned travel experiences. Explore places and send a travel enquiry."],
 ps:["د افغانستان سفرونه | افغانستان وپېژنئ","د افغانستان د لیدو ځایونو، کلتوري میراث، طبیعي منظرو او سفرونو په اړه معلومات ترلاسه کړئ."],
 fa:["تورهای افغانستان | راهنمای سفر و مقصدها","مقصدهای گردشگری، میراث فرهنگی و مناظر افغانستان را بشناسید و برای برنامه‌ریزی سفر درخواست بفرستید."]
};
const LOCALES={en:"en",ps:"ps-AF",fa:"fa-AF",ru:"ru",de:"de",nl:"nl",ar:"ar",fr:"fr",zh:"zh-CN",ur:"ur-PK"};
const SUPPORTED=Object.keys(LOCALES);
const ORIGIN=(import.meta.env.VITE_SITE_URL||"https://afghanistan-hidyatullah.vercel.app").replace(/\/+$/,"");
const ORGANIZATION_ID=ORIGIN+"/#organization";
const WEBSITE_ID=ORIGIN+"/#website";
const FALLBACK_IMAGE="https://upload.wikimedia.org/wikipedia/commons/e/ee/Band_Amir.jpg";
const DETAIL_TERMS={
 en:{tour:"Afghanistan Tour",destination:"in Afghanistan | Destination Guide",tourDescription:"Review this Afghanistan tour idea, itinerary details and current arrangements before making an enquiry.",destinationDescription:"Explore this Afghanistan destination guide and review local heritage and travel information."},
 ps:{tour:"د افغانستان سفر",destination:"په افغانستان کې | د سیمې لارښود",tourDescription:"د افغانستان د دې سفر د نمونې، مهالوېش او اوسنیو ترتیباتو په اړه معلومات وګورئ.",destinationDescription:"د افغانستان د دې سیمې د میراث او سفر معلومات ولولئ."},
 fa:{tour:"تور افغانستان",destination:"در افغانستان | راهنمای مقصد",tourDescription:"اطلاعات این برنامه نمونه، جزئیات مسیر و شرایط فعلی سفر را بررسی کنید.",destinationDescription:"راهنمای مقصد و اطلاعات میراث و سفر این منطقه را بخوانید."},
 ru:{tour:"Тур по Афганистану",destination:"в Афганистане | Путеводитель",tourDescription:"Изучите пример маршрута, детали программы и актуальные условия поездки.",destinationDescription:"Читайте путеводитель по этому региону, его наследию и туристической информации."},
 de:{tour:"Afghanistan-Rundreise",destination:"in Afghanistan | Reiseführer",tourDescription:"Informieren Sie sich über diese Beispielreise, den Reiseverlauf und aktuelle Bedingungen.",destinationDescription:"Lesen Sie den Reiseführer zu dieser Region, ihrem Kulturerbe und Reiseinformationen."},
 nl:{tour:"Rondreis Afghanistan",destination:"in Afghanistan | Bestemmingsgids",tourDescription:"Bekijk deze voorbeeldreis, de routegegevens en de actuele reisvoorwaarden.",destinationDescription:"Lees de gids over deze bestemming, het erfgoed en de reisinformatie."},
 ar:{tour:"جولة في أفغانستان",destination:"في أفغانستان | دليل الوجهة",tourDescription:"اطّلع على فكرة الجولة ومسارها والتفاصيل والترتيبات الحالية قبل إرسال الاستفسار.",destinationDescription:"اقرأ دليل هذه الوجهة ومعلومات التراث والسفر المحلية."},
 fr:{tour:"Circuit en Afghanistan",destination:"en Afghanistan | Guide de destination",tourDescription:"Consultez cet exemple de circuit, son itinéraire et les conditions actuelles avant toute demande.",destinationDescription:"Lisez le guide de cette destination, son patrimoine et les informations de voyage."},
 zh:{tour:"阿富汗旅游线路",destination:"阿富汗目的地指南",tourDescription:"查看这条参考线路、行程详情和当前安排，再提交咨询。",destinationDescription:"阅读该目的地的介绍、文化遗产和旅行信息。"},
 ur:{tour:"افغانستان کا ٹور",destination:"افغانستان میں | منزل کی رہنمائی",tourDescription:"اس نمونہ ٹور، سفر کے منصوبے اور موجودہ انتظامات کی معلومات دیکھیں۔",destinationDescription:"اس منزل، مقامی ورثے اور سفری معلومات کے بارے میں پڑھیں。"}
};
const KNOWN_STATIC_ROUTES=new Set(["/","/tours","/destinations","/guides","/tourism","/afghanistan-travel-guide","/historical-places","/gallery","/blog","/team","/faq","/about","/contact","/book","/terms","/privacy","/sitemap"]);
function normalizedPath(pathname){
 let decoded=pathname;
 try{decoded=decodeURIComponent(pathname)}catch{}
 const clean=decoded.replace(/\/{2,}/g,"/").replace(/\/+$/,"");
 return clean||"/";
}
function cleanDescription(value){
 const text=String(value||"").replace(/\s+/g," ").trim();
 if(text.length<=160)return text;
 const shortened=text.slice(0,157);
 const boundary=shortened.lastIndexOf(" ");
 return (boundary>115?shortened.slice(0,boundary):shortened).replace(/[.,;:!?-]+$/,"")+"…";
}
function setMeta(key,value,property=false){
 const selector=property?'meta[property="'+key+'"]':'meta[name="'+key+'"]';
 let node=document.head.querySelector(selector);
 if(!node){node=document.createElement("meta");node.setAttribute(property?"property":"name",key);document.head.appendChild(node);}
 node.setAttribute("content",String(value??""));
}
function setLink(rel,href){
 let node=document.head.querySelector('link[rel="'+rel+'"]');
 if(!node){node=document.createElement("link");node.rel=rel;document.head.appendChild(node);}
 node.href=href;
}
function setStructuredData(data){
 let script=document.getElementById("site-structured-data");
 if(!script){script=document.createElement("script");script.id="site-structured-data";script.type="application/ld+json";document.head.appendChild(script);}
 script.textContent=JSON.stringify(data).replace(/</g,"\\u003c");
}
export default function SEO({lang="en"}){
 const {pathname}=useLocation();
 useEffect(()=>{
  const language=SUPPORTED.includes(lang)?lang:"en";
  const locale=LOCALES[language];
  const rawPath=normalizedPath(pathname);
  const rawSegments=rawPath.split("/").filter(Boolean);
  const path=SEO_LANGUAGES.includes(rawSegments[0])?normalizedPath("/"+rawSegments.slice(1).join("/")):rawPath;
  const segments=path.split("/").filter(Boolean);
  const localizedUrl=(code,route)=>ORIGIN+(code==="en"?(route==="/"?"/":route):"/"+code+(route==="/"?"/":route));
  const tour=segments[0]==="tours"&&segments[1]?tours.find(item=>item.id===segments[1]):null;
  const place=segments[0]==="destinations"&&segments[1]?destinations.find(item=>item.slug===segments[1]):null;
  const isAdmin=path==="/admin";
  const isDetail=(segments[0]==="tours"&&segments.length===2&&Boolean(tour))||(segments[0]==="destinations"&&segments.length===2&&Boolean(place));
  const isKnown=KNOWN_STATIC_ROUTES.has(path)||isDetail;
  let [title,description]=SEO_COPY[language]?.[path]||SEO_COPY.en[path]||(copy[language]||copy.en)[path]||(defaults[language]||defaults.en);
  if(segments[0]==="tours"&&segments.length===2){
   title=tour?(tour.title?.[language]||tour.title?.en)+" | "+DETAIL_TERMS[language].tour:"Afghanistan Tour Not Found";
   description=tour?DETAIL_TERMS[language].tourDescription:SEO_COPY[language]["/tours"][1];
  }else if(segments[0]==="destinations"&&segments.length===2){
   title=place?place.name+" | "+DETAIL_TERMS[language].destination:"Afghanistan Destination Not Found";
   description=place?(place.description?.[language]||DETAIL_TERMS[language].destinationDescription):SEO_COPY[language]["/destinations"][1];
  }
  description=cleanDescription(description);
  const canonical=localizedUrl(language,path);
  const shareImage=tour?.image||place?.image||FALLBACK_IMAGE;
  const imageAlt=tour?(tour.title?.[language]||tour.title?.en):place?place.name+" in Afghanistan":"Afghanistan landscapes, cultural heritage and travel destinations";
  document.title=title;
  document.documentElement.lang=locale;
  document.documentElement.dir=["ps","fa","ar","ur"].includes(language)?"rtl":"ltr";
  setMeta("description",description);
  setMeta("robots",isAdmin||!isKnown?"noindex,nofollow":"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  setMeta("googlebot",isAdmin||!isKnown?"noindex,nofollow":"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  setMeta("author","Afghanistan Tours");
  setMeta("application-name","Afghanistan Tours");
  setMeta("theme-color","#0b211b");
  const verification=import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
  if(verification)setMeta("google-site-verification",verification);
  setMeta("og:type",tour||place?"article":"website",true);
  setMeta("og:site_name","Afghanistan Tours",true);
  setMeta("og:title",title,true);
  setMeta("og:description",description,true);
  setMeta("og:url",canonical,true);
  setMeta("og:image",shareImage,true);
  setMeta("og:image:secure_url",shareImage,true);
  setMeta("og:image:alt",imageAlt,true);
  setMeta("og:image:type","image/jpeg",true);
  setMeta("og:locale",({en:"en_US",ps:"ps_AF",fa:"fa_AF",ru:"ru_RU",de:"de_DE",nl:"nl_NL",ar:"ar",fr:"fr_FR",zh:"zh_CN",ur:"ur_PK"})[language]||"en_US",true);
  setMeta("twitter:card","summary_large_image");
  setMeta("twitter:title",title);
  setMeta("twitter:description",description);
  setMeta("twitter:image",shareImage);
  setMeta("twitter:image:alt",imageAlt);
  setLink("canonical",canonical);
  document.head.querySelectorAll("link[data-site-hreflang]").forEach(node=>node.remove());
  SEO_LANGUAGES.forEach(code=>{const link=document.createElement("link");link.rel="alternate";link.hreflang=({en:"en",ps:"ps-AF",fa:"fa-AF",ru:"ru",de:"de",nl:"nl",ar:"ar",fr:"fr",zh:"zh-CN",ur:"ur-PK"})[code];link.href=localizedUrl(code,path);link.setAttribute("data-site-hreflang","true");document.head.appendChild(link);});
  const defaultAlternate=document.createElement("link");defaultAlternate.rel="alternate";defaultAlternate.hreflang="x-default";defaultAlternate.href=localizedUrl("en",path);defaultAlternate.setAttribute("data-site-hreflang","true");document.head.appendChild(defaultAlternate);

  const graph={"@context":"https://schema.org","@graph":[
   {"@type":"Organization","@id":ORGANIZATION_ID,"name":"Afghanistan Tours","url":ORIGIN,"description":"Afghanistan destination information, travel guides and tour enquiry support.","areaServed":{"@type":"Country","name":"Afghanistan"},"knowsAbout":["Afghanistan travel information","Afghanistan destinations","Afghan cultural heritage","Bamiyan","Band-e-Amir","Kabul","Herat","Afghanistan tour planning"],"image":shareImage,"email":"hidyatullah602@gmail.com","telephone":"+93770808269","address":{"@type":"PostalAddress","streetAddress":"Shahr-e-Naw, Ansari Square","addressLocality":"Kabul","addressCountry":"AF"},"contactPoint":{"@type":"ContactPoint","contactType":"customer enquiries","email":"hidyatullah602@gmail.com","telephone":"+93770808269","availableLanguage":["English","Pashto","Dari","Russian","German","Dutch","Arabic","French","Chinese","Urdu"]}},
   {"@type":"WebSite","@id":WEBSITE_ID,"url":ORIGIN,"name":"Afghanistan Tours","inLanguage":SUPPORTED.map(code=>LOCALES[code]),"publisher":{"@id":ORGANIZATION_ID}},
   {"@type":"WebPage","@id":canonical+"#webpage","url":canonical,"name":title,"description":description,"isPartOf":{"@id":WEBSITE_ID},"inLanguage":locale,"primaryImageOfPage":{"@type":"ImageObject","url":shareImage,"caption":imageAlt}}
  ]};
  if(path==="/afghanistan-travel-guide"){
   graph["@graph"].push({"@type":"Article","@id":canonical+"#article","headline":title,"description":description,"mainEntityOfPage":{"@id":canonical+"#webpage"},"image":shareImage,"author":{"@id":ORGANIZATION_ID},"publisher":{"@id":ORGANIZATION_ID},"inLanguage":locale});
  }
  if(place){
   graph["@graph"].push({"@type":"TouristDestination","@id":canonical+"#destination","name":place.name,"description":place.description?.[language]||place.description?.en,"url":canonical,"image":place.image,"touristType":["Cultural tourism","Heritage tourism","Nature tourism"],"containedInPlace":{"@type":"Country","name":"Afghanistan"}});
  }
  if(tour){
   graph["@graph"].push({"@type":"TouristTrip","@id":canonical+"#trip","name":tour.title?.[language]||tour.title?.en,"description":tour.description?.[language]||tour.description?.en,"url":canonical,"image":tour.image,"touristType":["Cultural tourism","Heritage tourism"],"provider":{"@id":ORGANIZATION_ID}});
  }
  if(path==="/destinations"||path==="/tours"){
   const collection=path==="/destinations"?destinations:tours;
   graph["@graph"].push({"@type":"ItemList","@id":canonical+"#list","name":path==="/destinations"?"Afghanistan travel destinations":"Afghanistan tour ideas","numberOfItems":collection.length,"itemListOrder":"https://schema.org/ItemListOrderAscending","itemListElement":collection.map((item,index)=>({"@type":"ListItem","position":index+1,"name":path==="/destinations"?item.name:(item.title?.[language]||item.title?.en),"url":localizedUrl(language,path==="/destinations"?"/destinations/"+item.slug:"/tours/"+item.id)}))});
  }
  if(path!=="/"){
   const crumbs=[{"@type":"ListItem","position":1,"name":"Home","item":localizedUrl(language,"/")}];
   if(segments.length===2){
    const parent=segments[0]==="tours"?"Tours":"Destinations";
    crumbs.push({"@type":"ListItem","position":2,"name":parent,"item":localizedUrl(language,"/"+segments[0])});
    crumbs.push({"@type":"ListItem","position":3,"name":tour?(tour.title?.[language]||tour.title?.en):place?.name||title,"item":canonical});
   }else{
    crumbs.push({"@type":"ListItem","position":2,"name":title,"item":canonical});
   }
   graph["@graph"].push({"@type":"BreadcrumbList","itemListElement":crumbs});
  }
  setStructuredData(graph);
 },[pathname,lang]);
 return null;
}
