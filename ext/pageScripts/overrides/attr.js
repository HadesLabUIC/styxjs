{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _value_get = Object.getOwnPropertyDescriptor(Attr.prototype, "value").get;
	let _value_set = Object.getOwnPropertyDescriptor(Attr.prototype, "value").set;
	XX.ORIGINAL("Attr.value_get", _value_get);
	XX.ORIGINAL("Attr.value_set", _value_set);

	Object.defineProperty(Attr.prototype, "value", {
		get : function(){
			return XX.CLEAR(_value_get.apply(this, arguments));
		},
		set : function(){
			if(XX.I3PC()){
				let attrName = XX.O["String.trim"].apply(XX.O["String.toLowerCase"].apply(XX.O["Attr.name_get"].apply(this)));
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod(attrName);
				
				try{
					let originalArgument = arguments[0];
					let isJSurl = XX.isJSUrl(originalArgument);
					let ownerElement = XX.O["Attr.ownerElement"].apply(this);

					if(ownerElement instanceof HTMLIFrameElement && attrName == "src" && isJSurl) XX.OR["iframe.src_set"].apply(ownerElement, [originalArgument]); // handle iframe src internally (call override)
					else if(ownerElement instanceof HTMLIFrameElement && attrName == "srcdoc") XX.OR["iframe.srcdoc_set"].apply(ownerElement, [originalArgument]); // handle iframe srcdoc internally (call override)
					else if(ownerElement instanceof HTMLAnchorElement && attrName == "href" && isJSurl) XX.OR["HTMLAnchorElement.href_set"].apply(ownerElement, [originalArgument]); // handle anchor href internally (call override)
					else if(ownerElement instanceof HTMLAreaElement   && attrName == "href" && isJSurl) XX.OR["HTMLAreaElement.href_set"].apply(ownerElement, [attrValue]); // and area href
					else if(ownerElement instanceof HTMLFormElement   && attrName == "action" && isJSurl) XX.OR["HTMLFormElement.action_set"].apply(ownerElement, [attrValue]); // and form action
					else if(ownerElement instanceof HTMLButtonElement && attrName == "formaction" && isJSurl) XX.OR["HTMLButtonElement.formaction_set"].apply(ownerElement, [attrValue]); // and button formAction
					else if(XX.O["Array.includes"].apply(XX.EVENTS, [attrName])){ // event related attributes, e.g., onclick, oninput etc.
						let rewritten = XX.rewrite(originalArgument);
						if(XX.CSPCHECK(originalArgument, "unsafeHashes")) XX.O["addEventListener"].apply(ownerElement, [XX.O["String.slice"].apply(attrName, [2]), XX.O["Function.constructor"](rewritten)]); // If event handler is CSP-legal, add the rewritten version via `addEventListener` to bypass CSP
						_value_set.apply(this, [rewritten]); // // Always (or if no CSP is enabled) set attribute value, even if it gets blocked by CSP (the listener above will execute)

					}else _value_set.apply(this, arguments); // no exec
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod(attrName);
					XX.setActiveFrame(activeFrame);
				}

			}
			return _value_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Attr.prototype, "value").get, _value_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Attr.prototype, "value").set, _value_set);

	XX.OVERRIDE("Attr.value_get", Object.getOwnPropertyDescriptor(Attr.prototype, "value").get);
	XX.OVERRIDE("Attr.value_set", Object.getOwnPropertyDescriptor(Attr.prototype, "value").set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}