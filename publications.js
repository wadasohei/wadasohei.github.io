// 日英共通の論文リスト。各配列の先頭に新しい論文を追加します。
// 1 行に [年, 著者, 題名, 誌名, 巻(号), ページまたは記事番号, DOI] の順です。
const papers = {
  first: [
    ["2026", "Sohei Wada, Ken-ichi Bajo, Hisayoshi Yurimoto", "Network structure of solar wind implanted on small celestial body surface", "Meteoritics & Planetary Science", "61(6)", "987–996", "10.1111/maps.70161"],
    ["2025", "Sohei Wada, Ken-ichi Bajo, Tomoya Obase, Hisayoshi Yurimoto", "Evidence of solar wind irradiation on mineral grains embedded in matrix of the Northwest Africa 801 CR chondrite", "Meteoritics & Planetary Science", "60(5)", "1151–1165", "10.1111/maps.14346"],
    ["2020", "Sohei Wada, Noriyuki Kawasaki, Changkun Park, Hisayoshi Yurimoto", "Melilite condensed from an ¹⁶O-poor gaseous reservoir: Evidence from a fine-grained Ca-Al-rich inclusion of Northwest Africa 8613", "Geochimica et Cosmochimica Acta", "288", "161–175", "10.1016/j.gca.2020.08.004"],
  ],
  coauthor: [
    ["2024", "Noriyuki Kawasaki, Daiki Yamamoto, Sohei Wada, Changkun Park, Hwayoung Kim, Naoya Sakamoto, Hisayoshi Yurimoto", "²⁶Al–²⁶Mg chronology of high-temperature condensate hibonite in a fine-grained, Ca-Al-rich inclusion from reduced CV chondrite", "Meteoritics & Planetary Science", "59(4)", "630–639", "10.1111/maps.13989"],
    ["2020", "Noriyuki Kawasaki, Sohei Wada, Changkun Park, Naoya Sakamoto, Hisayoshi Yurimoto", "Variations in initial ²⁶Al/²⁷Al ratios among fine-grained Ca-Al-rich inclusions from reduced CV chondrites", "Geochimica et Cosmochimica Acta", "279", "1–15", "10.1016/j.gca.2020.03.045"],
  ],
  hayabusa2: [
    ["2026", "Kawasaki, N. et al.", "The parent bodies of Ryugu and Ivuna formed before those of other carbonaceous chondrites", "Science", "393(6816)", "1117–1121", "10.1126/science.adw4498"],
    ["2025", "Iizuka, T. et al.", "Late fluid flow in a primitive asteroid revealed by Lu–Hf isotopes in Ryugu", "Nature", "646(8083)", "62–67", "10.1038/s41586-025-09483-0"],
    ["2025", "Schönbächler, M. et al.", "Zirconium isotope composition indicates s‐process depletion in samples returned from asteroid Ryugu", "Meteoritics & Planetary Science", "60(1)", "3–16", "10.1111/maps.14279"],
    ["2024", "Spitzer, F. et al.", "The Ni isotopic composition of Ryugu reveals a common accretion region for carbonaceous chondrites", "Science Advances", "10(39)", "eadp2426", "10.1126/sciadv.adp2426"],
    ["2024", "Yui, H. et al.", "Pyrrhotites in asteroid 162173 Ryugu: Records of the initial changes on their surfaces with aqueous alteration", "Geochimica et Cosmochimica Acta", "379", "172–183", "10.1016/j.gca.2024.06.016"],
    ["2024", "Kita, N. T. et al.", "Disequilibrium oxygen isotope distribution among aqueously altered minerals in Ryugu asteroid returned samples", "Meteoritics & Planetary Science", "59(8)", "2097–2116", "10.1111/maps.14163"],
    ["2024", "Aléon, J. et al.", "Hydrogen in magnetite from asteroid Ryugu", "Meteoritics & Planetary Science", "59(8)", "2058–2072", "10.1111/maps.14139"],
    ["2024", "Torrano, Z. A. et al.", "Neodymium‐142 deficits and samarium neutron stratigraphy of C‐type asteroid (162173) Ryugu", "Meteoritics & Planetary Science", "59(8)", "1966–1982", "10.1111/maps.14109"],
    ["2024", "Hu, Y. et al.", "Pervasive aqueous alteration in the early Solar System revealed by potassium isotopic variations in Ryugu samples and carbonaceous chondrites", "Icarus", "409", "115884", "10.1016/j.icarus.2023.115884"],
    ["2024", "Morita, M. et al.", "Analysis of Cation Composition in Dolomites on the Intact Particles Sampled from Asteroid Ryugu", "Analytical Chemistry", "96(1)", "170–178", "10.1021/acs.analchem.3c03463"],
    ["2023", "Nakanishi, N. et al.", "Nucleosynthetic s-Process Depletion in Mo from Ryugu samples returned by Hayabusa2", "Geochemical Perspectives Letters", "28", "31–36", "10.7185/geochemlet.2341"],
    ["2023", "Bizzarro, M. et al.", "The Magnesium Isotope Composition of Samples Returned from Asteroid Ryugu", "The Astrophysical Journal Letters", "958(2)", "L25", "10.3847/2041-8213/ad09d9"],
    ["2023", "Yokoyama, T. et al.", "Water circulation in Ryugu asteroid affected the distribution of nucleosynthetic isotope anomalies in returned sample", "Science Advances", "9(45)", "eadi7048", "10.1126/sciadv.adi7048"],
    ["2023", "Tang, H. et al.", "The Oxygen Isotopic Composition of Samples Returned from Asteroid Ryugu with Implications for the Nature of the Parent Planetesimal", "The Planetary Science Journal", "4(8)", "144", "10.3847/PSJ/acea62"],
    ["2023", "Nguyen, A. N. et al.", "Abundant presolar grains and primordial organics preserved in carbon-rich exogenous clasts in asteroid Ryugu", "Science Advances", "9(28)", "eadh1003", "10.1126/sciadv.adh1003"],
    ["2023", "Fujiya, W. et al.", "Carbonate record of temporal change in oxygen fugacity and gaseous species in asteroid Ryugu", "Nature Geoscience", "16(8)", "675–682", "10.1038/s41561-023-01226-y"],
    ["2023", "Piani, L. et al.", "Hydrogen Isotopic Composition of Hydrous Minerals in Asteroid Ryugu", "The Astrophysical Journal Letters", "946(2)", "L43", "10.3847/2041-8213/acc393"],
    ["2023", "Yokoyama, T. et al.", "Samples returned from the asteroid Ryugu are similar to Ivuna-type carbonaceous meteorites", "Science", "379(6634)", "eabn7850", "10.1126/science.abn7850"],
    ["2023", "Paquet, M. et al.", "Contribution of Ryugu-like material to Earth’s volatile inventory by Cu and Zn isotopic analysis", "Nature Astronomy", "7(2)", "182–189", "10.1038/s41550-022-01846-1"],
    ["2022", "Kawasaki, N. et al.", "Oxygen isotopes of anhydrous primary minerals show kinship between asteroid Ryugu and comet 81P/Wild2", "Science Advances", "8(50)", "eade2067", "10.1126/sciadv.ade2067"],
    ["2022", "Hopp, T. et al.", "Ryugu’s nucleosynthetic heritage from the outskirts of the Solar System", "Science Advances", "8(46)", "eadd8141", "10.1126/sciadv.add8141"],
    ["2022", "Moynier, F. et al.", "The Solar System calcium isotopic composition inferred from Ryugu samples", "Geochemical Perspectives Letters", "24", "1–6", "10.7185/geochemlet.2238"],
    ["2022", "Barosch, J. et al.", "Presolar Stardust in Asteroid Ryugu", "The Astrophysical Journal Letters", "935(1)", "L3", "10.3847/2041-8213/ac83bd"],
  ],
};
