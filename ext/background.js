function getActivePluginConfig(){
	var xhr = new XMLHttpRequest();
	xhr.open("GET", chrome.runtime.getURL(`/pageScripts/plugins/${activePlugin}/config.json`), false); // has to be synchronous
	xhr.send(null)
	activePluginConfig = JSON.parse(xhr.responseText);
}

function whitelisted(initiator){
	if(!activePlugin) return false; // Running on all domains
    if(initiator && "whitelist" in activePluginConfig["filters"] && "domains" in activePluginConfig["filters"]["whitelist"]){
        for(let wdomain of activePluginConfig["filters"]["whitelist"]["domains"]){
            if(initiator != wdomain) continue;
            return true;
        }
    }
    return false;
}

function uuidv4() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
    (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
  );
}

/* Ensure Styx runs before any other extension by disabling and re-enabling them on startup */
chrome.runtime.onStartup.addListener(() => {
	chrome.management.getAll((extensions) => {
		for(let ext of extensions){
			if(ext.id != chrome.runtime.id){
				chrome.management.setEnabled(ext.id, false);
				chrome.management.setEnabled(ext.id, true);
			}
		}
		console.log("Setup extension order");
	});
});

let activePlugin;
let activePluginConfig;
chrome.storage.local.get("activePlugin", function(items){
    if(items && items["activePlugin"]){
        console.log("Active plugin initialized to: " + items["activePlugin"]);
        activePlugin = items["activePlugin"];
        if(activePlugin) getActivePluginConfig();
    }
});

/* Update active plugin from popup */
chrome.storage.onChanged.addListener(function(changes, namespace){
	if(namespace != "local") return;
	for(let [key, { oldValue, newValue }] of Object.entries(changes)){
		if(key === "activePlugin"){
			activePlugin = newValue;
			if(activePlugin) getActivePluginConfig();
			console.log("Active plugin set to:  " + activePlugin);
		}
	}
});


let staticWARs = [chrome.runtime.getURL("/pageScripts/lib/acorn.js"), chrome.runtime.getURL("/pageScripts/lib/estraverse.js"), chrome.runtime.getURL("/pageScripts/lib/astring.js"),
	chrome.runtime.getURL("/pageScripts/lib/forge.min.js"), chrome.runtime.getURL("/pageScripts/lib/multiDomainFirstParties.js"), chrome.runtime.getURL("/pageScripts/styx.js"),
	chrome.runtime.getURL("/pageScripts/originals.js"), chrome.runtime.getURL("/pageScripts/overrides/element.js"), chrome.runtime.getURL("/pageScripts/overrides/node.js"),
	chrome.runtime.getURL("/pageScripts/overrides/document.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLScriptElement.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLElement.js"),
	chrome.runtime.getURL("/pageScripts/overrides/range.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLIFrameElement.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLAnchorElement.js"),
	chrome.runtime.getURL("/pageScripts/overrides/attr.js"), chrome.runtime.getURL("/pageScripts/overrides/text.js"), chrome.runtime.getURL("/pageScripts/overrides/characterData.js"),
	chrome.runtime.getURL("/pageScripts/overrides/MutationObserver.js"), chrome.runtime.getURL("/pageScripts/overrides/EventTarget.js"), chrome.runtime.getURL("/pageScripts/overrides/window.js"),
	chrome.runtime.getURL("/pageScripts/overrides/HTMLAreaElement.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLFormElement.js"), chrome.runtime.getURL("/pageScripts/overrides/HTMLButtonElement.js"),
	chrome.runtime.getURL("/pageScripts/plugins"), chrome.runtime.getURL("/pageScripts/CSP")]

let docWARs = {};
chrome.webRequest.onBeforeRequest.addListener(function(details){
	let url = details.url;
	let tabId = details.tabId;
	let frameId = details.frameId;
	let docId = details.documentId;
	if(!(docId in docWARs)){ // New document
		docWARs[docId] = staticWARs.slice(); // Copy static WARs (requested by all documents)
		if(activePluginConfig){ // Extend with active plugin's page scripts
			for(let pageScript of activePluginConfig["pageScripts"]) docWARs[docId].push(chrome.runtime.getURL(`/pageScripts/plugins/${activePlugin}/${pageScript}`));
			docWARs[docId].push(chrome.runtime.getURL(`/pageScripts/plugins/${activePlugin}/config.json`));
		}
	}

	if(!docWARs[docId].includes(url)){
		console.warn(`Blocked WAR request: ${url}`);
		// return {cancel: true}; // Unexpected WAR URL; cancel
	}
	docWARs[docId].splice(docWARs[docId].indexOf(url), 1); // Remove requested URL from list; every WAR should be accessed only once by each document and only by the content script (document_start)
	
	if(url == chrome.runtime.getURL("/pageScripts/plugins")){
		/* Redirect requets to `/pageScripts/plugins/` to the active plugin's config file (e.g., `/pageScripts/plugins/sugarcoat/config.json`), so the content script can fetch it */
		if(!activePlugin) return {cancel: true};
		return {redirectUrl: chrome.runtime.getURL(`/pageScripts/plugins/${activePlugin}/config.json`)};
	}else if(url == chrome.runtime.getURL("/pageScripts/CSP")){
		/* Redirect requets to `/pageScripts/CSP` to a `data:` URI, containing the captured CSP info for the initiator document */
		if(!(tabId in CSPs) || !(frameId in CSPs[tabId])) return {redirectUrl: "data:text/plain;base64,bm9jc3A="}; // No CSP header was present for this document
		let csps = JSON.stringify(CSPs[tabId][frameId]);
		delete CSPs[tabId][frameId]; // Consumed by content script; remove
		return {redirectUrl: `data:text/plain;base64,${btoa(csps)}`};
	}
	return; // For all other WARs, simply let the request go through
}, {urls: [`${chrome.runtime.getURL("/pageScripts/")}*`]}, ["blocking"]);


let CSPs = {}
function extendCSP(csp, tabId, frameId, customNonce, ttPolicy){
    let scriptHashes = new Set();
    let jsUrlHashes = new Set();
    let unsafeHashes = new Set();
    let requiresTrustedTypes = false;
    let sinksDisabled = false;
    if(!/default-src|script-src|script-src-elem|trusted-types/.test(csp)) return csp; // Does not include any directives that interest us
    
    let script_directive;
    if(/script-src-elem/.test(csp)) script_directive = "script-src-elem";
    else if(/script-src/.test(csp)) script_directive = "script-src";
    else if(/default-src/.test(csp)) script_directive = "default-src";

    let script_src_attr_directive;
    if(/script-src-attr/.test(csp)) script_src_attr_directive = "script-src-attr";
    else if(/script-src/.test(csp)) script_src_attr_directive = "script-src";
    else if(/default-src/.test(csp)) script_src_attr_directive = "default-src";

    let trusted_types_for_directive = "require-trusted-types-for";
    let trusted_types_directive = "trusted-types";

    let directives = csp.split(";").map(s => s.trim());
    let extendedCSP = "";

    for(let d of directives){
        let tokens = d.split(" ");
        let dname = tokens[0].trim();
        let dvalues = (tokens.length > 1) ? tokens.slice(1).map(s => s.trim()) : [];

        if(dname == trusted_types_for_directive) requiresTrustedTypes = true;
        if(dname == trusted_types_directive){
            if(dvalues.length && !dvalues.includes("'none'")){
                if(!dvalues.includes("*")) d += ` ${ttPolicy}`; // Addd our own custom trusted types policy (if not wildcarded already)

                if(dvalues.includes("*") || dvalues.includes("default")) CSPs[tabId][frameId]["defaultTTP"] = "wrap"; // Wrap page's 'default' TT policy
                else CSPs[tabId][frameId]["defaultTTP"] = "skip"; // TT enabled, but no page-provided 'default'; don't do anything
            } else{
            	sinksDisabled = true; // no policies or 'none' defined -- runtime JS execution is disabled
            	CSPs[tabId][frameId]["styxTrustedTypesPolicy"] = null;
            	CSPs[tabId][frameId]["defaultTTP"] = "skip";
            }
        }

        if(dname == script_directive){
            if(/sha(256|384|512)-/.test(d)){ // Check for hashes
                let unsafe_hashes = false;
                for(let val of dvalues){
                    if(/unsafe-hashes/.test(val)){
                        unsafe_hashes = true; // All subsequent, consecutive hashes are for inline event handlers (if script-src-attr is missing) and javascript: URLs
                        continue;
                    }
                    if(unsafe_hashes && !/sha(256|384|512)-/.test(val)) unsafe_hashes = false; // Inline event handlers' hashes stopped; any other hash refers to inline scripts
                    if(unsafe_hashes && /sha(256|384|512)-/.test(val)) jsUrlHashes.add(val.trim().replaceAll("'", "")); // Store all unsafe-hashes; needed for javascript: pseudo-URLs
                    if(!unsafe_hashes && /sha(256|384|512)-/.test(val)) scriptHashes.add(val.trim().replaceAll("'", ""));
                }
            }
            if(scriptHashes.size || /'nonce-'/.test(d)) d += ` 'nonce-${customNonce}'`; // Add our nonce, only if the original CSP defines script hashes
        }

        if(dname == script_src_attr_directive){
            if(/sha(256|384|512)-/.test(d)){ // Check for unsafe hashes for inline event handlers
                let unsafe_hashes = false;
                for(let val of dvalues){
                    if(/unsafe-hashes/.test(val)){
                        unsafe_hashes = true; // All subsequent, consecutive hashes are for inline event handlers
                        continue;
                    }
                    if(unsafe_hashes && !/sha(256|384|512)-/.test(val)) unsafe_hashes = false; // Inline event handlers' hashes stopped; any other hash refers to inline scripts
                    if(unsafe_hashes && /sha(256|384|512)-/.test(val)) unsafeHashes.add(val.trim().replaceAll("'", "")); // Store all unsafe-hashes; needed for javascript: pseudo-URLs
                }
            }
        }
        extendedCSP += `${d}; `;
    }
    console.warn("Extended CSP")

    CSPs[tabId][frameId]["scriptHashes"].push(...scriptHashes);
    CSPs[tabId][frameId]["jsUrlHashes"].push(...jsUrlHashes);
    CSPs[tabId][frameId]["unsafeHashes"].push(...unsafeHashes);
    if(requiresTrustedTypes) CSPs[tabId][frameId]["requiresTrustedTypes"] = requiresTrustedTypes;
    CSPs[tabId][frameId]["sinksDisabled"] = sinksDisabled;
    return extendedCSP;
}

/* Modify CSP headers */
chrome.webRequest.onHeadersReceived.addListener(function(details){
	let initiatorDomain = new URL(details.url).host;
	if(whitelisted(initiatorDomain)) return;
	let customNonce = uuidv4().replaceAll("-", "");
	let ttPolicy = "p"+uuidv4().replaceAll("-", "");
	let handledDefaultTT = false;
	for (var i = 0; i < details.responseHeaders.length; i++){
		
		if(details.responseHeaders[i].name.toLowerCase() == "feature-policy" || details.responseHeaders[i].name.toLowerCase() == "permissions-policy"){
			details.responseHeaders[i].value = details.responseHeaders[i].value.replaceAll("sync-xhr none", "");
			details.responseHeaders[i].value = details.responseHeaders[i].value.replaceAll("sync-xhr=()", "");
			continue;
		}
		if(details.responseHeaders[i].name.toLowerCase() != "content-security-policy") continue;
		if(!(details.tabId in CSPs)) CSPs[details.tabId] = {}
		if(!(details.frameId in CSPs[details.tabId])) CSPs[details.tabId][details.frameId] = {
			"scriptHashes" : [],
			"jsUrlHashes" : [],
			"unsafeHashes" : [],
			"customNonce" : customNonce,
			"requiresTrustedTypes" : false,
			"styxTrustedTypesPolicy" : ttPolicy,
			"sinksDisabled" : false,
			"defaultTTP" : false
		}

		let extendedCSP = extendCSP(details.responseHeaders[i].value, details.tabId, details.frameId, customNonce, ttPolicy); // Gather CSP info and, if needed, extend it
		if(!CSPs[details.tabId][details.frameId]["defaultTTP"]){ // CSP has not set TTs; create our own default policy so we can handle window.location = `javascript: ` injections
			extendedCSP += `; require-trusted-types-for 'script';`;
			extendedCSP += ` trusted-types default * 'allow-duplicates'`;
			CSPs[details.tabId][details.frameId]["defaultTTP"] = "create";
			CSPs[details.tabId][details.frameId]["styxTrustedTypesPolicy"] = null;
		}
		handledDefaultTT = true;
		details.responseHeaders[i].value = extendedCSP;
	}
	if(!handledDefaultTT){ // Page has not set TTs; create our own default policy so we can handle window.location = `javascript: ` injections
		if(!(details.tabId in CSPs)) CSPs[details.tabId] = {};
		CSPs[details.tabId][details.frameId] = {
			"scriptHashes" : [],
			"jsUrlHashes" : [],
			"unsafeHashes" : [],
			"customNonce" : customNonce,
			"sinksDisabled" : false,
			"requiresTrustedTypes" : false,
			"styxTrustedTypesPolicy" : null,
			"defaultTTP": "create"
		}
		details.responseHeaders.push({name: "content-security-policy", value: "require-trusted-types-for 'script'; trusted-types default * 'allow-duplicates'"});
	}
	return {responseHeaders: details.responseHeaders};
}, {urls: ["<all_urls>"], types: ["main_frame", "sub_frame"]}, ["blocking", "responseHeaders", "extraHeaders"]);