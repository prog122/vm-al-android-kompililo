import fs from 'fs';
import path from 'path';

const fontdosierujo = "fonto-de-la-android-kotlin-aplikaĵo";

const operaciajKodoj = [
  /* indekso, bajtkodo
  /* 0        1 */ ["eligi", (kunteksto, parametroj) => {
    return {
      ĉefaKodo: [`
        textView.append(${JSON.stringify(parametroj[0])});
      `]
    };
  }],
  /* 1        2 */ ['revena', () => {
    return {};
  }],
  /* 2        3 */ ['difini-konstantojn', () => {
    return {};
  }],
  /* 3        4 */ ['eligi-valoron', () => {
    return {};
  }],
  /* 4        5 */ ['ŝargi-konstanton', () => {
    return {};
  }]
];

const kerno = {
  eblasKreiDosierujon: (celaVojo, funk) => {
    fs.mkdir(celaVojo, { recursive: true }, (err) => {
      if (err) {
        console.error('Eraro:', err);
      } else {
        process.stdout.write("Ni kreas " + celaVojo + "\n");
        funk();
      }
    });
  },
  kopiiDosieron: (celaVojo, celaVojo2, funk) => {
    const celaVojo3 = celaVojo + path.sep + celaVojo2;

    fs.copyFile(fontdosierujo + path.sep + celaVojo2, celaVojo3, (err) => {
      if (err) {
        console.error('Eraro:', err);
      } else {
        process.stdout.write("Ni kreas " + celaVojo3 + "\n");
        funk();
      }
    });
  },
  kopiiLaŭŜablono: (celaVojo, celaVojo2, parametroj, funk) => {
    fs.readFile(fontdosierujo + path.sep + celaVojo2, 'utf8', (err, data) => {
      for (let i in parametroj) {
        data = data.replaceAll('{' + i + '}', parametroj[i]);
      }

      const celaVojo3 = celaVojo + path.sep + celaVojo2;
      process.stdout.write("Ni kreas " + celaVojo3 + "\n");
      fs.writeFile(celaVojo3, data, 'utf8', (err) => {
        funk();
      });
    });
  },
  operacioKodoAlKotlin: (operacioKodo, operacioParametroj, npilTabelo, kunteksto) => {
    if (npilTabelo[operacioKodo]) {
      operacioKodo = npilTabelo[operacioKodo];
    }

    const operacio = operaciajKodoj.find(op => {
      return op[0] == operacioKodo;
    });

    return operacio[1](kunteksto, operacioParametroj);
  }
};

export default kerno;
