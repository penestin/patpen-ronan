import * as categServ from "./categoriesService.js";

const categs = categServ.categoriesExistantes;

const categories = document.getElementById("categories");

categs.forEach((categ,index) => {
    const categLink = document.createElement("a");
    categLink.className = "badge";
    categLink.href = "html/categories.html?cat=".concat(categ);
    categLink.textContent = categ;

    categories.appendChild(categLink);
});