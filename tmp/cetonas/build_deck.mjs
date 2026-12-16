import fs from 'node:fs/promises';
import path from 'node:path';

const C={ink:'#153844',teal:'#007F7A',red:'#B44936',muted:'#52666D',paper:'#FAFAF7',pale:'#E8F2EF',white:'#FFFFFF'};
const src={
 book:'McMURRY, John. Organic Chemistry. 10. ed. Houston: OpenStax, 2023. https://openstax.org/details/books/organic-chemistry',
 naming:'https://openstax.org/books/organic-chemistry/pages/19-1-naming-aldehydes-and-ketones',
 def:'https://openstax.org/books/chemistry-2e/pages/20-3-aldehydes-ketones-carboxylic-acids-and-esters',
 ox:'https://openstax.org/books/organic-chemistry/pages/19-2-preparing-aldehydes-and-ketones',
 red:'https://openstax.org/books/organic-chemistry/pages/17-4-alcohols-from-carbonyl-compounds-reduction',
 chem:'https://openstax.org/books/organic-chemistry/pages/19-3-oxidation-of-aldehydes-and-ketones',
 acetone:'https://www.cdc.gov/niosh/npg/npgd0004.html',
 butane:'https://www.cdc.gov/niosh/npg/npgd0068.html',
 physical:'https://beta.cdc.gov/niosh/nmam/pdf/3900.pdf',
 carvone:'https://www.acs.org/molecule-of-the-week/archive/c/carvone.html',
 uece:'https://www.cev.uece.br/wp-content/uploads/2022/02/vtb20141f1g1.pdf',
 enem25:'https://download.inep.gov.br/enem/provas_e_gabaritos/2025_PV_impresso_D2_CD12.pdf',
 enem17:'https://download.inep.gov.br/educacao_basica/enem/provas/2017/2017_PV_impresso_D2_CD8.pdf'
};
export function text(s,t,x,y,w,h=60,size=30,color=C.ink,bold=false,align='left'){
 const a=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});
 a.text=t;a.text.style={typeface:'Arial',fontSize:size,color,bold,alignment:align,verticalAlignment:'top',insets:0,autoFit:'none',wrap:'square'};return a;
}
function image(s,file,x,y,w,h,alt){s.images.add({path:file.replace(/\.svg$/,'.png'),alt,fit:'contain',position:{left:x,top:y,width:w,height:h}});}
function note(s,seconds,script,urls=[]){s.speakerNotes.text=`TEMPO SUGERIDO: ${seconds} segundos.\n\n${script}\n\nFONTES\n${[src.book,...urls].join('\n')}\nAcesso: 20 out. 2026.`;}
function title(p,t,seconds,script,urls=[],dark=false){const s=p.slides.add();s.background.fill=dark?C.ink:C.paper;text(s,t,64,46,1152,110,46,dark?C.white:C.ink,true);text(s,String(p.slides.items.length).padStart(2,'0'),1166,670,50,24,18,dark?'#C0D4D8':C.muted,false,'right');note(s,seconds,script,urls);return s;}
function label(s,t,x,y,w=540){text(s,t,x,y,w,46,30,C.teal,true);}
function lines(s,arr,x=64,y=190,w=1120,size=30,gap=90){arr.forEach((a,i)=>text(s,a,x,y+i*gap,w,gap-12,size));}
function formula(s,t,x,y,w=1120,size=44){return text(s,t,x,y,w,90,size,C.ink,true);}

export async function build(p,assets){
 if(p.slides.items.length)p.delete(p.slides.items.map(s=>'sl/'+s.id));
 p.theme.defaultFont='Arial';
 let s;
 s=p.slides.add();s.background.fill=C.paper;
 text(s,'SEMINÁRIO DE QUÍMICA ORGÂNICA',64,80,650,40,22,C.teal,true);
 text(s,'Cetonas',64,205,640,120,92,C.ink,true);
 text(s,'Estrutura, propriedades e reações',68,350,550,90,32);
 text(s,'Grupo: __________________________\nTurma: __________  Data: __________',68,555,600,82,22,C.muted);
 image(s,path.join(assets,'hero.png'),680,180,510,380,'Modelo de esferas e varetas da acetona. Oxigênio vermelho, carbono cinza, hidrogênio branco.');
 text(s,'Acetona, a cetona mais simples',700,580,500,38,22,C.muted,false,'center');
 note(s,25,'Apresentem os integrantes e o tema. Perguntem à turma onde ela já ouviu falar em acetona. Expliquem que acetona é uma substância específica, enquanto cetonas são uma família de compostos. O seminário vai relacionar a estrutura molecular com usos e transformações químicas.',[src.def,'Imagem: MarinaVladivostok, Acetone ball-and-stick.png, Wikimedia Commons, CC0. https://commons.wikimedia.org/wiki/File:Acetone_ball-and-stick.png']);

 s=title(p,'O grupo funcional das cetonas',70,'A carbonila é a ligação dupla entre carbono e oxigênio. Em uma cetona, o carbono dessa carbonila liga-se diretamente a dois outros carbonos. R e R′ representam grupos carbônicos e podem ser iguais ou diferentes. Mostrem a ligação C=O e os dois lados da estrutura. A menor cetona tem três carbonos, porque precisamos de um carbono de cada lado do carbono carbonílico.',[src.def]);
 image(s,path.join(assets,'group.svg'),90,180,400,380,'Estrutura geral de cetona: R-C(=O)-R′.');
 text(s,'Carbonila: C=O',590,210,600,65,40,C.teal,true);
 text(s,'O carbono da carbonila está ligado\na dois outros átomos de carbono.',590,300,600,140,33);
 text(s,'R e R′ podem ser iguais ou diferentes.',590,485,600,90,28,C.muted);
 s.speakerNotes.append('\nImagem: Vladsinger, baseada em Alberrosidus. Domínio público. https://commons.wikimedia.org/wiki/File:Ketone-group-2D-skeletal.svg');

 s=title(p,'Cetona e aldeído',70,'As duas funções possuem carbonila. Na cetona, há dois grupos carbônicos ligados ao carbono carbonílico. No aldeído, pelo menos um dos ligantes é hidrogênio. Propanona e propanal têm a mesma fórmula molecular C3H6O e funções diferentes. Por isso são isômeros de função. Destacar que C=O, sozinho, não identifica uma cetona: é necessário observar os vizinhos desse carbono.',[src.def,src.naming]);
 label(s,'CETONA',64,185);label(s,'ALDEÍDO',690,185);
 formula(s,'CH₃–C(=O)–CH₃',64,275,545,43);formula(s,'CH₃–CH₂–CHO',690,275,530,43);
 text(s,'Propanona\nDois carbonos ligados à carbonila',64,390,540,120,29);
 text(s,'Propanal\nUm H ligado à carbonila',690,390,530,120,29);
 text(s,'Mesma fórmula molecular: C₃H₆O. Funções diferentes.',64,570,1140,70,32,C.teal,true);

 s=title(p,'Cetonas no cotidiano',70,'A estrutura de uma molécula influencia suas propriedades e seus usos. A acetona dissolve várias substâncias orgânicas e integra algumas formulações de removedores de esmalte. Existem removedores sem acetona, portanto o rótulo precisa ser conferido. A carvona participa do aroma de hortelã-verde e de produtos aromatizados. A cânfora é uma cetona encontrada em formulações comerciais e também servirá de exemplo em uma questão de oxidação.',[src.def,src.carvone,src.enem25]);
 label(s,'Acetona',64,195,300);text(s,'Solvente em alguns removedores de esmalte\ne em processos de laboratório e indústria.',390,195,810,100,30);
 label(s,'Carvona',64,350,300);text(s,'Presente no óleo de hortelã-verde.\nUsada em aromas de balas e gomas de mascar.',390,350,810,100,30);
 label(s,'Cânfora',64,505,300);text(s,'Cetona de odor característico, presente\nem algumas formulações de uso tópico.',390,505,810,100,30);

 s=title(p,'Nomenclatura IUPAC',70,'Para os exemplos simples em que cetona é a função principal, escolhemos a maior cadeia que contém o carbono da carbonila. Depois numeramos a partir da extremidade mais próxima dela. Indicamos as ramificações e usamos o sufixo ona. Nas cadeias saturadas, o infixo é an. Expliquem o nome pentan-2-ona como cinco carbonos, ligações simples entre carbonos e carbonila no carbono 2. A dupla C=O não faz a cadeia carbônica ser insaturada.',[src.naming]);
 lines(s,['1. Maior cadeia que contém o carbono da carbonila.','2. Numeração que dá o menor número à carbonila.','3. Ramificações com suas posições, quando existirem.','4. Nome da cadeia + posição + sufixo “ona”.'],64,180,1140,30,94);
 formula(s,'pentan-2-ona',64,575,1140,46);

 s=title(p,'Cadeia aberta normal',70,'Contem os carbonos da esquerda para a direita no primeiro exemplo e comparem a numeração inversa. A carbonila recebe 2 e não 4. Na pentan-3-ona, fica na posição 3 em qualquer sentido. Esses compostos são isômeros de posição. A propanona tem apenas três carbonos e a única posição possível para a carbonila de uma cetona é a central. Acetona é o nome usual mais conhecido e reconhecido para essa substância.',[src.naming]);
 formula(s,'CH₃–C(=O)–CH₂–CH₂–CH₃',64,200,1150,44);
 text(s,'pentan-2-ona',64,290,1100,55,32,C.teal,true);
 formula(s,'CH₃–CH₂–C(=O)–CH₂–CH₃',64,400,1150,44);
 text(s,'pentan-3-ona',64,490,1100,55,32,C.teal,true);
 text(s,'CH₃–C(=O)–CH₃  =  propan-2-ona (acetona)',64,600,1140,50,27,C.muted);

 s=title(p,'Cadeia aberta ramificada',70,'Escrevam mentalmente os números de 1 a 5 sobre a cadeia principal. A carbonila está em 2 e o grupo metil em 4. O carbono dentro dos parênteses é a ramificação e não aumenta o comprimento da cadeia principal. Se numerarmos do outro lado, o metil teria o número 2, mas a carbonila iria para 4. A prioridade da carbonila decide a numeração neste caso.',[src.naming]);
 [95,182,345,445,642].forEach((x,i)=>text(s,String(i+1),x-18,220,36,40,27,C.muted,false,'center'));
 formula(s,'CH₃–C(=O)–CH₂–CH(CH₃)–CH₃',64,275,1140,44);
 formula(s,'4-metilpentan-2-ona',64,430,1140,52);
 text(s,'Cadeia principal: 5 carbonos\nCarbonila: C2       Ramificação metil: C4',64,540,1140,95,30,C.teal);

 s=title(p,'Cadeia fechada',65,'Na ciclohexanona, o próprio carbono da carbonila faz parte do anel de seis carbonos. O oxigênio fica fora do anel. Em cetonas cíclicas simples, o carbono carbonílico é o carbono 1. Se houver substituintes, numeramos no sentido que lhes dá os menores números. O nome ciclohexanona é suficiente para o exemplo sem ramificações. Não confundir com ciclohexanol, que tem uma hidroxila.',[src.naming]);
 image(s,path.join(assets,'cyclic.svg'),110,180,300,380,'Fórmula estrutural da ciclohexanona: anel de seis carbonos com carbonila.');
 formula(s,'ciclohexanona',540,210,650,48);
 text(s,'Anel com 6 carbonos.\nO carbono da carbonila é o C1.',540,330,650,140,32);
 text(s,'Prefixo “ciclo” + cadeia + “ona”',540,535,660,85,29,C.teal,true);
 s.speakerNotes.append('\nImagem: BartVL71 / Joey-das-WBF, Cyclohexanone.svg, Wikimedia Commons. CC BY-SA 3.0, sem alteração. https://commons.wikimedia.org/wiki/File:Cyclohexanone.svg https://creativecommons.org/licenses/by-sa/3.0/');

 s=title(p,'Cetona ligada a anel aromático',70,'O exemplo contém um grupo fenil, C6H5, ligado ao carbono da carbonila. Seu nome sistemático é 1-feniletan-1-ona e acetofenona é um nome retido pela IUPAC. A cadeia que contém a carbonila tem dois carbonos. O grupo fenil liga-se ao carbono 1, que também é o carbono carbonílico. Mostrem que a carbonila fica fora do anel benzênico, embora esteja ligada diretamente a ele.',[src.naming]);
 image(s,path.join(assets,'aromatic.svg'),90,175,350,380,'Estrutura da acetofenona, com anel benzênico ligado a C(=O)-CH3.');
 text(s,'C₆H₅–C(=O)–CH₃',520,205,700,70,43,C.ink,true);
 text(s,'1-feniletan-1-ona',520,315,700,65,43,C.teal,true);
 text(s,'Nome retido: acetofenona\nC₆H₅ = grupo fenil',520,420,680,115,31);
 text(s,'A carbonila está fora do anel benzênico.',520,580,690,70,27,C.muted);
 s.speakerNotes.append('\nImagem: Edgar181, Acetophenone.svg. Domínio público, sem alteração. https://commons.wikimedia.org/wiki/File:Acetophenone.svg');

 s=title(p,'Polaridade e solubilidade',75,'O oxigênio atrai mais os elétrons da ligação C=O. Isso cria uma região parcialmente negativa no oxigênio e parcialmente positiva no carbono. A água consegue fazer ligações de hidrogênio com o oxigênio da cetona. Cetonas simples não têm O-H e, entre suas próprias moléculas, predominam interações dipolo-dipolo e forças de dispersão. A acetona é miscível com água. Em geral, aumentar a parte hidrocarbonada reduz a solubilidade em água.',[src.def,src.acetone]);
 formula(s,'Cδ⁺=Oδ⁻',64,180,510,72);
 text(s,'A carbonila é polar.',64,290,490,80,34,C.teal,true);
 text(s,'O oxigênio da cetona aceita\nligações de hidrogênio da água.',64,405,500,150,31);
 label(s,'Acetona + água',690,190,500);
 text(s,'Misturam-se em qualquer proporção.',690,265,510,105,32);
 label(s,'Cadeias carbônicas maiores',690,425,530);
 text(s,'Em geral, menor solubilidade\nem água.',690,500,520,110,32);

 s=title(p,'Comparação dos pontos de ebulição',90,'Os três compostos têm massas molares próximas, então a comparação ajuda a evidenciar o efeito das interações intermoleculares. O butano é apolar. A propanona tem dipolo permanente. O propan-2-ol também forma ligações de hidrogênio entre suas próprias moléculas. Por isso, nesta comparação, o álcool precisa de temperatura maior para ferver. Os valores são aproximados à pressão atmosférica. Não generalizar a ordem para substâncias de massas e estruturas muito diferentes.',[src.acetone,src.butane,src.physical]);
 const vals=[['Substância','Massa molar','Interação característica','T. de ebulição'],['Butano','58,1 g/mol','Dispersão de London','≈ −0,6 °C'],['Propanona','58,1 g/mol','Dipolo–dipolo','≈ 56 °C'],['Propan-2-ol','60,1 g/mol','Ligação de hidrogênio','≈ 82 °C']];
 const tb=s.tables.add({rows:4,columns:4,left:64,top:190,width:1152,height:320,columnWidths:[230,220,440,262],values:vals});
 tb.borders.assign({fill:'#CDDCD9',width:1});
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){const cell=tb.getCell(r,c);cell.fill=r===0?C.ink:r===2?C.pale:C.paper;cell.text.style={typeface:'Arial',fontSize:r===0?25:28,bold:r===0||c===0,color:r===0?C.white:C.ink,insets:16,verticalAlignment:'middle'};}
 text(s,'Massas próximas, interações diferentes.',64,550,1140,60,36,C.teal,true);
 text(s,'Valores aproximados a 1 atm. Fontes: NIOSH.',64,625,1140,35,21,C.muted);

 s=title(p,'Comportamento químico',65,'A polaridade da carbonila ajuda a explicar a reação de adição nucleofílica: uma espécie rica em elétrons pode atacar o carbono parcialmente positivo. No seminário, veremos esse comportamento na redução. Cetonas simples são mais resistentes à oxidação branda que aldeídos e normalmente não dão o teste de Tollens. Evitem dizer que nunca oxidam. Oxidantes fortes e condições enérgicas podem romper ligações carbono-carbono próximas à carbonila.',[src.chem,src.red]);
 label(s,'Carbonila reativa',64,185);text(s,'O carbono δ⁺ pode receber espécies\nricas em elétrons (nucleófilos).',64,265,1130,110,34);
 label(s,'Maior resistência à oxidação branda',64,415,1120);text(s,'Aldeídos oxidam-se mais facilmente.\nCetonas simples normalmente não reagem com Tollens.',64,495,1140,120,32);

 s=title(p,'Formação: oxidação de álcool secundário',90,'Esta é a reação de obtenção da função exigida no trabalho. No propan-2-ol, o carbono que tem OH está ligado a dois outros carbonos. A oxidação remove um hidrogênio desse carbono e um da hidroxila, produzindo a carbonila da propanona. O símbolo [O] representa um equivalente oxidante, não uma molécula isolada de oxigênio. Um exemplo de sistema oxidante é dicromato em meio ácido. A equação exibida é simplificada e balanceada com água como produto. É uma explicação teórica, sem demonstração prática.',[src.ox]);
 text(s,'propan-2-ol',64,185,1100,45,30,C.teal,true);
 formula(s,'CH₃–CH(OH)–CH₃ + [O]',64,260,1120,48);
 formula(s,'→ CH₃–C(=O)–CH₃ + H₂O',64,380,1120,48);
 text(s,'propanona',64,480,1100,50,30,C.teal,true);
 text(s,'Exemplo de oxidante: K₂Cr₂O₇ / H⁺\nÁlcool secundário forma cetona.',64,565,1140,90,28);

 s=title(p,'Redução: cetona forma álcool secundário',80,'A redução realiza a transformação inversa da função. O carbono da carbonila recebe um hidrogênio, o oxigênio recebe outro e o grupo C=O torna-se CH-OH. Um reagente usado no laboratório é o borohidreto de sódio, seguido de tratamento aquoso. A notação 2[H] é um balanço simplificado dos hidrogênios incorporados, não a fórmula do reagente. A propanona produz propan-2-ol, um álcool secundário. Compare a conservação dos três carbonos nos dois lados.',[src.red]);
 text(s,'propanona',64,185,1100,45,30,C.teal,true);
 formula(s,'CH₃–C(=O)–CH₃ + 2[H]',64,260,1120,48);
 formula(s,'→ CH₃–CH(OH)–CH₃',64,380,1120,48);
 text(s,'propan-2-ol',64,480,1100,50,30,C.teal,true);
 text(s,'Reagentes: 1) NaBH₄   2) tratamento aquoso\nA ligação C=O transforma-se em C–OH.',64,565,1140,90,28);

 s=title(p,'Exercício 1: isomeria',60,'Deem aproximadamente 40 segundos para a turma contar carbonos e hidrogênios. A questão é uma adaptação da UECE 2014.1, primeira fase, questão 45, caderno 1. O contexto foi resumido e as estruturas em bastão foram reescritas como fórmulas condensadas. Os compostos e a ordem das alternativas foram mantidos. Não revelem a resposta antes do próximo slide.',[src.uece]);
 text(s,'Qual composto é isômero do hexanal (C₆H₁₂O)?',64,170,1140,85,36);
 lines(s,['A   CH₃–CH₂–CH₂–CH₂–CHO','B   CH₃–CH₂–CH(CH₃)–CH₂–C(=O)–CH₃','C   CH₃–CH(CH₃)–CH(CH₃)–C(=O)–CH₃','D   CH₃–C(=O)–CH₂–CH₂–CH₂–CH₃'],64,280,1140,32,78);
 text(s,'UECE 2014.1, 1ª fase, questão 45, caderno 1. Adaptada.',64,640,1140,34,20,C.muted);

 s=title(p,'Resolução 1',45,'A alternativa D é a hexan-2-ona, com fórmula C6H12O, a mesma do hexanal. O hexanal é aldeído e a hexan-2-ona é cetona. Portanto há isomeria de função. A alternativa A possui cinco carbonos. B e C possuem sete carbonos, contando os grupos metil das ramificações. Esta questão também revisa a nomenclatura de cadeia aberta normal.',[src.uece,src.naming]);
 text(s,'D',64,175,120,130,92,C.teal,true);
 formula(s,'CH₃–C(=O)–CH₂–CH₂–CH₂–CH₃',225,205,990,42);
 text(s,'hexan-2-ona',225,310,960,80,44,C.teal,true);
 text(s,'Hexanal: aldeído. Hexan-2-ona: cetona.\nAmbos têm fórmula molecular C₆H₁₂O.',64,445,1130,140,35);
 text(s,'Isomeria de função',64,605,1140,50,32,C.ink,true);

 s=title(p,'Exercício 2: oxidação',60,'Esta questão é uma adaptação do ENEM 2025, segundo dia, caderno 12 roxo, questão 111. O desenho tridimensional do borneol foi substituído pela fórmula molecular C10H18O, para concentrar a atividade na transformação álcool-cetona. As alternativas foram preservadas. Perguntem quantos hidrogênios se perdem ao transformar CH-OH em C=O. Deem tempo para a turma pensar.',[src.enem25]);
 text(s,'O borneol (C₁₀H₁₈O) é um álcool secundário.\nSua oxidação produz cânfora, uma cetona.\nQual é a fórmula molecular da cânfora?',64,175,1140,170,34);
 lines(s,['A   C₉H₁₆O','B   C₉H₁₇O','C   C₁₀H₁₆O','D   C₁₀H₁₆O₂','E   C₁₀H₁₈O₂'],64,380,1140,32,48);
 text(s,'ENEM 2025, 2º dia, caderno 12 roxo, questão 111. Adaptada.',64,640,1140,32,20,C.muted);

 s=title(p,'Resolução 2',45,'O esqueleto de dez carbonos e o átomo de oxigênio permanecem. A oxidação de um álcool secundário para cetona retira dois hidrogênios da molécula orgânica. A fórmula passa de C10H18O para C10H16O, alternativa C. Não é necessário adicionar um segundo oxigênio à fórmula do produto orgânico. O oxigênio da hidroxila torna-se o da carbonila.',[src.enem25,src.ox]);
 text(s,'C',64,180,120,130,92,C.teal,true);
 formula(s,'C₁₀H₁₆O',225,205,990,70);
 text(s,'O álcool perde 2 átomos de H.\nA quantidade de C e de O permanece.',64,400,1140,150,38);
 text(s,'C₁₀H₁₈O + [O] → C₁₀H₁₆O + H₂O',64,585,1140,65,38,C.teal,true);

 s=title(p,'Exercício 3: formação de carbonilas',90,'Adaptação do ENEM 2017, segundo dia, caderno 8 rosa, questão 91. O contexto foi resumido e a estrutura representada por fórmula condensada. As alternativas e a transformação química foram preservadas. Expliquem a regra fornecida: a ozonólise com trabalho redutor rompe a dupla C=C e cada carbono dela torna-se carbono de C=O. Se esse carbono tinha H, gera aldeído. Se estava ligado a dois grupos carbônicos, gera cetona. Esta é uma ampliação das reações de formação vistas no seminário.',[src.enem17,src.ox]);
 text(s,'Na ozonólise com O₃, seguida de Zn/H₂O,\na dupla C=C se rompe e forma duas carbonilas.',64,165,1140,105,31);
 formula(s,'C₆H₅–CH=C(CH₃)₂',64,285,1140,43);
 lines(s,['A   Benzaldeído + propanona','B   Propanal + benzaldeído','C   2-feniletanal + metanal','D   Benzeno + propanona','E   Benzaldeído + etanal'],64,385,1140,29,47);
 text(s,'ENEM 2017, 2º dia, caderno 8 rosa, questão 91. Adaptada.',64,640,1140,32,20,C.muted);

 s=title(p,'Resolução 3',70,'A resposta é A. O carbono da esquerda da dupla original estava ligado a um hidrogênio e ao grupo fenil. Ao formar a carbonila, origina C6H5-CHO, benzaldeído. O carbono da direita estava ligado a dois grupos metil e por isso forma CH3-CO-CH3, propanona. Contar os carbonos dos produtos também ajuda a verificar a conservação do esqueleto total. O anel benzênico permanece no benzaldeído.',[src.enem17]);
 text(s,'A',64,175,110,120,92,C.teal,true);
 formula(s,'C₆H₅–CHO  +  CH₃–C(=O)–CH₃',220,205,1000,43);
 label(s,'Benzaldeído',64,385,510);label(s,'Propanona',690,385,510);
 text(s,'O carbono da dupla\ntinha um H ligado a ele.',64,465,510,120,33);
 text(s,'O carbono da dupla\ntinha dois grupos CH₃.',690,465,510,120,33);

 s=title(p,'Mapa mental: cetonas',45,'Usem o mapa para revisar as conexões. A estrutura com carbonila ligada a dois carbonos determina a função. A nomenclatura usa ona quando a cetona é a função principal. A polaridade ajuda a explicar solubilidade e ebulição. Por fim, oxidação de álcool secundário forma cetona e redução da cetona forma álcool secundário. Peçam à turma um exemplo cotidiano e retomem a diferença entre acetona e a família das cetonas.',[src.naming,src.def,src.ox,src.red,src.acetone]);
 const root=s.shapes.add({geometry:'rect',position:{left:475,top:300,width:330,height:145},fill:C.ink,line:{fill:'none',width:0}});
 root.text='CETONAS\nR–C(=O)–R′';root.text.style={typeface:'Arial',fontSize:34,bold:true,color:C.white,alignment:'center',verticalAlignment:'middle',insets:10};
 const nodes=[
 {x:64,y:170,w:340,h:170,side:'left',head:'ESTRUTURA',body:'Carbonila entre carbonos\nCetona ≠ aldeído'},
 {x:64,y:445,w:340,h:170,side:'left',head:'NOMENCLATURA',body:'Sufixo “ona”\nMenor número para C=O\nEx.: pentan-2-ona'},
 {x:876,y:160,w:340,h:165,side:'right',head:'APLICAÇÕES',body:'Acetona: solvente\nCarvona: aromas'},
 {x:876,y:360,w:340,h:140,side:'right',head:'PROPRIEDADES',body:'Carbonila polar\nAcetona miscível em água'},
 {x:876,y:535,w:340,h:110,side:'right',head:'REAÇÕES',body:'Álcool 2º → cetona: oxidação\nCetona → álcool 2º: redução'}
 ];
 for(const n of nodes){const target=text(s,n.head,n.x,n.y,n.w,38,26,C.teal,true);text(s,n.body,n.x,n.y+46,n.w,n.h-38,25);s.shapes.connect(root,target,{kind:'elbow',fromSide:n.side,toSide:n.side==='left'?'right':'left',line:{fill:'#A5BEBA',width:2}});}
 text(s,'Base: McMurry, Organic Chemistry, 10. ed., 2023, caps. 17 e 19. NIOSH: Acetone.',64,668,1060,26,15,C.muted);

 s=title(p,'Referências: livro e dados',15,'Apresentem a referência bibliográfica do livro e indiquem que as seções usadas estão nas notas dos slides. As propriedades físicas vieram de dados do NIOSH. A referência ao livro é parte central da pesquisa, não apenas uma indicação de leitura. Todos os endereços foram consultados em 20 de outubro de 2026.',[src.book,src.acetone,src.butane,src.physical,src.carvone]);
 label(s,'LIVRO',64,175,1000);
 text(s,'McMURRY, John. Organic Chemistry. 10. ed.\nHouston: OpenStax, 2023. Capítulos 17 e 19.',64,235,1140,100,31);
 const link=text(s,'openstax.org/details/books/organic-chemistry',64,345,1140,45,25,C.teal);link.text.get('openstax.org/details/books/organic-chemistry').link={uri:'https://openstax.org/details/books/organic-chemistry',isExternal:true};
 text(s,'IUPAC. Blue Book, 2013. Seção P-64.\nCDC / NIOSH. Pocket Guide: Acetone e n-Butane.\nNIOSH. NMAM, método 3900, tabela 1, 2018.\nAMERICAN CHEMICAL SOCIETY. Carvone, 8 nov. 2021.',64,435,1140,160,28);
 text(s,'Acesso às fontes digitais: 20 out. 2026. Links completos nas notas.',64,630,1140,36,20,C.muted);

 s=title(p,'Referências: exercícios e imagens',15,'As três questões foram adaptadas para caber no formato de apresentação. A origem e o tipo de adaptação estão documentados nas notas dos slides correspondentes. Os gabaritos apresentados são acompanhados da justificativa química. As imagens moleculares vieram do Wikimedia Commons, com atribuições e licenças indicadas. Encerrem abrindo espaço para dúvidas.',[src.uece,src.enem25,src.enem17]);
 label(s,'PROVAS ORIGINAIS',64,175,1100);
 text(s,'UECE. Vestibular 2014.1, 1ª fase, caderno 1, questão 45.\nINEP. ENEM 2025, 2º dia, caderno 12 roxo, questão 111.\nINEP. ENEM 2017, 2º dia, caderno 8 rosa, questão 91.',64,235,1140,160,28);
 label(s,'IMAGENS MOLECULARES',64,440,1100);
 text(s,'Wikimedia Commons: MarinaVladivostok (CC0), Vladsinger\ne Edgar181 (domínio público), BartVL71 / Joey-das-WBF\n(CC BY-SA 3.0). Endereços e créditos nas notas.',64,500,1140,130,25);
 s.speakerNotes.append('\nhttps://commons.wikimedia.org/wiki/File:Acetone_ball-and-stick.png\nhttps://commons.wikimedia.org/wiki/File:Ketone-group-2D-skeletal.svg\nhttps://commons.wikimedia.org/wiki/File:Cyclohexanone.svg\nhttps://commons.wikimedia.org/wiki/File:Acetophenone.svg\nhttps://creativecommons.org/licenses/by-sa/3.0/');
 return {slides:p.slides.items.length,mapSlide:20};
}
