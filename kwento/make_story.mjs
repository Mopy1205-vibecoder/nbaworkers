// Ginagawang 9 na eksena ang script galing sa app: isang linya = isang eksena
import fs from 'fs';
const name = (process.env.PROD_NAME || '').trim();
const lines = (process.env.SCRIPT_TXT || '').split('\n').map(l => l.trim()).filter(Boolean);
if (lines.length !== 9) throw new Error(`Kailangan ng eksaktong 9 na linya sa script (${lines.length} ang nakuha).`);
const ids = ['hook','splat','soggy','idea','inside','swirl','relax','cat','cta'];
const signs = [['ISANG ARAW...','KILALANIN SI JUN'],['PROBLEMA #1','HASSLE!'],['PROBLEMA #2','ULIT NA NAMAN?'],['TEKA LANG...','MAY IDEYA!'],['SILIPIN NATIN','PAANO GUMAGANA'],['ANG SEKRETO','ITO PALA!'],['PAGKALIPAS','CHILL NA LANG'],['TEKA...','MAY BISITA!'],[name.toUpperCase().slice(0, 30),'LINK SA BABA']];
const story = lines.map((line, i) => {
  const [a, b] = line.split('|').map(s => s.trim());
  return b ? { id: ids[i], text: b, sign: [signs[i][0], a.toUpperCase().slice(0, 40)] } : { id: ids[i], text: a, sign: signs[i] };
});
fs.writeFileSync('story.json', JSON.stringify(story, null, 1));
