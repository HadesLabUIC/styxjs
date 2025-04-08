{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	Object.defineProperty(window, "cookies"+UXID, {
		value: {},
		writeable: false, enumerable: false
	});

	let newEntry = function(key){
		return window["cookies"+UXID][key] = {"set" : new XX.O["Set"], "get" : new XX.O["Set"], "getAll" : false};;
	}

	let is3pCookieRead = function(){
		return (XX.I3PC()) ? XX.findTopLevelParent() : "1p";
	}

	let _cookie_get = Object.getOwnPropertyDescriptor(Document.prototype, "cookie").get;
	let _cookie_set = Object.getOwnPropertyDescriptor(Document.prototype, "cookie").set;

	Object.defineProperty(Document.prototype, "cookie", {
		get: function(){
			let key = is3pCookieRead();
			if(!(key in window["cookies"+UXID])) newEntry(key);
			
			window["cookies"+UXID][key]["getAll"] = true;
			return _cookie_get.apply(this);
		},
		set: function(){
			let pair = XX.O["String.split"].apply(arguments[0], [";"])[0];
			let parts = XX.O["String.split"].apply(pair, ["="]);
			let cookieName = XX.O["String.trim"].apply(XX.O["Array.shift"].apply(parts, []), []);
			
			let key = is3pCookieRead();
			if(!(key in window["cookies"+UXID])) newEntry(key);

			XX.O["Set.add"].apply(window["cookies"+UXID][key]["set"], [cookieName]);
			_cookie_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});

	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "cookie").get, _cookie_get);
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "cookie").set, _cookie_set);


	let _cookieStore_getAll = Object.getOwnPropertyDescriptor(CookieStore.prototype, "getAll").value;
	Object.defineProperty(CookieStore.prototype, "getAll", {
		value: function(){
			let cookieName;
			if(arguments.length){
				if(typeof arguments[0] == "string") cookieName = arguments[0];
				if(arguments[0]["name"]) cookieName = arguments[0]["name"];
			}

			let key = is3pCookieRead();
			if(!(key in window["cookies"+UXID])) newEntry(key);

			if(cookieName) XX.O["Set.add"].apply(window["cookies"+UXID][key]["get"], [cookieName]);
			else window["cookies"+UXID][key]["getAll"] = true;
			return _cookieStore_getAll.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(CookieStore.prototype, "getAll").value, _cookieStore_getAll);

	let _cookieStore_get = Object.getOwnPropertyDescriptor(CookieStore.prototype, "get").value;
	Object.defineProperty(CookieStore.prototype, "get", {
		value: function(){
			let cookieName;
			if(arguments.length){
				if(typeof arguments[0] == "string") cookieName = arguments[0];
				if(arguments[0]["name"]) cookieName = arguments[0]["name"];
			}

			let key = is3pCookieRead();
			if(!(key in window["cookies"+UXID])) newEntry(key);

			if(cookieName) XX.O["Set.add"].apply(window["cookies"+UXID][key]["get"], [cookieName]);
			return _cookieStore_get.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(CookieStore.prototype, "getAll").value, _cookieStore_get);

	let _cookieStore_set = Object.getOwnPropertyDescriptor(CookieStore.prototype, "set").value;
	Object.defineProperty(CookieStore.prototype, "set", {
		value: function(){
			let cookieName;
			if(typeof arguments[0] == "string") cookieName = arguments[0];
			else cookieName = arguments[0]["name"]

			let key = is3pCookieRead();
			if(!(key in window["cookies"+UXID])) newEntry(key);

			XX.O["Set.add"].apply(window["cookies"+UXID][key]["set"], [cookieName]);
			return _cookieStore_set.apply(this, arguments);
		},
		configurable: true,
		enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(CookieStore.prototype, "getAll").value, _cookieStore_set);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}