const params = new URLSearchParams(window.location.search);
const id = params.get("id");

const CSV_URL =
"https://docs.google.com/spreadsheets/d/12Zo6EKHmgA-NlKnUbjerfRS78BH34dO-dhYuq5RcNls/gviz/tq?tqx=out:csv&gid=545961012";

Papa.parse(CSV_URL,{

    download:true,
    header:true,

    complete:function(results){

        const data = results.data;

        const fiche = data.find(
            f => f.id == id
        );

        console.log("FICHE =", fiche);
        console.log("PHOTO =", fiche.photos);

        if(!fiche){

            document.body.innerHTML =
            "<h2>Fiche introuvable</h2>";

            return;
        }

        nom.textContent=fiche.nom;

        adresse.textContent=fiche.adresse;
        commune.textContent=fiche.commune;

        date_saisie.textContent=fiche.date_saisie;

        latitude.textContent=fiche.latitude;
        longitude.textContent=fiche.longitude;

        badgeStatut.textContent=fiche.statut;

        console.log("PHOTO :", fiche.photos);

        // A décommenter lorsque fiche.photos renverra une liste d'URL
        // On parcours les photos
        //for(const photo of fiche.photos){
            
            let fileId = "";
            let photoUrl = fiche.photos; // = photo;

            // format file/d/xxx
            let match = photoUrl.match(/\/d\/([^\/]+)/);

            if(match){
                fileId = match[1];
            }

            // format ?id=xxx
            if(!fileId){
                match = photoUrl.match(/[?&]id=([^&]+)/);

                if(match){
                    fileId = match[1];
                }
            }

            if(fileId){
                photoUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;
            }

            const finalePhoto = document.createElement("img");
            finalePhoto.src = photoUrl;
            finalePhoto.alt = "Illustration de la fiche";

            galerie.appendChild(finalePhoto);
        //}
        
        voirCarte.href=
        `https://www.google.com/maps?q=${fiche.latitude},${fiche.longitude}`;

        const champs=[

            ["Catégorie",fiche.categorie],
            ["Propriétaire",fiche.proprietaire],
            ["Accès",fiche.acces],
            ["Description",fiche.description],
            ["Matériaux",fiche.materiaux],
            ["Période",fiche.periode],
            ["Historique",fiche.historique],
            ["Commentaires",fiche.commentaires],
            ["Légende",fiche.legende],
            ["Crédit photo",fiche.credit_photo]

        ];

        let html="";

        champs.forEach(item=>{

            html+=`

            <div class="section">

            <div class="label">${item[0]}</div>

            <div class="valeur">
            ${item[1] || "-"}
            </div>

            </div>

            `;

        });

        contenu.innerHTML=html;

        const map=L.map('carte').setView(
            [fiche.latitude,fiche.longitude],
            18
        );

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:"© OpenStreetMap"
            }
        ).addTo(map);

        L.marker([
            fiche.latitude,
            fiche.longitude
        ])
        .addTo(map)
        .bindPopup(fiche.nom);
    }
});