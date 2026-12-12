import * as categService from "./categoriesService.js";

const categoriesExistantes = categService.categoriesExistantes;
const categoriesListe = document.getElementById("categoriesExistantes");
const basePath = "../../images/icones/";

/* On charge l'icone de chaque catégorie dans un div invisible,
    s'il y a une erreur de chargement (icone inexistante)
    on bascule automatiquement sur l'icone 'Autres'.
    On évite ainsi les erreurs d'affichage des marqueurs sur la carte. */

categoriesExistantes.forEach((categ,index) => {
    const categIcone = document.createElement("img");
    categIcone.id = categ;
    categIcone.src = basePath + categ + ".svg";
    categIcone.addEventListener("error",() => {
        categIcone.src = basePath + "Autres.svg";
    });

    categoriesListe.appendChild(categIcone);
});