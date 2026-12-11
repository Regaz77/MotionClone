// After Effects script: place one long video above the layers of every PH_xx comp (History Timeline project),
// each holder showing the next consecutive slice of the video.
//   PH_01 -> video 0 .. d1,  PH_02 -> d1 .. d1+d2,  ...  PH_17.
// Run in the Modern Cinematic Slideshow project: File > Scripts > Run Script File...
// Undo is one step (Edit > Undo) because everything is wrapped in an undo group.

(function () {
    var proj = app.project;
    if (!proj) { alert("Open the project first."); return; }

    var f = File.openDialog("Choose the video to place in the holders");
    if (!f) return;

    // Placeholders in order: PH_01 .. PH_17
    var names = [];
    for (var n = 1; n <= 17; n++) names.push("PH_" + (n < 10 ? "0" : "") + n);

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

    app.beginUndoGroup("Place video in PH comps");
    try {
        var footage = proj.importFile(new ImportOptions(f));
        var total = 0, report = [];
        for (var k = 0; k < holders.length; k++) total += holders[k].duration;
        if (total > footage.duration + 0.001) {
            alert("Warning: holders total " + total.toFixed(2) + "s but the video is only " +
                  footage.duration.toFixed(2) + "s. The last holders will run out of footage.");
        }

        var offset = 0; // where in the video this holder starts
        for (var k = 0; k < holders.length; k++) {
            var comp = holders[k];
            var layer = comp.layers.add(footage);
            // Source time at comp time 0 = offset  ->  startTime = -offset
            layer.startTime = -offset;
            layer.inPoint = 0;
            layer.outPoint = Math.min(comp.duration, footage.duration - offset);
            layer.name = "VIDEO " + offset.toFixed(2) + "s-" + (offset + comp.duration).toFixed(2) + "s";
            // Template rule: media goes UNDER the layer named "Drop Photo/Video Under This Layer!!!"
            var anchor = null;
            for (var j = 1; j <= comp.numLayers; j++) {
                var L = comp.layer(j);
                if (L !== layer && L.name.indexOf("Drop Photo/Video Under This Layer") === 0) anchor = L;
            }
            if (anchor) layer.moveAfter(anchor); else layer.moveToEnd();
            // Fit to comp if sizes differ
            if (footage.width !== comp.width || footage.height !== comp.height) {
                var s = Math.max(comp.width / footage.width, comp.height / footage.height) * 100;
                layer.property("Scale").setValue([s, s]);
            }
            report.push(comp.name + ": comp 0.00-" + comp.duration.toFixed(2) + "s  <-  video " +
                        offset.toFixed(2) + "-" + (offset + comp.duration).toFixed(2) + "s");
            offset += comp.duration;
        }
        alert("Done.\n\n" + report.join("\n"));
    } catch (e) {
        alert("Error: " + e.toString() + (e.line ? " (line " + e.line + ")" : ""));
    } finally {
        app.endUndoGroup();
    }
})();
