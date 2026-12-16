// The channel's recurring cast + a wardrobe of Indonesian archetypes. Import these; never redefine the recurring
// cast per video, so they look the same everywhere. Archetypes are starting points: copy with a spread and change
// colours ({ ...PAK_SARUNG, sarung: "#3b5b9a" }) so side characters differ, but keep each one's signature trait.
// Traits (hairStyle, sarung, motif, singlet, towel, beard, wrinkles, sandal, blangkon, builds) live in
// src/videos/durian_pesawat/toon.ts; the sheet `CastSheet` (src/videos/castsheet) shows every one front and side.
import { Outfit } from "../videos/durian_pesawat/toon";

// ---- recurring cast ----
// Mbah Sri: green kebaya, brown batik kain, grey konde, round glasses, yellow selendang, age lines, flip-flops.
export const MBAH_SRI: Outfit = { jacket: "#3f8f55", pants: "#5a3a24", boots: "#c99067", dress: "#8a5a32", motif: "batik", motifCol: "#d9b26a", hat: "konde", hair: "#dcd8d0", skin: "#c99067", scarf: "#f2c84a", glasses: "round", wrinkles: true, sandal: "#3a2a20" };
// Dimas: primary-school boy, red T-shirt, navy shorts, spiky black hair.
export const DIMAS: Outfit = { jacket: "#e2453c", pants: "#2a3f6a", boots: "#8f5f3e", hat: "hair", hairStyle: "spiky", hair: "#1a1414", skin: "#b9805a", build: "kid", buttons: "#ffffff" };

// ---- wardrobe: one signature trait each, readable at Shorts size ----
/** bapak kampung: white singlet, checked sarong, black peci, moustache, towel on the shoulder, flip-flops */
export const PAK_SARUNG: Outfit = { jacket: "#f4f2ea", pants: "#3b3f52", boots: "#3a2a20", singlet: true, sarung: "#3f7f5a", sarung2: "#1f4a36", hat: "peci", cap: "#23202a", moustache: "#2a201a", towel: "#e2453c", sandal: "#2a3f6a", skin: "#a87048", build: "stout" };
/** pak ustadz / haji: white baju koko, sarong, white peci, chin beard */
export const PAK_KOKO: Outfit = { jacket: "#f6f4ee", pants: "#3b3f52", boots: "#3a2a20", buttons: "#c9a24e", sarung: "#5a4a8a", sarung2: "#2f2752", hat: "peci", cap: "#f6f4ee", beard: "#2a201a", sandal: "#5a3b2a", skin: "#c99067" };
/** petani: caping, faded shirt, rolled trousers, towel, flip-flops */
export const PAK_TANI: Outfit = { jacket: "#8a9a6a", pants: "#4a3a2c", boots: "#3a2a20", hat: "caping", band: "#e2453c", towel: "#f2e8c8", sandal: "#2a201a", moustache: "#2a201a", skin: "#a0683f", build: "slim" };
/** nelayan: striped T-shirt, bald with a side fringe, stubble beard, flip-flops */
export const PAK_NELAYAN: Outfit = { jacket: "#f4f2ea", motif: "garis", motifCol: "#2a5f9a", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hairStyle: "bald", hair: "#2a201a", beard: "#2a201a", sandal: "#e2453c", skin: "#8f5a36" };
/** pak kantor / pak RT: batik shirt, black trousers, side-parted hair, round belly */
export const PAK_BATIK: Outfit = { jacket: "#8a4a2a", motif: "batik", motifCol: "#e8c27a", pants: "#23202a", boots: "#1d1b22", hat: "hair", hairStyle: "parted", hair: "#1a1414", moustache: "#1a1414", skin: "#c99067", build: "chubby" };
/** kakek Jawa: blangkon, lurik striped jacket, brown checked sarong, white moustache, age lines, slim */
export const KAKEK_JAWA: Outfit = { jacket: "#6a5a3a", motif: "garis", motifCol: "#3a2e20", pants: "#3b3f52", boots: "#3a2a20", sarung: "#7a5232", sarung2: "#3e2a18", hat: "blangkon", cap: "#4a3020", moustache: "#e8e4dc", wrinkles: true, sandal: "#2a201a", skin: "#b07a50", build: "slim" };
/** ibu rumah tangga: batik daster, hair in a bun (konde, dark), flip-flops */
export const IBU_DASTER: Outfit = { jacket: "#c25a7a", pants: "#4a3a2c", boots: "#3a2a20", dress: "#c25a7a", motif: "batik", motifCol: "#f2c8d6", hat: "konde", hair: "#2a201a", sandal: "#3f8f55", skin: "#c99067", build: "chubby" };
/** ibu berkerudung: headscarf, long tunic */
export const IBU_KERUDUNG: Outfit = { jacket: "#5a8fc2", pants: "#3b3f52", boots: "#3a2a20", dress: "#2f5f8a", hat: "kerudung", cap: "#e9b8c8", skin: "#d8a77a" };
/** remaja cowok: jambul (quiff), plaid shirt */
export const REMAJA: Outfit = { jacket: "#c43c32", motif: "kotak", motifCol: "#2a1a1a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hairStyle: "jambul", hair: "#1a1414", skin: "#c99067", build: "slim" };
/** remaja cewek: long hair, yellow shirt */
export const REMAJA_PUTRI: Outfit = { jacket: "#f2c84a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hairStyle: "long", hair: "#1a1414", skin: "#d8a77a", build: "slim" };
/** anak perempuan: ponytail with a red tie, pink dress */
export const ANAK_PUTRI: Outfit = { jacket: "#f08aa8", pants: "#4a3a2c", boots: "#f4f1ea", dress: "#e06a8a", hat: "hair", hairStyle: "ponytail", hair: "#1a1414", band: "#3f8f55", skin: "#c99067", build: "kid" };
/** anak keriting: curly hair, green T-shirt, flip-flops */
export const ANAK_KERITING: Outfit = { jacket: "#4f9a5a", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hairStyle: "curly", hair: "#1a1414", sandal: "#f2c84a", skin: "#8f5a36", build: "kid" };
/** penjual / abang-abang: orange cap, towel round the neck, rolled sleeves */
export const ABANG_JUALAN: Outfit = { jacket: "#f4f2ea", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#f08a2c", towel: "#4a8fd0", moustache: "#2a201a", sandal: "#2a201a", skin: "#a87048" };

export const LEMARI: [string, Outfit][] = [
  ["Mbah Sri", MBAH_SRI], ["Dimas", DIMAS], ["Pak Sarung", PAK_SARUNG], ["Pak Koko", PAK_KOKO], ["Pak Tani", PAK_TANI], ["Pak Nelayan", PAK_NELAYAN],
  ["Pak Batik", PAK_BATIK], ["Kakek Jawa", KAKEK_JAWA], ["Ibu Daster", IBU_DASTER], ["Ibu Kerudung", IBU_KERUDUNG], ["Remaja", REMAJA], ["Remaja Putri", REMAJA_PUTRI],
  ["Anak Putri", ANAK_PUTRI], ["Anak Keriting", ANAK_KERITING], ["Abang Jualan", ABANG_JUALAN],
];
