{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let recordAccess = window["recordAccess"+UXID];

	Object.defineProperty(window, "localStorage"+UXID, {value: {}, writeable: false, enumerable: false});
	Object.defineProperty(window, "sessionStorage"+UXID, {value: {}, writeable: false, enumerable: false});

	let _length = Object.getOwnPropertyDescriptor(Storage.prototype, "length").get;
	let _key = Object.getOwnPropertyDescriptor(Storage.prototype, "key").value;
	let _getItem = Object.getOwnPropertyDescriptor(Storage.prototype, "getItem").value;
	let _setItem = Object.getOwnPropertyDescriptor(Storage.prototype, "setItem").value;
	let _removeItem = Object.getOwnPropertyDescriptor(Storage.prototype, "removeItem").value;
	let _clear = Object.getOwnPropertyDescriptor(Storage.prototype, "clear").value;

	Object.defineProperty(Storage.prototype, "length", {
		get: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.length", "3p" : is3p});
			if(is3p) return (this === localStorage) ? Object.keys(window["localStorage"+UXID]).length : Object.keys(window["sessionStorage"+UXID]).length;
			return _length.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "length").get, _length);

	Object.defineProperty(Storage.prototype, "key", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.key", "3p" : is3p});
			if(is3p){
				let keys = Object.keys(((this === localStorage) ? window["localStorage"+UXID] : window["sessionStorage"+UXID]));
				return (arguments[0] < 0 || arguments[0] >= keys.length) ? null : keys[arguments[0]];
			}
			return _key.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "key").value, _key);

	Object.defineProperty(Storage.prototype, "getItem", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.getItem", "3p" : is3p});
			if(is3p){
				let storage = (this === localStorage) ? window["localStorage"+UXID] : window["sessionStorage"+UXID];
				return (arguments[0] in storage) ? storage[arguments[0]] : null;
			}
			return _getItem.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "getItem").value, _getItem);

	Object.defineProperty(Storage.prototype, "setItem", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.setItem", "3p" : is3p});
			if(is3p) ((this === localStorage) ? window["localStorage"+UXID] : window["sessionStorage"+UXID])[arguments[0]] = String(arguments[1]);
			else return _setItem.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "setItem").value, _setItem);

	Object.defineProperty(Storage.prototype, "removeItem", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.removeItem", "3p" : is3p});
			if(is3p) delete ((this === localStorage) ? window["localStorage"+UXID] : window["sessionStorage"+UXID])[arguments[0]];
			else return _removeItem.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "removeItem").value, _removeItem);

	Object.defineProperty(Storage.prototype, "clear", {
		value: function(){
			let is3p = XX.I3PC();
			recordAccess({"api" : "storage.clear", "3p" : is3p});
			if(is3p){
				let storage = (this === localStorage) ? window["localStorage"+UXID] : window["sessionStorage"+UXID];
				for(const key of Object.keys(storage)) delete storage[key];
			} else return _clear.apply(this, arguments);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Storage.prototype, "clear").value, _clear);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}