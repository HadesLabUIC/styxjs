{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let recordAccess = window["recordAccess"+UXID];

	let _responseURL = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseURL").get;
	Object.defineProperty(XMLHttpRequest.prototype, "responseURL", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.responseURL", "3p" : is3p});
			return (is3p) ? '' : _responseURL.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseURL").get, _responseURL);

	let _status = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "status").get;
	Object.defineProperty(XMLHttpRequest.prototype, "status", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.status", "3p" : is3p});
			return (is3p) ? 0 : _status.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "status").get, _status);

	let _statusText = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "statusText").get;
	Object.defineProperty(XMLHttpRequest.prototype, "statusText", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.statusText", "3p" : is3p});
			return (is3p) ? '' : _statusText.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "statusText").get, _statusText);

	let _getResponseHeader = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "getResponseHeader").value;
	Object.defineProperty(XMLHttpRequest.prototype, "getResponseHeader", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.getResponseHeader", "3p" : is3p});
			return (is3p) ? null : _getResponseHeader.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "getResponseHeader").value, _getResponseHeader);

	let _response = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "response").get;
	Object.defineProperty(XMLHttpRequest.prototype, "response", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.response", "3p" : is3p});
			return (is3p) ? '' : _response.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "response").get, _response);

	let _responseText = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseText").get;
	Object.defineProperty(XMLHttpRequest.prototype, "responseText", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.responseText", "3p" : is3p});
			return (is3p) ? '' : _responseText.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseText").get, _responseText);

	let _send = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "send").value;
	let _readyState = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "readyState").get;
	Object.defineProperty(XMLHttpRequest.prototype, "send", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "XHR.send", "3p" : is3p});
			if(is3p && _readyState.apply(this) === 1){ // Only if opened
				this.dispatchEvent(new ProgressEvent("error"));
				this.dispatchEvent(new ProgressEvent('loadend'));
			}
			else return _send.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "send").value, _send);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}