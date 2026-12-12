import * as categService from "./categoriesService.js"

const categoriesExistantes = categService.categoriesExistantes;
const categoriesListe = document.getElementById("categorie");

categoriesExistantes.forEach((categ,index) => {
    const categName = document.createElement("option");
    categName.textContent = categ;

    categoriesListe.appendChild(categName);
});