// Jakub Kołacz 337772

// stworzenie mapy
var map = L.map('map').setView([52.226, 21.01], 16);
var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    minZoom: 3,
    attribution: '&copy; OpenStreetMap'
}).addTo(map);

var orto = L.tileLayer.wms('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    minZoom: 3,
    attribution: '&copy; ESRI World Imagery'
});

const CREATE = (typeof FreeDraw !== 'undefined' && FreeDraw.CREATE) ?? 1;
const EDIT = (typeof FreeDraw !== 'undefined' && FreeDraw.EDIT) ?? 2;
const DELETE = (typeof FreeDraw !== 'undefined' && FreeDraw.DELETE) ?? 4;
const APPEND = (typeof FreeDraw !== 'undefined' && FreeDraw.APPEND) ?? 8;
const ALL = (typeof FreeDraw !== 'undefined' && FreeDraw.ALL) ?? (CREATE | EDIT | DELETE | APPEND);
const NONE = (typeof FreeDraw !== 'undefined' && FreeDraw.NONE) ?? 0;

document.getElementById('opis').style.display = "none";
document.getElementById('wynik').style.display = "block";
document.getElementById('wynik').innerHTML = "<b><u><i>Witaj na Geoportalu JK!</i></u></b>";

var layer_roads;
var layer_buildings;

// wczytywanie dróg
fetch('dane_roads.json')
    .then(response => response.json())
    .then(data => {
        layer_roads = L.geoJSON(data, {
            style: function (feature) {
                return {
                    color: "green",
                    weight: 7,
                    opacity: 0.7
                };
            },
            onEachFeature: function (feature, layer) {
                if (feature.properties && feature.properties.name) {
                    layer.bindPopup(feature.properties.name);
                }
            }
        }).addTo(map);
    })
    .catch(err => console.log("Błąd wczytywania dróg:", err));

// wczytywanie budynków
fetch('dane_buildings.json')
    .then(response => response.json())
    .then(data => {
        layer_buildings = L.geoJSON(data, {
            style: function (feature) {
                return {
                    color: "black",
                    weight: 1,
                    fillColor: "blue",
                    fillOpacity: 0.5
                };
            },
            onEachFeature: function (feature, layer) {
                if (feature.properties["addr:housenumber"] && feature.properties["addr:street"]) {
                    layer.bindPopup(feature.properties["addr:street"] + " " + feature.properties["addr:housenumber"]);
                } else {
                    if (feature.properties["addr:street"]) {
                        layer.bindPopup(feature.properties["addr:street"]);
                    }
                }
            }
        }).addTo(map);
    })
    .catch(err => console.log('Błąd wczytywania budynków:', err));

// dodanie freeDraw
const freeDraw = new FreeDraw({ mode: CREATE | EDIT | APPEND });
map.addLayer(freeDraw);
freeDraw.mode(NONE);
freeDraw.on('markers', function (event) {
    console.log("Markers:", event.latLngs);
});

let info_switch = false;

// anuluj rysowanie, gdy naciśnięty esc
document.addEventListener('keydown', event => {
    event.key === 'Escape' && freeDraw.cancel();
});
// ruch myszką
document.getElementById('move').addEventListener('click', function () {
    freeDraw.mode(NONE);
    document.getElementById('opis').style.display = "none";
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
    document.getElementById('wynik').style.display = "none";
});
// rysowanie
document.getElementById('draw').addEventListener('click', function () {
    freeDraw.mode(CREATE | EDIT | APPEND);
    document.getElementById('opis').style.display = "none";
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
    document.getElementById('wynik').style.display = "block";
    document.getElementById('wynik').innerHTML = "<b>Narysuj kształt na mapie za pomocą myszki.</b><br>Naciśnij klawisz esc, aby anulować rysowanie kształtu.";
});
// usuwanie
document.getElementById('delete').addEventListener('click', function () {
    freeDraw.mode(DELETE);
    if (layer_buildings) {
        layer_buildings.eachLayer(function (layer) {
            layer_buildings.resetStyle(layer);
        });
    }
    document.getElementById('opis').style.display = "none";
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
    document.getElementById('wynik').style.display = "block";
    document.getElementById('wynik').innerHTML = "<b>Kliknij na kształt, który chcesz usunąć.</b>";
});
// czy na pewno chcesz usunac
document.getElementById('czy_usunac').addEventListener('click', function () {
    document.getElementById('opis').style.display = "none";
    document.getElementById('wynik').style.display = "none";
    document.getElementById('czy_na_pewno_usunac').style.display = "block";
});
document.getElementById('cancel').addEventListener('click', function () {
    document.getElementById('opis').style.display = "none";
    document.getElementById('wynik').style.display = "none";
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
});
// czyszczenie
document.getElementById('clear').addEventListener('click', function () {
    freeDraw.clear();
    if (layer_buildings) {
        layer_buildings.eachLayer(function (layer) {
            layer_buildings.resetStyle(layer);
        });
    }
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
    document.getElementById('wynik').style.display = "block";
    document.getElementById('wynik').innerHTML = "Wyczyszczono wszystkie kształty.";
});
// info
document.getElementById('info').addEventListener('click', function () {
    info_switch = !info_switch;
    if (info_switch) {
        document.getElementById('czy_na_pewno_usunac').style.display = "none";
        document.getElementById('opis').style.display = "block";
        document.getElementById('wynik').style.display = "none";
    } else {
        document.getElementById('czy_na_pewno_usunac').style.display = "none";
        document.getElementById('opis').style.display = "none";
        document.getElementById('wynik').style.display = "none";
    }
});
function wyciagnij_sciezki(layer) {
    if (typeof layer.getLatLngs !== 'function') return [];
    let raw = layer.getLatLngs();
    let sciezki = [];
    function rekurencja(obj) {
        if (Array.isArray(obj) && obj.length > 0 && obj[0] && (typeof obj[0].lat !== 'undefined')) {
            sciezki.push(obj);
            return;
        }
        if (Array.isArray(obj)) {
            obj.forEach(element => rekurencja(element));
        }
    }
    rekurencja(raw);
    return sciezki;
}
function czy_w_poligonie(point, polygon) {
    if (!point || typeof point.lat === 'undefined') return false;
    var x = point.lat, y = point.lng;
    var inside = false;
    for (var i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        var xi = polygon[i].lat, yi = polygon[i].lng;
        var xj = polygon[j].lat, yj = polygon[j].lng;
        var intersect = ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) {
            inside = !inside;
        }
    }
    return inside;
}
function przeciecie_odcinkow(p1, p2, p3, p4) {
    if (!p1 || !p2 || !p3 || !p4) return false;
    if (typeof p1.lat === 'undefined' || typeof p2.lat === 'undefined') return false;
    var det, gamma, lambda;
    det = (p2.lng - p1.lng) * (p4.lat - p3.lat) - (p4.lng - p3.lng) * (p2.lat - p1.lat);
    if (det === 0) {
        return false;
    } else {
        lambda = ((p4.lng - p3.lng) * (p4.lat - p1.lat) + (p3.lat - p4.lat) * (p4.lng - p1.lng)) / det;
        gamma = ((p1.lng - p2.lng) * (p4.lat - p1.lat) + (p2.lat - p1.lat) * (p4.lng - p1.lng)) / det;
        return (0 <= lambda && lambda <= 1) && (0 <= gamma && gamma <= 1);
    }
}
// wyznaczenie
document.getElementById('run').addEventListener('click', function () {
    info_switch = false;
    document.getElementById('czy_na_pewno_usunac').style.display = "none";
    document.getElementById('opis').style.display = "none";
    document.getElementById('wynik').style.display = "block";
    const shapes = freeDraw.all();
    if (shapes.length === 0) {
        document.getElementById('wynik').innerHTML = "Najpierw narysuj obszar.";
        return;
    }
    if (layer_buildings) {
        layer_buildings.eachLayer(function (layer) {
            layer_buildings.resetStyle(layer);
        });
    }
    let detected_streets = [];
    let detected_innerstreets = [];
    let roads_checked_count = 0;
    console.log("Start analizy.");
    shapes.forEach(layer => {
        if (!layer_roads) {
            console.log("Błąd: layer_roads nie jest załadowane.");
            return;
        }
        let polygon_points = layer.getLatLngs()[0];
        if (!polygon_points && layer.getLatLngs().length > 0) {
            polygon_points = layer.getLatLngs();
        }
        layer_roads.eachLayer(function (layer) {
            roads_checked_count++;
            let wszystkie_sciezki = wyciagnij_sciezki(layer);
            let intersects = false;
            for (let road_points of wszystkie_sciezki) {
                for (let pt of road_points) {
                    if (pt && typeof pt.lat !== 'undefined') {
                        if (czy_w_poligonie(pt, polygon_points)) {
                            intersects = true;
                            break;
                        }
                    }
                }
                if (intersects) break;
                if (road_points.length > 1) {
                    for (let i = 0; i < road_points.length - 1; i++) {
                        let r1 = road_points[i];
                        let r2 = road_points[i + 1];
                        if (!r1 || !r2 || typeof r1.lat === 'undefined' || typeof r2.lat === 'undefined') {
                            continue;
                        }
                        for (let j = 0; j < polygon_points.length - 1; j++) {
                            let p1 = polygon_points[j];
                            let p2 = polygon_points[j + 1];
                            if (przeciecie_odcinkow(r1, r2, p1, p2)) {
                                intersects = true;
                                break;
                            }
                        }
                        if (!intersects) {
                            let p1 = polygon_points[polygon_points.length - 1];
                            let p2 = polygon_points[0];
                            if (przeciecie_odcinkow(r1, r2, p1, p2)) {
                                intersects = true;
                            }
                        }
                        if (intersects) break;
                    }
                }
                if (intersects) break;
            }
            if (intersects) {
                let props = layer.feature.properties;
                if (props.name) {
                    detected_streets.push(props.name);
                }
                if (props.innername) {
                    detected_innerstreets.push(props.innername);
                }
            }
        });
    });
    console.log("Sprawdzono dróg:", roads_checked_count);
    // usuwanie duplikatów:
    detected_streets = [...new Set(detected_streets)];
    detected_innerstreets = [...new Set(detected_innerstreets)];
    console.log("Znalezione ulice:", detected_streets);
    console.log("Znalezione ulice wewnętrzne:", detected_innerstreets);
    if (detected_streets.length === 0 && detected_innerstreets.length === 0) {
        document.getElementById('wynik').innerHTML = "Brak przecięć z ulicami.";
    } else {
        document.getElementById('wynik').innerHTML = "Zaznaczono budynki z utrudnionym dojazdem.";
    }
    if (layer_buildings) {
        layer_buildings.eachLayer(function (layer) {
            let props = layer.feature.properties;
            let czy_podswietlic_wewnetrzna = false;
            let czy_podswietlic_ogolna = false;
            if (props['addr:street'] && detected_streets.includes(props['addr:street'])) {
                czy_podswietlic_ogolna = true;
            }
            if (props['addr:innerstreet'] && detected_innerstreets.includes(props['addr:innerstreet'])) {
                czy_podswietlic_wewnetrzna = true;
            }
            if (czy_podswietlic_ogolna) {
                layer.setStyle({
                    color: 'orange',
                    fillColor: 'orange',
                    fillOpacity: 0.6,
                    weight: 2
                });
            }
            if (czy_podswietlic_wewnetrzna) {
                layer.setStyle({
                    color: 'red',
                    fillColor: 'red',
                    fillOpacity: 0.7,
                    weight: 3
                });
                layer.bringToFront();
            }
        });
    }
});
// wybór warstwy:
var baseLayers = {
    "Open Street Map": osm,
    "Ortofotomapa&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;": orto
};

L.control.layers(baseLayers).addTo(map);

// legenda
var legenda = L.control({position: 'bottomleft'});
legenda.onAdd = function (map) {
    var div = L.DomUtil.create('div', 'info legend');
    var items = [
        { label: "Drogi", color: "green", type: "line" },
        { label: "Budynki", color: "blue", type: "square" },
        { label: "Utrudniony dostęp", color: "orange", type: "square" },
        { label: "Bardzo utrudniony dostęp", color: "red", type: "square" }
    ];
    div.innerHTML += '<strong>Legenda</strong><br>';
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var style = '';
        if (item.type === 'line') {
            style = 'background:' + item.color + '; height: 5px; margin-top: 6px;';
        } else {
            style = 'background:' + item.color + ';';
        }
        div.innerHTML +=
            '<i style="' + style + '"></i> ' +
            item.label + '<br>';
    }
    return div;
}
legenda.addTo(map);