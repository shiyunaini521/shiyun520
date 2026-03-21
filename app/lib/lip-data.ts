export type LipColor = {
  name: string;
  color: string;
  tag: "Daily" | "Date Night" | "Bold";
};

export type ToneData = {
  desc: string;
  recommended: LipColor[];
  bold: LipColor[];
};

export const LIP_DATA: Record<string, ToneData> = {
  "Fair Cool": {
    desc: "Light skin with pink or rosy undertones",
    recommended: [
      { name: "Rose Petal", color: "#c96b8b", tag: "Daily" },
      { name: "Berry Bliss", color: "#8e3a59", tag: "Date Night" },
      { name: "Soft Mauve", color: "#b07a8e", tag: "Daily" },
    ],
    bold: [
      { name: "Cherry Bomb", color: "#8b1a2b", tag: "Bold" },
      { name: "Fuchsia Pop", color: "#c42078", tag: "Bold" },
    ],
  },
  "Fair Warm": {
    desc: "Light skin with golden or peachy undertones",
    recommended: [
      { name: "Peach Kiss", color: "#d4856a", tag: "Daily" },
      { name: "Coral Crush", color: "#e07050", tag: "Date Night" },
      { name: "Nude Blush", color: "#c49080", tag: "Daily" },
    ],
    bold: [
      { name: "Burnt Sienna", color: "#a0422a", tag: "Bold" },
      { name: "Tangerine Dream", color: "#d45630", tag: "Bold" },
    ],
  },
  "Medium Cool": {
    desc: "Medium skin with pink or olive undertones",
    recommended: [
      { name: "Plum Rose", color: "#9e4a6a", tag: "Daily" },
      { name: "Raspberry Wine", color: "#7a2848", tag: "Date Night" },
      { name: "Dusty Rose", color: "#b5707e", tag: "Daily" },
    ],
    bold: [
      { name: "Deep Orchid", color: "#6a1b5e", tag: "Bold" },
      { name: "Crimson Kiss", color: "#a01030", tag: "Bold" },
    ],
  },
  "Medium Warm": {
    desc: "Medium skin with golden or caramel undertones",
    recommended: [
      { name: "Terracotta", color: "#b85a3a", tag: "Daily" },
      { name: "Spiced Cider", color: "#a04828", tag: "Date Night" },
      { name: "Warm Nude", color: "#c08868", tag: "Daily" },
    ],
    bold: [
      { name: "Brick Red", color: "#8b2010", tag: "Bold" },
      { name: "Copper Glow", color: "#b06030", tag: "Bold" },
    ],
  },
  "Deep Cool": {
    desc: "Deep skin with blue or red undertones",
    recommended: [
      { name: "Wine Berry", color: "#6b1840", tag: "Daily" },
      { name: "Plum Noir", color: "#4a1030", tag: "Date Night" },
      { name: "Mauve Cocoa", color: "#8a5060", tag: "Daily" },
    ],
    bold: [
      { name: "Midnight Plum", color: "#3a0a28", tag: "Bold" },
      { name: "Electric Violet", color: "#7b1fa2", tag: "Bold" },
    ],
  },
  "Deep Warm": {
    desc: "Deep skin with golden or amber undertones",
    recommended: [
      { name: "Cinnamon Spice", color: "#8b4020", tag: "Daily" },
      { name: "Mahogany", color: "#6e2a18", tag: "Date Night" },
      { name: "Caramel Nude", color: "#a06848", tag: "Daily" },
    ],
    bold: [
      { name: "Oxblood", color: "#4a0e0e", tag: "Bold" },
      { name: "Burnt Orange", color: "#c04010", tag: "Bold" },
    ],
  },
};
