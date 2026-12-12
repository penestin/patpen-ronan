const API_URL =
"https://script.google.com/macros/s/AKfycbx4n1FdZuN-jMrM3myRBQzR8PNpPQP6CvVGW1boaHH07MkEtvzHYd9PX7c40mepltmc7w/exec";

charger();

function charger(){

    fetch(API_URL)
        .then(r => r.json())
        .then(data => {

            const fiches = data.filter(f => {

                const statut = String(f.statut || "").trim().toLowerCase();

                return (statut === "en attente" || statut === "à valider" );

            });

            document.getElementById("compteur").innerHTML = fiches.length + " contribution(s) à valider";

            const liste = document.getElementById("liste");

            liste.innerHTML = "";

            if(fiches.length === 0){

                liste.innerHTML = "✅ Aucune contribution en attente.";

                return;
            }

            fiches.forEach(fiche => {
                
                const content = getDiv("content", "", "");

                // Nom
                const nom = document.createElement("h2");
                nom.textContent = fiche.nom || "Sans nom";
                content.appendChild(nom);

                // Categ et commune
                content.appendChild(getDiv("meta", "", (fiche.categorie || "") + " • " + (fiche.commune || "")));
                // ID
                content.appendChild(getDiv("info", "ID", fiche.id));
                // Adresse
                content.appendChild(getDiv("info", "Adresse", fiche.adresse || "-"));
                // Accès
                content.appendChild(getDiv("info", "Accès", fiche.acces || "-"));
                // Propriétaire
                content.appendChild(getDiv("info", "Propriétaire", fiche.proprietaire || "-"));
                // Description
                content.appendChild(getDiv("info", "Description", fiche.description || "-"));
                // Matériaux
                content.appendChild(getDiv("info", "Matériaux", fiche.materiaux || "-"));
                // Période
                content.appendChild(getDiv("info", "Période", fiche.periode || "-"));
                // Historique
                content.appendChild(getDiv("info", "Historique", fiche.historique || "-"));
                // Commentaires
                content.appendChild(getDiv("info", "Commentaires", fiche.commentaires || "-"));

                // Actions
                const actions = getDiv("actions", "", "");

                actions.appendChild(getBouton("valider",[fiche.id,"Validée"],"✅ Valider"));
                actions.appendChild(getBouton("refuser",[fiche.id,"Refusée"],"❌ Refuser"));
                actions.appendChild(getBouton("revoir",[fiche.id,"A revoir"],"🔄 À revoir"));

                content.appendChild(actions);

                // Images
                const galerie = getDiv("galerie", "", "");

                // TODO : A décommenter lorsque fiche.photos renverra une liste d'URL
                // On parcours les photos
                //for(const photo of fiche.photos){
                    galerie.appendChild(getImage(fiche.photos)); // getImage(photo)

                //}

                // Fiche complète
                const card = getDiv("card", "", "");
                card.appendChild(galerie);
                card.appendChild(content);

                liste.appendChild(card);

            });

        }).catch(error => {

            console.error(error);

            document.getElementById("compteur").innerHTML = "Erreur de chargement";
        });

}

function changerStatut(id, statut){

    fetch(API_URL,{
        method:"POST",
        headers:{
            "Content-Type":"text/plain;charset=utf-8"
        },
        body:JSON.stringify({
            id:id,
            statut:statut,
            valideur:"Noël JOLY"
        })
    })
    .then(response => response.text())
    .then(() => {

        charger();

    })
    .catch(error => {

        console.error(error);

    });

}

function getDiv(nomClasse, titre, contenu){
    
    const element = document.createElement("div");
    element.className = nomClasse;

    if(contenu)
        element.innerHTML = (titre ? "<strong>" + titre + " : </strong>" : "") + contenu;

    return element;
}

function getBouton(nomClasse, args, text){

    const btn = document.createElement("button");
    btn.className = nomClasse;
    btn.onClick = () => changerStatut(args[0], args[1]);
    btn.textContent = text;

    return btn;
}

function getImage(url){

    const match = url.match(/id=([^&]+)/);
    const id = match[1];

    const img = document.createElement("img");
    img.className = "photo";
    img.src = `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
    img.alt = "Illustration de la fiche"

    return img;
}