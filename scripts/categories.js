const CSV_URL =
"https://docs.google.com/spreadsheets/d/12Zo6EKHmgA-NlKnUbjerfRS78BH34dO-dhYuq5RcNls/gviz/tq?tqx=out:csv&gid=545961012";

/* INITIALISATION */

const params = new URLSearchParams(window.location.search);

const categorieDemandee = params.get("cat") || "";

document.getElementById("titreCategorie").textContent = categorieDemandee;

/* FONCTIONS */

/* */
function getDriveImage(url){

    if(!url) return "";

    let fileId = "";

    let match = url.match(/\/d\/([^\/]+)/);

    if(match){
        fileId = match[1];
    }

    if(!fileId){

        match = url.match(/[?&]id=([^&]+)/);

        if(match){
            fileId = match[1];
        }
    }

    if(fileId){
        return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;
    }

    return url;
}


Papa.parse(CSV_URL,{

    download:true,

    header:true,

    skipEmptyLines:true,

    complete:function(results){

        const fiches = results.data.filter(f =>

            (f.categorie || "").trim()
            .toLowerCase() ===
            categorieDemandee.trim().toLowerCase()
        );

        document.getElementById("compteur")
            .textContent =
            fiches.length +
            " fiche(s) trouvée(s)";

        const liste =
            document.getElementById("liste");

        liste.innerHTML = "";

        fiches.sort((a,b)=>
            (a.nom||"")
            .localeCompare(b.nom||"")
        );

        fiches.forEach(fiche => {

            const photo =
                getDriveImage(
                    fiche.photos || ""
                );

            liste.innerHTML += `

            <div class="card">

                ${
                    photo
                    ? `<img src="${photo}" alt="">`
                    : ''
                }

                <div class="card-body">

                    <div class="categorie">
                        ${fiche.categorie || ''}
                    </div>

                    <h3>
                        ${fiche.nom || ''}
                    </h3>

                    <p>
                        ${fiche.commune || ''}
                    </p>

                    <p>
                        ${fiche.adresse || ''}
                    </p>

                    <a
                      class="btn"
                      href="fiche.html?id=${fiche.id}">
                        Voir la fiche
                    </a>

                </div>

            </div>

            `;

        });

    }

});