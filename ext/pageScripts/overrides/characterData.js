{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _data_get = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").get;
	let _data_set = Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").set;
	XX.ORIGINAL("CharacterData.data_get", _data_get);
	XX.ORIGINAL("CharacterData.data_set", _data_set);

	Object.defineProperty(CharacterData.prototype, "data", {
		get: function(){
			return XX.CLEAR(_data_get.apply(this, arguments));
		},
		set: function(){
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden CharacterData.data.set");
				let parentNode = XX.O["Node.parentNode"].apply(this);
				if(parentNode instanceof HTMLScriptElement){ // Only way this can exec is if the text node is an immediate child of a script
					let activeFrame = XX.getActiveFrame();
					XX.setInclusionMethod("CharacterData.data");
					
					try{
						let originalArgument = arguments[0];
						let scriptText = "";
						let childNodes = XX.O["Node.childNodes"].apply(parentNode);
						for(let child of childNodes){
							if(child === this) scriptText += originalArgument; // For node about to be set, consider its new `textContent` value
							else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
						}

						XX.RNONCE(parentNode);
						if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

						let rewritten = XX.rewrite(scriptText);
						if(rewritten == scriptText) _data_set.apply(this, arguments);
						else{
							if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
							else _data_set.apply(this, [rewritten]); // If we're the only child, call original with rewritten source
						}
						return originalArgument;
					}catch(err){XX.error(err)}
					finally{
						XX.resetInclusionMethod("CharacterData.data");
						XX.setActiveFrame(activeFrame); // reset active frame after *possible* execution, e.g., if the script is already attached to the DOM
					}
					
				}
			}
			return _data_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").get, _data_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").set, _data_set);

	XX.OVERRIDE("CharacterData.data_get", Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").get);
	XX.OVERRIDE("CharacterData.data_set", Object.getOwnPropertyDescriptor(CharacterData.prototype, "data").set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}