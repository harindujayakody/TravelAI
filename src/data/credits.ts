/** Licences ask for these to be shown in the app. Details are in assets/places/CREDITS.md. */
const by = (version: string) => ({ licence: `CC BY ${version}`, terms: `https://creativecommons.org/licenses/by/${version}` });
const bySa = (version: string) => ({ licence: `CC BY-SA ${version}`, terms: `https://creativecommons.org/licenses/by-sa/${version}` });
const file = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

export const photoCredits = [
  { placeId: 'arugam', by: 'Kondephy', source: file('Arugam_bay_beach.jpg'), ...bySa('4.0') },
  { placeId: 'ella', by: 'Angshuman Chatterjee', source: file('A_Train_Crosses_The_Nine_Arches_Bridge_(243270425).jpeg'), ...bySa('3.0') },
  { placeId: 'galle', by: 'Samal Nadeeshan', source: file('Lighthouse_Galle,_Sri_Lanka.jpg'), ...bySa('4.0') },
  { placeId: 'kandy', by: 'Niranjan Ramamurthy', source: file('Kandy_Lake_and_the_Temple_of_the_Sacred_Tooth_Relic,_Kandy.jpg'), ...bySa('4.0') },
  { placeId: 'mirissa', by: 'Rovin Shanila', source: file('Mirissa_Beach_Coconut_Tree_hills.jpg'), ...bySa('4.0') },
  { placeId: 'sigiriya', by: 'Dronepicr', source: file('Sigiriya_Lion_Rock_Aerial_(175658393).jpeg'), ...by('3.0') },
  { placeId: 'tea', by: 'Vyacheslav Argenberg', source: file('Sri_Lanka,_Tea_plantations,_Nuwara_Eliya.jpg'), ...by('4.0') },
  { placeId: 'yala', by: 'Casey Klebba', source: file('Sri-lankan-leopard-yala-casey-klebba.jpg'), ...bySa('4.0') },
];
