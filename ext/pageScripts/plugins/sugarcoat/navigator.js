{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let recordAccess = window["recordAccess"+UXID];

	let _doNotTrack = Object.getOwnPropertyDescriptor(Navigator.prototype, "doNotTrack").get;
	Object.defineProperty(Navigator.prototype, "doNotTrack", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.doNotTrack", "3p" : is3p});
			return (is3p) ? '1' : _doNotTrack.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "doNotTrack").get, _doNotTrack);

	let _productSub = Object.getOwnPropertyDescriptor(Navigator.prototype, "productSub").get;
	Object.defineProperty(Navigator.prototype, "productSub", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.productSub", "3p" : is3p});
			return (is3p) ? 20030109 : _productSub.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "productSub").get, _productSub);

	let _vendor = Object.getOwnPropertyDescriptor(Navigator.prototype, "vendor").get;
	Object.defineProperty(Navigator.prototype, "vendor", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.vendor", "3p" : is3p});
			return (is3p) ? '' : _vendor.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "vendor").get, _vendor);

	let _appVersion = Object.getOwnPropertyDescriptor(Navigator.prototype, "appVersion").get;
	Object.defineProperty(Navigator.prototype, "appVersion", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.appVersion", "3p" : is3p});
			return (is3p) ? '5.0' : _appVersion.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "appVersion").get, _appVersion);

	let _platform = Object.getOwnPropertyDescriptor(Navigator.prototype, "platform").get;
	Object.defineProperty(Navigator.prototype, "platform", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.platform", "3p" : is3p});
			return (is3p) ? '' : _platform.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "platform").get, _platform);

	let _userAgent = Object.getOwnPropertyDescriptor(Navigator.prototype, "userAgent").get;
	Object.defineProperty(Navigator.prototype, "userAgent", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "navigator.userAgent", "3p" : is3p});
			return (is3p) ? 'Mozilla/5.0' : _userAgent.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Navigator.prototype, "userAgent").get, _userAgent);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}