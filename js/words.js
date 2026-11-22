// Banco de dados completo de palavras e termos categorizados para o jogo "Na Testa!"
const GAME_CATEGORIES = [
  {
    id: 'filmes',
    name: 'Filmes & Séries',
    icon: '🎬',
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
