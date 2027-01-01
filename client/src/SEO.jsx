import {useEffect} from "react";
import {useLocation} from "react-router-dom";
import {destinations,tours} from "./data";

const pages={
 "/":["Afghanistan Tours | Explore Afghanistan with Local Travel Experiences","Discover Afghanistan tours, destination guides and cultural travel experiences. Explore Kabul, Bamiyan, Band-e-Amir and more. Enquire about a carefully planned trip."],
 "/tours":["Afghanistan Tour Packages | Private & Group Tours","Explore sample Afghanistan tour packages, private journeys and small-group itineraries. Compare destinations and send an enquiry about dates, availability and pricing."],
 "/destinations":["Places to Visit in Afghanistan | Destination Guides","Explore Afghanistan destination guides, from Kabul and Herat to Bamiyan, Band-e-Amir, Panjshir and Mazar-i-Sharif."],
 "/about":["About Afghanistan Tours | Discover Afghanistan Responsibly","Learn about Afghanistan Tours, destination guides and the enquiry process for exploring Afghanistan's heritage and landscapes."],
 "/guides":["Local Tour Guides in Afghanistan | Travel Planning","Learn what to ask when arranging a local tour guide in Afghanistan, including language, experience, itinerary, costs and availability."],
 "/tourism":["Afghanistan Tourism | Culture, Heritage & Landscapes","Discover Afghanistan's cultural heritage, historic cities, mountain landscapes and travel experiences."],
 "/historical-places":["Historical Places in Afghanistan | Heritage Guide","Learn about Afghanistan's historic cities, monuments and cultural heritage, including Herat, Bamiyan, Balkh and Ghazni."],
 "/gallery":["Afghanistan Travel Gallery | Landscapes & Heritage","View photographs of Afghanistan's landscapes, historic places, lakes, valleys and cultural heritage."],
 "/blog":["Afghanistan Travel Blog | Guides & Travel Ideas","Read travel information, cultural insights and practical ideas for learning about Afghanistan."],
 "/team":["Our Team | Afghanistan Tours","Learn how to contact the Afghanistan Tours team and what information to confirm about travel coordinators and local guides."],
 "/faq":["Afghanistan Travel FAQs | Tours, Visas & Planning","Read answers to common questions about Afghanistan travel planning, tour enquiries, documentation, payments and local arrangements."],
 "/contact":["Contact Afghanistan Tours | Plan Your Trip","Contact Afghanistan Tours about destinations, tour enquiries, preferred dates, group size and travel arrangements."],
 "/book":["Enquire About an Afghanistan Tour | Booking Request","Send an enquiry about an Afghanistan tour. Share your preferred dates, group size and interests so details can be confirmed."]
};
function meta(name,content,property=false){
 const selector=property?'meta[property="'+name+'"]':'meta[name="'+name+'"]';
 let el=document.head.querySelector(selector);
 if(!el){el=document.createElement("meta");el.setAttribute(property?"property":"name",name);document.head.appendChild(el);}
 el.setAttribute("content",content);
}
function canonical(href){
 let el=document.head.querySelector('link[rel="canonical"]');
 if(!el){el=document.createElement("link");el.rel="canonical";document.head.appendChild(el);}
 el.href=href;
}
export default function SEO(){
 const {pathname}=useLocation();
 useEffect(()=>{
  const path=decodeURI(pathname).replace(/\/+$/,"")||"/";
  const parts=path.split("/");
  let title,description;
  if(parts[1]==="tours"&&parts[2]){
   const tour=tours.find(x=>x.id===parts[2]);
   title=tour?tour.title.en+" | Afghanistan Tour Package":"Afghanistan Tour Details";
   description=tour?tour.description.en+" View tour information and enquire about dates and arrangements.":"Explore Afghanistan tour options and send an enquiry.";
  }else if(parts[1]==="destinations"&&parts[2]){
   const place=destinations.find(x=>x.slug===parts[2]);
   title=place?place.name+" Afghanistan | Destination Guide":"Afghanistan Destination Guide";
   description=place?place.description.en+" Learn about this destination and check current travel arrangements.":"Explore destination guides for Afghanistan.";
  }else{
   [title,description]=pages[path]||["Afghanistan Tours | Explore Afghanistan","Explore Afghanistan destinations, travel guides and tour enquiry information."];
  }
  const origin=window.location.origin;
  const url=origin+path;
  document.title=title;
  meta("description",description);
  meta("robots",path==="/admin"?"noindex,nofollow":"index,follow,max-image-preview:large");
  meta("googlebot",path==="/admin"?"noindex,nofollow":"index,follow,max-image-preview:large");
  meta("author","Afghanistan Tours");
  meta("og:type","website",true);meta("og:site_name","Afghanistan Tours",true);
  meta("og:title",title,true);meta("og:description",description,true);meta("og:url",url,true);
  meta("og:image","https://upload.wikimedia.org/wikipedia/commons/e/ee/Band_Amir.jpg",true);
  meta("twitter:card","summary_large_image");meta("twitter:title",title);
  meta("twitter:description",description);meta("twitter:image","https://upload.wikimedia.org/wikipedia/commons/e/ee/Band_Amir.jpg");
  canonical(url);
  const graph={"@context":"https://schema.org","@graph":[
   {"@type":"TravelAgency","@id":origin+"/#organization","name":"Afghanistan Tours","url":origin,"description":"Travel information, destination guides and tour enquiry services for exploring Afghanistan.","email":"hidyatullah602@gmail.com","telephone":"+93770808269","address":{"@type":"PostalAddress","streetAddress":"Shahr-e-Naw, Ansari Square","addressLocality":"Kabul","addressCountry":"AF"}},
   {"@type":"WebSite","@id":origin+"/#website","url":origin,"name":"Afghanistan Tours","inLanguage":["en","ps","fa"],"publisher":{"@id":origin+"/#organization"}},
   {"@type":"WebPage","@id":url+"#webpage","url":url,"name":title,"description":description,"isPartOf":{"@id":origin+"/#website"},"inLanguage":"en"}
  ]};
  let script=document.getElementById("site-structured-data");
  if(!script){script=document.createElement("script");script.id="site-structured-data";script.type="application/ld+json";document.head.appendChild(script);}
  script.textContent=JSON.stringify(graph);
 },[pathname]);
 return null;
}
