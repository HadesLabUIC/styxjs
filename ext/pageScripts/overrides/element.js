{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _innerHTML_get = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").get;
	let _innerHTML_set = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").set;
	XX.ORIGINAL("Element.innerHTML_get", _innerHTML_get);
	XX.ORIGINAL("Element.innerHTML_set", _innerHTML_set);

	Object.defineProperty(Element.prototype, "innerHTML", {
		get: function(){
			return XX.CLEAR(_innerHTML_get.apply(this, arguments));
		},
		set: function() {
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden Element.innerHTML.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("Element.innerHTML");

				try{
					let originalArgument = arguments[0];
					if(this instanceof HTMLScriptElement){ // Direct execution if regular JS code; if it does contain markup though, it will lead to a syntax error
						XX.RNONCE(this);
						if(XX.CSPCHECK(originalArgument)) XX.NONCE(this);

						let rewritten = XX.rewrite(originalArgument);
						_innerHTML_set.apply(this, [rewritten]);
					}else{
						let result = XX.rewriteMarkup(originalArgument);
						let rewritten = result.markup;
						let CSPListeners = result.CSPListeners;
						_innerHTML_set.apply(this, [rewritten]);
						XX.addCSPListeners(CSPListeners, this);
					}
					return originalArgument;
				}catch(err){XX.error(err); throw(err)}
				finally{
					XX.resetInclusionMethod("Element.innerHTML");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _innerHTML_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").get, _innerHTML_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").set, _innerHTML_set);	
	XX.OVERRIDE("Element.innerHTML_get", Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").get);
	XX.OVERRIDE("Element.innerHTML_set", Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").set);

	let _outerHTML_get = Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").get;
	let _outerHTML_set = Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").set;
	XX.ORIGINAL("Element.outerHTML_get", _outerHTML_get);
	XX.ORIGINAL("Element.outerHTML_set", _outerHTML_set);

	Object.defineProperty(Element.prototype, "outerHTML", {
		get: function(){
			return XX.CLEAR(_outerHTML_get.apply(this, arguments));
		},
		set: function() {
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden Element.outerHTML.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("Element.outerHTML");

				try{
					let originalArgument = arguments[0];
					let parentNode = XX.O["Node.parentNode"].apply(this);
					if(parentNode instanceof HTMLScriptElement){
						let scriptText = "";
						let childNodes = XX.O["Node.childNodes"].apply(parentNode);
						for(let child of childNodes){
							if(child === this) scriptText += originalArgument; // For the node about to be set, consider its new value
							else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
						}

						XX.RNONCE(parentNode);
						if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

						let rewritten = XX.rewrite(scriptText);
						if(rewritten == scriptText) _outerHTML_set.apply(this, arguments);
						else{
							if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
							else _outerHTML_set.apply(this, [rewritten]); // If we're the only child, call original with rewritten source
						}
					}else{
						let result = XX.rewriteMarkup(originalArgument);
						let rewritten = result.markup;
						let CSPLlisteners = result.CSPListeners;
						_outerHTML_set.apply(this, [rewritten]);
						XX.addCSPListeners(CSPLlisteners, this);
					}
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("Element.outerHTML");
					XX.setActiveFrame(activeFrame); // reset active frame after *possible* execution, e.g., if the script is already attached to the DOM
				}
			}
			return _outerHTML_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").get, _outerHTML_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").set, _outerHTML_set);
	XX.OVERRIDE("Element.outerHTML_get", Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").get);
	XX.OVERRIDE("Element.outerHTML_set", Object.getOwnPropertyDescriptor(Element.prototype, "outerHTML").set);

	if(Element.prototype.getInnerHTML){ // Latest Chrome versions have removed this
		let _getInnerHTML = Element.prototype.getInnerHTML;
		XX.ORIGINAL("Element.getInnerHTML", _getInnerHTML);
		Element.prototype.getInnerHTML = function(){
			return XX.CLEAR(_innerHTML_get.apply(this, arguments));
		}
		XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "getInnerHTML").value, _getInnerHTML);
		XX.OVERRIDE("Element.getInnerHTML", Element.prototype.getInnerHTML);
	}

	let _setAttribute = Element.prototype.setAttribute;
	XX.ORIGINAL("Element.setAttribute", _setAttribute);
	Element.prototype.setAttribute = function(){
		if(XX.I3PC()){
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Element.setAttribute");

			try{
				let attrName = XX.O["String.trim"].apply(XX.O["String.toLowerCase"].apply(arguments[0]));
				let attrValue = arguments[1];
				let isJSurl = XX.isJSUrl(attrValue);

				if(this instanceof HTMLIFrameElement && attrName == "src" && isJSurl) XX.OR["iframe.src_set"].apply(this, [attrValue]); // handle iframe src internally
				else if(this instanceof HTMLIFrameElement && attrName == "srcdoc") XX.OR["iframe.srcdoc_set"].apply(this, [attrValue]); // handle iframe srcdoc internally
				else if(this instanceof HTMLAnchorElement && attrName == "href" && isJSurl) XX.OR["HTMLAnchorElement.href_set"].apply(this, [attrValue]); // handle anchor href internally
				else if(this instanceof HTMLAreaElement   && attrName == "href" && isJSurl) XX.OR["HTMLAreaElement.href_set"].apply(this, [attrValue]); // and area href
				else if(this instanceof HTMLFormElement   && attrName == "action" && isJSurl) XX.OR["HTMLFormElement.action_set"].apply(this, [attrValue]); // and form action
				else if(this instanceof HTMLButtonElement && attrName == "formaction" && isJSurl) XX.OR["HTMLButtonElement.formaction_set"].apply(this, [attrValue]); // and button formAction
				else if(XX.O["Array.includes"].apply(XX.EVENTS, [attrName])){ // event related attributes, e.g., onclick, oninput etc.
					let rewritten = XX.rewrite(attrValue);
					if(XX.CSPCHECK(attrValue, "unsafeHashes")) XX.O["addEventListener"].apply(this, [XX.O["String.slice"].apply(attrName, [2]), XX.O["Function.constructor"](rewritten)]); // If event handler is CSP-legal, add the rewritten version via `addEventListener` to bypass CSP
					_setAttribute.apply(this, [attrName, rewritten]); // Always (or if no CSP is enabled) call the original `setAttribute` w/ the rewritten handler, even if it gets blocked by CSP (the listener will execute)
				}else _setAttribute.apply(this, arguments); // No exec
				return;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Element.setAttribute");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _setAttribute.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "setAttribute").value, _setAttribute);
	XX.OVERRIDE("Element.setAttribute", Element.prototype.setAttribute);

	let _getAttribute = Element.prototype.getAttribute;
	XX.ORIGINAL("Element.getAttribute", _getAttribute);
	Element.prototype.getAttribute = function(){
		return XX.CLEAR(_getAttribute.apply(this, [arguments[0]]));
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "getAttribute").value, _getAttribute);
	XX.OVERRIDE("Element.getAttribute", Element.prototype.getAttribute);

	let _insertAdjacentHTML = Element.prototype.insertAdjacentHTML;
	XX.ORIGINAL("Element.insertAdjacentHTML", _insertAdjacentHTML);
	Element.prototype.insertAdjacentHTML = function(){
		let position = XX.O["String.toLowerCase"].apply(arguments[0]);
		if(XX.I3PC() && ["beforebegin", "afterbegin", "beforeend", "afterend"].includes(position)){
			if(xxDEBUG) XX.log("Overriden Element.insertAdjacentHTML");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Element.insertAdjacentHTML");
			
			try{
				let originalArgument = arguments[1];
				let parentNode =XX.O["Node.parentNode"].apply(this);
				let scriptText = "";
				if(parentNode instanceof HTMLScriptElement && (position == "beforebegin" || position == "afterend")){
					let childNodes = XX.O["Node.childNodes"].apply(parentNode);
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child);
						else if(child === this) scriptText += originalArgument;
					}
					XX.RNONCE(parentNode);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _insertAdjacentHTML.apply(this, arguments);
					else{
						if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else _insertAdjacentHTML.apply(this, [position, rewritten]);
					}

				}else if(this instanceof HTMLScriptElement && (position == "beforeend" || position == "afterbegin")){
					let childNodes = XX.O["Node.childNodes"].apply(this);
					if(position == "afterbegin") scriptText += originalArgument;
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child);
					}
					if(position == "beforeend") scriptText += originalArgument;
					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _insertAdjacentHTML.apply(this, arguments);
					else{
						if(childNodes.length > 0) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else _insertAdjacentHTML.apply(this, [position, rewritten]);
					}
				}else{
					let result = XX.rewriteMarkup(originalArgument, true);
					let rewritten = result.markup;
					let CSPListeners = result.CSPListeners;
					_insertAdjacentHTML.apply(this, [position, rewritten]);
					if(position == "afterbegin" || position == "beforeend") XX.addCSPListeners(CSPListeners, this);
					else XX.addCSPListeners(CSPListeners); // Element needds to be attached
				}
				return;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Element.insertAdjacentHTML");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _insertAdjacentHTML.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "insertAdjacentHTML").value, _insertAdjacentHTML);
	XX.OVERRIDE("Element.insertAdjacentHTML", Element.prototype.insertAdjacentHTML);

	let _append = Element.prototype.append;
	XX.ORIGINAL("Element.append", _append);
	Element.prototype.append = function(){
	 	if(XX.I3PC()){
		 	if(xxDEBUG) XX.log("Overriden Element.append");
		 	let activeFrame = XX.getActiveFrame();
		 	XX.setInclusionMethod("Element.append");
		 	try{
			 	let newArgs = XX.TXT(arguments);

			 	if(this instanceof HTMLScriptElement && XX.O["Array.some"].apply(newArgs, [(node) => XX.isTextNode(node)])){ // Need at least one text node to lead to exec
			 		let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(this);
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}
					for(let newNode of newArgs){
						if(XX.isTextNode(newNode)) scriptText += XX.OR["CharacterData.data_get"].apply(newNode); // Non-text nodes are ignored during exec
					}

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _append.apply(this, arguments);
					else{
						if(childNodes.length > 0 || newArgs.length > 1) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newArgs[0], [rewritten]);
							_append.apply(this, [newArgs[0]]); // If we're the only child, call original with rewritten source
						}
					}
			 	}else _append.apply(this, arguments);
			 	return;
		 	}catch(err){XX.error(err)}
		 	finally{
			 	XX.resetInclusionMethod("Element.append");
			 	XX.setActiveFrame(activeFrame);
		 	}

	 	}
	 	return _append.apply(this, arguments); // Append child
	 }
	 XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "append").value, _append);
	 XX.OVERRIDE("Element.append", Element.prototype.append);

	 let _prepend = Element.prototype.prepend;
	 XX.ORIGINAL("Element.prepend", _prepend);
	 Element.prototype.prepend = function(){
	 	if(XX.I3PC()){
		 	if(xxDEBUG) XX.log("Overriden Element.prepend");
		 	let activeFrame = XX.getActiveFrame();
		 	XX.setInclusionMethod("Element.prepend");
		 	try{
		 		let newArgs = XX.TXT(arguments);

		 		if(this instanceof HTMLScriptElement && XX.O["Array.some"].apply(newArgs, [(node) => XX.isTextNode(node)])){ // Need at least one text node to lead to exec
		 			let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(this);
					for(let newNode of newArgs){
						if(XX.isTextNode(newNode)) scriptText += XX.OR["CharacterData.data_get"].apply(newNode); // Non-text nodes are ignored during exec
					}
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _append.apply(this, arguments);
					else{
						if(childNodes.length > 0 || newArgs.length > 1) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newArgs[0], [rewritten]);
							_append.apply(this, [newArgs[0]]); // If we're the only child, call original with rewritten source
						}
					}
		 		}else _prepend.apply(this, arguments);
		 		return;
		 	}catch(err){XX.error(err)}
		 	finally{
			 	XX.resetInclusionMethod("Element.prepend");
			 	XX.setActiveFrame(activeFrame);
		 	}
	 	}
	 	return _prepend.apply(this, arguments); // prepend child
	 }
	 XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "prepend").value, _prepend);
	 XX.OVERRIDE("Element.prepend", Element.prototype.prepend);

	 
	 let _replaceWith = Element.prototype.replaceWith;
	 XX.ORIGINAL("Element.replaceWith", _replaceWith);
	 Element.prototype.replaceWith = function(){
	 	let parentNode = XX.O["Node.parentNode"].apply(this);
	 	if(XX.I3PC() && parentNode){ // Needs to have a parent node
		 	if(xxDEBUG) XX.log("Overriden Element.replaceWith");
		 	let activeFrame = XX.getActiveFrame();
		 	XX.setInclusionMethod("Element.replaceWith");
		 	try{
		 		let newArgs = XX.TXT(arguments); // Explicitly convert strings to text nodes
		 		if(parentNode instanceof HTMLScriptElement && XX.O["Array.some"].apply(newArgs, [(node) => XX.isTextNode(node)])){ // Need at least one text node to lead to exec
		 			let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(parentNode);
					for(let child of childNodes){
						if(child === this){
							for(let newNode of newArgs){
								if(XX.isTextNode(newNode)) scriptText += XX.OR["CharacterData.data_get"].apply(newNode); // Non-text nodes are ignored during exec
							}
						}else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}

					XX.RNONCE(parentNode);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _replaceWith.apply(this, arguments);
					else{
						if(childNodes.length > 1 || newArgs.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newArgs[0], [rewritten]);
							_replaceWith.apply(this, [newArgs[0]]); // If we're the only child, call original with rewritten source
						}
					}
		 		}else _replaceWith.apply(this, arguments);
		 		return;
		 	}catch(err){XX.error(err)}
		 	finally{
		 		XX.resetInclusionMethod("Element.replaceWith");
			 	XX.setActiveFrame(activeFrame);
		 	}
	 	}
	 	return _replaceWith.apply(this, arguments);
	 }
	 XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "replaceWith").value, _replaceWith);
	 XX.OVERRIDE("Element.replaceWith", Element.prototype.replaceWith);

	 let _replaceChildren = Element.prototype.replaceChildren;
	 XX.ORIGINAL("Element.replaceChildren", _replaceChildren);
	 Element.prototype.replaceChildren = function(){
	 	if(XX.I3PC()){
		 	if(xxDEBUG) XX.log("Overriden Element.replaceChildren");
		 	let activeFrame = XX.getActiveFrame();
		 	XX.setInclusionMethod("Element.replaceChildren");

		 	try{
		 		let newArgs = XX.TXT(arguments); // Explicitly convert strings to text nodes
		 		if(this instanceof HTMLScriptElement && XX.O["Array.some"].apply(newArgs, [(node) => XX.isTextNode(node)])){
		 			_replaceChildren.apply(this); // Empty all child nodes
		 			let scriptText = "";
		 			for(let newNode of newArgs){
						if(XX.isTextNode(newNode)) scriptText += XX.OR["CharacterData.data_get"].apply(newNode); // Non-text nodes are ignored during exec
					}

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _replaceChildren.apply(this, arguments);
					else{
						if(newArgs.length > 1) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newArgs[0], [rewritten]);
							_replaceChildren.apply(this, [newArgs[0]]); // If we're the only child, call original with rewritten source
						}
					}
		 		}else _replaceChildren.apply(this, arguments);
		 		return;
		 	}catch(err){XX.error(err)}
		 	finally{
			 	XX.resetInclusionMethod("Element.replaceChildren");
			 	XX.setActiveFrame(activeFrame);
		 	}
	 	}
	 	return _replaceChildren.apply(this, arguments);
	 }
	 XX.PATCHSTR(Object.getOwnPropertyDescriptor(Element.prototype, "replaceChildren").value, _replaceChildren);
	 XX.OVERRIDE("Element.replaceChildren", Element.prototype.replaceChildren);

	XX.ORIGINAL("Element.remove", Element.prototype.remove);
	
	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}