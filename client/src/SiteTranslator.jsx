import {useEffect} from "react";

const translationCache = new Map();
const textRecords = new WeakMap();
const attributeRecords = new WeakMap();
const pendingText = new WeakSet();
const pendingAttributes = new WeakMap();
const TARGETS = ["placeholder","aria-label","title","alt"];
const SKIP = "script,style,noscript,svg,.brand,.language-switcher,.notranslate,[translate='no'],[contenteditable='true']";

function shouldSkip(node){
  const parent=node.parentElement;
  return !parent || Boolean(parent.closest(SKIP));
}

async function translateValue(value, language){
  const key=language+"\u0000"+value;
  if(translationCache.has(key)) return translationCache.get(key);
  const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(language==="zh"?"zh-CN":language)+"&dt=t&q="+encodeURIComponent(value);
  const response=await fetch(url,{headers:{"Accept":"application/json"}});
  if(!response.ok) throw new Error("Translation request failed");
  const result=await response.json();
  const translated=Array.isArray(result?.[0])?result[0].map(part=>part?.[0]||"").join(""):"";
  if(!translated) throw new Error("Empty translation");
  translationCache.set(key,translated);
  return translated;
}

export default function SiteTranslator({lang}){
  useEffect(()=>{
    const root=document.body;
    if(!root) return undefined;
    let active=true;
    let scheduled=false;
    const pendingText=new WeakSet();
    const pendingAttributes=new WeakMap();
    const requestQueue=[];
    let runningRequests=0;
    const queueTranslation=(value)=>new Promise((resolve,reject)=>{
      requestQueue.push({value,resolve,reject});
      pumpQueue();
    });
    const pumpQueue=()=>{
      while(active && runningRequests<5 && requestQueue.length){
        const task=requestQueue.shift();
        runningRequests++;
        translateValue(task.value,lang).then(task.resolve,task.reject).finally(()=>{
          runningRequests--;
          pumpQueue();
        });
      }
    };
    const pendingText=new WeakSet();
    const pendingAttributes=new WeakMap();
    const requestQueue=[];
    let runningRequests=0;
    const queueTranslation=(value)=>new Promise((resolve,reject)=>{
      requestQueue.push({value,resolve,reject});
      pumpQueue();
    });
    const pumpQueue=()=>{
      while(active && runningRequests<5 && requestQueue.length){
        const task=requestQueue.shift();
        runningRequests++;
        translateValue(task.value,lang).then(task.resolve,task.reject).finally(()=>{
          runningRequests--;
          pumpQueue();
        });
      }
    };

    const translateTextNode=(node)=>{
      if(!node.isConnected || shouldSkip(node)) return;
      const current=node.nodeValue;
      if(!current || !current.trim() || current.length>1800) return;
      let record=textRecords.get(node);
      if(record && current===record.translated){
        if(record.lang===lang) return;
        node.nodeValue=record.original;
      }else if(record && current!==record.translated){
        record.original=current;
        record.translated=null;
        record.failedLang=null;
      }else if(!record){
        record={original:current,translated:null,lang:null,failedLang:null};
        textRecords.set(node,record);
      }
      if(lang==="en"){
        if(record.translated) node.nodeValue=record.original;
        record.translated=null;
        record.lang="en";
        record.failedLang=null;
        return;
      }
      if(record.lang===lang || record.failedLang===lang || pendingText.has(node)) return;
      const original=record.original;
      pendingText.add(node);
      queueTranslation(original).then(translated=>{
        if(!active || !node.isConnected || node.nodeValue!==original) return;
        record.translated=translated;
        record.lang=lang;
        node.nodeValue=translated;
      }).catch(()=>{
        record.failedLang=lang;
      }).finally(()=>pendingText.delete(node));
    };

    const translateAttribute=(element,name)=>{
      if(!element.isConnected || element.closest(SKIP)) return;
      const current=element.getAttribute(name);
      if(!current || !current.trim() || current.length>700) return;
      let records=attributeRecords.get(element);
      if(!records){records=new Map();attributeRecords.set(element,records);}
      let record=records.get(name);
      if(record && current===record.translated){
        if(record.lang===lang) return;
        element.setAttribute(name,record.original);
      }else if(record && current!==record.translated){
        record.original=current;record.translated=null;record.failedLang=null;
      }else if(!record){
        record={original:current,translated:null,lang:null,failedLang:null};
        records.set(name,record);
      }
      if(lang==="en"){
        if(record.translated) element.setAttribute(name,record.original);
        record.translated=null;record.lang="en";record.failedLang=null;
        return;
      }
      let pending=pendingAttributes.get(element);
      if(!pending){pending=new Set();pendingAttributes.set(element,pending);}
      if(record.lang===lang || record.failedLang===lang || pending.has(name)) return;
      pending.add(name);
      const original=record.original;
      queueTranslation(original).then(translated=>{
        if(!active || !element.isConnected || element.getAttribute(name)!==original) return;
        record.translated=translated;record.lang=lang;element.setAttribute(name,translated);
      }).catch(()=>{record.failedLang=lang;}).finally(()=>pending.delete(name));
    };

    const scan=()=>{
      scheduled=false;
      if(!active) return;
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode())) translateTextNode(node);
      root.querySelectorAll("*").forEach(element=>{
        TARGETS.forEach(name=>translateAttribute(element,name));
      });
    };
    const scheduleScan=()=>{
      if(scheduled) return;
      scheduled=true;
      queueMicrotask(scan);
    };
    scan();
    const observer=new MutationObserver(scheduleScan);
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TARGETS});
    return ()=>{
      active=false;
      observer.disconnect();
    };
  },[lang]);
  return null;
}
