{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _wholeText_get = Object.getOwnPropertyDescriptor(Text.prototype, "wholeText").get;
	XX.ORIGINAL("Text.wholeText_get", _wholeText_get);

	Object.defineProperty(Text.prototype, "wholeText", {
		get: function(){
			return XX.CLEAR(_wholeText_get.apply(this, arguments));
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Text.prototype, "wholeText").get, _wholeText_get);
	XX.OVERRIDE("Text.wholeText_get", Object.getOwnPropertyDescriptor(Text.prototype, "wholeText").get);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}