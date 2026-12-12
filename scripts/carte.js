/* ==========================
   GOOGLE SHEET
========================== */

const CSV_URL =
"https://docs.google.com/spreadsheets/d/12Zo6EKHmgA-NlKnUbjerfRS78BH34dO-dhYuq5RcNls/gviz/tq?tqx=out:csv&gid=545961012";

/* ==========================
   CARTE
========================== */

const map = L.map("map").setView(
    [47.482,-2.475],
    14
);

const PENESTIN_CENTER = [47.482,-2.475];

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("btnRecenter")
        .addEventListener("click", () => {

            map.setView(
                PENESTIN_CENTER,
                14
            );

            fermerPanel();
        });
});
const penestinBounds = [
    [47.42, -2.57], // sud-ouest
    [47.55, -2.36]  // nord-est
];

map.setMaxBounds(penestinBounds);
map.options.maxBoundsViscosity = 1.0;

map.setMinZoom(13);

const markers = [];
let pointCourant = null;
      
/* ==========================
   FONDS DE CARTE
========================== */
const osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom:19,
        attribution:"© OpenStreetMap"
    }
);

const topo = L.tileLayer(
    "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    {
        maxZoom:17,
        attribution:"© OpenTopoMap"
    }
);

const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution:"© Esri"
    }
);

osm.addTo(map);


const AddFicheControl = L.Control.extend({

    options:{
        position:'topleft'
    },

    onAdd:function(){

        const container = L.DomUtil.create(
            'div',
            'leaflet-bar leaflet-control leaflet-control-addfiche'
        );

        container.innerHTML =
            '<a href="identification+formulaire.html" title="Ajouter un élément">+</a>';

        L.DomEvent.disableClickPropagation(container);

        return container;
    }
});

map.addControl(new AddFicheControl());

const BasemapControl = L.Control.extend({

    options:{
        position:'topleft'
    },

    onAdd:function(){

        const container = L.DomUtil.create(
            'div',
            'leaflet-bar leaflet-control leaflet-control-basemap'
        );

        container.innerHTML =
            '<a href="#" title="Fonds de carte">🗺️</a>';

        container.onclick = function(){

            toggleBasemapPanel();

            return false;
        };

        return container;
    }
});

map.addControl(new BasemapControl());

function toggleBasemapPanel(){

    document
        .getElementById("basemapPanel")
        .classList
        .toggle("open");
}

function changeBaseMap(type,element){

    if(map.hasLayer(osm)) map.removeLayer(osm);
    if(map.hasLayer(topo)) map.removeLayer(topo);
    if(map.hasLayer(satellite)) map.removeLayer(satellite);
   

    if(type==="osm") osm.addTo(map);
    if(type==="topo") topo.addTo(map);
    if(type==="satellite") satellite.addTo(map);
   

    document
        .querySelectorAll(".basemap-item")
        .forEach(el => el.classList.remove("active"));

    element.classList.add("active");
}
      
/* ==========================
   ICÔNES PATPEN
========================== */

/* Récupérer le chemin de l'icone correspondant à la catégorie passée en paramètre */
function getIconUrl(categorie){
    return document.getElementById(categorie).src;
}

/* ==========================
   PHOTO GOOGLE DRIVE
========================== */

function getDriveImage(url){

    if (!url) return "";

    let fileId = "";

    // Format file/d/XXXX
    let match = url.match(/\/d\/([^\/]+)/);

    if (match) {
        fileId = match[1];
    }

    // Format ?id=XXXX
    if (!fileId) {

        match = url.match(/[?&]id=([^&]+)/);

        if (match) {
            fileId = match[1];
        }
    }

    if (fileId) {

        const imageUrl =
            `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;

        console.log("PHOTO ORIGINE =", url);
        console.log("PHOTO CONVERTIE =", imageUrl);

        return imageUrl;
    }

    return url;
}

      
/* ==========================
   PANNEAU
========================== */
      
function ouvrirPanel(data){

    pointCourant = data;

    document.getElementById("ficheTitre")
        .textContent = data.nom || "";

    document.getElementById("ficheDescription")
        .textContent = data.description || "";

    document.getElementById("ficheCategorie")
        .textContent = data.categorie || "";

    document.getElementById("ficheCommune")
        .textContent = data.commune || "";

    document.getElementById("ficheAdresse")
        .textContent = data.adresse || "";

    const photo =
        document.getElementById("fichePhoto");

    if(data.photo){

        photo.src = data.photo;
        photo.style.display = "block";

    }else{

        photo.style.display = "none";
    }

    document.getElementById("fichePanel")
        .classList.add("open");
}

function fermerPanel(){

    document.getElementById("fichePanel")
        .classList.remove("open");
}


      
function ouvrirFicheComplete(){

    if(!pointCourant) return;

    window.open(
        "fiche.html?id=" + pointCourant.id,
        "_blank"
    );

}



      
/* ==========================
   CHARGEMENT DES FICHES
========================== */

 
Papa.parse(CSV_URL,{

    download:true,

    header:true,

    skipEmptyLines:true,

    complete:function(results){

        results.data.forEach(function(fiche){

            const statut = String(fiche.statut || "").trim().toLowerCase();

            if (statut !== "valider") {
                return;
            }

            console.log(fiche);

            const lat = parseFloat(fiche.latitude);

            const lng = parseFloat(fiche.longitude);

            if(isNaN(lat) || isNaN(lng)){
                return;
            }

            const nom = fiche.nom || "";

            const description = fiche.description || "";

            const categorie = fiche.categorie || "";

            const commune = fiche.commune || "";

            const adresse = fiche.adresse || "";

            const photo = getDriveImage(fiche.photos || "");

            const marker = L.marker(
                [lat,lng],
                {
                    icon:L.icon({

                        iconUrl:getIconUrl(
                            categorie
                        ),

                        iconSize:[40,40],

                        iconAnchor:[20,40]
                    })
                }
            ).addTo(map);

            markers.push(marker);

            marker.on("click", function(){

                ouvrirPanel({

                    id: fiche.id,
                    nom:nom,
                    description:description,
                    categorie:categorie,
                    commune:commune,
                    adresse:adresse,
                    photo:photo

                });

            });

        });

        if(markers.length){

            const group = L.featureGroup(markers);

            map.fitBounds(
                group.getBounds(),
                {
                    padding:[30,30]
                }
            );
        }

    },

    error:function(error){

        console.error(
            "Erreur de chargement CSV :",
            error
        );
    }
});