function uuidv4() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
    (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
  );
}

function getActivePlugin(){
    var xhr = new XMLHttpRequest();
    xhr.open("GET", chrome.runtime.getURL("/pageScripts/plugins"), false); // has to be synchronous
    try{
        xhr.send(null);
        return JSON.parse(xhr.responseText);
    }catch(err){}
}

let getDomainName = function(url, subdomain) {
    subdomain = subdomain || false;
    url = url.replace(/(https?:\/\/)?(www.)?/i, '');
    if(!subdomain) {
        url = url.split(".");
        url = url.slice(url.length - 2).join(".");
    }
    if(url.indexOf("/") !== -1) return url.split("/")[0];
    return url;
}

function whitelisted(initiator){
    if(initiator && "whitelist" in activePluginFilters && "domains" in activePluginFilters["whitelist"]){
        for(let wdomain of activePluginFilters["whitelist"]["domains"]){
            if(initiator != wdomain) continue;
            return true;
        }
    }
    return false;
}

function createScriptFromUrl(url, attrs){
    var script = document.createElement("script");
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, false); // has to be synchronous
    xhr.setRequestHeader("Cache-Control", "no-cache");
    xhr.send(null);
    var js = document.createTextNode(xhr.responseText);
    script.appendChild(js);
    script.id = UXID; // Pass our UXID as the script's `id` attribute, so it can self-extract it
    attrs = attrs || {};
    for(const attr in attrs){
        script.setAttribute(attr, attrs[attr]); // Pass any custom attributes to script
    }
    return script;
}

function createScriptFromSource(source){
    var script = document.createElement("script");
    var js = document.createTextNode(source);
    script.appendChild(js);
    script.id = UXID; // Pass our UXID as the script's `id` attribute, so it can self-extract it
    return script;
}

function fetchSelfCSP(){
    var xhr = new XMLHttpRequest();
    try{
        xhr.open("GET", chrome.runtime.getURL("/pageScripts/CSP"), false);
        xhr.send(null);
        if(xhr.responseText != "nocsp") return JSON.parse(xhr.responseText);
    }catch(err){}
}


if(window.self === window.top) var UXID = uuidv4().replaceAll("-", "_"); // If this is the top-level frame, generate new UXID
else{
    try{
        var UXID = window.top.UXID; // Try to get UXID from top-level frame, in case it's same-origin
    }catch(err){
        var UXID = uuidv4().replaceAll("-", "_"); // For cross-origin frames, generate new UXID
    }
}

console.warn('[StyxJS] %c ' + window.location + ' ', 'background: #99ccff; color: #bada55');
console.warn("[StyxJS] UXID: " + UXID);

var activePluginConfig = getActivePlugin();
var activePlugin = (activePluginConfig) ? activePluginConfig["plugin"] : "";
var activePluginFilters = (activePluginConfig) ? activePluginConfig["filters"] : {};
var activePluginRewrites = (activePluginConfig) ? activePluginConfig["rewrites"] : {
    "global_entry" : "",
    "global_exit" : "",
    "func_entry" : "",
    "func_exit" : ""
};

let topLevelLocation = (window !== window.top) ? document.location.ancestorOrigins[0] : document.location.host;
topLevelLocation = getDomainName(topLevelLocation);
if(whitelisted(topLevelLocation)) throw(`Whitelisted: ${topLevelLocation}`); // Whitelisted domain; don't inject anything

let cacheLimitReached = false;
chrome.storage.local.getBytesInUse(null, function(bytesInUse){
    if(bytesInUse >= 5368709120) cacheLimitReached = true; // 5GB limit
});

let cache = {};
chrome.storage.local.get(topLevelLocation, function(items){
    if(items && items[topLevelLocation]){
        cache = items[topLevelLocation];
        let cacheEvent = new CustomEvent("loadcache_" + UXID, {detail: {cache}});
        document.dispatchEvent(cacheEvent);
        cache = JSON.parse(cache);
    } else console.warn(`[StyxJS] No cache for ${topLevelLocation}`);
});


document.addEventListener("cache_" + UXID, function(e){
    if(!cacheLimitReached && !(e.detail.hash in cache)){
        cache[e.detail.hash] = {source: e.detail.source, marker: e.detail.marker, funcs: e.detail.funcs};
        chrome.storage.local.set({[topLevelLocation] : JSON.stringify(cache)}, (result) => {
            if(chrome.runtime.lastError) console.warn(`[StyxJS] Error caching script: ${chrome.runtime.lastError}`);
        });
    }
})

let cspinfo = fetchSelfCSP();

/** Inject page scripts (helper libs, extension logic, overrides). We need to add them as inline scripts, since adding a `src` attribute makes Chrome execute them async,
 * and there might be a chance original page scripts are executed before us.  **/

/* Main Styx logic */
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/styx.js"),
	{"u_global_entry" : activePluginRewrites["global_entry"], "u_global_exit" : activePluginRewrites["global_exit"],
	    "u_func_entry" : activePluginRewrites["func_entry"], "u_func_exit" : activePluginRewrites["func_exit"],
        "filters" : JSON.stringify(activePluginFilters), "activePlugin" : activePlugin,
        "cspinfo" : JSON.stringify((cspinfo) ? cspinfo : {})}));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/originals.js")));

/** Inject libraries **/
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/lib/acorn.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/lib/estraverse.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/lib/astring.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/lib/forge.min.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/lib/multiDomainFirstParties.js")));

/**  **/
/** Inject our page scripts + overrides for DOM-modifying/Script-introducing interfaces after helper libs **/
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/element.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/node.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/document.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLScriptElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/range.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLIFrameElement.js")));

document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLAnchorElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLAreaElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLFormElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/HTMLButtonElement.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/attr.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/text.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/characterData.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/MutationObserver.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/EventTarget.js")));
document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL("/pageScripts/overrides/window.js")));


if(activePluginConfig){ // Inject active plugins' custom overrides (if any)
    for(let override of activePluginConfig["pageScripts"]) document.documentElement.append(createScriptFromUrl(chrome.runtime.getURL(`/pageScripts/plugins/${activePluginConfig["plugin"]}/${override}`)));
}