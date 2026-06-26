const path = require('path');
const fs = require('fs');
const kerno = require('./kerno.js').default;
const vmKerno = require('./vm/virtmaŝ/kerno.js');

const argumentoj = process.argv.slice(2);
const dosieroj = [];

let npil = null, npilIndekso = -1

for( let i=0;i < argumentoj.length;i++ ) {
  if (argumentoj[i] == '-npil') {
    npil = argumentoj[i + 1];
    npilIndekso = i;
  }
}

for( let i=0;i < argumentoj.length;i++ ) {
  if (npilIndekso == -1 || i != npilIndekso && i != npilIndekso + 1) {
    dosieroj.push(argumentoj[i]);
  }
}

if (dosieroj.length < 2) {
  process.stdout.write("Uzado: node idvm-al-android.js <dosiera vojo al IDVM-dosiero> <vojo al la dosierujo por la konstruo>")
  process.stdout.write("\npor kompili dosieron en Android-aplikaĵon")
  process.stdout.write("\n\nnode idvm-al-android.js -npil <vojo al NPIL dosiero>  <dosiera vojo al IDVM-dosiero> <vojo al la dosierujo por la konstruo>\npor uzi tradukita instrukcioj (NPIL)")
  process.exit();
}

const fontvojo = dosieroj[0];
const celaVojo = dosieroj[1];

const parsita = path.parse(fontvojo);
const aplikaĵaNomo = parsita.name.match(/^\d+$/) ? 'num' + parsita.name : parsita.name;
const nomspacoDeLaAplikaĵo = 'libera.' + (parsita.name.match(/^\d+$/) ? 'num' + parsita.name : parsita.name);

const kompiliDosiero = (dosiero, funk) => {
  fs.readFile(dosiero, "utf8", (eraro, datumoj) => {
    if (eraro) {
      console.error("Eraro ĉe legado de dosiero:", eraro);
      return;
    }

    const npilTabelo = npil ? kerno.legiLaTabelonNPIL(npil) : {};

    let ĉefaKodo = [];
    const kunteksto = {};

    datumoj.trim().split("\n").map(ĉeno => {
      ĉeno = ĉeno.trim();

      if (ĉeno.length == 0) {
        return;
      }

      let indeksoDeSpaco = ĉeno.indexOf(" ");
      let instrukcio = indeksoDeSpaco == -1 ? ĉeno : ĉeno.slice(0, indeksoDeSpaco);
      let parametroj = indeksoDeSpaco == -1 ? [] : vmKerno.parsadoDeLaParametrojDeKomando(instrukcio, ĉeno.slice(indeksoDeSpaco + 1).trim());

      if (!vmKerno.operaciajKodoAlBajtkodo(instrukcio, npilTabelo)) {
        throw 'Nekonata instrukcio "' + instrukcio + '"';
      }

      const rezulto = kerno.operacioKodoAlKotlin(instrukcio, parametroj, npilTabelo, kunteksto);
      ĉefaKodo = ĉefaKodo.concat(rezulto.ĉefaKodo);
    });

    funk(ĉefaKodo.join(""));
  });
}

kerno.eblasKreiDosierujon(celaVojo, () => {
  kerno.kopiiDosieron(celaVojo, 'build.gradle.kts', () => {
    kerno.kopiiDosieron(celaVojo, 'gradle.properties', () => {
      kerno.kopiiLaŭŜablono(celaVojo, 'settings.gradle.kts', {
        "aplikaĵa-nomo": aplikaĵaNomo
      }, () => {
        kerno.eblasKreiDosierujon(celaVojo + path.sep + "app", () => {
          kerno.kopiiLaŭŜablono(celaVojo, "app" + path.sep + "build.gradle.kts", {
            "nomspaco-de-la-aplikaĵo": "ĉefa",
            "aplikaĵa-identigilo": nomspacoDeLaAplikaĵo
          }, () => {
            kerno.eblasKreiDosierujon(celaVojo + path.sep + "app" + path.sep + "src" + path.sep + "main", () => {
              kerno.kopiiLaŭŜablono(celaVojo, "app" + path.sep + "src" + path.sep + "main" + path.sep + 'AndroidManifest.xml', {
                "aplikaĵa-etikedo": aplikaĵaNomo
              }, () => {
                kerno.eblasKreiDosierujon(celaVojo + path.sep + ["app", "src", "main", "res", "values"].join(path.sep), () => {
                  kerno.kopiiDosieron(celaVojo, ["app", "src", "main", "res", "values", "themes.xml"].join(path.sep), () => {
                    kerno.eblasKreiDosierujon(celaVojo + path.sep + ["app", "src", "main", "java", "ĉefa"].join(path.sep), () => {

                      kompiliDosiero(fontvojo, (kodo) => {
                        kerno.kopiiLaŭŜablono(celaVojo, ["app", "src", "main", "java", "ĉefa", "ĈefaAktiveco.kt"].join(path.sep), {
                          "kodo": kodo
                        }, () => {
                          process.stdout.write("Kompilu la projekton per la komando gradle assembleDebug\n");
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
});
