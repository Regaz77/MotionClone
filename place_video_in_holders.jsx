// After Effects script: place one long video above the layers of every HOLDER comp,
// each holder shows the part of the video that matches its position in the MAIN/FINAL timeline.
//   HOLDER 1 -> video 0 .. d1,  HOLDER 2 -> d1 .. d1+d2,  ...  HOLDER 10, then HOLDER END.
// Run in the Modern Cinematic Slideshow project: File > Scripts > Run Script File...
// Undo is one step (Edit > Undo) because everything is wrapped in an undo group.

(function () {
    var PUT_ON_TOP = false;  // false: video goes directly BELOW the adjustment layers ([#FX], [#CC]) so they sit above it
    var proj = app.project;
    if (!proj) { alert("Open the project first."); return; }

    var f = File.openDialog("Choose the video to place in the holders");
    if (!f) return;

    // Holders in order: HOLDER 1..10, then HOLDER END
    var names = [];
    for (var n = 1; n <= 10; n++) names.push("HOLDER " + n);
    names.push("HOLDER END");

    var holders = [];
    for (var i = 1; i <= proj.numItems; i++) {
        var it = proj.item(i);
        if (it instanceof CompItem) {
            for (var k = 0; k < names.length; k++) {
                if (it.name === names[k]) holders[k] = it;
            }
        }
    }
    for (var k = 0; k < names.length; k++) {
        if (!holders[k]) { alert("Missing comp: " + names[k]); return; }
    }


    // Absolute time (in the top-level MAIN/FINAL comp) at which this comp's time 0 plays.
    // Walks up through every comp that uses it, adding each layer's start time.
    function isTop(c) { return /^(MAIN|FINAL)/i.test(c.name); }
    function absStart(comp, seen) {
        if (isTop(comp)) return { t: 0, ok: true, warn: "" };
        seen = seen || {};
        if (seen[comp.id]) return null;
        seen[comp.id] = true;
        var best = null, parents = comp.usedIn;
        for (var p = 0; p < parents.length; p++) {
            var par = parents[p];
            for (var li = 1; li <= par.numLayers; li++) {
                var lay = par.layer(li);
                if (lay.source !== comp) continue;
                var up = absStart(par, seen);
                if (!up) continue;
                var warn = up.warn;
                if (lay.stretch !== 100 || lay.timeRemapEnabled) warn += " [speed/time-remap on layer '" + lay.name + "' in " + par.name + "]";
                var r = { t: up.t + lay.startTime, ok: up.ok, warn: warn };
                if (!best || (up.ok && !best.ok)) best = r;
                if (best.ok) break;
            }
            if (best && best.ok) break;
        }
        delete seen[comp.id];
        return best;
    }

    app.beginUndoGroup("Place video in holders");
    try {
        var footage = proj.importFile(new ImportOptions(f));
        var report = [];
        var warns = [];
        for (var k = 0; k < holders.length; k++) {
            var comp = holders[k];
            var ab = absStart(comp);
            if (!ab) { warns.push(comp.name + ": not found in the main timeline, using 0"); ab = { t: 0, warn: "" }; }
            else if (ab.warn) warns.push(comp.name + ": " + ab.warn);
            var offset = ab.t; // video time = main timeline time, so it stays in sync with the audio
            var layer = comp.layers.add(footage);
            // Source time at comp time 0 = offset  ->  startTime = -offset
            layer.startTime = -offset;
            layer.inPoint = 0;
            if (offset + comp.duration > footage.duration + 0.001) warns.push(comp.name + ": video ends at " + footage.duration.toFixed(1) + "s but this holder needs up to " + (offset + comp.duration).toFixed(1) + "s");
            layer.outPoint = Math.min(comp.duration, footage.duration - offset);
            layer.name = "VIDEO " + offset.toFixed(2) + "s-" + (offset + comp.duration).toFixed(2) + "s";
            if (PUT_ON_TOP) {
                layer.moveToBeginning();
            } else {
                // place directly below the last adjustment layer / effect layer ([#...]) in the comp
                var anchor = null;
                for (var j = 1; j <= comp.numLayers; j++) {
                    var L = comp.layer(j);
                    if (L === layer) continue;
                    if (L.adjustmentLayer || L.name.charAt(0) === "[") anchor = L;
                }
                if (anchor) layer.moveAfter(anchor); else layer.moveToEnd();
            }
            // Fit to comp if sizes differ
            if (footage.width !== comp.width || footage.height !== comp.height) {
                var s = Math.max(comp.width / footage.width, comp.height / footage.height) * 100;
                layer.property("Scale").setValue([s, s]);
            }
            report.push(comp.name + ": comp 0.00-" + comp.duration.toFixed(2) + "s  <-  video " +
                        offset.toFixed(2) + "-" + (offset + comp.duration).toFixed(2) + "s");
        }
        alert("Done.\n\n" + report.join("\n") + (warns.length ? "\n\nCheck:\n" + warns.join("\n") : ""));
    } catch (e) {
        alert("Error: " + e.toString() + (e.line ? " (line " + e.line + ")" : ""));
    } finally {
        app.endUndoGroup();
    }
})();
