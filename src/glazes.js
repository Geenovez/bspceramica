// Referências: catálogo Esmaltes do ateliê, registros com Local = Casa.
// As receitas são interpretações visuais das fotografias dos fabricantes.
const glaze = (color, kind, roughness, specks, dark, light, shade, opacity) =>
  ({color, kind, roughness, specks, dark, light, shade, opacity});

export const glazes = {
  'Acqua': glaze('#b6d2d2','reactive',.27,1150,'#7e6d4d','#e0eeec','#6e9da8',.24),
  'Apatita': glaze('#829b9a','reactive',.30,4100,'#314e4e','#c5d5cd','#587d7d',.55),
  'Azul Búzios': glaze('#87aab4','speckled',.32,2000,'#59747a','#c1d1ce','#71929b',.24),
  'Azul Caraíva': glaze('#1652a1','reactive',.24,2800,'#152c52','#3d9bd3','#123f85',.48),
  'Azul Mirtilo': glaze('#6c9bc3','reactive',.29,950,'#51453c','#c4dce8','#365b7d',.30),
  'Azul Olinda': glaze('#547cae','speckled',.29,1700,'#304d70','#9db9d2','#365e90',.22),
  'Verde Bahamas': glaze('#79866a','bahamas',.28,0,'#31291a','#d3c091','#53644d',.35),
  'Baleia Jubarte': glaze('#36777b','speckled',.30,3000,'#563c35','#7ca6a1','#25585e',.45),
  'Betty Blue': glaze('#485f6a','speckled',.35,1700,'#2e3035','#82929a','#354d5b',.33),
  'Bourbon': glaze('#b38f92','speckled',.27,1100,'#7e6e6d','#d3b2b0','#92747d',.19),
  'Cetim': glaze('#d9d4ca','speckled',.72,2800,'#554b43','#f3eee8','#b9b2a8',.48),
  'Cometa Aurora': glaze('#aa98bd','reactive',.23,2400,'#55496a','#d8cee4','#80669e',.45),
  'Framboesa': glaze('#a64a64','speckled',.24,2400,'#492b39','#d08598','#7a304d',.42),
  'Fundo do Mar': glaze('#627d6a','reactive',.26,1600,'#394c41','#869bc0','#555eaa',.32),
  'Jade': glaze('#b9d3cc','reactive',.28,1000,'#887965','#e4f0e9','#85aaa3',.21),
  'Marrom': glaze('#765756','speckled',.24,1900,'#44332f','#a78983','#5e4140',.32),
  'Mate Transparente': glaze('#bba487','clear-matte',.72,1700,'#604c3b','#d8c6a9','#ab9274',.34),
  'Musgo': glaze('#245d4c','smooth',.24,350,'#183d31','#76a28c','#104234',.20),
  'Preto Ébano': glaze('#191b1a','smooth',.16,100,'#101010','#575958','#101312',.12),
  'Rosa Monet': glaze('#d19c91','speckled',.32,1250,'#805e55','#e8bcb0','#b67970',.31),
  'Roxo Místico': glaze('#55518a','reactive',.25,2100,'#312947','#9288bc','#49326b',.36),
  'Taiti': glaze('#c4d1bd','reactive',.28,1550,'#8d8068','#e6ebd9','#9bab98',.29),
  'Transparente': glaze('#bba487','clear-gloss',.20,1700,'#604c3b','#d8c6a9','#ab9274',.34),
  'Uva': glaze('#995f68','speckled',.26,1600,'#603c43','#c18d92','#794650',.29),
  'Verde Araucária': glaze('#56643b','smooth',.24,650,'#343f27','#8c9a70','#414c2c',.25),
  'Verde Limão': glaze('#a9b63a','smooth',.23,120,'#738326','#d4df72','#80942a',.12),
  'Vermelho Amor': glaze('#b62936','speckled',.24,1500,'#4f272a','#dc6c6d','#951b2e',.35),
  'Vermelho Pôr do Sol': glaze('#ad7974','speckled',.43,2300,'#704e4c','#d6b2a6','#905d5b',.40),
  'Vinho': glaze('#8d3d40','smooth',.24,900,'#4f282c','#bd7777','#6e3033',.26),
};
