{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	Object.defineProperty(window, "sugarcoatAccesses"+UXID, {
		value: new XX.O["Array"](),
		writeable: false, enumerable: false
	});

	Object.defineProperty(window, "recordAccess"+UXID, {
		value: function(data){
			if(!data['3p']) return;
			data["script"] = XX.CSURL();
			XX.O["Array.push"].apply(window["sugarcoatAccesses"+UXID], [data]);
		},
		writeable: false, enumerable: false
	});

	console.log("--- CUSTOM SugarCoat OVERRIDE ---");
	document.currentScript.remove(); // Remove self
}