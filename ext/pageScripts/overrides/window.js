{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _eval = window.eval;
	XX.ORIGINAL("window.eval", _eval);
	eval = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden eval");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("eval");
			try{
				if(typeof arguments[0] !== "string" && !(arguments[0] instanceof String)) return arguments[0]; // As per the spec, if the given argument is *not* a string return it unchanged
				if(arguments[0] instanceof String) arguments[0] = XX.O["String.toString"].apply(arguments[0]); // For String objects, convert them to 'string' primitives
				
				arguments[0] = XX.rewrite(arguments[0]);
				let ret = _eval(...arguments);
				return ret;
			}catch(err){
				throw(err);
			}finally{
				XX.resetInclusionMethod("eval");
				XX.setActiveFrame(activeFrame); // We need to catch any exception raised by the evaled script; in contrast to injecting a script e.g., via script.textContent, eval propageates its exceptions to the calling script
			}
		}
		return _eval(...arguments);
	}
	XX.PATCHSTR(eval, _eval);
	XX.OVERRIDE("window.eval", window.eval);

	let oldFunctionProto = Function.prototype;
	let _Function_constructor = Function.prototype.constructor;
	let _Function_constructor_toString = _Function_constructor.toString();
	XX.ORIGINAL("Function.constructor", _Function_constructor);

	Function = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden Function");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Function");
			try{
				let codeIndex = arguments.length - 1; // First N arguments are the formal args of the new func. The last one is the function code/body
				let tmpFunc = new XX.O["Function.constructor"](...arguments);
				let tmpFuncString = XX.O["Function.toString"].apply(tmpFunc);

				arguments[codeIndex] = XX.rewrite(`${arguments[codeIndex]}`);
				let ret = new XX.O["Function.constructor"](...arguments);
				XX.PATCHED[XX.O["Function.toString"].apply(ret)] = tmpFuncString; // custom runtime string patching
				return ret;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Function");
				XX.setActiveFrame(activeFrame);
			}
		}
		return new XX.O["Function.constructor"](...arguments);
	}

	oldFunctionProto.constructor = Function;
	Function.prototype = oldFunctionProto;

	XX.OVERRIDE("Function.constructor", Function.prototype.constructor);
	XX.OVERRIDE("Function", Function);

	let _frames = Object.getOwnPropertyDescriptor(window, "frames").get;
	XX.ORIGINAL("window.frames", _frames);
	
	let wrapPollingFunction = function wrapPollingFunction(){ // Whenever a setTimeout/setInterval call occurs, ensure Styx has been setup in all frames otherwise restrict access to frame (frame polling prevention)
		let protectedAPIs = ["eval", "setTimeout", "setInterval", "Function", "Attr", "CharacterData", "Document", "Element", "HTMLAnchorElement", "HTMLElement", "HTMLIFrameElement", "HTMLScriptElement", "Node", "Range", "Text"]
		let callback = arguments[0];
		let args = XX.O["Array.slice"].apply(arguments, [2]);
		return () => {
			for(let idx of XX.O["Object.keys"](XX.O["window.frames"].apply(window))){
				if(XX.O["isNaN"](idx)) break;
				if(XX.isSetup(window[idx])) continue; // Make sure all frames are already setup with Styx
				let win = window[idx];
				if(!win["restoreAPIs_"+UXID]){
					XX.warn(`Unprotected frame: ${idx}. Will seal.`);
					XX.O["Object.defineProperty"](win, "restoreAPIs_"+UXID, {
						value: {},
						writeable: false,
						enumerable: false
					});
				}
				for(let api of protectedAPIs){
					if(!win[api]) continue; // Already handled
					win["restoreAPIs_"+UXID][api] = win[api]; // Store hidden references to protected APIs in the frame iteself, so Styx can restore and override them as normal when being set up eventually
					win[api] = undefined; // Disable API until StyxJS is fully loaded in iframe
				}
				if(win["Object"]["defineProperty"]){ // And some custom ones to prevent scripts from tampering with us
					win["restoreAPIs_"+UXID]["defineProperty"] = win["Object"]["defineProperty"];
					win["Object"]["defineProperty"] = undefined;

					win["restoreAPIs_"+UXID]["getOwnPropertyNames"] = win["Object"]["getOwnPropertyNames"];
					win["Object"]["getOwnPropertyNames"] = undefined;

					win["restoreAPIs_"+UXID]["keys"] = win["Object"]["keys"];
					win["Object"]["keys"] = undefined;

					win["restoreAPIs_"+UXID]["ownKeys"] = win["Reflect"]["ownKeys"];
					win["Reflect"]["ownKeys"] = undefined;
				}
			}

			try{ return callback(...args); } // Call original callback
			catch(err){ throw(err); }
		}
	}

	let wrapPollingFunctionString = '(function wrap(){\n\
		let protectedAPIs = ["eval", "setTimeout", "setInterval", "Function", "Attr", "CharacterData", "Document", "Element", "HTMLAnchorElement", "HTMLElement", "HTMLIFrameElement", "HTMLScriptElement", "Node", "Range", "Text"]\n\
		for(let idx of XX.O["Object.keys"](XX.O["window.frames"].apply(window))){\n\
			if(XX.O["isNaN"](idx)) break;\n\
			if(XX.isSetup(window[idx])) continue;\n\
			XX.warn(`Unprotected frame: ${idx}`);\n\
			let win = window[idx];\n\
			if(!win["restoreAPIs_"+UXID]){\n\
				XX.O["Object.defineProperty"](win, "restoreAPIs_"+UXID, {\n\
					value: {},\n\
					writeable: false,\n\
					enumerable: false\n\
				});\n\
			}\n\
			for(let api of protectedAPIs){\n\
				if(!win[api]) continue;\n\
				win["restoreAPIs_"+UXID][api] = win[api];\n\
				win[api] = undefined;\n\
			}\n\
			if(win["Object"]["defineProperty"]){\n\
				win["restoreAPIs_"+UXID]["defineProperty"] = win["Object"]["defineProperty"];\n\
				win["Object"]["defineProperty"] = undefined;\n\
				win["restoreAPIs_"+UXID]["getOwnPropertyNames"] = win["Object"]["getOwnPropertyNames"];\n\
				win["Object"]["getOwnPropertyNames"] = undefined;\n\
				win["restoreAPIs_"+UXID]["keys"] = win["Object"]["keys"];\n\
				win["Object"]["keys"] = undefined;\n\
				win["restoreAPIs_"+UXID]["ownKeys"] = win["Reflect"]["ownKeys"];\n\
				win["Reflect"]["ownKeys"] = undefined;\n\
			}\n\
		}\n\
		try{ return callback(...args); }\n\
		catch(err){ throw(err); }\n\
	})();'; // Same handling for string-to-code setTimeout/setInterval calls

	wrapPollingFunctionString = wrapPollingFunctionString.replaceAll("XX.", `xx${UXID}.`);

	let _setTimeout = window.setTimeout;
	XX.ORIGINAL("window.setTimeout", _setTimeout);
	window.setTimeout = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden setTimeout");
			if(typeof arguments[0] === "string" || XX.isTrustedType(arguments[0])){ // Only intersted in string-to-code (and trusted types)
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("setTimeout");
				try{
					arguments[0] = XX.O["String.replace"].apply(wrapPollingFunctionString, ["callback(...args);", `(() => {${XX.rewrite(arguments[0])}})();\n`]);
					return _setTimeout(...arguments);
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("setTimeout");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _setTimeout(wrapPollingFunction(...arguments), ...XX.O["Array.slice"].apply(arguments, [1]));
		}
		return _setTimeout(...arguments);
	}
	XX.PATCHSTR(setTimeout, _setTimeout);
	XX.OVERRIDE("window.setTimeout", window.setTimeout);


	let _setInterval = window.setInterval;
	XX.ORIGINAL("window.setInterval", _setInterval);
	window.setInterval = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden setInterval");

			if(typeof arguments[0] === "string" || XX.isTrustedType(arguments[0])){ // Only interested in string-to-code (and trusted types). Regular funcs have already been captured
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("setInterval");
				try{
					arguments[0] = XX.O["String.replace"].apply(wrapPollingFunctionString, ["callback(...args);", `(() => {${XX.rewrite(arguments[0])}})();\n`]);
					return _setInterval(...arguments);
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("setInterval");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _setInterval(wrapPollingFunction(...arguments), ...XX.O["Array.slice"].apply(arguments, [1]));
		}
		return _setInterval(...arguments);
	}
	XX.PATCHSTR(setInterval, _setInterval);
	XX.OVERRIDE("window.setInterval", window.setInterval);

	let _Function_toString = Function.prototype.toString;
	XX.ORIGINAL("Function.toString", _Function_toString);
	Function.prototype.toString = function(){
		if(this === Function.prototype.toString) return "function toString() { [native code] }"; // Protect toString when called on itself
		if(this === Function || this === Function.prototype.constructor) return _Function_constructor_toString;
		let toStringRet = _Function_toString.apply(this);

		if(toStringRet in XX.PATCHED) return XX.PATCHED[toStringRet]; // Return original result for overriden APIs
		return XX.CLEARFUNC(toStringRet); // Return cleared string for custom 3P functions
	};

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}