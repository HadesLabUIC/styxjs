var xxDEBUG = false; // tmp
{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`

	if(window["restoreAPIs_"+UXID]){ // In case of premature iframes, first restore protected APIs so we can override them
		window["Object"]["defineProperty"] = window["restoreAPIs_"+UXID]["defineProperty"];
		delete window["restoreAPIs_"+UXID]["defineProperty"];
		window["Object"]["getOwnPropertyNames"] = window["restoreAPIs_"+UXID]["getOwnPropertyNames"];
		delete window["restoreAPIs_"+UXID]["getOwnPropertyNames"];
		window["Object"]["keys"] = window["restoreAPIs_"+UXID]["keys"];
		delete window["restoreAPIs_"+UXID]["keys"];
		window["Reflect"]["ownKeys"] = window["restoreAPIs_"+UXID]["ownKeys"];
		delete window["restoreAPIs_"+UXID]["ownKeys"];
		for(let api of Object.keys(window["restoreAPIs_"+UXID])){;
			window[api] = window["restoreAPIs_"+UXID][api];
			delete window["restoreAPIs_"+UXID][api];
		}
		delete window["restoreAPIs_"+UXID];
	}

	let _performance_now = function(){
		return XX.O["Performance.now"].apply(performance);
	}
	let start = performance.now();
	let firstPartyDomain;

	window.addEventListener("load", function(){
		let origin = window.location.protocol + "//" + window.location.host;
        let main_frame = window.top == window.self;
		fillInJIG();
		let page_load = XX.O["Date.now"]() - performance.timing.responseEnd;
		XX.warn("Completed in " + page_load + "ms for " + origin + " " + (main_frame ? "(main_frame)" : "(sub_frame)"));
		if(main_frame) XX.JIG["load"] = page_load;
	});

	document.addEventListener("loadcache_"+UXID, function(e){
		Object.defineProperty(window, "cache_"+UXID, {
			value: JSON.parse(e.detail["cache"]),
			writeable: false, enumerable: false
		});
		XX.warn(`Loaded cache (${XX.O["Object.keys"](window["cache_"+UXID]).length})`);
	})

	// If `ott` (one-time-timer) is set to true (default), if `Timer.end` is called more than once it will always return the original duration from its first call,
	// otherwise it will return the current duration
	let Timer = function(ott = true){
		this.ott = ott;
		this.start_time = _performance_now();
		this.end = function(){
			if(!this.ott && this.end_time) this.end_time = _performance_now() - this.start_time; // Update timer if `ott` is set to false
			if(!this.end_time) this.end_time = _performance_now() - this.start_time; // Count duration on first call
			return this.end_time;
		}
	}

	let getDomainName = function(url, subdomain){
	    subdomain = subdomain || false;
	    url = XX.O["String.replace"].apply(url, [/(https?:\/\/)?(www.)?/i, '']);
	    if(!subdomain) {
	    	url = XX.O["String.split"].apply(url, ["."]);
	    	url = XX.O["Array.join"].apply(XX.O["Array.slice"].apply(url, [url.length - 2]), ["."]);
	    }
	    if(XX.O["String.indexOf"].apply(url, ["/"]) !== -1) return XX.O["String.split"].apply(url, ["/"])[0];
	    return url;
	}

	let getAllTopLevelCapturedScripts = function(){
		let scripts = XX.O["Array"]();
		for(let s of XX.O["Document.scripts"].apply(document)){
			let ssrc = XX.O["HTMLScriptElement.src_get"].apply(s);
			if(!ssrc) continue;
			if(XX.O["RegExp.test"].apply(/^(data|blob):.*/g, [ssrc])){
				if(ssrc in XX.scriptsToPSUIDS) scripts.push(ssrc);
			}else if(is1PUrl(ssrc)){
				if(capture1p && shouldCaptureScriptFilter(ssrc)) scripts.push(ssrc);
			}else{
				if(shouldCaptureScriptFilter(ssrc)) scripts.push(ssrc);
			}
		}
		return scripts;
	}

	let is1PUrl = function(scriptUrl){
		if(!firstPartyDomain) firstPartyDomain = getDomainName(window.location.host || window.parent.location.host);
		scriptUrl = new XX.O["URL"](scriptUrl);
		let scriptHost = getDomainName(scriptUrl.host)
		return firstPartyDomain == scriptHost ||  XX.O["String.endsWith"].apply(scriptHost, ["." + firstPartyDomain]) || XX.O["String.endsWith"].apply(firstPartyDomain, ["." + scriptHost]) || window["multiisMultiDomainFirstParty_"+UXID](firstPartyDomain, scriptHost);
	}

	let fillInJIG = function(){ // Fill in JIG with top level 3P scripts that did not inject any other scripts
		for(let url of getAllTopLevelCapturedScripts()){
			let frame;
			if(window.top != window.self) frame = window.location.href;
			if(url in XX.scriptsToSUIDS){
				if(frame) XX.JIG["allScripts"][XX.scriptsToSUIDS[url]]["frame"] = frame;
				continue; // Already accounted for
			}
			let suid = uuidv4(true);
			XX.scriptsToSUIDS[url] = suid;
			XX.SUIDS[suid] = url;
			XX.JIG["allScripts"][suid] = {"via" : url, "suid" : suid, "psuid" : null, "includes" : []}
			if(frame) XX.JIG["allScripts"][suid]["frame"] = frame;
			XX.JIG["includes"].push(XX.JIG["allScripts"][suid])
			XX.warn(`Top-level 3P script: ${url} (${suid})`);
		}
	}

	let activePlugin = document.currentScript.getAttribute("activePlugin");
	let activePluginFilters = JSON.parse(document.currentScript.getAttribute("filters"));
	let activePluginFiltersRegexes = [];
	let capture1p = false; // Also capture 1P scripts if active plugin says so, e.g., for same-site hosted 3P scripts/libs
	if(activePluginFilters && "capture" in activePluginFilters && "1p" in activePluginFilters["capture"] && activePluginFilters["capture"]["1p"]) capture1p = true;

	if("capture" in activePluginFilters && "scripts" in activePluginFilters["capture"]){
		for(let rule of activePluginFilters["capture"]["scripts"]) activePluginFiltersRegexes.push(new RegExp(rule)); // Pre-compile filter regexes
	}
		
	let scriptsToSUIDS = {}
	let SUIDS = {}

	let inclusionMethodStack = Array();

	let defaultMods = {
		"global_entry" : "gidx[SUID] = xx[UXID].push('[SCRIPT_URL]', '[SUID]', '[PSUID]');[PLUGINN_ENTRY]",
		"global_exit" : "[PLUGINN_EXIT]xx[UXID].pop(gidx[SUID]);",
		"func_entry" : "let fidx[UXID] = xx[UXID].push('[SCRIPT_URL]', '[SUID]', '[PSUID]', '[FUNC_NAME]');",
		"func_exit" : "xx[UXID].pop(fidx[UXID]);"
	}

	let pluginRewrites = {
		"global_entry" : document.currentScript.getAttribute("u_global_entry"),
		"global_exit" : document.currentScript.getAttribute("u_global_exit"),
		"func_entry" : document.currentScript.getAttribute("u_func_entry"),
		"func_exit" : document.currentScript.getAttribute("u_func_exit")
	}

	let CSPinfo = JSON.parse(document.currentScript.getAttribute("cspinfo"));

	let hash = function(input, algo, hex = false){
		let md;
		if(algo == "sha256") md = window["forge_"+UXID].md.sha256.create();
		else if(algo == "sha384") md = window["forge_"+UXID].md.sha384.create();
		else if(algo == "sha512") md = window["forge_"+UXID].md.sha512.create();
		md.update(input);
		return (hex) ? md.digest().toHex() : md.digest().data;
	}

	let CSPcheck = function(source, type = "scriptHashes"){
		if(!XX.hasCSP) return false;
		source = (!XX.isTrustedType(source)) ? source : XX.trustedTypeToString(source); // Make sure we also capture TrustedTypes
		if(!XX.CSP[type].length){
			XX.warn(`No CSP hashes set for: ${type}`);
			return false; // No relevant CSP directives were set
		}
		for(let algo of ["sha256", "sha384", "sha512"]){
			let hash = `${algo}-${XX.O["btoa"].apply(window, [XX.HASH(source, `${algo}`)])}`;
			if(XX.O["String.includes"].apply(XX.CSP[type], [hash])){
				// XX.warn("[!] CSP CHECK PASSED: " + source);
				return true; // JS matches CSP hash: allowed
			}
		}
		XX.warn("[!] CSP CHECK FAILED: " + source);
		return false; // Does not match, but not necessarily blocked, e.g., if the 3P script that injects the new script adds a valid `nonce`
	}

	let removeNonce = function(node){ // Given a node, check if it includes our custom nonce and remove it
		if(!(node instanceof HTMLScriptElement)) return;
		if(XX.O["Element.getAttribute"].apply(node, ["nonce"]) == XX.CSP["customNonce"]) XX.O["Element.removeAttribute"].apply(node, ["nonce"]); // Remove our nonce, if added previously
	}

	let addCSPListeners = function(listeners, doc){
		doc = (doc) ? doc : document; // either in document or a document fragment or specific element that has not been attached yet
		for(let xxId of XX.O["Object.keys"](listeners)){ // Get all CSP-checked (and valid) listeners and add them with `addEventListener` on the appropriate nodes
			let node;
			if(doc instanceof Document || doc instanceof DocumentFragment) node = XX.O["Document.querySelector"].apply(doc, [`*[xxid='${xxId}']`]); // fetch node with temp id
			else node = XX.O["Element.querySelector"].apply(doc, [`*[xxid='${xxId}']`]); // fetch node with temp id

			if(!node) continue;
			XX.O["Element.removeAttribute"].apply(node, ["xxid"]); // Remove temp xxid attribute
			for(let listener of XX.O["Object.keys"](listeners[xxId])){
				if(listener != "loadIframe") XX.O["addEventListener"].apply(node, [listener, XX.O["Function.constructor"](listeners[xxId][listener])]);
				else addCSPListeners(listeners[xxId][listener], XX.O["iframe.contentDocument_get"].apply(node));
			} 
		}
	}

	let TTP;
	if(typeof trustedTypes !== "undefined"){
		let ttpName = CSPinfo["styxTrustedTypesPolicy"];
		if(ttpName != null){
			TTP = trustedTypes.createPolicy(ttpName, { // Create no-op trusted-type policy
				createHTML: (s) => { return s; },
				createScript: (s) => { return s; },
				createScriptURL: (s) => { return s; }
			})
		}
	}else{ // transparent, dummy TTP for non-supporting browsers
		TTP = {
			createHTML: (s) => { return s; },
			createScript: (s) => { return s; },
			createScriptURL: (s) => { return s; }
		}
	}

	/**
	 * Special handling for the one API we can't override/freeze/delete: window.location = 'javascript: ...'
	 * When assigning a `javascript:` pseudo-URL to window.location, our default TT policy (see background.js) will be called right before assigning the value.
	 * But, here's the catch: Chrome calls the policy **twice**:
	 * 	1) The first time in the injecting script (where we know whether it's a 1P or 3P script, as it has not exited yet) -> this does not lead to execution, it's essentially a no-op
	 *  2) Right **after** the injecting script has exited (where we don't know whether it's a 1P or 3P script, since neither our 3P stack, nor Error().stack contain any relevant info)
	 *  As such, we capture the 1st call and associate the passed string with the injecting 3P script (or no-op if it's a 1P script) and later, when the policy is called again,
	 * we use that info to properly rewrite, capture and attribute the injected `javascript:` pseudo-URL.
	**/
	if(CSPinfo["defaultTTP"] == "create"){
		console.warn("[StyxJS] Creating new default TTP");
		trustedTypes.createPolicy("default", {
			createScript: (script, type, sink) => {
				if(XX.isModified(script)) return script;
				if(XX.I3PC()) XX.locationScripts[script] = XX.CSSUID(); // Get currently executing 3P script on 1st TTP call
				else{
					if(script in XX.locationScripts){ // If we've seen this before (but now does not appear to be a 3P based on our stack info), it is truly a dynamically injected 3P script
						console.warn("[StyxJS] 3P `javascript:` location: " + script); // tmp debug
						XX.setInclusionMethodCustom("window.location", XX.locationScripts[script]); // Manually set the inclusion method
						return XX.rewrite(script, XX.locationScripts[script]) // Rewrite and return
					}
				}
				return script; // In any other case, return the passed string as-is
			},
			createHTML: (s) => { return s; },
			createScriptURL: (s) => { return s; }
		})
	}else if(CSPinfo["defaultTTP"] == "wrap"){
		if(!CSPinfo["sinksDisabled"]){
			console.warn("[StyxJS] Will wrap existing default TTP");
			let _tts = trustedTypes;
			let _ttCreatePolicy = trustedTypes.createPolicy;
			trustedTypes.createPolicy = function(policyName, opts){
				if(policyName != "default" || !opts.createScript) return _ttCreatePolicy.apply(_tts, [policyName, opts]); // We only care about the 'default' TT policy and *only* if it defines a `createScript` member
				let _createScript = opts.createScript;
				opts.createScript = function(){
					let script = arguments[0];
					if(XX.isModified(script)) return _createScript(...arguments);
					if(XX.I3PC()) XX.locationScripts[script] = XX.CSSUID(); // Get currently executing 3P script on 1st TTP call
					else{
						if(script in XX.locationScripts){ // If we've seen this before (but now does not appeat to be a 3P based on our stack info), it is truly a dynamically injected 3P script
							console.warn("[StyxJS] 3P `javascript:` location: " + script); // tmp debug
							XX.setInclusionMethodCustom("window.location", XX.locationScripts[script]); // Manually set the inclusion method
							arguments[0] = XX.rewrite(script, XX.locationScripts[script]);
						}
					}
					return _createScript(...arguments); // In any other case, return the passed string as-is
				}
				return _ttCreatePolicy.apply(_tts, [policyName, opts]);
			}
		}
	}

	let uxidRe = new RegExp(`^.*${UXID}.*$`, "mg"); // Match any line including UXID
	let clearMods = function(exposingValue){
		if(exposingValue && XX.hasCSP && XX.O["String.includes"].apply(exposingValue, [XX.CSP["customNonce"]])) exposingValue = XX.O["String.replaceAll"].apply(exposingValue, [XX.CSP["customNonce"], ""]); // Remove our custom CSP nonce
		if(!XX.isModified(exposingValue)) return exposingValue; // If no value, or it doesn't include our token, return as-is
		let orig = exposingValue;

		let startRe = new XX.O["RegExp"]("\/\* START ([0-9a-z]{64}) \*", "mg");
		let endRe = new XX.O["RegExp"]("\/\* END [0-9a-z]{64} \*", "mg");

		let matches = XX.O["String.matchAll"].apply(exposingValue, [startRe]);
		for(let match of matches){
			let marker = match[1];
			if(!(marker in XX.rewritesToOriginals)) continue;
			let originalSource = XX.rewritesToOriginals[marker];

			let indexOfStart = XX.O["String.indexOf"].apply(exposingValue, [`/* START ${marker}`])
			let indexOfEnd = XX.O["String.indexOf"].apply(exposingValue, [`/* END ${marker}`])
			exposingValue = exposingValue.substring(0, indexOfStart) + originalSource + exposingValue.substring(indexOfEnd + 74);
		}
		if(XX.isModified(exposingValue)){
			XX.error("EXPOSED");
			XX.warn(exposingValue);
			exposingValue = XX.O["String.replaceAll"].apply(exposingValue, [uxidRe, ""]);
		}
		return exposingValue;
	}

	let clearFuncMods = function(exposingValue){
		if(!XX.isModified(exposingValue)) return exposingValue; // If no value, or it doesn't include our token, return as-is
		let startRe = new XX.O["RegExp"]("\/\* START ([0-9a-z]{64}) \*", "mg");
		let matches = XX.O["String.matchAll"].apply(exposingValue, [startRe]);
		for(let match of matches){
			let marker = match[1];
			if(!(marker in XX.funcToOriginals)) continue;
			return XX.funcToOriginals[marker];
		}
		XX.error("FUNC EXPOSED");
		XX.warn(exposingValue);
		exposingValue = XX.O["String.replaceAll"].apply(exposingValue, [uxidRe, ""]);
		return exposingValue;
	}

	let isModified = function(str){
		if(!str) return false;
		return XX.O["String.includes"].apply(str, [UXID]);
	}

	let uuidv4 = function(clean) {
	  let uuid = ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
	    (c ^ XX.O["Crypto.getRandomValues"].apply(crypto, [new XX.O["Uint8Array"](1)])[0] & 15 >> c / 4).toString(16)
	  );
	  if(clean) uuid = XX.O["String.replaceAll"].apply(uuid, ["-", ""]);
	  return uuid;
	}

	let registerPatch = function(func, original){
		XX.PATCHED[func.toString()] = original.toString(); // Use original `toString`, since this is called before anything else in the page once for each overriden API
	}

	let registerOriginal = function(key, value){ // This is called on document start, before anything else runs in the page
		XX.O[key] = value; // Keep reference to original function/method
		Object.defineProperty(value, "apply", {
			value: Function.prototype.apply, // Ensure that even if `Function.prototype.apply` is overriden later, we will call the original `apply` and cannot be intercepted
			configurable: false // Make sure the property cannot be deleted and reverted back to the overriden, inherited `Function.prototype.apply`
		});
	}

	let registerOverride = function(key, value){
		XX.OR[key] = value;
		Object.defineProperty(value, "apply", {
			value: Function.prototype.apply, // Ensure that even if `Function.prototype.apply` is overriden later, we will call the original `apply` and cannot be intercepted
			configurable: false // Make sure the property cannot be deleted and reverted back to the overriden, inherited `Function.prototype.apply`
		});
	}

	let createEquivalentTextNodes = function(objArray){
		let nodes = XX.O["Array"](...objArray);
		let newNodes = XX.O["Array"]();
		XX.O["Array.forEach"].apply(nodes, [node => {
			if(typeof node !== "string"){
				XX.O["Array.push"].apply(newNodes, [node]);
				return;
			}
			XX.O["Array.push"].apply(newNodes, [XX.O["document.createTextNode"].apply(document, [node])]);
		}])
		return newNodes;
	}

	let prepareDynamicVars = function(input, suid, funcName, pluginEntry = null, pluginExit = null){
		input = XX.O["String.replaceAll"].apply(input, [new XX.O["RegExp"](/\[UXID\]/, 'g'), UXID]);
		input = XX.O["String.replaceAll"].apply(input, [XX.O["RegExp"](/\[SUID\]/, 'g'), suid]);
		if(funcName) input = XX.O["String.replaceAll"].apply(input, [XX.O["RegExp"](/\[FUNC_NAME\]/, 'g'), funcName]);
		input = XX.O["String.replaceAll"].apply(input, [new XX.O["RegExp"](/\[PLUGINN_ENTRY\]/, 'g'), (pluginEntry && pluginEntry != "undefined" && pluginEntry != "null") ? pluginEntry : ""]);
		input = XX.O["String.replaceAll"].apply(input, [new XX.O["RegExp"](/\[PLUGINN_EXIT\]/, 'g'), (pluginExit && pluginExit != "undefined" && pluginExit != "null") ? pluginExit : ""]);
		return input;
	}

	let wrapAwait = function(scriptUrl, awaitNode){
		let originalArg = awaitNode.argument; //  Wrap `await` expressions in our own custom callback, so as to keep track of suspended/paused async functions that utilize them
		awaitNode.argument = {callee: {object: {name: `xx${UXID}`, type: "Identifier"}, property: {name: "xxawait", type: "Identifier"}, type: "MemberExpression",}, arguments: [{value: `fidx${UXID}`, raw : `fidx${UXID}`, type: "Literal"}, originalArg], type: "CallExpression"}
		awaitNode.hasAwait = true;
	}

	let wrapFunction = function(scriptUrl, suid, anonFuncCounter, funcNode, funcMarker){
		if(funcNode.body.type != "BlockStatement"){ // Convert single-statement/expression functions to regular block statement funcs, so as to accommodate our mods
			let originalBody = funcNode.body;
			funcNode.expression = false;
			funcNode.body = {body: [{argument: originalBody, type: "ReturnStatement"}], type: "BlockStatement"}
		}
		let originalBody = funcNode.body;
		let funcName;
		if(funcNode.id) funcName = funcNode.id.name;
		else{
			funcName = `anon_func_${anonFuncCounter}`; // Keep track of anon functions
			anonFuncCounter++;
		}

		let acorn = window["acorn_"+UXID];
		let funcEntryAST = acorn.parse(prepareDynamicVars(defaultMods["func_entry"], suid, funcName, null, null)).body; // Generate our custom code's AST
		let funcExitAST = acorn.parse(prepareDynamicVars(defaultMods["func_exit"], suid, funcName, null, null)).body;

		// Wrap function bodies in a try/finally that calls an IIFE with the original function body (see `ast.js`)
		funcNode.body = { // wrap functions in a try/finally statement; our entry code goes before the `try` and the exit code inside the `finally` clause to ensure execution
			body: [...funcEntryAST, {block: originalBody, handler: null, finalizer: {body: [...funcExitAST], type: "BlockStatement"}, type: "TryStatement", styx: true}], type: "BlockStatement"
		}

		// Add custom plugin code before our entry and after our exit code
		if(pluginRewrites["func_entry"]) XX.O["Array.splice"].apply(funcNode.body.body, [1, 0, ...acorn.parse(prepareDynamicVars(pluginRewrites["func_entry"], suid, funcName, null, null)).body]);
		if(pluginRewrites["func_exit"]) XX.O["Array.unshift"].apply(funcNode.body.body[funcNode.body.body.length-1].finalizer.body, [...acorn.parse(prepareDynamicVars(pluginRewrites["func_exit"], suid, funcName, null, null)).body]);

		XX.O["Array.splice"].apply(funcNode.body.body, [0, 0, {callee: {object:{name: "start", type: "Identifier"},	property: {name: `a${funcMarker}`, type: "Identifier"}, type: "MemberExpression"}, arguments : [], type: "CallExpression"}]);
		XX.O["Array.push"].apply(funcNode.body.body, [{callee: {object:{name: "end", type: "Identifier"},	property: {name: `a${funcMarker}`, type: "Identifier"}, type: "MemberExpression"}, arguments : [], type: "CallExpression"}]);
		return anonFuncCounter;
	}

	let wrapYield = function(yieldNode){
		if(yieldNode.delegate) return;
		let originalArg = yieldNode.argument;
		yieldNode.argument = {
			callee: {
				object: {
					name: `xx${UXID}`,
					type: "Identifier"
				},
				property: {
					name: "xxYield",
					type: "Identifier"
				},
				type: "MemberExpression",
			},
			arguments: [{value: `fidx${UXID}`, raw : `fidx${UXID}`, type: "Literal"}],
			type: "CallExpression"
		}
		if(originalArg) yieldNode.argument.arguments.push(originalArg);
		yieldNode.hasYield = true;
	}

	let rewrite = function(source, psuid){
		if(!source) return source;
		let isTrustedType = XX.isTrustedType(source); // If a TrustedScript is given, make sure to convert it back to its type through our custom trusted type policy after rewriting
		source = (!isTrustedType) ? source : XX.trustedTypeToString(source); // Make sure we also capture TrustedTypes
		let inclusionMethod = XX.getInclusionMethod()["inclusionMethod"]
		
		let hash;
		suid = uuidv4(true);
		psuid = (psuid) ? psuid : XX.CSSUID();
		analysisObject = {
			"via" : inclusionMethod,
			"suid" : suid,
			"psuid" : psuid,
			"includes" : [],
			"cached" : false,
			"ast" : null,
			"original" : source
		}

		try{
			hash = XX.HASH(source, "sha256", true);
			let cached = isCached(hash);
			if(cached && cached.source) {
				let cachedSource = cached.source;
				analysisObject["cached"] = true;
				cachedSource = XX.O["String.replaceAll"].apply(cachedSource, ["[PSUID]", psuid]); // Replace PSUID placeholder with the real value
				cachedSource = XX.O["String.replaceAll"].apply(cachedSource, ["[SUID]", suid]); // Replace SUID placeholder with the real value
				cachedSource = XX.O["String.replaceAll"].apply(cachedSource, ["[UXID]", UXID]); // Replace UXID placeholder with the real value
				cachedSource = XX.O["String.replaceAll"].apply(cachedSource, ["[SCRIPT_URL]", inclusionMethod]); // Replace inclusion method placeholder with the real value
				XX.JIG["allScripts"][suid] = analysisObject;
				XX.JIG["allScripts"][psuid]["includes"].push(XX.JIG["allScripts"][suid])
				XX.rewritesToOriginals[cached.marker] = source; // Retrieve marker for rewrittn-to-original source mapping
				for(let fhash of XX.O["Object.keys"](cached.funcs)) XX.funcToOriginals[fhash] = cached.funcs[fhash] // Retrieve function markers for rewrittn-to-original source mapping
				return (isTrustedType) ? XX.TTP.createScript(cachedSource) : cachedSource; // If the source has been rewritten before and still resides on the cache, return it immediately
			}
		}catch(err){
			throw(err);
			analysisObject["cached"] = false;
			XX.warn(`${err}`);
		}

		analysisObject["ast"] = {};
		let total_timer = new Timer();

		let parse_timer = new Timer();
		let parseOpts = {ecmaVersion: "latest", sourceType: "script", allowReserved: true, allowReturnOutsideFunction: true, allowImportExportEverywhere: true, allowAwaitOutsideFunction: true, allowSuperOutsideMethod: true, checkPrivateFields: false}
		
		let acorn = window["acorn_"+UXID];
		let ast;
		try{
			ast = acorn.parse(source, parseOpts);
		}catch(err){
			try{
				parseOpts.sourceType = "module";
				ast = acorn.parse(source, parseOpts);
			}catch(err){
				XX.error(`Unparsable script: ${inclusionMethod}\n\t${source}`);
				return (isTrustedType) ? XX.TTP.createScript(source) : source;
			}
		}
		analysisObject["ast"]["parse"] = parse_timer.end();

		let traverseTimer = new Timer();
		let anonFuncCounter = 0;
		let funcMarkers = XX.O["Array"]();
		let exitYield = acorn.parse(prepareDynamicVars("xx[UXID].getStack()[fidx[UXID]].suspended = false; xx[UXID].setActiveFrame(fidx[UXID]);")).body;
		let estraverse = window["estraverse_"+UXID];
		estraverse.traverse(ast ,{
			enter: function(node, parent){
				if(node.styx) return;
				let isAwait = node.type == "AwaitExpression";
				let isFunction = XX.O["Array.includes"].apply(["ArrowFunctionExpression", "FunctionDeclaration", "FunctionExpression"], [node.type]);
				let isYieldExpression = node.type == "YieldExpression";
				if(!isAwait && !isFunction && !isYieldExpression) return;
				
				if(isAwait) wrapAwait(inclusionMethod, node);
				else if(isFunction){
					let funcSource = source.slice(node.start, node.end);
					let funcMarker = XX.HASH(uuidv4(), "sha256", true); // Add random marker for rewritten-to-original source mapping. Randomness prevents scripts from adding fake markers
					XX.funcToOriginals[funcMarker] = funcSource;
					XX.O["Array.push"].apply(funcMarkers, [funcMarker]);
					anonFuncCounter = wrapFunction(inclusionMethod, suid, anonFuncCounter, node, funcMarker);
				}
				else if(isYieldExpression) wrapYield(node);
			},
			leave: function(node, parent){
				if(node.hasYield){
					if(parent.type != "BlockStatement"){
						parent.hasYield = true;
						return;
					}else{
						XX.O["Array.splice"].apply(parent.body, [XX.O["Array.indexOf"].apply(parent.body, [node]), 1, {
							block: {
								body: [node],
								type: "BlockStatement"
							},
							handler: null,
							finalizer: {
								body: exitYield,
								type: "BlockStatement"
							},
							type: "TryStatement"
						}]); // Wrap yield's block scope in a try/finally. The finally clause resumes the generator function's stack frame and marks it as active (when the iter.next() method is called)
					}
					return;
				}
			}
		});
		analysisObject["ast"]["traverse"] = traverseTimer.end();

		let codegen_timer = new Timer();
		let astring = window["astring_"+UXID];
		let transformedSource = astring.generate(ast);
		analysisObject["ast"]["codegen"] = codegen_timer.end();

		let generatedCode;
		let pushStatement = prepareDynamicVars(defaultMods["global_entry"], suid, null, prepareDynamicVars(pluginRewrites["global_entry"], suid));
		let popStatement = prepareDynamicVars(defaultMods["global_exit"], suid, null, null, prepareDynamicVars(pluginRewrites["global_exit"], suid));
		generatedCode = `${pushStatement}\ntry{\n${transformedSource}\n} finally{\n${popStatement}\n}`;

		analysisObject["ast"]["total"] = total_timer.end();

		let marker = XX.HASH(uuidv4(), "sha256", true);
		XX.rewritesToOriginals[marker] = source;
		generatedCode = `/* START ${marker} */\n${generatedCode}\n/* END ${marker} */`; // Add start/end marker comments mapped to the original source

		for(let funcMarker of funcMarkers){ // Replace function start/end markers with comment
			generatedCode = XX.O["String.replace"].apply(generatedCode, [`start.a${funcMarker}()`, `/* START ${funcMarker} */`]);
			generatedCode = XX.O["String.replace"].apply(generatedCode, [`end.a${funcMarker}()`, `/* END ${funcMarker} */`]);
		}

		if(hash){
			toCache = XX.O["String.replaceAll"].apply(generatedCode, [UXID, "[UXID]"]); // Replace UXID's value with the placeholder
			toCache = XX.O["String.replaceAll"].apply(toCache, [suid, "[SUID]"]); // Replace SUID's value with the placeholder
			cache(toCache, hash, marker, funcMarkers); //  And cache
		}
		generatedCode = XX.O["String.replaceAll"].apply(generatedCode, ["[PSUID]", psuid]); // Replace PSUID placeholder with the real value
		generatedCode = XX.O["String.replaceAll"].apply(generatedCode, ["[SUID]", suid]); // Replace SUID placeholder with the real value
		generatedCode = XX.O["String.replaceAll"].apply(generatedCode, ["[SCRIPT_URL]", inclusionMethod]); // Replace SUID placeholder with the real value
		XX.JIG["allScripts"][suid] = analysisObject;
		XX.JIG["allScripts"][psuid]["includes"].push(XX.JIG["allScripts"][suid])
		return (isTrustedType) ? XX.TTP.createScript(generatedCode) : generatedCode;
	}

	let isCached = function(hash){
		let key = activePlugin+"_"+hash;
		if(window["cache_"+UXID] && key in window["cache_"+UXID]) return window["cache_"+UXID][key];
	}

	let cache = function(rewrittenSource, hash, marker, funcMarkers){
		let key = activePlugin+"_"+hash;
		let funcs = {};
		for(let fmarker of funcMarkers) funcs[fmarker] = XX.funcToOriginals[fmarker];
		if(window["cache_"+UXID]){
			window["cache_"+UXID][key] = {
				rewritten: rewrittenSource,
				marker: marker,
				funcs: funcs
			};
		}
		let newCacheEntryEvent = new XX.O["CustomEvent"]("cache_" + UXID, {detail: {hash: key, source: rewrittenSource, marker: marker, funcs: funcs}});
		XX.O["dispatchEvent"].apply(document, [newCacheEntryEvent]);
	}

	let loopDom = function(node, op, config = {}){ // Given a starting Node (e.g. document, document.body) loop through *all* of its descendant nodes in DFS and run `op` callback on each one
		let ret;
		if(config.preorder) ret = op(node);
		var nodes = XX.O["Node.childNodes"].apply(node);
		for(var i = 0; i < XX.O["NodeList.length"].apply(nodes); i++){
			if(!nodes[i]) continue;
			loopDom(nodes[i], op, config);
		}
		if(config.postorder) ret = op(node);
		return ret;
	}

	let rewriteMarkup = function(markup, rewriteScripts = false){
		let isTrustedType = XX.isTrustedType(markup); // If a TrustedHTML is given, make sure to convert it back to its type through our custom trusted type policy after rewriting
		if(XX.requiresTrustedTypes && !isTrustedType) markup = XX.TTP.createHTML(markup); // If the document uses trusted types and the given markup is not trustedHTML, use our custom TT policy to prepare it for parsing

		let CSPListeners = {}
		let dom;

		try{
			dom = XX.O["DOMParser.parseFromString"].apply(XX.parser, [markup, "text/html"]); // Parse the markup to get a new document object or use the given document fragment
		}catch(err){
			XX.warn("Invalid markup");
			XX.warn(err);
			return {markup : (isTrustedType) ? markup : (XX.requiresTrustedTypes) ? XX.trustedTypeToString(markup) : markup, CSPListeners: CSPListeners};
		}
		if(XX.O["Document.head"].apply(dom) && XX.O["Node.hasChildNodes"].apply(XX.O["Document.head"].apply(dom))){ // The parser might move stray <script>s in the head
			let i = XX.O["NodeList.length"].apply(XX.O["Node.childNodes"].apply(XX.O["Document.head"].apply(dom)));
			while(i--) XX.O["Element.prepend"].apply(XX.O["Document.body"].apply(dom), [XX.O["Node.childNodes"].apply(XX.O["Document.head"].apply(dom))[i]]); // Move them all in the body
		}
		dom = XX.O["Document.body"].apply(dom);
		loopDom(dom, (node) => {
			let parentNode = XX.O["Node.parentNode"].apply(node);
			if(rewriteScripts && XX.isTextNode(node)){ // Rewrite scripts' text nodes, if instructed (e.g., document.write, but not innerHTML)
				if(parentNode instanceof HTMLScriptElement) XX.OR["CharacterData.data_set"].apply(node, [XX.O["Text.wholeText_get"].apply(node)]); // Call overriden data setter to handle CSP checks and rewriting
				return;
			}

			try{ if(!XX.O["Element.hasAttributes"].apply(node)) return;} // If current does not have any attributes, skip
			catch(err){ return; }

			let xxId = uuidv4();
			let attrs = XX.O["Array"]();
			for(const attr of XX.O["Element.attributes"].apply(node)) attrs.push(attr); // Avoid custom attributes we might add in the next loop
			for(const attr of attrs){
				let attrName = XX.O["String.trim"].apply(XX.O["String.toLowerCase"].apply(XX.O["Attr.name_get"].apply(attr)));
				let attrValue = XX.O["Attr.value_get"].apply(attr);
				let isJSUrl = XX.isJSUrl(attrValue);
				let htmlAnchorJS = (((node instanceof HTMLAnchorElement || node instanceof HTMLAreaElement) && attrName == "href") || (node instanceof HTMLFormElement && attrName == "action") || (node instanceof HTMLButtonElement && attrName == "formaction")) && isJSUrl;

				if(node instanceof HTMLIFrameElement && attrName == "src" && isJSUrl) XX.OR["iframe.src_set"].apply(node, [attrValue]); // handle iframe src internally
				else if(node instanceof HTMLIFrameElement && attrName == "srcdoc"){
					if(!(xxId in CSPListeners)){
						CSPListeners[xxId] = {};
						XX.O["Element.setAttribute"].apply(node, ["xxid", xxId]); // mark element with custom id attribute, so we can handle its listeners after rewriting
					}
					let result = XX.rewriteMarkup(attrValue, true); // rewrite srcdoc markup
					let rewritten = result.markup;
					let srcdocCSPListeners = result.CSPListeners; // fetch listeners
					XX.O["Element.setAttribute"].apply(node, [attrName, rewritten]);
					CSPListeners[xxId]["loadIframe"] = srcdocCSPListeners;
				}else if(node instanceof HTMLScriptElement && attrName == "src") XX.scriptsToPSUIDS[attrValue] = XX.CSSUID();
				else if(XX.O["Array.includes"].apply(XX.EVENTS, [attrName]) || htmlAnchorJS){ // event related attributes, e.g., onclick, oninput etc. and anchors' `href` w/ `javascript:`
					let source = (isJSUrl) ? XX.replaceJSscheme(attrValue) : attrValue;
					let rewritten = XX.rewrite(source);
					if(XX.CSPCHECK(attrValue, (htmlAnchorJS) ? "jsUrlHashes" : "unsafeHashes")){ // Check event handler / javascript: URL against valid CSP (unsafe) hashes
						if(!(xxId in CSPListeners)){
							CSPListeners[xxId] = {};
							XX.O["Element.setAttribute"].apply(node, ["xxid", xxId]); // mark element with custom id attribute, so we can handle its listeners after rewriting
						}
						XX.O["Element.removeAttribute"].apply(node, [attrName]);
						if(node instanceof HTMLFormElement){
							CSPListeners[xxId][(htmlAnchorJS) ? "submit" :  XX.O["String.slice"].apply(attrName, [2])] = rewritten; // Store rewritten event listener to set after rewriting (without the 'on' prefix) -- "submit" for form action
						} else CSPListeners[xxId][(htmlAnchorJS) ? "click" :  XX.O["String.slice"].apply(attrName, [2])] = rewritten; // Store rewritten event listener to set after rewriting (without the 'on' prefix) -- "click" for anchor/area href
					}else XX.O["Element.setAttribute"].apply(node, [attrName, (htmlAnchorJS) ? `javascript: ${rewritten}` : rewritten]); // If no CSP, simply set the attribute
				}
			}
		}, {preorder: true});
		let stringifiedDOM = XX.O["Element.innerHTML_get"].apply(dom);
		return {markup : (isTrustedType && XX.TTP) ? XX.TTP.createHTML(stringifiedDOM) : stringifiedDOM, CSPListeners: CSPListeners}
	}

	/**
	 * `await` expressions are wrapped in a `xxawait` call during the AST rewriting phase, so as to:
	 * 1) Mark the executing frame as suspended (awaits until the promise resolution)
	 * 2) When the original promise is settled, mark the frame as NOT suspended (resumed)
	 * 3) Return original promise result to maintain script functionality :)
	 * **/
	let xxawait = function(fidx, originalPromise){
		XX.getStack()[fidx].suspended = true;
		findActiveStackFrame(fidx);

		return XX.O["Promise.finally"].apply(
			XX.O["Promise.catch"].apply(
				XX.O["Promise.then"].apply(
					XX.O["Promise.any"].apply(Promise, [[originalPromise]]), // Wrap original promise
					[(result) => {return result}] // If resolved, propagate result (.then)
				),
				[(aggregateError) => {throw new Error(aggregateError.errors[0])}] // If rejected propagate error (.catch)
			),
			[() => {
				XX.getStack()[fidx].suspended = false;
				XX.setActiveFrame(fidx); // In any acse, set active frame to this when resuming async execution (.finally)
			}]
		);
	}

	let xxYield = function(fidx, originalYieldValue){
		XX.getStack()[fidx].suspended = true;
		findActiveStackFrame(fidx);
		return originalYieldValue;
	}

	let shouldCaptureScriptFilter = function(url){
		if(!activePluginFiltersRegexes.length) return true; // Plugin does not specify specific 3P scripts or not active plugin currently set; capture all
		for(let rule of activePluginFiltersRegexes){
			if(XX.O["RegExp.test"].apply(rule, [url])) return true;
		}
		return false;
	}

	let filterCheckedScriptUrls = {"capture" : new Set(), "allow" : new Set()};
	let isTopLevel3PCall = function(){
		if(!firstPartyDomain) firstPartyDomain = getDomainName(window.location.host || window.parent.location.host);
		Error.stackTraceLimit = Infinity;
		let stack = new XX.O["error"]().stack;
		let frames = XX.O["String.split"].apply(stack, ["\n"]).slice(1);
		let is1P = false;
		let is3PDataUrl = false;

		let scriptUrl;
		for(let f of frames){
			scriptUrl = null;
			is1P = false;
			let matches = XX.O["String.matchAll"].apply(f, [/(https?:\/\/.*):\d+:\d+/g]);
			for(let match of matches) scriptUrl = match[1];
			if(!scriptUrl || f.includes("blob:")){
				let matches = XX.O["String.matchAll"].apply(f, [/((data|blob):.*):\d+:\d+/g]);
				for(let match of matches){
					scriptUrl = match[1];
					is3PDataUrl = scriptUrl in XX.scriptsToPSUIDS; // If we captured the setter of the `data:` script, it is a 3P call
					if(!is3PDataUrl) scriptUrl = null;
				}
			}
			if(!scriptUrl) continue;

			/* If script URL has already been tested against e.g., plugin filters, return immediately if 3P. If already deemed allowed, go to next frame */
			if(filterCheckedScriptUrls["capture"].has(scriptUrl)) return XX.scriptsToSUIDS[scriptUrl];
			if(filterCheckedScriptUrls["allow"].has(scriptUrl)){
				scriptUrl = null;
				continue;
			}

			if(!is3PDataUrl){
				if(is1PUrl(scriptUrl)){
					is1P = true;
					if(capture1p && shouldCaptureScriptFilter(scriptUrl)) break;
				}else{
					if(shouldCaptureScriptFilter(scriptUrl)) break;
				}
			} else break;
			filterCheckedScriptUrls["allow"].add(scriptUrl);
			scriptUrl = null;
		}
		if(scriptUrl){
			if(!(scriptUrl in XX.scriptsToSUIDS)){
				let suid = uuidv4(true);
				XX.scriptsToSUIDS[scriptUrl] = suid;
				XX.SUIDS[suid] = scriptUrl;
				if(is3PDataUrl) XX.warn(`Top-level \`data:\` script: ${scriptUrl} (${suid} from ${XX.scriptsToPSUIDS[scriptUrl]})`);
				else if(is1P) XX.warn(`Top-level 1P script: ${scriptUrl} (${suid})`);
				else XX.warn(`Top-level 3P script: ${scriptUrl} (${suid})`);

				if(!(suid in XX.JIG["allScripts"])){
					XX.JIG["allScripts"][suid] = {"via" : scriptUrl, "suid" : suid, "psuid" : (scriptUrl in XX.scriptsToPSUIDS) ? XX.scriptsToPSUIDS[scriptUrl] : null, "includes" : []}
					XX.JIG["includes"].push(XX.JIG["allScripts"][suid])
				}
			}
			filterCheckedScriptUrls["capture"].add(scriptUrl);
			return XX.scriptsToSUIDS[scriptUrl];
		}
		return false;
	}

	let is3Pcall = function(){ // If our stack is not empty and includes at least one frame that is not marked as completed or suspended, this is a 3rd party call
		return (XX.getActiveFrame() != null) || isTopLevel3PCall();
	}

	let getCurrentCallSUID = function(){
		if(XX.getActiveFrame() != null) return XX.getStack()[XX.getActiveFrame()].suid;
		else return XX.isTopLevel3PCall();
	}

	let getCurrentCallScriptUrl = function(){
		if(XX.getActiveFrame() != null) return XX.getStack()[XX.getActiveFrame()].via;
		else return XX.SUIDS[isTopLevel3PCall()];
	}

	let findTopLevelParent = function(suid){
		suid = (suid) ? suid : XX.CSSUID();
		if(XX.O["String.startsWith"].apply(XX.JIG["allScripts"][suid].via, ["http"])) return XX.JIG["allScripts"][suid].via;

		let psuid = XX.JIG["allScripts"][suid].psuid;
		if(!psuid){
			XX.error(`Orphaned dynamic script: ${suid}`)
			return suid;
		}
		return findTopLevelParent(psuid);
	}

	let setInclusionMethod = function(newInclusionMethod){
		let currentSUID = getCurrentCallSUID();
		if(!inclusionMethodStack.length || XX.getInclusionMethod()["suid"] != currentSUID) XX.O["Array.push"].apply(inclusionMethodStack, [{"suid" : currentSUID, "inclusionMethod" : newInclusionMethod}]);
	}

	let setInclusionMethodCustom = function(newInclusionMethod, currentSUID){
		if(!inclusionMethodStack.length || XX.getInclusionMethod()["suid"] != currentSUID) XX.O["Array.push"].apply(inclusionMethodStack, [{"suid" : currentSUID, "inclusionMethod" : newInclusionMethod}]);
	}

	let getInclusionMethod = function(){
		return inclusionMethodStack[inclusionMethodStack.length - 1];
	}

	let resetInclusionMethod = function(newInclusionMethod){
		if(XX.getInclusionMethod()["inclusionMethod"] == newInclusionMethod) XX.O["Array.pop"].apply(inclusionMethodStack); // Remove inclusion method from stack
	}

	/** Given an exiting frame's index, follow its caller chain to locate the active frame.
	 * If no active frame is found, it is set to null, i.e., we're out of dynamic 3P execution. This can happen, for example, if two unrelated 3P scripts execute and suspend their operation due to `await` calls or if the 1P calls into a 3P function.
	 * **/
	let findActiveStackFrame = function(i){
		let stack = XX.getStack();

		let curFrame = stack[i];
		while(curFrame.callerIdx != null){
			let callerIdx = curFrame["callerIdx"];
			curFrame = stack[callerIdx];
			if(!curFrame.completed && !curFrame.suspended) return XX.setActiveFrame(callerIdx);
		}
		XX.setActiveFrame(null);
	}

	let isSetup = function(win){
		try{
			return win && win[`xx${UXID}`];
		}catch(err){ return true; }
		return false;
	}

	let init = true;
	let existingSameOriginFrame;
	let isTopLevelDocument = true;
	if(window.top != window.self){ // If either the new frame's (this) parent frame or top level frame are same origin, then it should share the same stack interface with it
		if(window.parent != window.top){ // Try for immediate parent frame
			try{
				if(window.parent["xx"+UXID]){
					existingSameOriginFrame = window.parent; // If we can access it, it's a same origin frame
					isTopLevelDocument = false;
					init = false;
				}
			} catch(e){} // Exception indicates it's a cross-origin iframe
		}

		if(!existingSameOriginFrame){ // Then for the top-level frame
			try{
				if(window.parent["xx"+UXID]){
					existingSameOriginFrame = window.top; // If we can access it, it's a same origin frame
					isTopLevelDocument = false;
					init = false;
				}
			} catch(e){} // Exception indicates it's a cross-origin iframe
		}
	}

	let XX;
	XX = (function(){
		if(!init) stack = existingSameOriginFrame["xx"+UXID].getStack(); // Use same stack as previously created same origin frame
		else stack = Array();

		var XX = {
			push: function(inclusionMethod, suid, psuid, funcName = null){
				if(!funcName && inclusionMethod != "window.location" && suid in XX.JIG["allScripts"]) XX.JIG["allScripts"][suid]["exec"] = true;
				
				let new_object;
				new_object = {via: inclusionMethod, suid: suid, psuid: psuid, func: funcName, completed: false, callerIdx: XX.getActiveFrame(), idx: stack.length};
				XX.O["Array.push"].apply(stack, [new_object]);
				XX.setActiveFrame(stack.length - 1); // Mark this as the active frame since it just started executing (`stack.push` is the first statement of every dynamic 3P script and function)
				return stack.length - 1; // Return new stack frame's index
			},
			pop: function(index){
				if(!stack[index]) return XX.error("Invalid stack index: " + index);

				findActiveStackFrame(index);
			
				stack[index].completed = true; // Simply mark as completed and return, so as to not invalidate the indices stored by subsequent, incomplete (pending) frames
				if(stack.length > index+1) return; // More frames were added after this one that have not yet completed, e.g., a suspended async call followed

				for(var i = stack.length-1; i >= 0; i--){ // Start iteration from previous frame and remove all continuous `completed` ones, until first not completed is found
					if(!stack[i].completed) break;
					XX.O["Array.pop"].apply(stack);
				}
			},
			getStack: function(){return stack;},
			activeFrame: (!init) ? existingSameOriginFrame["xx"+UXID].activeFrame : {'idx' : null},
			setActiveFrame: function(frameIdx){XX.activeFrame['idx'] = frameIdx},
			getActiveFrame : function(){return XX.activeFrame['idx']},
			CSSUID : getCurrentCallSUID,
			CSURL : getCurrentCallScriptUrl,
			findTopLevelParent: findTopLevelParent,
			setInclusionMethod : setInclusionMethod,
			setInclusionMethodCustom : setInclusionMethodCustom,
			getInclusionMethod : getInclusionMethod,
			resetInclusionMethod : resetInclusionMethod,
			I3PC : is3Pcall,
			isTopLevel3PCall : isTopLevel3PCall,
			JIG : (!init) ? existingSameOriginFrame["xx"+UXID].JIG : {"url" : window.location.href, "includes" : [], "allScripts" : {}},
			scriptsToSUIDS : (!init) ? existingSameOriginFrame["xx"+UXID].scriptsToSUIDS : {},
			SUIDS : (!init) ? existingSameOriginFrame["xx"+UXID].SUIDS : {},
			scriptsToPSUIDS : (!init) ? existingSameOriginFrame["xx"+UXID].scriptsToPSUIDS : {},
			isSetup: isSetup,
			ORIGINAL : registerOriginal,
			OVERRIDE : registerOverride,
			O : {}, // Store original API/interface references for internals ops,
			OR : {}, // Same for overriden APIs/interfaces,
			PATCHSTR : registerPatch,
			PATCHED : {}, // Maps overriden APIs to their real `toString` arguments; see window.js
			rewritesToOriginals : (!init) ? existingSameOriginFrame["xx"+UXID].rewritesToOriginals : {},
			funcToOriginals: (!init) ? existingSameOriginFrame["xx"+UXID].funcToOriginals : {},
			rewrite : rewrite,
			rewriteMarkup : rewriteMarkup,
			parser : new DOMParser(),
			xxawait : xxawait,
			xxYield : xxYield,
			isJSUrl : (url) => {return XX.O["RegExp.test"].apply(/^\s*javascript:/i, [url])},
			locationScripts : {},
			replaceJSscheme : (url) => {return XX.O["String.replace"].apply(url, [/^\s*javascript:/i, ""])},
			TXT : createEquivalentTextNodes, // Given an array of objects, replace 'string' elements with an equivalent (and re-written) text node
			EVENTS: ["onbeforexrselect", "onabort", "onblur", "oncancel", "oncanplay", "oncanplaythrough", "onchange", "onclick", "onclose", "oncontextmenu", "oncuechange", "ondblclick", "ondrag", "ondragend", "ondragenter", "ondragleave", "ondragover", "ondragstart", "ondrop", "ondurationchange", "onemptied", "onended", "onerror", "onfocus", "onformdata", "oninput", "oninvalid", "onkeydown", "onkeypress", "onkeyup", "onload", "onloadeddata", "onloadedmetadata", "onloadstart", "onmousedown", "onmouseenter", "onmouseleave", "onmousemove", "onmouseout", "onmouseover", "onmouseup", "onmousewheel", "onpause", "onplay", "onplaying", "onprogress", "onratechange", "onreset", "onresize", "onscroll", "onsecuritypolicyviolation", "onseeked", "onseeking", "onselect", "onslotchange", "onstalled", "onsubmit", "onsuspend", "ontimeupdate", "ontoggle", "onvolumechange", "onwaiting", "onwebkitanimationend", "onwebkitanimationiteration", "onwebkitanimationstart", "onwebkittransitionend", "onwheel", "onauxclick", "ongotpointercapture", "onlostpointercapture", "onpointerdown", "onpointermove", "onpointerup", "onpointercancel", "onpointerover", "onpointerout", "onpointerenter", "onpointerleave", "onselectstart", "onselectionchange", "onanimationend", "onanimationiteration", "onanimationstart", "ontransitionrun", "ontransitionstart", "ontransitionend", "ontransitioncancel", "oncopy", "oncut", "onpaste", "onpointerrawupdate", "oncontextlost", "oncontextrestored"],
			CLEAR : clearMods,
			CLEARFUNC : clearFuncMods,
			isModified: isModified,
			HASH : hash,
			CSP : (Object.keys(CSPinfo).length) ? CSPinfo : (!init) ? existingSameOriginFrame["xx" + UXID].CSP : {},
			hasCSP : Object.keys(CSPinfo).length && (CSPinfo.scriptHashes.length || CSPinfo.jsUrlHashes.length || CSPinfo.unsafeHashes.length),
			RNONCE : removeNonce,
			CSPCHECK : CSPcheck,
			NONCE : function(node){XX.O["Element.setAttribute"].apply(node, ["nonce", XX.CSP["customNonce"]]);},
			addCSPListeners : addCSPListeners,
			TTP : TTP,
			requiresTrustedTypes : CSPinfo["requiresTrustedTypes"] && typeof trustedTypes !== "undefined",
			isTrustedScript : (obj) => {return typeof trustedTypes !== "undefined" && obj instanceof TrustedScript},
			isTrustedHTML : (obj) => {return typeof trustedTypes !== "undefined" && obj instanceof TrustedHTML},
			isTrustedScriptURL : (obj) => {return typeof trustedTypes !== "undefined" && obj instanceof TrustedScriptURL},
			isTrustedType : (obj) => {return XX.isTrustedScript(obj) || XX.isTrustedHTML(obj) || XX.isTrustedScriptURL(obj)},
			trustedTypeToString : (obj) => {
				if(XX.isTrustedScript(obj)) return XX.O["TrustedScript.toString"].apply(obj);
				else if(XX.isTrustedHTML(obj)) return XX.O["TrustedHTML.toString"].apply(obj);
				else if(XX.isTrustedScriptURL(obj)) return XX.O["TrustedScriptURL.toString"].apply(obj);
			},
			nodeType : function(node){
				try{return XX.O["Node.nodeType"].apply(node)}
				catch(err){ return false;}
			},
			isTextNode : function(node){return XX.nodeType(node) === 3},
			isConnected : (node) => {return XX.O["Node.isConnected"].apply(node)},
			log : (msg) => { XX.O["console.log"](`[StyxJS] ${msg}`); },
			warn : (msg) => { XX.O["console.warn"](`[StyxJS] ${msg}`); },
			error : (msg) => { XX.O["console.error"](`[StyxJS] ${msg}`);},
			TIMER : Timer
		}
		return XX;
	})();


	Object.defineProperty(window, "xx"+UXID, {
		value: XX,
		writeable: false,
		enumerable: false
	});

	let _getOwnPropertyNames = Object.getOwnPropertyNames;
	XX.ORIGINAL("getOwnPropertyNames", _getOwnPropertyNames);
	Object.getOwnPropertyNames = function(object){ // Make sure our injected stuff (global stack object, astring etc.) are not discoverable by the page
		let _props = _getOwnPropertyNames(object);
		let i = _props.length;
		while(i--){if(XX.O["String.includes"].apply(_props[i], [UXID])) XX.O["Array.splice"].apply(_props, [i, 1]);} // Remove anything that includes UXID
		return _props;
	}
	XX.PATCHSTR(Object.getOwnPropertyNames, _getOwnPropertyNames);

	let _reflect_ownKeys = Reflect.ownKeys;
	Reflect.ownKeys  = function(object){
		let _props = _reflect_ownKeys(object);
		let i = _props.length;
		while(i--){
			try{if(XX.O["String.includes"].apply(_props[i], [UXID])) XX.O["Array.splice"].apply(_props, [i, 1]);} // Remove anything that includes UXID
			catch(err){}
		}
		return _props;
	}
	XX.PATCHSTR(Reflect.ownKeys, _reflect_ownKeys);

	console.warn("[StyxJS] Setup complete");
	document.currentScript.remove(); // Remove self
}