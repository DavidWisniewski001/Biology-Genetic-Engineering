// Verdicts, views and page numbers only. The words are in text.<language>.mjs.
// t: 2 works, 1 partly, 0 does not work. A missing tool is not mentioned for that disease in the chapters used.
export const TOOLS = ["clean","stock","rotate","resist","water","soil","fung","bact","vector","bio"];
export const DISEASES = [
  { id: "mildew", g: "fungus", look: "mildew", pp: "131, 138–139, 405", t: {"water":2,"resist":2,"fung":2,"bio":1} },
  { id: "blackspot", g: "fungus", look: "blackspot", pp: "375–376, 381, 454", t: {"clean":1,"fung":2} },
  { id: "septoria", g: "fungus", look: "septoria", pp: "384, 455, 466", t: {"fung":2} },
  { id: "rust", g: "fungus", look: "rust", pp: "175, 180, 410, 454", t: {"clean":1,"resist":2,"fung":2} },
  { id: "cornsmut", g: "fungus", look: "smut", pp: "174, 180, 448", t: {"resist":2,"soil":2,"fung":0,"clean":0} },
  { id: "loosesmut", g: "fungus", look: "smut", pp: "174", t: {"stock":2,"resist":2,"fung":1} },
  { id: "graymold", g: "fungus", look: "graymold", pp: "323, 408, 418, 424, 428", t: {"clean":2,"fung":1,"bio":2} },
  { id: "southern", g: "fungus", look: "southern", pp: "227, 231, 408", t: {"clean":2,"rotate":2,"stock":2,"water":2,"fung":1,"resist":0} },
  { id: "lateblight", g: "water", look: "blight", pp: "200–201, 384, 407", t: {"stock":2,"clean":2,"resist":1,"fung":2} },
  { id: "pythium", g: "water", look: "damping", pp: "16, 198, 406, 412, 429", t: {"water":2,"stock":2,"rotate":1,"soil":2,"resist":0,"fung":2,"bio":2} },
  { id: "clubroot", g: "protist", look: "club", pp: "16, 104–106, 413", t: {"soil":2,"rotate":0,"resist":1} },
  { id: "fireblight", g: "bacterium", look: "fireblight", pp: "55, 408, 413, 418–419, 455", t: {"clean":2,"stock":2,"soil":2,"bact":1} },
  { id: "crowngall", g: "bacterium", look: "gall", pp: "57, 408, 423, 427, 447", t: {"bio":2,"stock":2,"bact":0} },
  { id: "mosaic", g: "virus", look: "mosaic", pp: "25–26, 32–33, 408, 412, 466", t: {"resist":2,"stock":2,"clean":2,"vector":1,"fung":0,"bact":0,"bio":1} },
  { id: "rootknot", g: "nematode", look: "knot", pp: "67–68, 76–77, 408, 455", t: {"rotate":2,"resist":2,"stock":2,"soil":2,"clean":1,"bio":1} },
  { id: "dodder", g: "plant", look: "dodder", pp: "253–254", t: {"clean":2,"stock":2} },
  { id: "mistletoe", g: "plant", look: "broom", pp: "254–257", t: {"clean":2,"resist":0} },
  { id: "iron", g: "abiotic", look: "iron", pp: "263–264, 455", t: {"soil":2,"fung":0,"bact":0} },
];
// Practice cases: which view each test shows, and whether it is a key finding (1).
export const CASES = [
  { d: "septoria", r: {"look":["spots",0],"stereo":["pycnidia",1],"compound":["longspores",1],"stream":["still",0],"culture":["mould",1]} },
  { d: "fireblight", r: {"look":["blightspot",0],"stereo":["ooze",1],"compound":["empty",0],"stream":["stream",1],"culture":["colonies",1]} },
  { d: "mosaic", r: {"look":["mosaicview",0],"stereo":["empty",0],"compound":["empty",0],"stream":["still",0],"culture":["blank",0],"elisa":["elisapos",1]} },
  { d: "rootknot", r: {"look":["knots",1],"stereo":["female",1],"compound":["worm",1],"stream":["still",0],"culture":["blank",0]} },
  { d: "iron", r: {"look":["ironview",0],"stereo":["empty",0],"compound":["empty",0],"stream":["still",0],"culture":["blank",0],"ph":["phhigh",1]} },
  { d: "lateblight", r: {"look":["blightspot",0],"stereo":["down",0],"compound":["lemons",1],"stream":["still",0],"culture":["mould",0],"elisa":["elisapos",1]} },
  { d: "dodder", r: {"look":["strands",1],"stereo":["knobs",1],"compound":["empty",0],"stream":["still",0],"culture":["blank",0]} },
  { d: "pythium", r: {"look":["rot",0],"stereo":["empty",0],"compound":["oospore",1],"stream":["still",0],"culture":["mould",0],"elisa":["elisapos",1]} },
];
export const TESTS = ["look","stereo","compound","ph","stream","culture","elisa"];
export const DEFAULTS = {"elisa":["elisaneg",0],"ph":["phok",0]};
// Table 36.2, p. 418. Keys are translated through text.clinic.classes and text.clinic.chem.
export const CLASSES = {
 "Inorganic, sulfur": [
  "Sulfur",
  "Lime sulfur"
 ],
 "Inorganic, copper": [
  "Copper sulfate",
  "Copper pentahydrate",
  "Bordeaux mixture"
 ],
 "Dithiocarbamate": [
  "Mancozeb"
 ],
 "Aromatic compound": [
  "Pentachloronitrobenzene",
  "Chlorothalonil"
 ],
 "Oxathiin": [
  "Carboxin",
  "Oxycarboxin"
 ],
 "Benzimidazole": [
  "Benomyl",
  "Thiophanate methyl"
 ],
 "Dicarboximide": [
  "Iprodione",
  "Vinclozolin"
 ],
 "Acylalanine": [
  "Metalaxyl",
  "Mefenoxam"
 ],
 "Organophosphate": [
  "Fosetyl-al"
 ],
 "Sterol biosynthesis inhibitor": [
  "Fenarimol",
  "Myclobutanil",
  "Propiconazole",
  "Triadimefon",
  "Triflumizole"
 ],
 "Strobilurin": [
  "Azoxystrobin",
  "Kresoxim-methyl",
  "Trifloxystrobin"
 ]
};
