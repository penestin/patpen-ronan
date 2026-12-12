const WEBAPP_URL = "https://script.google.com/macros/s/AKfycbx4n1FdZuN-jMrM3myRBQzR8PNpPQP6CvVGW1boaHH07MkEtvzHYd9PX7c40mepltmc7w/exec";

/*******************
** INITIALISATION **
*******************/

let currentStep = 1;
let finalStep = document.querySelectorAll(".page").length;

let currentPhotoNbr = 1;

let data;

// Stockage temporaire des images
const photosMap = new Map();

// Position par défaut sur la map
let lat = 47.483000;
let lng = -2.480000;

document.getElementById("lat").value=lat;
document.getElementById("lng").value=lng;

const map = L.map("map").setView([lat,lng], 14);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);

let marker =L.marker([lat,lng], {draggable:true}).addTo(map);

// Gérer le glisser-déposer du marqueur
marker.on("dragend", e=>{moveMark()});

// Placer un marqueur lors du clic sur la carte
map.on("click", e=>{setMark(e)});

/**************
** FONCTIONS **
**************/

/* Récupérer l'adresse lors du déplacement du marqueur sur la carte */
function moveMark(){
    const pos = marker.getLatLng();

    document.getElementById("lat").value = pos.lat.toFixed(6);

    document.getElementById("lng").value = pos.lng.toFixed(6);

    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pos.lat}&lon=${pos.lng}`
    )
    .then(r => r.json())
    .then(data => {

        document.getElementById("adresse").value =data.display_name || "";

    });
}

/* Placer un marqueur sur la carte */
function setMark(e){
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    document.getElementById("lat").value = lat.toFixed(6);

    document.getElementById("lng").value = lng.toFixed(6);

    marker.setLatLng([lat,lng]);

    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    )
    .then(r => r.json())
    .then(data => {

        document.getElementById("adresse").value = data.display_name || "";

    });
}

/* Etape suivante */
function next(){
    updateDisplay(true);
}

/* Etape précédente */
function prev(){
    updateDisplay(false);
}

/* Affichage de l'étape suivante ou précédente selon le paramètre increase */
function updateDisplay(increase){

    // On cache l'étape actuelle
    document.getElementById("step".concat(currentStep)).style.display="none";
    document.getElementById("sideStep".concat(currentStep)).className="step";

    // Etape suivante ou précédente, selon le bouton qui a été cliqué
    if(increase)
        currentStep++;
    else
        currentStep--;

    document.getElementById("step".concat(currentStep)).style.display="block";
    document.getElementById("sideStep".concat(currentStep)).className="step active-step";

    const btnPrev = document.getElementById("btn-prev");
    const btnNext = document.getElementById("btn-next");

    // On cache le bouton 'précédent' si l'on est à l'étape 1
    if(currentStep === 1)
        btnPrev.style.visibility="hidden";
    else
        btnPrev.style.visibility="visible";

    // Si on est rendu à la dernière étape, 
    // on cache le bouton 'suivant'
    // et on récolte les données saisies afin de présenter le résumé et préparer l'envoi
    if(currentStep === finalStep){
        btnNext.style.visibility="hidden";
        getData();
        fillResume();
    }
    else
        btnNext.style.visibility="visible";
}

/** Ouvrir la modale **/
function openPhotoModal(){
    clearModal();
    document.getElementById("photoModal").showModal();
}

/* Fermer la modale */
function closePhotoModal(){
    document.getElementById("photoModal").close();
}

/* Ajouter une illustration */
function addPhoto(){

    const file = document.getElementById("photoFile").files[0];
    const legende = document.getElementById("photoLegende").value;
    const credit = document.getElementById("photoCredit").value;

    if(!file || !legende || !credit){
        alert("Tous les champs sont obligatoires");
        return;
    }

    // En octets
    // 5 Mo = 5242880 octets
    // 10 Mo = 10485760 octets
    if(file.size > 5242880){
        alert("Fichier trop volumineux, 5Mo maximum autorisés");
        return;
    }

    const apercu = document.createElement("img");
    apercu.src = URL.createObjectURL(file);
    apercu.width = 150;
    apercu.height = 150;

    const text = document.createElement("p");
    text.textContent = legende + " - " + credit;

    const btnSupp = document.createElement("button");
    btnSupp.id = "btnSuppPhoto".concat(currentPhotoNbr);
    btnSupp.textContent = "Supprimer";
    btnSupp.addEventListener('click', e=>{suppPhoto(e)});    

    let photoID = "photo".concat(currentPhotoNbr);

    const newPhoto = document.createElement("div");
    newPhoto.id = photoID;

    newPhoto.appendChild(apercu);
    newPhoto.appendChild(text);
    newPhoto.appendChild(btnSupp);
    newPhoto.appendChild(document.createElement("hr"));

    const photosList = document.getElementById("photosList")
    photosList.appendChild(newPhoto);

    // Ajout du fichier dans le map
    photosMap.set(photoID, [file,legende,credit]);

    // On compte le nombre d'enfants dans le div photosList,
    // afin de déterminer si le nombre maximal d'images est atteint
    if(photosList.childElementCount === 3)
        document.getElementById("btnAddPhoto").style.display="none";

    currentPhotoNbr++;

    closePhotoModal();
}

/* Supprimer une photo */
function suppPhoto(event){

    // On extrait le numéro du bouton sur lequel on a cliqué,
    // afin de pouvoir supprimer la photo correspondante
    let photoID = "photo".concat(event.target.id.split("btnSuppPhoto")[1]);

    const photo = document.getElementById(photoID);

    document.getElementById("photosList").removeChild(photo);

    document.getElementById("btnAddPhoto").style.display="block";

    // On supprime le file du map
    photosMap.delete(photoID);
}

/* Nettoyer les champs de la modale d'ajout de photos */
function clearModal(){
    document.getElementById("photoFile").value = "";
    document.getElementById("photoLegende").value = "";
    document.getElementById("photoCredit").value = "";
}


/* Afficher un marqueur sur la carte à partir d'une adresse */
function rechercherAdresse(){

    const adresse = document.getElementById("adresse").value;

    if(!adresse) return;

    fetch(
        "https://nominatim.openstreetmap.org/search?format=jsonv2&q="
        + encodeURIComponent(adresse + ", Pénestin")
    )
    .then(r => r.json())
    .then(data => {

        if(!data.length) return;

        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);

        document.getElementById("lat").value = lat.toFixed(6);

        document.getElementById("lng").value = lng.toFixed(6);

        marker.setLatLng([lat,lng]);

        map.setView([lat,lng],18);

    });

}

/* Conversion en base 64 */
function fileToBase64(file){

    return new Promise((resolve,reject)=>{

        const reader =
            new FileReader();

        reader.onload = ()=>
            resolve(reader.result);

        reader.onerror = reject;

        reader.readAsDataURL(file);

    });

}

/* Envoi des données */
async function sendContribution(){

    try{

        await fetch(
            WEBAPP_URL,
            {
                method:"POST",
                mode:"no-cors",
                body:JSON.stringify(data)
            }
        );

        document.getElementById("success").style.display="block";
        
        document.getElementById("actions-fin").style.display="block";

        document.getElementById("error").style.display="none";

    }
    catch(error){

        console.error(error);

        document.getElementById("success").style.display="none";

        document.getElementById("error").style.display="block";

    }
}

/* Récolter les données saisies */
function getData(){

    // Données textuelles
    data = {
        latitude: document.getElementById("lat").value,
        longitude: document.getElementById("lng").value,

        commune: document.getElementById("commune").value,
        adresse: document.getElementById("adresse").value,

        categorie: document.getElementById("categorie").value,
        nom: document.getElementById("nom").value,

        proprietaire: document.getElementById("proprietaire").value,
        acces: document.getElementById("acces").value,

        description: document.getElementById("description").value,
        materiaux: document.getElementById("materiaux").value,

        periode: document.getElementById("periode").value,
        historique: document.getElementById("historique").value,

        commentaires: document.getElementById("commentaires").value
    };

    // Photos
    // On crée un tableau dont chaque entrée est un objet comportant
    // les attributs 'fichier','legende' et 'credit' 
    const photosArray = [];

    photosMap.forEach((photo,id)=>{

        const encodedFile = encodePhoto(photo[0]);
        
        if(encodedFile != null){
            const photoObject = {
                fichier : encodedFile,
                legende : photo[1],
                credit : photo[2]
            };

            photosArray.push(photoObject);
        }        
    });
    
    data.photos = photosArray;
}

/* Encoder les fichiers en base 64 */
async function encodePhoto(file){

    let encodedFile;

    try{
        encodedFile = await fileToBase64(file);
    }
    catch(error){
        alert("Erreur lors de l'encodage du fichier " + file.name);
        return null;
    }

    return encodedFile;
}

/* Créer le résumé à partir des données récoltées par getData() */
function fillResume(){
    document.getElementById("r-coords").textContent = `${data.latitude}, ${data.longitude}`;

    document.getElementById("r-commune").textContent = data.commune || "-";

    document.getElementById("r-adresse").textContent = data.adresse || "-";

    document.getElementById("r-photos").textContent = data.photos.length + " photo(s)" || "Aucune photo";
            
    document.getElementById("r-categorie").textContent = data.categorie || "Non renseigné";

    document.getElementById("r-nom").textContent = data.nom || "Non renseigné";

    document.getElementById("r-proprietaire").textContent = data.proprietaire || "Non renseigné";

    document.getElementById("r-acces").textContent = data.acces || "Non renseigné";

    document.getElementById("r-description").textContent = data.description || "Non renseigné";

    document.getElementById("r-materiaux").textContent = data.materiaux || "Non renseigné";

    document.getElementById("r-periode").textContent = data.periode || "Non renseigné";

    document.getElementById("r-historique").textContent = data.historique || "Non renseigné";

    document.getElementById("r-commentaires").textContent = data.commentaires || "Non renseigné";
}