{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _href_get = Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").get;
	let _href_set = Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").set;
	XX.ORIGINAL("HTMLAreaElement.href_get", _href_get);
	XX.ORIGINAL("HTMLAreaElement.href_set", _href_set);

	Object.defineProperty(HTMLAreaElement.prototype, "href", {
		get: function(){
			return XX.CLEAR(_href_get.apply(this));
		},
		set: function(){
			if(XX.I3PC() && XX.isJSUrl(arguments[0])){ // Only interested in `javascript:` pseudo-URLs
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLAreaElement.href");

				try{
					let originalArgument = arguments[0];
					let source = XX.replaceJSscheme(originalArgument);
					let rewritten = XX.rewrite(source);
					if(XX.CSPCHECK(originalArgument, "jsUrlHashes")) XX.O["addEventListener"].apply(this, ["click", XX.O["Function.constructor"](rewritten)]); // If JS URL is CSP-legal, add the rewritten version as an `onclick` listener via `addEventListener` to bypass CSP
					_href_set.apply(this, [`javascript: ${rewritten}`]); // Always (or if no CSP is enabled) set with href setter (and add the pseudo scheme), even if it gets blocked by CSP (the listener added above will execute)
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLAreaElement.href");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _href_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").get, _href_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").set, _href_set);
	XX.OVERRIDE("HTMLAreaElement.href_get", Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").get);
	XX.OVERRIDE("HTMLAreaElement.href_set", Object.getOwnPropertyDescriptor(HTMLAreaElement.prototype, "href").set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}