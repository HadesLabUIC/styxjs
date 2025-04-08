{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _src_get = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src").get;
	let _src_set = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src").set;
	XX.ORIGINAL("HTMLScriptElement.src_get", _src_get);
	XX.ORIGINAL("HTMLScriptElement.src_set", _src_set);

	Object.defineProperty(HTMLScriptElement.prototype, "src", {
		set: function(){
			let currentSUID = XX.CSSUID();
			if(currentSUID) XX.scriptsToPSUIDS[arguments[0]] = currentSUID; // Maintain parent/child relationship for new remotely included scripts
			return _src_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src").set, _src_set);
	XX.OVERRIDE("HTMLScriptElement.src_set", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src").set);

	let _text_get = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").get;
	let _text_set = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").set;
	XX.ORIGINAL("HTMLScriptElement.text_get", _text_get);
	XX.ORIGINAL("HTMLScriptElement.text_set", _text_set);

	Object.defineProperty(HTMLScriptElement.prototype, "text", {
		get: function(){
			return XX.CLEAR(_text_get.apply(this, [...arguments]));
		},
		set: function(){
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden HTMLScriptElement.text.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLScriptElement.text");
				
				try{
					/**
					 * Make CSP hash checks -- if source's hash matches one of CSP's, add our custom nonce (see background.js) to allow the script.
					 * Otherwise, still rewrite the source, but *don't* add the nonce; if the 3P script includes a valid nonce it will be allowed, if it does not it will be blocked anyway.
					 * **/
					let originalArgument = arguments[0];
					XX.RNONCE(this);
					if(XX.CSPCHECK(originalArgument)) XX.NONCE(this);
					
					let rewritten = XX.rewrite(originalArgument);
					_text_set.apply(this, [rewritten]);
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLScriptElement.text");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _text_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").get, _text_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").set, _text_set);
	XX.OVERRIDE("HTMLScriptElement.text_get", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").get);
	XX.OVERRIDE("HTMLScriptElement.text_set", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "text").set);
	
	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}