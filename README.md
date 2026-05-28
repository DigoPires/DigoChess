# ♔ Digo Chess

Um jogo de xadrez moderno e completo para web, desenvolvido com HTML5, CSS3 e JavaScript puro. Jogue xadrez diretamente no seu navegador com uma interface bonita, responsiva e implementação completa das regras do jogo.

![Jogo de Xadrez](https://img.shields.io/badge/Xadrez-Jogo-blue) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## ✨ Funcionalidades

### Jogabilidade Principal
- **Regras Completas de Xadrez**: Todos os movimentos padrão incluindo roque, en passant e promoção de peão
- **Validação de Movimentos**: Validação em tempo real para prevenir movimentos ilegais
- **Detecção de Xeque/Xeque-mate/Empate**: Detecção automática de fim de jogo com modais apropriados
- **Histórico de Jogadas**: Rastreia todas as jogadas em notação algébrica
- **Peças Capturadas**: Exibe as peças capturadas para ambos os jogadores

### Interface do Usuário
- **Design Responsivo**: Funciona perfeitamente em desktop, tablet e dispositivos móveis
- **Coordenadas do Tabuleiro**: Rotulagem clara de arquivos (a-h) e colunas (1-8)
- **Destaque de Movimentos**: Indicadores visuais para peças selecionadas, movimentos possíveis e última jogada
- **Indicador de Xeque**: Rei destacado quando em xeque
- **Virar Tabuleiro**: Gira o tabuleiro 180° para diferentes perspectivas de visualização
- **Modo Escuro/Claro**: Alternância entre temas escuro e claro (interface pronta)

### Controles do Jogo
- **Cronômetro**: Contagem regressiva de 10 minutos para cada jogador
- **Reiniciar Jogo**: Comece um novo jogo a qualquer momento
- **Desfazer Jogada**: Reverte a última jogada feita
- **Indicador de Turno**: Exibição clara de de quem é a vez

### Design Visual
- **Interface Moderna**: Interface limpa e profissional com animações suaves
- **Gráficos de Peças**: Imagens de peças de xadrez de alta qualidade
- **Transições Suaves**: Animações elegantes para movimentos de peças e interações da UI
- **Modais de Diálogo**: Modais bonitos para promoção, vitória e empate

## 🚀 Como Começar

### Pré-requisitos
- Um navegador web moderno (Chrome, Firefox, Safari, Edge)
- Nenhuma ferramenta de build ou dependência necessária

### Instalação

1. **Clone o repositório**
   ```bash
   git clone https://github.com/seuusuario/chess.git
   cd chess
   ```

2. **Abra o jogo**
   Simplesmente abra o arquivo `index.html` no seu navegador, ou use um servidor local:
   ```bash
   # Usando Python 3
   python -m http.server 8000
   
   # Usando Node.js (se tiver o http-server instalado)
   npx http-server
   ```

3. **Jogue!**
   O jogo está pronto para ser jogado imediatamente.

## 🎮 Como Jogar

1. **Selecione uma Peça**: Clique em uma peça para selecioná-la e ver os movimentos possíveis
2. **Faça uma Jogada**: Clique em uma casa destacada para mover a peça
3. **Movimentos Especiais**:
   - **Roque**: Mova o rei duas casas em direção a uma torre
   - **En Passant**: Capture um peão que acabou de mover duas casas
   - **Promoção de Peão**: Quando um peão alcança o lado oposto, escolha uma peça para promover
4. **Controles do Jogo**: Use os botões para reiniciar, desfazer ou virar o tabuleiro

## 📁 Estrutura do Projeto

```
chess/
├── index.html          # Estrutura HTML principal
├── styles.css          # Todo o estilo e design responsivo
├── script.js           # Lógica completa do jogo e regras
├── img/
│   └── pieces/         # Imagens das peças de xadrez
│       ├── wp.png      # Peão Branco
│       ├── wn.png      # Cavalo Branco
│       ├── wb.png      # Bispo Branco
│       ├── wr.png      # Torre Branca
│       ├── wq.png      # Rainha Branca
│       ├── wk.png      # Rei Branco
│       ├── bp.png      # Peão Preto
│       ├── bn.png      # Cavalo Preto
│       ├── bb.png      # Bispo Preto
│       ├── br.png      # Torre Preta
│       ├── bq.png      # Rainha Preta
│       └── bk.png      # Rei Preto
├── README.md           # Documentação do projeto
└── LICENSE             # Informações da licença
```

## 🛠️ Detalhes Técnicos

### Lógica do Jogo
- **Representação do Tabuleiro**: Array 8x8 usando notação de peças (ex: 'wp' para peão branco)
- **Geração de Movimentos**: Algoritmos específicos por peça com validação
- **Detecção de Xeque**: Detecção de ataque de casa para todos os tipos de peças
- **Performance**: Renderização otimizada com cache de DOM e atualizações incrementais

### Compatibilidade de Navegadores
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Pontos de Quebra Responsivos
- Desktop: > 1200px
- Tablet: 768px - 1200px
- Mobile: < 768px

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests
- Melhorar a documentação

## 📝 Licença

Este projeto é open source e está disponível sob a [Licença MIT](LICENSE).

## 👨‍💻 Autor

**Rodrigo Pires Figueiredo**
- GitHub: [@seuusuario](https://github.com/seuusuario)
- Projeto: Digo Chess

## 🙏 Agradecimentos

- Imagens de peças de xadrez de conjuntos padrão
- Inspirado por implementações clássicas de jogos de xadrez
- Construído com tecnologias web puras para máxima compatibilidade

---

**Aproveite jogando xadrez! ♔♕♖♗♘♙**
