# 🚀 Jogo da Memória Toy Store 🧸

Um jogo da memória interativo, responsivo e lúdico com tema **Toy Store**, desenvolvido em Web Standards puras (HTML5, CSS3 e JavaScript ES6+). O projeto conta com efeitos visuais em 3D, suporte multijogador local, modo contra IA com memória heurística e placar dinâmico.

---

## 🎮 Modos de Jogo

- **👤 Solo:** Desafie a si mesmo para encontrar todos os pares no menor número de jogadas e tempo.
- **👥 2 Jogadores (Passa e Joga):** Partida local por turnos contra um amigo. Cada acerto concede uma jogada extra!
- **🤖 Vs Robô:** Enfrente um robô inteligente que possui um sistema parcial de memorização das cartas já reveladas.

---

## ✨ Funcionalidades

- **Layout Responsivo & Estilo Lúdico:** Design no estilo *Toy Store* com cores vivas, tipografia arredondada e sombras em bloco 3D.
- **Efeitos e Animações 3D:** Animação de rotação em 180° (*Card Flip*), efeito de balanço ao errar (*Shake*) e animação de comemoração ao acertar o par (*Pop*).
- **IA com Memória Heurística:** O robô retém na memória até 6 cartas vistas recentemente durante a partida para formar pares.
- **Dificuldade Configurável:**
  - **Fácil:** 12 cartas (4x3 / 6 pares)
  - **Médio:** 16 cartas (4x4 / 8 pares)
  - **Difícil:** 20 cartas (4x5 / 10 pares)
- **HUD & Cronômetro:** Painel em tempo real para controle de pontuação, vez de jogar, total de jogadas e tempo decorrido.
- **Modal de Vitória:** Exibição do resultado final da partida com feedback visual para empate, vitória e derrota contra o robô.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estruturação semântica da interface e modais.
- **CSS3:** 
  - CSS Grid / Flexbox para responsividade.
  - Animações (`@keyframes`) e transformações 3D (`perspective`, `transform-style: preserve-3d`).
  - Variáveis CSS (CSS Custom Properties) para padronização do tema visual.
- **JavaScript (ES6+):**
  - Algoritmo de embaralhamento **Fisher-Yates** $O(n)$.
  - Manipulação limpa do DOM baseada no estado do jogo.
  - Controle de fluxo assíncrono para o turno do robô e validação dos pares.

---

## 📁 Estrutura do Projeto

```text
memory-game/
├── index.html      # Estrutura e marcação da aplicação
├── style.css       # Estilização visual, tema Toy Store e animações
├── script.js       # Regras de negócio, lógica do tabuleiro e IA
└── README.md       # Documentação do repositório
