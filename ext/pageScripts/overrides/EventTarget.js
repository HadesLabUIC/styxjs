{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	
	let _originalPolicy_get = Object.getOwnPropertyDescriptor(SecurityPolicyViolationEvent.prototype, "originalPolicy").get;
	XX.ORIGINAL("SecurityPolicyViolationEvent.originalPolicy_get", _originalPolicy_get);
	Object.defineProperty(SecurityPolicyViolationEvent.prototype, "originalPolicy", {
		get: function(){
			let csp = _originalPolicy_get.apply(this);
			csp = XX.O["String.replaceAll"].apply(csp, [`'nonce-${XX.CSP["customNonce"]}'`, ""]); // Remove our custom nonce (if added)
			csp = XX.O["String.replaceAll"].apply(csp, [`${XX.CSP["styxTrustedTypesPolicy"]}`, ""]); // Remove our custom TT policy (if added)
			return csp;
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(SecurityPolicyViolationEvent.prototype, "originalPolicy").get, _originalPolicy_get);
	XX.OVERRIDE("SecurityPolicyViolationEvent.originalPolicy_get", Object.getOwnPropertyDescriptor(SecurityPolicyViolationEvent.prototype, "originalPolicy").get);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}