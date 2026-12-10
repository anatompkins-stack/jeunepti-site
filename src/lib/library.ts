export type Tag = "Clinically established" | "Human research" | "Early-stage research";
export type Entry = { name: string; tags: Tag[]; text: string };
export type Section = { id: string; title: string; intro?: string; entries: Entry[] };

export const TAG_INFO: { tag: Tag; text: string }[] = [
  { tag: "Clinically established", text: "Large human trials and, in several cases, regulatory approval. The strongest evidence available for any compound." },
  { tag: "Human research", text: "Real human trials exist, though they are smaller, earlier or less conclusive." },
  { tag: "Early-stage research", text: "Animal and laboratory data. Promising, but not yet proven in people." },
];

export const SECTIONS: Section[] = [
  {
    id: "metabolic",
    title: "Metabolic & GLP-1 Peptides",
    intro: "The most studied category in the field, and the one that changed medicine's mind about peptides.",
    entries: [
      { name: "Retatrutide", tags: ["Human research"], text: "A triple agonist that acts on GLP-1, GIP and glucagon receptors at the same time. The glucagon arm is the interesting part: it is studied for raising energy expenditure rather than only reducing appetite. Phase 2 data showed some of the largest weight reductions recorded for a peptide at 48 weeks, along with marked reductions in liver fat. Currently in Phase 3 trials; not yet approved." },
      { name: "Tirzepatide", tags: ["Clinically established"], text: "A dual GIP/GLP-1 agonist and one of the most successful drugs of the decade. Approved for type 2 diabetes and obesity, with further trial results in sleep apnea and heart failure with preserved ejection fraction. Studied in tens of thousands of participants." },
      { name: "Semaglutide", tags: ["Clinically established"], text: "The compound that started the GLP-1 era. Approved for diabetes, obesity and cardiovascular risk reduction, with large outcome trials showing fewer heart attacks, strokes and kidney events, not just weight loss. One of the most extensively studied peptides on this page." },
      { name: "Cagrilintide", tags: ["Human research"], text: "A long-acting amylin analog, usually researched alongside semaglutide. Amylin is a satiety hormone released with insulin, so pairing it with a GLP-1 targets appetite through two independent pathways. Meaningful weight loss in trials, with an active Phase 3 program." },
      { name: "Survodutide", tags: ["Human research"], text: "A GLP-1/glucagon dual agonist studied for obesity and, notably, for improvement of liver fibrosis in metabolic liver disease." },
      { name: "AOD-9604", tags: ["Human research"], text: "A fragment of the growth hormone molecule (the region linked to fat breakdown), designed to avoid growth hormone's effects on blood sugar and growth. Human trials were completed, though larger trials did not show significant weight loss compared with placebo." },
      { name: "5-Amino-1MQ", tags: ["Early-stage research"], text: "A small molecule (not a peptide) that inhibits NNMT, an enzyme active in fat cells that affects NAD+ metabolism. Studied for cellular energy metabolism in fat tissue. Early-stage but mechanistically interesting." },
      { name: "Tesofensine", tags: ["Human research"], text: "An oral triple monoamine reuptake inhibitor (not a peptide) that produced substantial weight loss in Phase 2 trials. Approved in Mexico." },
      { name: "SLU-PP-332", tags: ["Early-stage research"], text: "Often called an \"exercise mimetic.\" It activates estrogen-related receptors involved in the metabolic adaptations to training, and produced notable endurance gains in published mouse studies." },
    ],
  },
  {
    id: "growth",
    title: "Growth Signaling Peptides",
    intro: "The growth hormone secretagogue family, the best-established peptide category after GLP-1s.",
    entries: [
      { name: "Tesamorelin", tags: ["Clinically established"], text: "A GHRH analog and FDA-approved drug for reducing excess abdominal (visceral) fat in a specific patient group. Also studied for liver fat and for cognition in older adults." },
      { name: "SomatoPulse (Tesamorelin + Ipamorelin)", tags: ["Clinically established", "Early-stage research"], text: "Pairs a GHRH analog with a ghrelin-receptor agonist, so growth hormone release is stimulated through two different pathways. The individual compounds are studied; the combination itself is not." },
      { name: "CJC-1295 (no DAC) + Ipamorelin", tags: ["Human research", "Early-stage research"], text: "The classic research pairing, using the same two-pathway idea in a shorter-acting form. CJC-1295 has been studied in humans and shown sustained increases in GH and IGF-1." },
      { name: "Ipamorelin", tags: ["Human research"], text: "A highly selective growth hormone secretagogue, noted in research for not raising cortisol, prolactin or appetite the way older compounds in its class do." },
      { name: "Sermorelin", tags: ["Human research"], text: "GHRH 1-29, the original in this family. It was once an FDA-approved prescription for growth hormone deficiency (later discontinued by the manufacturer for commercial reasons), with decades of safety data." },
    ],
  },
  {
    id: "repair",
    title: "Repair & Regeneration Peptides",
    entries: [
      { name: "BPC-157", tags: ["Early-stage research"], text: "A peptide derived from a protein in gastric juice, and the best-known repair peptide. Published animal research covers tendon, muscle, gut lining and joint tissue. Human data is very limited." },
      { name: "TB-500", tags: ["Early-stage research"], text: "A fragment of thymosin beta-4 studied for cell migration and new blood vessel formation, the blood-supply side of tissue repair. Thymosin beta-4 itself has been through human trials; the fragment has not." },
      { name: "Wolverine (BPC-157 + TB-500)", tags: ["Early-stage research"], text: "Our most popular repair blend, an equal split of its two parts — the 20mg vial is 10mg BPC-157 + 10mg TB-500, and the 10mg vial is 5mg of each. BPC-157 is studied for connective tissue and gut; TB-500 for blood supply and cell migration. Together they are researched for repair from both directions." },
      { name: "KPV", tags: ["Early-stage research"], text: "A three-amino-acid fragment of alpha-MSH with a well-described anti-inflammatory mechanism (NF-κB suppression), studied in gut inflammation and wound models." },
      { name: "LL-37", tags: ["Human research", "Early-stage research"], text: "The only human cathelicidin: a broad-spectrum antimicrobial and anti-biofilm peptide that also influences immune signaling. Human trials of topical use have been completed." },
      { name: "Thymosin Alpha-1", tags: ["Clinically established", "Human research"], text: "An immune modulator approved as a prescription drug in around 35 countries (not the US) and used as an immune adjuvant. Decades of human data in viral hepatitis, sepsis and immune aging." },
    ],
  },
  {
    id: "skin",
    title: "Skin, Hair & Aesthetics Peptides",
    entries: [
      { name: "GHK-Cu", tags: ["Early-stage research"], text: "A copper-binding tripeptide studied for collagen production, tissue remodeling and hair follicle support. The most studied cosmetic peptide, mostly in topical and laboratory research." },
      { name: "AHK-Cu", tags: ["Early-stage research"], text: "A copper tripeptide studied specifically for hair follicle support." },
      { name: "GLOW 70", tags: ["Early-stage research"], text: "An aesthetic research blend in a single 70mg vial: 50mg GHK-Cu, 10mg BPC-157, 10mg TB-500. GHK-Cu is the bulk of it and the part studied for skin and collagen; the other two cover the tissue-repair side. Reconstituted with 3ml, each 10 units draws roughly 1.7mg GHK-Cu with 0.33mg each of BPC-157 and TB-500." },
      { name: "KLOW 80", tags: ["Early-stage research"], text: "The same GLOW foundation with 10mg KPV added, for 80mg in the vial: 50mg GHK-Cu, 10mg BPC-157, 10mg TB-500, 10mg KPV. KPV is the anti-inflammatory component and is the only difference between the two blends." },
      { name: "Snap-8", tags: ["Early-stage research"], text: "An octapeptide designed to mimic, topically and much more weakly, the nerve-signal-blocking action of botulinum toxin. Studied for softening expression lines." },
      { name: "Glutathione", tags: ["Human research"], text: "The body's main antioxidant, a tripeptide with a large research base spanning decades." },
      { name: "Melanotan-1", tags: ["Clinically established"], text: "Also known as afamelanotide, an FDA-approved drug (Scenesse) for a rare light-sensitivity disorder. It increases skin pigmentation without UV exposure." },
      { name: "Melanotan-2", tags: ["Human research"], text: "A broader-acting, unapproved analog studied for tanning and libido in small human trials. Known side effects include nausea, flushing and changes to moles." },
    ],
  },
  {
    id: "longevity",
    title: "Cellular Energy & Longevity Peptides",
    entries: [
      { name: "Epitalon", tags: ["Early-stage research"], text: "A tetrapeptide from the pineal gland research tradition, studied for telomerase activation in cell culture and for sleep and melatonin rhythms in small early human studies." },
      { name: "NAD+", tags: ["Human research"], text: "A coenzyme (not a peptide) involved in energy production, sirtuin activity and DNA repair, and one of the most researched molecules in longevity science." },
      { name: "MOTS-c", tags: ["Early-stage research"], text: "A peptide encoded by mitochondrial DNA that activates AMPK and improved insulin sensitivity in published animal models." },
      { name: "SS-31 (Elamipretide)", tags: ["Clinically established"], text: "A mitochondria-targeted tetrapeptide that concentrates inside the mitochondria. It received FDA accelerated approval in 2025 for Barth syndrome, a rare mitochondrial disease." },
      { name: "FOXO4-DRI", tags: ["Early-stage research"], text: "A senolytic peptide that clears senescent (\"zombie\") cells by interrupting their survival signaling. A 2017 mouse study reported restored fitness and fur density in aged animals." },
      { name: "Vilon", tags: ["Early-stage research"], text: "A dipeptide (Lys-Glu) from the Khavinson research tradition, studied for epithelial and immune support." },
      { name: "Cartalax", tags: ["Early-stage research"], text: "A tripeptide from the same research tradition, studied for cartilage and connective tissue." },
    ],
  },
  {
    id: "wellness",
    title: "Wellness & Balance Peptides",
    entries: [
      { name: "Selank", tags: ["Human research"], text: "A peptide developed in Russia, studied in human trials for anxiety and cognitive performance, reported as non-sedating." },
      { name: "Semax", tags: ["Human research"], text: "An ACTH-derived peptide studied for focus, memory and stroke recovery, and shown to increase BDNF and NGF in research." },
      { name: "DSIP", tags: ["Early-stage research"], text: "Delta Sleep-Inducing Peptide, studied for sleep patterns and cortisol rhythm, with mixed results." },
      { name: "Oxytocin", tags: ["Clinically established"], text: "The bonding and social-cognition hormone, approved for use in childbirth and one of the most studied molecules in neuroscience." },
      { name: "PT-141 (Bremelanotide)", tags: ["Clinically established"], text: "An FDA-approved melanocortin agonist (Vyleesi) for low sexual desire in premenopausal women. It works on the brain rather than on blood flow." },
      { name: "Kisspeptin-10", tags: ["Human research"], text: "An upstream regulator of the reproductive hormone axis, studied for LH response, libido and fertility." },
      { name: "Adamax", tags: ["Early-stage research"], text: "A heptapeptide in the nootropic family, studied for cognition and mood. Research is very limited." },
      { name: "VIP", tags: ["Human research"], text: "Vasoactive Intestinal Peptide: a vasodilator and immune modulator with human trials in inflammatory and lung conditions." },
      { name: "Vitamin B12", tags: ["Clinically established"], text: "Not a peptide, but an essential vitamin for nerve function and red blood cell formation." },
    ],
  },
  {
    id: "supplies",
    title: "Supplies",
    entries: [
      { name: "Bacteriostatic Water", tags: [], text: "Sterile water with 0.9% benzyl alcohol, used to reconstitute peptides for laboratory research. Available in 3ml and 10ml." },
    ],
  },
];
