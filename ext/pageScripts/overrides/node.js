{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	/** textContent **/
	let _textContent_get = Object.getOwnPropertyDescriptor(Node.prototype, "textContent").get;
	let _textContent_set = Object.getOwnPropertyDescriptor(Node.prototype, "textContent").set;
	XX.ORIGINAL("Node.textContent_get", _textContent_get);
	XX.ORIGINAL("Node.textContent_set", _textContent_set);

	Object.defineProperty(Node.prototype, "textContent", {
		get: function(){
			return XX.CLEAR(_textContent_get.apply(this, arguments));
		},
		set: function(){
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden Node.textContent.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("Node.textContent");

				try{
					let parentNode = XX.O["Node.parentNode"].apply(this);
					let originalArgument = arguments[0];

					if(this instanceof Attr) XX.OR["Attr.value_set"].apply(this, arguments);
					else if(this instanceof HTMLScriptElement){
						XX.RNONCE(this);
						if(XX.CSPCHECK(originalArgument)) XX.NONCE(this);

						let rewritten = XX.rewrite(originalArgument);
						_textContent_set.apply(this, [rewritten]);
					}else if(parentNode instanceof HTMLScriptElement && XX.isTextNode(this)){
						let scriptText = "";
						let childNodes = XX.O["Node.childNodes"].apply(parentNode);
						for(let child of childNodes){
							if(child === this) scriptText += originalArgument; // For the node about to be set, consider its new `textContent` value
							else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
						}
						
						XX.RNONCE(parentNode);
						if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

						let rewritten = XX.rewrite(scriptText);
						if(rewritten == scriptText) _textContent_set.apply(this, arguments);
						else{
							if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
							else _textContent_set.apply(this, [rewritten]); // If we're the only child, call original with rewritten source
						}
					}else _textContent_set.apply(this, arguments); // Anything else cannot lead to exec
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("Node.textContent");
					XX.setActiveFrame(activeFrame);
				}
			}
			return  _textContent_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "textContent").get, _textContent_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "textContent").set, _textContent_set);
	XX.OVERRIDE("Node.textContent_get", Object.getOwnPropertyDescriptor(Node.prototype, "textContent").get);
	XX.OVERRIDE("Node.textContent_set", Object.getOwnPropertyDescriptor(Node.prototype, "textContent").set);

	/** nodeValue **/
	let _nodeValue_get = Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").get;
	let _nodeValue_set = Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").set;
	XX.ORIGINAL("Node.nodeValue_get", _nodeValue_get);
	XX.ORIGINAL("Node.nodeValue_set", _nodeValue_set);

	Object.defineProperty(Node.prototype, "nodeValue", {
		get: function(){
			return XX.CLEAR(_nodeValue_get.apply(this, arguments));
		},
		set: function(){
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden Node.nodeValue.set")
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("Node.nodeValue");

				try{
					let parentNode = XX.O["Node.parentNode"].apply(this);
					let originalArgument = arguments[0];

					if(this instanceof Attr) XX.OR["Attr.value_set"].apply(this, arguments);
					else if(parentNode instanceof HTMLScriptElement && XX.isTextNode(this)){
						let scriptText = "";
						let childNodes = XX.O["Node.childNodes"].apply(parentNode);
						for(let child of childNodes){
							if(child === this) scriptText += originalArgument; // For node about to be set, consider its new `textContent` value
							else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
						}
						
						XX.RNONCE(parentNode);
						if(XX.CSPCHECK(scriptText)) XX.NONCE(parentNode);

						let rewritten = XX.rewrite(scriptText);
						if(rewritten == scriptText) _nodeValue_set.apply(this, arguments);
						else{
							if(childNodes.length > 1) XX.O["HTMLScriptElement.text_set"].apply(parentNode, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
							else _nodeValue_set.apply(this, [rewritten]); // If we're the only child, call original with rewritten source
						}
					}else _nodeValue_set.apply(this, arguments); // no exec
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("Node.nodeValue");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _nodeValue_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").get, _nodeValue_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").set, _nodeValue_set);
	XX.OVERRIDE("Node.nodeValue_get", Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").get);
	XX.OVERRIDE("Node.nodeValue_set", Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue").set);

	/** Override appendChild, insertBefore, replaceChild, removeChild **/

	let _appendChild = Node.prototype.appendChild;
	XX.ORIGINAL("Node.appendChild", _appendChild);
	Node.prototype.appendChild = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden Node.appendChild");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Node.appendChild");

			try{
				let newChild = arguments[0];
				if(this instanceof HTMLScriptElement && XX.isTextNode(newChild)){
					let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(this);
					for(let child of childNodes){
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}
					scriptText += XX.OR["CharacterData.data_get"].apply(newChild); // Append new child's contents

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _appendChild.apply(this, arguments);
					else{
						if(childNodes.length > 0) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newChild, [rewritten]);
							_appendChild.apply(this, [newChild]); // If we're the only child, call original with rewritten source
						}
					}
				}else _appendChild.apply(this, arguments);
				return newChild;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Node.appendChild");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _appendChild.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "appendChild").value, _appendChild);
	XX.OVERRIDE("Node.appendChild", Node.prototype.appendChild);

	let _insertBefore = Node.prototype.insertBefore;
	XX.ORIGINAL("Node.insertBefore", _insertBefore);
	Node.prototype.insertBefore = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden node.insertBefore");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Node.insertBefore");

			try{
				let newChild = arguments[0];
				let beforeChild = arguments[1];
				if(this instanceof HTMLScriptElement && XX.isTextNode(newChild)){
					let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(this);
					for(let child of childNodes){
						if(child === beforeChild) scriptText += XX.OR["CharacterData.data_get"].apply(newChild); // Add new child's contents before the reference node
						if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}
					if(beforeChild == null) scriptText += XX.OR["CharacterData.data_get"].apply(newChild); // Append new child's contents if reference node is null

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _insertBefore.apply(this, arguments);
					else{
						if(childNodes.length > 0) XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						else{
							XX.O["CharacterData.data_set"].apply(newChild, [rewritten]);
							_insertBefore.apply(this, [newChild, null]); // If we're the only child, call original with rewritten source
						}
					}
				}else _insertBefore.apply(this, arguments);
				return newChild;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Node.insertBefore");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _insertBefore.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "insertBefore").value, _insertBefore);
	XX.OVERRIDE("Node.insertBefore", Node.prototype.insertBefore);

	let _replaceChild = Node.prototype.replaceChild;
	XX.ORIGINAL("Node.replaceChild", _replaceChild);
	Node.prototype.replaceChild = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden node.replaceChild");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Node.replaceChild");
			
			try{
				let newChild = arguments[0];
				let oldChild = arguments[1];
				if(this instanceof HTMLScriptElement && XX.isTextNode(newChild) && XX.O["Node.contains"].apply(this, [oldChild])){
					let scriptText = "";
					let childNodes = XX.O["Node.childNodes"].apply(this);
					for(let child of childNodes){
						if(child === oldChild) scriptText += XX.OR["CharacterData.data_get"].apply(newChild); // Add new child's contents before the reference node
						else if(child == newChild) continue; // Skip contents of new child, in case it's already attached to the script
						else if(XX.isTextNode(child)) scriptText += XX.OR["CharacterData.data_get"].apply(child); // Non-text nodes are ignored during exec
					}

					XX.RNONCE(this);
					if(XX.CSPCHECK(scriptText)) XX.NONCE(this);

					let rewritten = XX.rewrite(scriptText);
					if(rewritten == scriptText) _replaceChild.apply(this, arguments);
					else{
						if(childNodes.length > 1){
							let newChildParentNode = XX.O["Node.parentNode"].apply(newChild);
							if(newChildParentNode) XX.O["Node.removeChild"].apply(newChildParentNode, [newChild]); // Detach from previous parent, if any
							XX.O["HTMLScriptElement.text_set"].apply(this, [rewritten]); // If more children exist, call script.text setter to overwrite all contents
						}else{
							XX.O["CharacterData.data_set"].apply(newChild, [rewritten]);
							_replaceChild.apply(this, [newChild, oldChild]); // If we're the only child, call original with rewritten source
						}
					}
				}else _replaceChild.apply(this, arguments);
				return oldChild;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Node.replaceChild");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _replaceChild.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Node.prototype, "replaceChild").value, _replaceChild);
	XX.OVERRIDE("Node.replaceChild", Node.prototype.replaceChild);

	XX.ORIGINAL("Node.removeChild", Node.prototype.removeChild);
	XX.ORIGINAL("Node.cloneNode", Node.prototype.cloneNode);
	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}