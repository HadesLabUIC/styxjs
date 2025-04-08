{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _iframe_src_get = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").get;
	let _iframe_src_set = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").set;
	XX.ORIGINAL("iframe.src_get", _iframe_src_get);
	XX.ORIGINAL("iframe.src_set", _iframe_src_set);

	Object.defineProperty(HTMLIFrameElement.prototype, "src", {
		get: Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").get,
		set: function(){
			if(XX.I3PC() && XX.isJSUrl(arguments[0])){ // Only interested in `javascript:` pseudo-URLs
				if(xxDEBUG) XX.log("Overriden HTMLIFrameElement.src.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLIFrameElement.src");

				/**
				 * Setting the `src` of an iframe to a `javascript:` pseudo-URL requires special handling.
				 * Specifically, the created iframe will *not* create a new sub-document, thus our content script won't run on it.
				 * Still, the executed JS code runs in a separate execution context/window (not covered by our extension) and can access
				 * the parent window (global variables, document).
				 * To overcome this, we simply first set the iframe's `srcdoc` as well (which has precedence over `src`), with an equivalent
				 * markup argument that includes the rewritten JS. This will force the browser to create a regular iframe, where our extension will run in.
				 * **/
				try{
					let originalArgument = arguments[0];
					let source = XX.replaceJSscheme(originalArgument);
					let rewritten = XX.rewrite(source);
					let cspCheck = XX.CSPCHECK(originalArgument, "jsUrlHashes");
					XX.O["iframe.srcdoc_set"].apply(this, ["<html><head><script" + ((cspCheck) ? ` nonce='${XX.CSP["customNonce"]}'` : "") + `>` + rewritten + "</script></head></html>"]);
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLIFrameElement.src");
					XX.setActiveFrame(activeFrame);
				}
			}
			return _iframe_src_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").set, _iframe_src_set);
	XX.OVERRIDE("iframe.src_get", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").get);
	XX.OVERRIDE("iframe.src_set", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src").set);



	let _srcdoc_get = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc").get;
	let _srcdoc_set = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc").set;
	XX.ORIGINAL("iframe.srcdoc_get", _srcdoc_get);
	XX.ORIGINAL("iframe.srcdoc_set", _srcdoc_set);
	Object.defineProperty(HTMLIFrameElement.prototype, "srcdoc", {
		get: function(){
			return XX.CLEAR(_srcdoc_get.apply(this, arguments));
		},
		set: function(){
			if(XX.I3PC()){
				if(xxDEBUG) XX.log("Overriden HTMLIFrameElement.srcdoc.set");
				let activeFrame = XX.getActiveFrame();
				XX.setInclusionMethod("HTMLIFrameElement.srcdoc");

				try{
					let originalArgument = arguments[0];
					let result = XX.rewriteMarkup(originalArgument, true);
					let rewritten = result.markup;
					let CSPListeners = result.CSPListeners;
					XX.O["addEventListener"].apply(this, ["load", () => {
						XX.addCSPListeners(CSPListeners, XX.O["iframe.contentDocument_get"].apply(this));
					}])
					_srcdoc_set.apply(this, [rewritten]);
					return originalArgument;
				}catch(err){XX.error(err)}
				finally{
					XX.resetInclusionMethod("HTMLIFrameElement.srcdoc");
					XX.setActiveFrame(activeFrame);
				}

			}
			return _srcdoc_set.apply(this, arguments);			
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc").set, _srcdoc_set);
	XX.OVERRIDE("iframe.srcdoc_get", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc").get);
	XX.OVERRIDE("iframe.srcdoc_set", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc").set);

	let _iframe_contentWindow_get = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow").get;
	XX.ORIGINAL("iframe.contentWindow_get", _iframe_contentWindow_get);

	Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
		get: function(){
			if(XX.I3PC()){
				let _contentWindow = undefined;
				try{
					_contentWindow = _iframe_contentWindow_get.apply(this);
					if(_contentWindow && _contentWindow[`xx${UXID}`]) return _contentWindow; // Our extesion has captured the iframe; safe to return contentWindow
				}catch(err){
					if(XX.O["String.includes"].apply(err, ["accessing a cross-origin frame"])) return _contentWindow; // If blocked access to cross-origin iframe, return it, as the invoking script won't be able to access it either
				}
				return undefined;
			}
			return _iframe_contentWindow_get.apply(this);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow").get, _iframe_contentWindow_get);
	XX.OVERRIDE("iframe.contentWindow_get", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow").get);


	let _iframe_contentDocument_get = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentDocument").get;
	XX.ORIGINAL("iframe.contentDocument_get", _iframe_contentDocument_get);

	Object.defineProperty(HTMLIFrameElement.prototype, "contentDocument", {
		get: function(){
			if(XX.I3PC()){
				try{
					_contentWindow = _iframe_contentWindow_get.apply(this);
					if(_contentWindow && _contentWindow[`xx${UXID}`]) return _contentWindow; // Our extesion has captured the iframe; safe to return contentDocument
				}catch(err){
					if(XX.O["String.includes"].apply(err, ["accessing a cross-origin frame"])) return _iframe_contentDocument_get.apply(this); // If blocked access to cross-origin iframe, return it, as the invoking script won't be able to access it either
				}
				return undefined;
			}
			return _iframe_contentDocument_get.apply(this);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentDocument").get, _iframe_contentDocument_get);
	XX.OVERRIDE("iframe.contentDocument_get", Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentDocument").get);



	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}