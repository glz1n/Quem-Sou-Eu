// Banco de dados completo de palavras e termos categorizados para o jogo "Na Testa!"
const GAME_CATEGORIES = [
  {
    id: 'filmes',
    name: 'Filmes & Séries',
    icon: '🎬',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`,
    description: 'De clássicos do cinema a sucessos da Netflix',
    color: '#FF4757',
    words: [
      'Titanic', 'Harry Potter', 'Vingadores', 'O Rei Leão', 'Stranger Things',
      'Breaking Bad', 'Homem-Aranha', 'Star Wars', 'Jurassic Park', 'Avatar',
      'Coringa', 'Shrek', 'Toy Story', 'O Poderoso Chefão', 'La Casa de Papel',
      'Wandinha', 'Round 6', 'Interestelar', 'Barbie', 'Oppenheimer',
      'Senhor dos Anéis', 'Matrix', 'De Volta para o Futuro', 'Batman', 'Monstros S.A.',
      'Procurando Nemo', 'Piratas do Caribe', 'Velozes e Furiosos', 'A Bela e a Fera', 'Frozen',
      'Deadpool', 'Pantera Negra', 'Os Simpsons', 'The Walking Dead', 'Game of Thrones',
      'Peaky Blinders', 'Cinquenta Tons de Cinza', 'Crepúsculo', 'Clube da Luta', 'Gladiador',
      'Forrest Gump', 'Esqueceram de Mim', 'Uma Noite no Museu', 'Minions', 'Madagascar',
      'Kung Fu Panda', 'A Origem', 'Django Livre', 'Pulp Fiction', 'Cidade de Deus',
      'Tropa de Elite', 'Minha Mãe é uma Peça', 'O Auto da Compadecida', 'Central do Brasil', 'Bacurau',
      'Elite', 'Sex Education', 'The Boys', 'Loki', 'The Mandalorian',
      'The Last of Us', 'Duna', 'Top Gun: Maverick', 'Super Mario Bros: O Filme', 'Guardiões da Galáxia',
      'Moana', 'Encanto', 'Viva: A Vida é uma Festa', 'Ratatouille', 'Up: Altas Aventuras',
      'Os Incríveis', 'Detona Ralph', 'Zootopia', 'Homem de Ferro', 'Thor',
      'Capitão América', 'Mulher-Maravilha', 'Aquaman', 'Todo Mundo em Pânico', 'Invocação do Mal'
    ]
  },
  {
    id: 'personagens',
    name: 'Personagens & Famosos',
    icon: '🦸‍♂️',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><polygon points="12 2 13.5 5 17 5.5 14.5 8 15 11.5 12 10 9 11.5 9.5 8 7 5.5 10.5 5 12 2"/></svg>`,
    description: 'Heróis, vilões, desenhos e celebridades mundiais',
    color: '#3742FA',
    words: [
      'Mickey Mouse', 'Bob Esponja', 'Pikachu', 'Goku', 'Naruto',
      'Homem de Ferro', 'Superman', 'Coringa', 'Darth Vader', 'Harry Potter',
      'Sherlock Holmes', 'Faustão', 'Silvio Santos', 'Neymar', 'Cristiano Ronaldo',
      'Messi', 'Pelé', 'Anitta', 'Xuxa', 'Lula Molusco',
      'Patrick Estrela', 'Scooby-Doo', 'Pernalonga', 'Pato Donald', 'Buzz Lightyear',
      'Woody', 'Homer Simpson', 'Peter Griffin', 'Chaves', 'Seu Madruga',
      'Kiko', 'Dona Florinda', 'Chapolin Colorado', 'Wolverine', 'Hulk',
      'Thanos', 'Capitão Jack Sparrow', 'Gandalf', 'Voldemort', 'Elsa (Frozen)',
      'Wednesday Addams', 'Mario Bros', 'Sonic', 'Shrek', 'Fiona',
      'Burro do Shrek', 'Gato de Botas', 'Tarzan', 'Robin Hood', 'Aladdin',
      'Gênio da Lâmpada', 'Barbie', 'Ken', 'James Bond 007', 'Lara Croft',
      'Indiana Jones', 'Michael Jackson', 'Beyoncé', 'Freddie Mercury', 'Lady Gaga',
      'Keanu Reeves', 'Will Smith', 'Tom Cruise', 'Leonardo DiCaprio', 'Zendaya',
      'Batman', 'Homem-Aranha', 'Mulher-Maravilha', 'Flash', 'Deadpool',
      'Popeye', 'Pica-Pau', 'Tom e Jerry', 'Garfield', 'Snoopy',
      'Cebolinha', 'Mônica', 'Cascão', 'Magali', 'Chico Bento'
    ]
  },
  {
    id: 'objetos',
    name: 'Objetos & Coisas',
    icon: '📦',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    description: 'Itens do dia a dia, ferramentas e utensílios',
    color: '#2ED573',
    words: [
      'Geladeira', 'Smartphone', 'Liquidificador', 'Guarda-chuva', 'Travesseiro',
      'Churrasqueira', 'Escova de dentes', 'Bicicleta', 'Micro-ondas', 'Máquina de lavar',
      'Secador de cabelo', 'Óculos de sol', 'Tesoura', 'Furadeira', 'Chave de fenda',
      'Ventilador', 'Cafeteira', 'Violão', 'Notebook', 'Controle remoto',
      'Fone de ouvido', 'Abajur', 'Carregador de celular', 'Espelho', 'Relógio de pulso',
      'Garrafa térmica', 'Panela de pressão', 'Ferro de passar', 'Mochila', 'Guardanapo',
      'Prancha de surf', 'Skate', 'Patins', 'Martelo', 'Trena',
      'Guarda-roupa', 'Cofre', 'Câmera fotográfica', 'Chaveiro', 'Lanterna',
      'Alicate', 'Colchão', 'Pantufa', 'Pente', 'Balde',
      'Vassoura', 'Rodo', 'Aspirador de pó', 'Tornozeleira', 'Guarda-sol',
      'Saca-rolhas', 'Abridor de lata', 'Isqueiro', 'Vela aromática', 'Calculadora',
      'Grampeador', 'Apontador', 'Teclado', 'Mouse gamer', 'Joystick',
      'Mala de viagem', 'Guilhotina de papel', 'Microfone', 'Pandeiro', 'Bateria musical',
      'Capacete', 'Colete salva-vidas', 'Binóculo', 'Bússola', 'Telescópio'
    ]
  },
  {
    id: 'lugares',
    name: 'Lugares & Países',
    icon: '🗺️',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    description: 'Cidades, países, monumentos e locais famosos',
    color: '#FFA502',
    words: [
      'Brasil', 'Paris', 'Torre Eiffel', 'Estátua da Liberdade', 'Cristo Redentor',
      'Muralha da China', 'Coliseu de Roma', 'Pirâmides do Egito', 'Japão', 'Nova York',
      'Londres', 'Rio de Janeiro', 'Fernando de Noronha', 'Disney World', 'Havaí',
      'Grand Canyon', 'Machu Picchu', 'Itália', 'Canadá', 'Austrália',
      'Egito', 'México', 'França', 'Alemanha', 'Espanha',
      'Portugal', 'Grécia', 'Marrocos', 'Tailândia', 'Índia',
      'Cataratas do Iguaçu', 'Amazônia', 'Deserto do Saara', 'Polo Norte', 'Antártida',
      'Veneza', 'Las Vegas', 'Hollywood', 'Taj Mahal', 'Big Ben',
      'Praia de Copacabana', 'Dubai', 'Tóquio', 'Amsterdã', 'Barcelona',
      'Buenos Aires', 'Santiago do Chile', 'Pão de Açúcar', 'Lençóis Maranhenses', 'Ilhas Maldivas',
      'Bora Bora', 'Pisa (Torre)', 'Acrópole de Atenas', 'Ilha de Páscoa', 'Everest',
      'Monte Fuji', 'Península Ibérica', 'Ponta do Seixas', 'Pantanal', 'Gramado'
    ]
  },
  {
    id: 'animais',
    name: 'Animais & Natureza',
    icon: '🦁',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13c-2.5 0-4.5 1.5-4.5 3.5s2 3.5 4.5 3.5 4.5-1.5 4.5-3.5-2-3.5-4.5-3.5z"/><circle cx="6.5" cy="11.5" r="1.8"/><circle cx="10" cy="7" r="1.8"/><circle cx="14" cy="7" r="1.8"/><circle cx="17.5" cy="11.5" r="1.8"/></svg>`,
    description: 'Mamíferos, aves, répteis e animais marinhos',
    color: '#10AC84',
    words: [
      'Leão', 'Elefante', 'Girafa', 'Cachorro', 'Gato',
      'Tubarão', 'Baleia Azul', 'Pinguim', 'Urso Polar', 'Canguru',
      'Macaco', 'Zebra', 'Hipopótamo', 'Crocodilo', 'Tartaruga',
      'Águia', 'Papagaio', 'Flamingo', 'Cobra Naja', 'Polvo',
      'Golfinho', 'Cavalo-marinho', 'Camaleão', 'Preguiça', 'Onça-pintada',
      'Capivara', 'Tucano', 'Arara Azul', 'Lobo-guará', 'Tamanduá',
      'Mico-leão-dourado', 'Panda Gigante', 'Coala', 'Leopardo', 'Rinoceronte',
      'Suricato', 'Lontra', 'Foca', 'Caranguejo', 'Água-viva',
      'Morcego', 'Coruja', 'Avestruz', 'Pavão', 'Camelo',
      'Dromedário', 'Tigre de Bengala', 'Castor', 'Esquilo', 'Gambá',
      'Ornitorrinco', 'Hiena', 'Bicho-pau', 'Escorpião', 'Louva-a-deus'
    ]
  },
  {
    id: 'profissoes',
    name: 'Profissões & Ações',
    icon: '💼',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    description: 'Trabalhos, ofícios e atuações divertidas',
    color: '#9C88FF',
    words: [
      'Astronauta', 'Bombeiro', 'Médico', 'Cirurgião', 'Policial',
      'Detetive', 'Chef de Cozinha', 'Piloto de Avião', 'Professor', 'Dentista',
      'Veterinário', 'Mágico', 'Palhaço', 'Acrobata de Circo', 'Juiz de Futebol',
      'Goleiro', 'Cantor de Ópera', 'DJ', 'Fotógrafo', 'Jornalista',
      'Arquiteto', 'Engenheiro Civil', 'Pintor de Obras', 'Mecânico', 'Eletricista',
      'Encanador', 'Garçom', 'Barista', 'Cabeleireiro', 'Tatuador',
      'Guarda de Trânsito', 'Marinheiro', 'Pescador', 'Fazendeiro', 'Jardineiro',
      'Advogado', 'Programador / Hacker', 'Cientista Maluco', 'Espião Secreto', 'Dublê de Cinema',
      'Personal Trainer', 'Bailarina', 'Salva-vidas', 'Carteiro', 'Bibliotecário',
      'Guia Turístico', 'Padeiro', 'Açougueiro', 'Marceneiro', 'Costureira'
    ]
  },
  {
    id: 'aleatorio',
    name: 'Tudo Misturado',
    icon: '🎲',
    svg: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
    description: 'Mix insano com todas as categorias juntas',
    color: '#FF6B81',
    words: [] // Preenchido dinamicamente no carregamento combinando todas
  }
];

// Preencher a categoria aleatória combinando todas as outras
(function initRandomCategory() {
  const allWords = [];
  GAME_CATEGORIES.forEach(cat => {
    if (cat.id !== 'aleatorio' && cat.words) {
      allWords.push(...cat.words);
    }
  });
  const randomCat = GAME_CATEGORIES.find(c => c.id === 'aleatorio');
  if (randomCat) {
    randomCat.words = allWords;
  }
})();
