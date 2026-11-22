# 📱 Na Testa! - Jogo de Adivinhação Web

Um jogo de adivinhação web moderno e interativo no estilo *"Heads Up!" / "Quem Sou Eu?"*, projetado especialmente para colocar o celular na testa e jogar em grupo com amigos e família!

---

## 🎯 Como Funciona o Jogo

1. **Escolha a Categoria**: Filmes & Séries, Personagens & Famosos, Objetos, Lugares, Animais, Profissões ou Tudo Misturado.
2. **Configure o Tempo**: Escolha entre **60s** (Rápido), **120s** (Normal) ou **180s** (Longo) na aba de configurações.
3. **Coloque o Celular na Testa**: Após a contagem regressiva de 3 segundos, coloque o telefone na horizontal na sua testa, virado para os outros jogadores.
4. **Adivinhe com as Dicas**: Os outros jogadores fazem mímicas, sons ou pistas sem falar o nome da palavra.
5. **Acertou? Dê 3 Toques na Tela**: 
   - Ao acertar, toque **3 vezes rápidas** na tela.
   - A tela instantaneamente fica **verde vibrante** exibindo **"VOCÊ ACERTOU! 🎉 +1 PONTO"** com confetes e efeito sonoro triunfante!
   - O jogo passa automaticamente para a próxima palavra.
6. **Acabou o Tempo**:
   - O cronômetro regressivo fica posicionado no canto superior direito da tela de forma discreta.
   - Quando o tempo esgota, a tela muda para **"ACABOU O TEMPO! ⏰"** exibindo o placar final, estatísticas e todas as palavras acertadas na rodada.

---

## 🚀 Como Rodar Localmente (Localhost)

Você pode rodar este projeto em menos de 5 segundos de várias formas:

### Opção 1: Com Node.js (Recomendado)
```bash
npm start
# ou
node server.js
```
Acesse no seu navegador: **`http://localhost:3000`**

### Opção 2: Com Python
```bash
python -m http.server 3000
```
Acesse: **`http://localhost:3000`**

### Opção 3: Direto no Navegador
Como o projeto foi construído com tecnologias web puras (Vanilla HTML5, CSS3 moderno e JavaScript ES6 com Web Audio API nativo), você pode simplesmente abrir o arquivo **`index.html`** diretamente em qualquer navegador!

---

## 📱 Como Jogar no Celular via Wi-Fi

Para jogar no celular segurando na testa:
1. Conecte o computador e o celular na mesma rede Wi-Fi.
2. No computador, veja o seu IP local (ex: no Windows execute `ipconfig`, no Mac/Linux execute `ifconfig` ou `ip a`).
3. No navegador do celular (Chrome, Safari, etc.), acesse: **`http://SEU_IP:3000`** (ex: `http://192.168.1.10:3000`).
4. Toque no botão de **Tela Cheia (⛶)** no topo para uma imersão completa sem barras do navegador!

---

## ☁️ Como Hospedar Grátis na Web

Este projeto é 100% estático e não requer banco de dados externo ou servidor backend pesado:

- **Vercel / Netlify**: Basta arrastar a pasta do projeto para o painel do Netlify Drop ou conectar ao GitHub na Vercel.
- **GitHub Pages**: Crie um repositório, envie os arquivos e ative o GitHub Pages nas configurações do repositório.

---

## 🎨 Recursos de UI / UX

- **Design Responsivo Total**: Otimizado para smartphones em modo retrato e modo paisagem (landscape na testa), tablets e PCs.
- **Áudio Nativo 100% Offline**: Efeitos sonoros gerados diretamente pela Web Audio API do navegador (sem risco de áudios não carregarem ou ficarem sem som offline).
- **Feedback Tátil**: Vibração háptica no celular (`navigator.vibrate`) a cada toque e no acerto.
- **Sistema de Confetes**: Partículas em Canvas 60fps super leves.
- **Modo Espelho**: Opção nas configurações para espelhar o texto caso você queira jogar se vendo num espelho ou na câmera frontal.
- **Atalhos no Teclado (para PC)**:
  - **Barra de Espaço (3x)**: Registra os 3 toques para acertar
  - **Tecla S ou P**: Pular palavra
  - **Tecla ESC**: Encerrar rodada
  - **Tecla F**: Tela cheia
