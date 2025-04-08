{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	/** innerText **/
	let _innerText_get = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").get;
	let _innerText_set = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").set;
	XX.ORIGINAL("HTMLElement.innerText_get", _innerText_get);
	XX.ORIGINAL("HTMLElement.innerText_set", _innerText_set);

	Object.defineProperty(HTMLElement.prototype, "innerText", {
		get: function(){
			return XX.CLEAR(_innerText_get.apply(this, arguments));
		},
		set: function(){
			if(XX.I3PC() && this instanceof HTMLScriptElement){ // Can only exec in script elements
				if(xxDEBUG) XX.log("Overriden HTMLElement.innerText.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLElement.innerText");

				try{
					let originalArgument = arguments[0];
					XX.RNONCE(this);
					if(XX.CSPCHECK(originalArgument)) XX.NONCE(this);

					let rewritten = XX.rewrite(originalArgument);
					_innerText_set.apply(this, [rewritten]);
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.setActiveFrame(activeFrame);
					XX.resetInclusionMethod("HTMLElement.innerText");
				}

			}
			return _innerText_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").get, _innerText_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").set, _innerText_set);
	XX.OVERRIDE("HTMLElement.innerText_get", Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").get);
	XX.OVERRIDE("HTMLElement.innerText_set", Object.getOwnPropertyDescriptor(HTMLElement.prototype, "innerText").set);

	/** outerText **/
	let _outerText_get = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").get;
	let _outerText_set = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").set;
	XX.ORIGINAL("HTMLElement.outerText_get", _outerText_get);
	XX.ORIGINAL("HTMLElement.outerText_set", _outerText_set);

	Object.defineProperty(HTMLElement.prototype, "outerText", {
		get: function(){
			return XX.CLEAR(_outerText_get.apply(this, arguments));
		},
		set: function(){
			let parentNode = XX.O["Node.parentNode"].apply(this);
			if(XX.I3PC() && parentNode instanceof HTMLScriptElement){ // Can only exec if child of a script
				if(xxDEBUG) XX.log("Overriden HTMLElement.outerText.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLElement.outerText");

				try{
					let originalArgument = arguments[0];
					let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(parentNode);
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
						else if(child === this) scriptText += originalArgument; // For node about to be set, consider its new `outerText` value
					}

					XX.RNONCE(parentNode);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _outerText_set.apply(this, arguments); // fragmented code / no exec; call original setter
					else{
						if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else _outerText_set.apply(this, [rewritten]); // If we're the only child, call original with rewritten source
					}
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLElement.outerText");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _outerText_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").get, _outerText_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").set, _outerText_set);
	XX.OVERRIDE("HTMLElement.outerText_get", Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").get);
	XX.OVERRIDE("HTMLElement.outerText_set", Object.getOwnPropertyDescriptor(HTMLElement.prototype, "outerText").set);

	let _nonce_get = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "nonce").get;
	XX.ORIGINAL("HTMLElement.nonce_get", _nonce_get);

	Object.defineProperty(HTMLElement.prototype, "nonce", {
		get: function(){
			let nonceValue = _nonce_get.apply(this);
			if(!XX.hasCSP || nonceValue != XX.CSP["customNonce"] ) return nonceValue; // Only return nonce if no CSP is enabled or it's not our custom one
			return ''
		},
		configurable: true,
		enumerable: true
	});
	

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}