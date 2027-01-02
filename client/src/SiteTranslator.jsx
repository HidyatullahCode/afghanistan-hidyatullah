import {useEffect} from "react";

const translationCache=new Map();
const textRecords=new WeakMap();
const attributeRecords=new WeakMap();
const TARGETS=["placeholder","aria-label","title","alt"];
const SKIP="script,style,noscript,svg,textarea,code,pre,.brand,.language-option-label,.language-current-value,.admin,.dashboard,.notranslate,[translate='no'],[data-no-translate],[contenteditable='true']";
const TARGET_LANGUAGE={zh:"zh-CN"};
const MAX_TEXT_LENGTH=1800;
const MAX_ATTRIBUTE_LENGTH=700;

function targetLanguage(language){return TARGET_LANGUAGE[language]||language;}
function shouldSkip(node){
  const parent=node.parentElement;
  return !parent||Boolean(parent.closest(SKIP));
}
function splitWhitespace(value){
  const match=value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return {leading:match?.[1]||"",body:match?.[2]||"",trailing:match?.[3]||""};
}
function isTranslatable(value){
  return Boolean(value&&value.trim()&&value.length<=MAX_TEXT_LENGTH&&!/^[\s\d.,:;!?%$€£¥+\-_/()#@&*]+$/.test(value));
}
async function requestTranslation(value,language,signal){
  const key=language+"\u0000"+value;
  if(translationCache.has(key))return translationCache.get(key);
  const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(targetLanguage(language))+"&dt=t&q="+encodeURIComponent(value);
  let lastError;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(url,{signal,headers:{"Accept":"application/json"}});
      if(!response.ok)throw new Error("Translation service returned "+response.status);
      const result=await response.json();
      const translated=Array.isArray(result?.[0])?result[0].map(part=>part?.[0]||"").join(""):"";
      if(!translated.trim())throw new Error("Translation service returned empty text");
      translationCache.set(key,translated);
      return translated;
    }catch(error){
      lastError=error;
      if(signal?.aborted)throw error;
      if(attempt<2)await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
  }
  throw lastError||new Error("Translation failed");
}

export default function SiteTranslator({lang}){
  useEffect(()=>{
    // English is the source language: avoid walking the entire DOM or starting observers.
    if(lang==="en")return undefined;
    const root=document.body;
    if(!root)return undefined;
    let active=true;
    const queue=[];
    const pendingText=new WeakSet();
    const pendingAttributes=new WeakMap();
    const controllers=new Set();
    let running=0;

    const pump=()=>{
      while(active&&running<4&&queue.length){
        const task=queue.shift();
        const controller=new AbortController();
        controllers.add(controller);
        running++;
        requestTranslation(task.value,lang,controller.signal)
          .then(task.resolve,task.reject)
          .finally(()=>{
            controllers.delete(controller);
            running--;
            pump();
          });
      }
    };
    const enqueue=value=>new Promise((resolve,reject)=>{
      queue.push({value,resolve,reject});
      pump();
    });

    const translateText=node=>{
      if(!active||!node.isConnected||shouldSkip(node))return;
      const current=node.nodeValue;
      if(!isTranslatable(current))return;
      let record=textRecords.get(node);
      if(record&&current===record.translated){
        if(record.lang===lang)return;
        node.nodeValue=record.original;
      }else if(record&&current!==record.translated){
        record.original=current;
        record.translated=null;
        record.lang=null;
        record.failedLang=null;
      }else if(!record){
        record={original:current,translated:null,lang:null,failedLang:null};
        textRecords.set(node,record);
      }

      if(lang==="en"){
        node.nodeValue=record.original;
        record.translated=null;
        record.lang="en";
        record.failedLang=null;
        return;
      }
      if(record.lang===lang||record.failedLang===lang||pendingText.has(node))return;
      const original=record.original;
      const parts=splitWhitespace(original);
      if(!parts.body)return;
      pendingText.add(node);
      enqueue(parts.body).then(translated=>{
        if(!active||!node.isConnected||node.nodeValue!==original)return;
        record.translated=parts.leading+translated+parts.trailing;
        record.lang=lang;
        node.nodeValue=record.translated;
      }).catch(()=>{
        if(active)record.failedLang=lang;
      }).finally(()=>pendingText.delete(node));
    };

    const translateAttribute=(element,name)=>{
      if(!active||!element.isConnected||element.closest(SKIP))return;
      const current=element.getAttribute(name);
      if(!isTranslatable(current)||current.length>MAX_ATTRIBUTE_LENGTH)return;
      let records=attributeRecords.get(element);
      if(!records){records=new Map();attributeRecords.set(element,records);}
      let record=records.get(name);
      if(record&&current===record.translated){
        if(record.lang===lang)return;
        element.setAttribute(name,record.original);
      }else if(record&&current!==record.translated){
        record.original=current;
        record.translated=null;
        record.lang=null;
        record.failedLang=null;
      }else if(!record){
        record={original:current,translated:null,lang:null,failedLang:null};
        records.set(name,record);
      }

      if(lang==="en"){
        element.setAttribute(name,record.original);
        record.translated=null;
        record.lang="en";
        record.failedLang=null;
        return;
      }
      let pending=pendingAttributes.get(element);
      if(!pending){pending=new Set();pendingAttributes.set(element,pending);}
      if(record.lang===lang||record.failedLang===lang||pending.has(name))return;
      pending.add(name);
      enqueue(record.original).then(translated=>{
        if(!active||!element.isConnected||element.getAttribute(name)!==record.original)return;
        record.translated=translated;
        record.lang=lang;
        element.setAttribute(name,translated);
      }).catch(()=>{
        if(active)record.failedLang=lang;
      }).finally(()=>pending.delete(name));
    };

    const scanElement=element=>{
      if(!element||element.nodeType!==Node.ELEMENT_NODE||element.closest(SKIP))return;
      TARGETS.forEach(name=>translateAttribute(element,name));
      const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode()))translateText(node);
    };
    const scanInitial=()=>{
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode()))translateText(node);
      root.querySelectorAll("*").forEach(element=>{
        if(!element.closest(SKIP))TARGETS.forEach(name=>translateAttribute(element,name));
      });
    };

    const metadataRecords=new Map();
    const translateMetadata=(selector,attribute="content")=>{
      const element=document.head.querySelector(selector);
      if(!element)return;
      const current=attribute==="textContent"?element.textContent:element.getAttribute(attribute);
      if(!current?.trim())return;
      let record=metadataRecords.get(selector);
      if(record&&current===record.translated){
        if(record.lang===lang)return;
        if(attribute==="textContent")element.textContent=record.original;
        else element.setAttribute(attribute,record.original);
      }else if(record&&current!==record.translated){
        record.original=current;record.translated=null;record.lang=null;
      }else if(!record){record={original:current,translated:null,lang:null};metadataRecords.set(selector,record);}
      if(lang==="en"){
        if(attribute==="textContent")element.textContent=record.original;
        else element.setAttribute(attribute,record.original);
        record.translated=null;record.lang="en";return;
      }
      if(record.lang===lang||record.pending)return;
      record.pending=true;
      enqueue(record.original).then(translated=>{
        if(!active)return;
        const latest=attribute==="textContent"?element.textContent:element.getAttribute(attribute);
        if(latest!==record.original)return;
        record.translated=translated;record.lang=lang;
        if(attribute==="textContent")element.textContent=translated;
        else element.setAttribute(attribute,translated);
      }).catch(()=>{}).finally(()=>{record.pending=false;});
    };

    scanInitial();
    queueMicrotask(()=>{
      if(!active)return;
      translateMetadata("title","textContent");
      ["description","og:title","og:description","twitter:title","twitter:description"].forEach(name=>
        translateMetadata('meta[name="'+name+'"],meta[property="'+name+'"]')
      );
    });

    const observer=new MutationObserver(records=>{
      if(!active)return;
      records.forEach(record=>{
        if(record.type==="characterData")translateText(record.target);
        else if(record.type==="attributes")translateAttribute(record.target,record.attributeName);
        else record.addedNodes.forEach(node=>{
          if(node.nodeType===Node.TEXT_NODE)translateText(node);
          else if(node.nodeType===Node.ELEMENT_NODE)scanElement(node);
        });
      });
    });
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TARGETS});

    return ()=>{
      active=false;
      observer.disconnect();
      controllers.forEach(controller=>controller.abort());
      queue.length=0;
    };
  },[lang]);
  return null;
}
