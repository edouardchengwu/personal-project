const joursSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

const temps = document.querySelector(".temps");
const temperature = document.querySelector(".temperature");
const localisation = document.querySelector(".localisation");
const heure = document.querySelectorAll(".heure-nom-prevision");
const tempPourH = document.querySelectorAll(".heure-prevision-valeur");
const joursDiv = document.querySelectorAll(".jour-prevision-nom");
const tempJoursDiv = document.querySelectorAll(".jour-prevision-temp");
const imIcon = document.querySelector(".logo-meteo");
const overplayer = document.querySelector(".overplay");

const CLEFAPI = 'df10b74539b694bc5f310a6bacf07255';

// Vérifier géolocalisation
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            getMeteoActuelle(lat, lon);
            getPrevisions(lat, lon);
        },
        () => {
            alert("Géolocalisation refusée");
            overplayer.classList.add("disparition");
        }
    );
} else {
    alert("Géolocalisation non supportée");
    overplayer.classList.add("disparition");
}

// Météo actuelle
function getMeteoActuelle(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=fr&appid=${CLEFAPI}`)
        .then(res => res.json())
        .then(data => {
            temps.innerText = data.weather[0].description;
            temperature.innerText = `${Math.round(data.main.temp)}°`;
            localisation.innerText = data.name;

            let heureActuelle = new Date().getHours();
            let icon = data.weather[0].icon;
            imIcon.src =
                heureActuelle >= 6 && heureActuelle < 21
                    ? `res/jour/${icon}.svg`
                    : `res/nuit/${icon}.svg`;
        })
        .catch(err => {
            console.error(err);
            alert("Impossible de récupérer la météo actuelle");
        });
}

// Prévisions horaires et journalières
function getPrevisions(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=fr&appid=${CLEFAPI}`)
        .then(res => res.json())
        .then(data => {
            let heureActuelle = new Date().getHours();

            // --- Prévisions horaires (7 périodes de 3h)
            for (let i = 0; i < heure.length; i++) {
                let forecast = data.list[i*3];
                if (forecast) {
                    let dt = new Date(forecast.dt * 1000);
                    heure[i].innerText = `${dt.getHours()} h`;
                    tempPourH[i].innerText = `${Math.round(forecast.main.temp)}°`;
                }
            }

            // --- Prévisions journalières fiables
            let joursMap = {}; // clé = nom du jour, valeur = tableau de températures
            data.list.forEach(item => {
                let dt = new Date(item.dt * 1000);
                let dayIndex = dt.getDay() === 0 ? 6 : dt.getDay() - 1; // dimanche=0 → index=6
                let nomJour = joursSemaine[dayIndex];

                if (!joursMap[nomJour]) joursMap[nomJour] = [];
                joursMap[nomJour].push(item.main.temp);
            });

            // Remplir les blocs jour par jour avec température moyenne
            joursSemaine.forEach((jour, idx) => {
                joursDiv[idx].innerText = jour.slice(0,3);
                if (joursMap[jour] && joursMap[jour].length > 0) {
                    // Moyenne des températures de la journée
                    let sum = joursMap[jour].reduce((a,b) => a+b, 0);
                    let avg = Math.round(sum / joursMap[jour].length);
                    tempJoursDiv[idx].innerText = `${avg}°`;
                } else {
                    tempJoursDiv[idx].innerText = "--";
                }
            });

            overplayer.classList.add("disparition");
        })
        .catch(err => {
            console.error(err);
            alert("Impossible de récupérer les prévisions");
            overplayer.classList.add("disparition");
        });
}
