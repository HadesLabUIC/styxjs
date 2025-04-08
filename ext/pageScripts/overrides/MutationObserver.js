{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let oldMutationObserverProto = MutationObserver.prototype;

	let _mutationObserver_constuctor = MutationObserver.prototype.constructor;
	XX.ORIGINAL("MutationObserver.constructor", _mutationObserver_constuctor);

	MutationObserver = function(callback){
		/**
		 * We need to strip our modifications from the DOM, so we cannot be fingerprinted (CSP nonces, <meta> etc.).
		 * Override MutationObserver constructor and wrap the given callback in our own function.
		 * **/
		wrappedCallback = function(mutationsList, observer){
			let newMutationList = XX.O["Array"]();
			for(const mutation of mutationsList){
				let allowed = true;
				let oldValue = XX.O["MutationRecord.oldValue"].apply(mutation);
				switch(XX.O["MutationRecord.type"].apply(mutation)){
					case 'childList':
						let nodes = XX.O["Array"](...XX.O["MutationRecord.addedNodes"].apply(mutation), ...XX.O["MutationRecord.removedNodes"].apply(mutation));
						for(const node of nodes){
							if(XX.nodeType(node) != 1 || !(XX.O["Element.getAttribute"].apply(node, ["xxid"]))) continue;
							XX.warn("Filtered node:");
							XX.warn(node);
							allowed = false;
							break;
						}
						break;
					case 'attributes':
						let attrName = XX.O["MutationRecord.attributeName"].apply(mutation);
						let target = XX.O["MutationRecord.target"].apply(mutation);
						if(XX.isModified(oldValue) || attrName == "xxid" || (attrName == "nonce" && XX.O["String.includes"].apply(XX.O["HTMLElement.nonce_get"].apply(target), [XX.CSP["customNonce"]]))){
							XX.warn(`Filtered attr: ${attrName} = ${oldValue}`)
							allowed = false;
						}
						break;
					case 'characterData':
						if(XX.isModified(oldValue)){
							XX.warn(`Filtered char: ${oldValue}`);
							allowed = false;
						}
						break;
				}
				if(allowed) XX.O["Array.push"].apply(newMutationList, [mutation])
			}
			callback.apply(this, [newMutationList, observer]) // Call original callbck with filtered mutation list
		}
		XX.log("Setup MutationObserver wrapper");
		return new XX.O["MutationObserver.constructor"](wrappedCallback);
	}
	
	XX.PATCHSTR(MutationObserver.prototype.constructor, _mutationObserver_constuctor);
	XX.PATCHSTR(MutationObserver, _mutationObserver_constuctor);
	oldMutationObserverProto.constructor = MutationObserver;
	MutationObserver.prototype = oldMutationObserverProto;

	XX.OVERRIDE("MutationObserver.constructor", MutationObserver.prototype.constructor);


	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}