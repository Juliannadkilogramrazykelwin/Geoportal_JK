// Jakub Kołacz 337772

(function () {
    if (typeof L === 'undefined' || typeof L.Point !== 'function') {
        console.log("Patch pominięty.");
        return;
    }
    const o_point = L.Point;
    let czy_potrzeba_patch = false;
    try {
        o_point(1, 2);
    } catch (e) {
        czy_potrzeba_patch = true;
    }
    if (!czy_potrzeba_patch) {
        console.log("Patch niepotrzebny.");
        return;
    }
    const p_point = function(x, y, r) {
        if (!(this instanceof o_point)) {
            return new o_point(x, y, r);
        }
        o_point.call(this, x, y, r);
    };
    p_point.prototype = o_point.prototype;
    L.Point = p_point;
    if (typeof L.Point !== 'function') {
        L.Point = function(x, y, r) {
            return new L.Point(x, y, r);
        };
    }
    console.log("Patch uruchomiony.");
})();