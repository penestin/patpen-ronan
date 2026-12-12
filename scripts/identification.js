/* INITIALISATION */

// On charge les coordonnées à l'arrivée sur la page
window.onload = chargerCoordonnees();


/* FONCTIONS */
function chargerCoordonnees(){

    document.getElementById("nom").value =
    localStorage.getItem("patpen_nom") || "";

    document.getElementById("prenom").value =
    localStorage.getItem("patpen_prenom") || "";

    document.getElementById("email").value =
    localStorage.getItem("patpen_email") || "";

    document.getElementById("telephone").value =
    localStorage.getItem("patpen_telephone") || "";

    document.getElementById("association").value =
    localStorage.getItem("patpen_association") || "";

}

function sauvegarderCoordonnees(){

    localStorage.setItem(
        "patpen_nom",
        document.getElementById("nom").value
    );

    localStorage.setItem(
        "patpen_prenom",
        document.getElementById("prenom").value
    );

    localStorage.setItem(
        "patpen_email",
        document.getElementById("email").value
    );

    localStorage.setItem(
        "patpen_telephone",
        document.getElementById("telephone").value
    );

    localStorage.setItem(
        "patpen_association",
        document.getElementById("association").value
    );

}

function oublierCoordonnees(){

    if(confirm(
        "Supprimer les coordonnées enregistrées ?"
    )){

        localStorage.removeItem("patpen_nom");
        localStorage.removeItem("patpen_prenom");
        localStorage.removeItem("patpen_email");
        localStorage.removeItem("patpen_telephone");
        localStorage.removeItem("patpen_association");

        location.reload();
    }

}

function continuer(){

    const nom = document.getElementById("nom").value.trim();

    const prenom = document.getElementById("prenom").value.trim();

    const email = document.getElementById("email").value.trim();

    if(!nom || !prenom || !email){

        alert("Veuillez compléter les champs obligatoires.");
        return;
    }

    if(!document.getElementById("consentementRGPD").checked){

        alert("Le consentement RGPD est obligatoire.");
        return;
    }

    sauvegarderCoordonnees();

    document.getElementById("message").innerHTML =
    "✅ Identification enregistrée. Redirection vers le formulaire...";

    setTimeout(function(){
        window.location.href ="../html/formulaire.html";
    },1000);

}