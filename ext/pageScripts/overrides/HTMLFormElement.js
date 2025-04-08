{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _action_get = Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").get;
	let _action_set = Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").set;
	XX.ORIGINAL("HTMLFormElement.action_get", _action_get);
	XX.ORIGINAL("HTMLFormElement.action_set", _action_set);

	Object.defineProperty(HTMLFormElement.prototype, "action", {
		get: function(){
			return XX.CLEAR(_action_get.apply(this));
		},
		set: function(){
			if(XX.I3PC() && XX.isJSUrl(arguments[0])){ // Only interested in `javascript:` pseudo-URLs
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLFormElement.action");

				try{
					let originalArgument = arguments[0];
					let source = XX.replaceJSscheme(originalArgument);
					let rewritten = XX.rewrite(source);
					if(XX.CSPCHECK(originalArgument, "jsUrlHashes")) XX.O["addEventListener"].apply(this, ["submit", XX.O["Function.constructor"](rewritten)]); // If JS URL is CSP-legal, add the rewritten version as an `onsubmit` listener via `addEventListener` to bypass CSP
					_action_set.apply(this, [`javascript: ${rewritten}`]); // Always (or if no CSP is enabled) set with href setter (and add the pseudo scheme), even if it gets blocked by CSP (the listener added above will execute)
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLFormElement.action");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _action_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").get, _action_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").set, _action_set);
	XX.OVERRIDE("HTMLFormElement.action_get", Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").get);
	XX.OVERRIDE("HTMLFormElement.action_set", Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "action").set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}