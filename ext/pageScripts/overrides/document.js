{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _write = Document.prototype.write;
	XX.ORIGINAL("document.write", _write);
	Document.prototype.write = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden document.write");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("document.write");
			
			try{
				let originalArgument = arguments[0];
				let result = XX.rewriteMarkup(originalArgument, true);
				let rewritten = result.markup;
				let CSPListeners = result.CSPListeners;
				_write.apply(this, [rewritten]);
				XX.addCSPListeners(CSPListeners);
				return;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("document.write");
				XX.setActiveFrame(activeFrame); // reset active frame after *possible* execution, e.g., if scripts were written
			}
		}
		return _write.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "write").value, _write);
	XX.OVERRIDE("document.write", Document.prototype.write);

	let _writeln = Document.prototype.writeln;
	XX.ORIGINAL("document.writeln", _writeln);
	Document.prototype.writeln = function(){
		return XX.OR["document.write"].apply(this, arguments); // Same as document.write
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Document.prototype, "writeln").value, _writeln);
	XX.OVERRIDE("document.writeln", Document.prototype.writeln);

	XX.ORIGINAL("document.createTextNode", Document.prototype.createTextNode);
	XX.ORIGINAL("document.createElement", Document.prototype.createElement);
	XX.ORIGINAL("document.createRange", Document.prototype.createRange);


	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}