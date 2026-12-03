# Kotova Oy:lle tehty työnhakuun liittyvä demo, tehnyt Iiro Pääkkönen

Selaimessa kokeiltava minidemo siivousyrityksen vuoronvaihtojen kirjaamiseen. Kaikki tiedot ovat keksittyjä.

**Demo:** https://kotova-demo-puce.vercel.app (Ei vaadi tunnuksia tai sisäänkirjautumista)

## Ongelma/Tilanne

Kaksi työntekijää sopii keskenään vuorojen vaihdosta, ja työnjohtajan pitää kirjata se järjestelmään. Vaihto voi rikkoa työaikasääntöjä, päällekkäisyyksiä tai jotain, jota työntekijät eivät ole huomanneet. Järjestelmä huomaa nämä virheet ja korjaa/ilmoittaa ongelmista.

## Näin kokeilet demoa.

1. Siirry osoitteeseen https://kotova-demo-puce.vercel.app
2. Klikkaa taulukosta kaksi vuoroa kahdelta eri työntekijältä.
3. Sovellus näyttää tarkistuksen tuloksen: onnistuu, varoitus tai estetty.
4. Vahvista vaihto. Varoituksen kohdalla vaihto vaatii kirjallisen perustelun (esim. sovittu työntekijän kanssa etukäteen).
5. Vaihto tulee lokiin kirjattuna ja tarvittaessa perustelun kera, ja sen voi tarvittaessa perua lokista.
6. "Nollaa demo" palauttaa alkutilan.


## Säännöt

- **Estävä virhe:** vaihto aiheuttaisi päällekkäiset vuorot samalle työntekijälle.
- **Varoitus:** lepoaika vuorojen välillä olisi alle 11h.
- **Varoitus:** viikkotunnit ylittäisivät työntekijän rajan.

Varoituksen voi ohittaa perustelulla, joka tallentuu lokiin. Estävää virhettä ei voi ohittaa.

## Käynnistys paikallisesti

Vaatii Node.js:n.

```bash
npm install
npm run dev
```

Avaa `http://localhost:3000`.

Testit:

```bash
npm test
```

## Teknologiavalinnat

- Next.js, TypeScript ja Tailwind CSS.
- Vercel ylläpitämään demoa.
- Ei backendiä: esimerkkitiedot ovat tiedostossa `src/lib/spoofData.ts`, ja muutokset tallentuvat selaimen localStorageen, jonka voi nollata demosta.
- Validointi on yksi funktio (`src/lib/validation.ts`), joka validoi kaikki vuoronvaihdon mahdolliset ongelmat.

## Rajaukset

- Ei kirjautumista, ei työntekijän omaa vaihtopyyntöä eikä hyväksyntäprosessia
- Vain yksi viikko dataa, ja viikkotunnit lasketaan sen kaikista vuoroista
- Yön yli jatkuvia vuoroja ei tueta, usein siivouspalvelut perustuvat päivä-/iltavuorotyöhön
