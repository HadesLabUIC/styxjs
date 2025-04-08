{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let recordAccess = window["recordAccess"+UXID];

	let _fetch = fetch;
	window.fetch = async function (resource, init = null) {
		let is3p = XX.I3PC();
		recordAccess({"api" : "fetch", "3p" : is3p});
		if(is3p) throw new TypeError('Failed to fetch');
		return _fetch.apply(window, arguments);
	};
	XX.PATCHSTR(fetch, _fetch);
	
	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}