/* Conteúdo das atividades. Os ids são permanentes: não alterar em atualizações. */
const L = s => s.split(';').map(x => { const [id, label, icon, tags] = x.split('|'); return { id, label, icon: icon || '✦', tags: tags ? tags.split(',') : [] }; });

const INTERESTS = L('ler|Ler|📖|aprender;viajar|Viajar|✈️|explorar,liberdade;estudar|Estudar|🎓|aprender;musica|Ouvir música|🎧|criar,calma;jantar|Sair para jantar|🍽️|conexao,lazer;cozinhar|Cozinhar|🍳|criar;filmes|Assistir a filmes e séries|🎬|lazer;conhecerpessoas|Conhecer pessoas|🤝|conexao;caminhar|Caminhar|🚶‍♀️|natureza,calma;fotografar|Fotografar|📷|criar;idiomas|Aprender idiomas|💬|aprender,explorar;pintar|Pintar ou desenhar|🎨|criar;artes|Atividades artísticas|🎭|criar;lugares|Conhecer novos lugares|🗺️|explorar;exercicios|Praticar exercícios|🏃‍♀️|cuidadocomigo;trabalhar|Trabalhar|💼|profissional;habilidades|Aprender novas habilidades|🛠️|aprender;cultura|Atividades culturais|🏛️|aprender,lazer;natureza|Estar na natureza|🌿|natureza,calma;passear|Passear|🌤️|lazer,liberdade;plantas|Cuidar de plantas|🪴|natureza,calma;escrever|Escrever|✍️|criar;manuais|Fazer atividades manuais|🧶|criar;culturas|Conhecer novas culturas|🌎|explorar,aprender;cursos|Participar de cursos|📚|aprender;cafes|Visitar cafés e restaurantes|☕|lazer;sozinha|Fazer atividades sozinha|🌙|liberdade,calma;compartilhar|Compartilhar experiências com outras pessoas|💞|conexao');
const INT_OPTS = [['faco','Gosto e costumo fazer'],['gosto','Gosto, mas não tenho feito'],['curio','Tenho curiosidade de experimentar'],['nao','Não me interessa'],['ns','Ainda não sei']];
const INT_GROUPS = [['faco','Meus interesses presentes','teal'],['gosto','Interesses que estão menos presentes','coral'],['curio','Novas possibilidades que despertam minha curiosidade','gold'],['ns','Interesses que ainda estou descobrindo','blue']];

const HISTORY = ['O que eu mais gostava de fazer antigamente?','Existe algo de que sinto saudade?','Quais momentos da minha vida recordo com carinho?','Quando me senti mais livre para ser quem sou?','Quais sonhos já fizeram parte da minha história?','Existe algo que gostaria de reencontrar em mim?','O que gosto em mim?','O que ainda gostaria de descobrir sobre quem sou?','O que gostaria que outras pessoas conhecessem sobre mim?','Existe alguma experiência que me ajudou a descobrir algo sobre mim?'];

const PARTS = L('filha|Filha||papel;irma|Irmã||papel;cuidadora|Cuidadora||papel,cuidado;amiga|Amiga||papel,conexao;profissional|Profissional||papel,profissional;estudante|Estudante||papel,aprender;companheira|Companheira||papel;criativa|Pessoa criativa||criar;curiosa|Pessoa curiosa||aprender,explorar;independente|Pessoa independente||liberdade;aprende|Pessoa que gosta de aprender||aprender;explora|Pessoa que gosta de explorar||explorar;sensivel|Pessoa sensível;tranquilidade|Pessoa que valoriza a tranquilidade||calma;compartilha|Pessoa que gosta de compartilhar experiências||conexao;proprios|Pessoa que tem interesses próprios||liberdade');
const PART_OPTS = [['rec','Reconheço em mim'],['exp','Gostaria de explorar'],['nao','Não me identifico'],['ns','Ainda não sei']];
const PART_Q = ['Quais partes de mim estão mais presentes atualmente?','Existe alguma parte de mim que gostaria de conhecer melhor?','Como eu me descreveria sem mencionar minhas responsabilidades?','O que considero característico de mim?'];

const V = (id, label, desc, tags) => ({ id, label, desc, tags: tags ? tags.split(',') : [] });
const VALUES = [
 V('autonomia','Autonomia','Participar das decisões sobre a própria vida, do seu jeito.','liberdade'),
 V('cuidado','Cuidado','Dar atenção ao bem-estar de alguém, de algo ou de si.','cuidado'),
 V('liberdade','Liberdade','Ter espaço para escolher, mover-se e se expressar.','liberdade'),
 V('amizade','Amizade','Cultivar relações de troca, presença e companhia.','conexao'),
 V('conhecimento','Conhecimento','Compreender o mundo, as pessoas e a si.','aprender'),
 V('afeto','Afeto','Expressar e receber carinho.','conexao'),
 V('justica','Justiça','Agir com equidade e reconhecer o que é devido a cada pessoa.'),
 V('seguranca','Segurança','Sentir proteção, estabilidade e previsibilidade.','calma'),
 V('curiosidade','Curiosidade','Abrir-se a perguntar, investigar e experimentar.','aprender,explorar'),
 V('criatividade','Criatividade','Inventar, imaginar e dar forma ao que é próprio.','criar'),
 V('tranquilidade','Tranquilidade','Ter calma e momentos sem sobressaltos.','calma'),
 V('pertencimento','Pertencimento','Sentir que faz parte e que há lugar para si.','conexao'),
 V('autenticidade','Autenticidade','Poder se mostrar de um jeito coerente com quem é.','liberdade'),
 V('crescimento','Crescimento','Transformar-se e ampliar possibilidades, no próprio ritmo.','aprender'),
 V('respeito','Respeito','Considerar limites, diferenças e dignidade, inclusive os próprios.'),
 V('contribuicao','Contribuição','Oferecer algo que faça diferença para outras pessoas.','cuidado'),
 V('independencia','Independência','Contar com recursos próprios para conduzir a vida.','liberdade'),
 V('responsabilidade','Responsabilidade','Responder pelo que se escolhe e se assume.'),
 V('conexao','Conexão','Sentir proximidade verdadeira com pessoas, lugares ou ideias.','conexao'),
 V('aprendizado','Aprendizado','Continuar aprendendo, por necessidade ou por prazer.','aprender'),
 V('honestidade','Honestidade','Ser verdadeira consigo e com os outros.'),
 V('coragem','Coragem','Dar passos que importam, mesmo com receio.'),
 V('gentileza','Gentileza','Tratar as pessoas, e a si, com delicadeza.','cuidado'),
 V('compaixao','Compaixão','Acolher o sofrimento com vontade de aliviar, o seu também.','cuidado'),
 V('equilibrio','Equilíbrio','Buscar uma convivência possível entre diferentes partes da vida.','calma')];
const VAL_Q = [['q1','O que esse valor significa para mim?'],['q2','Por que considero isso importante?'],['q3','Como gostaria de vivenciar esse valor?'],['q4','Existe alguma situação em que percebo esse valor presente na minha vida?']];

const AREAS = L('a_familia|Família||cuidado;a_social|Vida social||conexao;a_trabalho|Trabalho||profissional;a_estudo|Estudo||aprender;a_lazer|Lazer||lazer;a_descanso|Descanso||calma;a_interesses|Interesses pessoais||liberdade;a_cuidado|Cuidado comigo||cuidadocomigo');

const TIME_CATS = L('familia|Família e cuidados||cuidado;casa|Responsabilidades domésticas;preocupa|Preocupações e demandas;descanso|Descanso||calma;lazer|Lazer||lazer;social|Vida social||conexao;trabalho|Trabalho||profissional;estudo|Estudo||aprender;interesses|Interesses pessoais||liberdade;cuidadocomigo|Cuidado comigo||cuidadocomigo;outras|Outras atividades');
const TIME_COLORS = ['#62D9D2','#5D91FF','#F0B94C','#F28C59','#2456DA','#A8E6E2','#FFD98A','#FF6F61','#9DBBFF','#2FB5AE','#C98F26','#D96A3A'];
const TIME_Q = ['O que percebo ao olhar para meu 2026?','O que gostaria de preservar em 2027?','O que gostaria que tivesse mais espaço?','Existe algo que gostaria que ocupasse menos espaço?','Como me sinto ao imaginar essa possibilidade?','O que pode dificultar que eu tenha esse espaço?'];

const SITS = L('cuidar|Cuidar de alguém||cuidado;casa|Ficar em casa;disponivel|Estar disponível para outras pessoas||cuidado;resolver|Resolver problemas;financeiro|Ajudar financeiramente alguém||cuidado;pedidos|Aceitar pedidos de ajuda||cuidado;adiar|Deixar meus planos para outro momento;sozinha|Passar um tempo sozinha||liberdade;sair|Sair de casa||liberdade;paramim|Fazer algo exclusivamente para mim||liberdade;descansar|Descansar||calma;decidir|Tomar decisões pessoais||liberdade');
const MOTIVES = [['quero','Faço porque quero'],['gosto','Faço porque gosto'],['importante','Faço porque considero importante'],['preciso','Faço porque sinto que preciso'],['decepcionar','Faço porque tenho medo de decepcionar alguém'],['culpa','Faço porque sinto culpa quando não faço'],['habito','Faço por hábito'],['semopcao','Faço porque não percebo outra possibilidade'],['depende','Depende da situação'],['ns','Ainda não sei'],['outra','Outra razão']];
const CH_Q = ['Como me sinto quando faço essas escolhas?','Em quais situações gostaria de fazer algo diferente?','Existe alguma diferença entre aquilo que quero e aquilo que acabo fazendo?','Em quais situações sinto que tenho liberdade para escolher?','O que acontece quando escolho algo diferente do que esperam de mim?'];

const ENERGY = L('conversar|Conversar com alguém|💬|conexao;familia|Resolver problemas familiares|🧩;sozinha|Ficar sozinha|🌙|liberdade;aprender|Aprender algo novo|💡|aprender;sair|Sair de casa|🚪|explorar;cuidar|Cuidar de alguém|🤲|cuidado;descansar|Descansar|🛋️|calma;estudar|Estudar|🎓|aprender;trabalhar|Trabalhar|💼|profissional;passear|Passear|🌤️|lazer;pessoas|Estar com outras pessoas|👥|conexao;domesticas|Realizar atividades domésticas|🧺;gosto|Fazer algo de que gosto|✨;livre|Ter um tempo sem obrigações|🕊️|liberdade');
const EN_OPTS = [['rev','Costumo me sentir revigorada'],['tran','Costumo me sentir tranquila'],['neu','Costumo me sentir neutra'],['can','Costumo me sentir cansada'],['sob','Costumo me sentir emocionalmente sobrecarregada'],['dep','Depende da situação'],['ns','Ainda não sei'],['nv','Não tenho vivenciado essa situação']];
const EN_GROUPS = [[['rev'],'Parecem me proporcionar energia','teal'],[['tran'],'Parecem me proporcionar tranquilidade','blue'],[['can','sob'],'Parecem consumir minha energia','coral'],[['dep','ns'],'Ainda estou compreendendo','gold'],[['neu'],'Percebo como neutras',''],[['nv'],'Não tenho vivenciado','']];
const EN_Q = ['Existe alguma atividade de que gosto, mas para a qual atualmente tenho pouca energia?','Existe algo que me cansa, mas considero importante?','O que costuma me ajudar a descansar?','Como percebo a diferença entre descansar e me isolar?'];
/* interesse ↔ atividade de energia equivalente */
const INT_EN = { estudar: 'estudar', trabalhar: 'trabalhar', passear: 'passear', habilidades: 'aprender', sozinha: 'sozinha', compartilhar: 'pessoas' };

const CARDS = [
 ['tarde','Uma tarde só minha','🌅','Se eu tivesse uma tarde livre, sem nenhuma obrigação, como gostaria de passá-la?'],
 ['curiosidade','Minha curiosidade','💡','Se pudesse aprender algo novo apenas por interesse, o que escolheria?'],
 ['amizade','Uma nova amizade','🤝','Que tipo de pessoa gostaria de conhecer? O que gostaria de compartilhar?'],
 ['profissao','Minha vida profissional','🧭','Se pudesse experimentar uma profissão sem precisar decidir meu futuro agora, qual despertaria minha curiosidade?'],
 ['liberdade','Minha liberdade','🕊️','O que gostaria de poder escolher com mais liberdade?'],
 ['vontades','Minhas vontades','🌟','Existe alguma situação em que gostaria de conseguir dizer não? Existe alguma situação em que gostaria de dizer sim para mim?'],
 ['experiencias','Novas experiências','🗺️','Existe algum lugar que gostaria de conhecer ou alguma experiência que gostaria de viver?'],
 ['dia','Um dia agradável','☀️','Como seria um dia agradável para mim? O que faria parte dele?'],
 ['desconhecido','Algo que ainda não conheço','🔭','Existe alguma experiência sobre a qual tenho curiosidade, mesmo sem saber se gostaria dela?']];

const PERMIT = ['Existe algo que gostaria de fazer, mas sinto que não deveria?','Como me sinto quando faço algo exclusivamente para mim?','Quando tenho uma vontade diferente da vontade de alguém, o que costumo fazer?','O que gostaria de poder escolher sem precisar me justificar?','Existe algum desejo que tenho dificuldade de compartilhar com outras pessoas?','Se alguém importante para mim tivesse os mesmos desejos que eu, o que eu diria a essa pessoa?','O que considero necessário para que eu também possa ter uma vida agradável?','Existe algo que sinto que precisa acontecer antes que eu possa dedicar mais tempo a mim?','Como me sinto quando imagino ter mais espaço para meus interesses?','Existe alguma vontade que gostaria de compreender melhor, sem precisar realizá-la agora?'];

const DIFFS = L('energia|Falta de energia;tempo|Falta de tempo;familia|Responsabilidades familiares;culpa|Culpa;conseguir|Medo de não conseguir;decepcionar|Medo de decepcionar alguém;decidir|Dificuldade de tomar decisões;companhia|Falta de companhia;financeiro|Questões financeiras;limites|Dificuldade de estabelecer limites;nao|Dificuldade de dizer não;comecar|Não saber por onde começar;querer|Não saber exatamente o que quero;receio|Receio de experimentar algo novo;outras|Outras razões;ns|Ainda não sei;nenhuma|Nenhuma dessas opções');
const RES_Q = ['O que costuma me ajudar quando preciso tomar uma decisão?','Em quais situações consigo respeitar minhas próprias vontades?','O que me ajuda a sentir mais liberdade?','Existe algo que torna minhas escolhas mais fáceis?','Existe alguém com quem me sinto à vontade para ser quem sou?','Quais características minhas já me ajudaram em momentos difíceis?'];

const LINKS_Q = ['Com quem me sinto à vontade?','O que gosto de viver ou compartilhar com as pessoas de quem gosto?','O que valorizo em uma relação?','Existe algum vínculo que gostaria de cultivar, retomar ou começar?'];
const FUTURE_Q = ['O que gostaria de conhecer sobre mim em 2027?','O que gostaria de experimentar, mesmo que ainda não saiba como?','Que espaço gostaria de ter na minha própria vida?','Existe alguma dimensão de mim que gostaria de continuar explorando?'];

/* Conjuntos de perguntas abertas: prefixo de armazenamento → lista */
const QSETS = { hist: HISTORY, idq: PART_Q, tq: TIME_Q, chq: CH_Q, enq: EN_Q, des: PERMIT, rec: RES_Q, vin: LINKS_Q, fut: FUTURE_Q };

const MODULES = {
 interesses: ['Descobrindo meus interesses','✨','Gostos atuais, antigos e curiosidades'],
 historia: ['Reencontrando minha história','📜','Lembranças e descobertas'],
 partes: ['As diferentes partes de mim','🪞','Um mapa de identidade aberto'],
 valores: ['Minha bússola de valores','🧭','O que tem sentido para mim'],
 vivo: ['O que valorizo e o que vivo','⚖️','Importância e presença, lado a lado'],
 tempo: ['Meu tempo, minha vida','🕰️','2026 percebido e 2027 imaginado'],
 escolhas: ['Minhas escolhas ou minhas obrigações?','🔀','O que me motiva em cada situação'],
 energia: ['Minha energia','🔋','O que revigora e o que consome'],
 pudesse: ['Se eu pudesse escolher','🌠','Cartões para imaginar livremente'],
 permito: ['O que eu me permito desejar?','🌱','Como me sinto com minhas vontades'],
 dificil: ['O que torna algumas escolhas difíceis?','🗝️','Obstáculos e também recursos'],
 vinculos: ['Meus vínculos','💞','As pessoas e o que compartilhamos'],
 futuro: ['Meu 2027','🔭','Possibilidades, não promessas']
};
const DIMS = [
 ['identidade','Identidade','Minha identidade',['partes']],
 ['historia','História','Minha história',['historia']],
 ['interesses','Interesses','Meus interesses',['interesses']],
 ['valores','Valores','Meus valores',['valores','vivo']],
 ['escolhas','Escolhas','Minhas escolhas',['escolhas','dificil']],
 ['energia','Energia','Minha energia',['energia']],
 ['desejos','Desejos','Meus desejos',['pudesse','permito']],
 ['tempo','Tempo','Meu tempo',['tempo']],
 ['vinculos','Vínculos','Meus vínculos',['vinculos']],
 ['possibilidades','Possibilidades','Minhas possibilidades',['futuro','pudesse']]];
const GROUPS = [
 ['quem','Quem sou','🪞',['partes','historia','interesses','vinculos'],'Quem sou para além das funções que exerço?'],
 ['desejo','O que desejo','🌠',['pudesse','permito','futuro'],'O que quero, gosto ou tenho curiosidade de experimentar?'],
 ['valorizo','O que valorizo','🧭',['valores','vivo','tempo'],'Considero minhas próprias vontades importantes?'],
 ['escolho','O que escolho','🔀',['escolhas','energia','dificil'],'Posso me reconhecer como alguém que faz escolhas?']];
