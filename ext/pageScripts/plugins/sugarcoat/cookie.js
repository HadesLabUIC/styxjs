{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let recordAccess = window["recordAccess"+UXID];

	Object.defineProperty(window, "cookie"+UXID, {value: {}, writeable: false, enumerable: false});

	let _cookie_get = Object.getOwnPropertyDescriptor(Document.prototype, "cookie").get;
	let _cookie_set = Object.getOwnPropertyDescriptor(Document.prototype, "cookie").set;

	Object.defineProperty(Document.prototype, "cookie", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "cookie.get", "3p" : is3p});
			if(is3p) return Object.entries(window["cookie"+UXID]).map(([key, value]) => (value == null ? key : `${key}=${value}`)).join('; '); // Kudos: https://github.com/SugarCoatJS/sugarcoat/blob/master/mocks/cookies.js
			return _cookie_get.apply(this);
		},
		set: function(){
			// Kudos: https://github.com/SugarCoatJS/sugarcoat/blob/master/mocks/cookies.js
			let is3p = XX.I3PC();
			recordAccess({"api" : "cookie.set", "3p" : is3p});
			if(is3p){
				let pair = arguments[0].split(';')[0];
				let parts = pair.split('=');
				let cookieKey = parts.shift().trim();
				let cookieValue = parts.length > 0 ? parts.join('=').trim() : null;
				window["cookie"+UXID][cookieKey] = cookieValue;
			} else _cookie_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "cookie").get, _cookie_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "cookie").set, _cookie_set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}