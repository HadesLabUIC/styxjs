{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _formaction_get = Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").get;
	let _formaction_set = Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").set;
	XX.ORIGINAL("HTMLButtonElement.formaction_get", _formaction_get);
	XX.ORIGINAL("HTMLButtonElement.formaction_set", _formaction_set);

	Object.defineProperty(HTMLButtonElement.prototype, "formAction", {
		get: function(){
			return XX.CLEAR(_formaction_get.apply(this));
		},
		set: function(){
			if(XX.I3PC() && XX.isJSUrl(arguments[0])){ // Only interested in `javascript:` pseudo-URLs
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLButtonElement.action");

				try{
					let originalArgument = arguments[0];
					let source = XX.replaceJSscheme(originalArgument);
					let rewritten = XX.rewrite(source);
					if(XX.CSPCHECK(originalArgument, "jsUrlHashes")) XX.O["addEventListener"].apply(this, ["click", XX.O["Function.constructor"](rewritten)]); // If JS URL is CSP-legal, add the rewritten version as an `onsubmit` listener via `addEventListener` to bypass CSP
					_formaction_set.apply(this, [`javascript: ${rewritten}`]); // Always (or if no CSP is enabled) set with href setter (and add the pseudo scheme), even if it gets blocked by CSP (the listener added above will execute)
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLButtonElement.action");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _formaction_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").get, _formaction_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").set, _formaction_set);
	XX.OVERRIDE("HTMLButtonElement.formaction_get", Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").get);
	XX.OVERRIDE("HTMLButtonElement.formaction_set", Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, "formAction").set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}