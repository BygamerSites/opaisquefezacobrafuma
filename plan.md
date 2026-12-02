# Plano de design — O País que Fez a Cobra Fumar

## Direção
Shooter 3D retrô para navegador, independente do jogo de referência. Reaproveitar apenas a sensação visual e padrões funcionais. Manter a arquitetura Three.js/Vite/Rapier já inicializada, as opções existentes, navegação por teclado/gamepad e o mecanismo touch. Todo texto de jogo em português brasileiro.

## Precisão histórica
A abertura deve tocar o vídeo `video.mkv` do jogo de referência, com `video.mp4` como alternativa, e opção clara para pular. A campanha deve explicar que o Brasil permaneceu neutro até os ataques do Eixo a navios mercantes e declarou guerra à Alemanha e à Itália em agosto de 1942. Conteúdo histórico: Atlântico Sul, FEB na Itália e Monte Castello em 21/02/1945. Personagens e sequências sem comprovação documental são dramatizações identificadas como tal. A missão aérea pode usar o P-47 associado ao 1º Grupo de Aviação de Caça brasileiro. Tanques/combates inventados serão rotulados como dramatização, sem alegar que são reconstituições factuais.

## Primeiro corte implementável
1. Introdução em vídeo antes do menu, com fallback e pulo.
2. Menu em PT-BR para História Solo, História local para 2, Contra local, BR local para 2 e Zumbis; indicar claramente que modos de dois jogadores locais aguardam implementação quando não estiverem jogáveis.
3. Uma missão histórica curta jogável em terceira pessoa; o campo já contém combate simples e alvos, mas a lógica de coleta/plataforma do starter ainda deve ser substituída por objetivos de campanha próprios.
4. Um mapa terrestre compacto, mas expansível: terreno, ruínas/edificações de cobertura, posições defensivas e vegetação inspiradas no teatro italiano, com neblina e estilo low-poly original.
5. HUD e instruções em português; manter controles desktop e touch existentes e as opções atuais de áudio/controles.
6. Audio original em estilo consistente, integrado aos barramentos do starter; integração resiliente caso arquivos não sejam gerados/disponíveis.

## Arquitetura e salvaguardas
- Preservar loop fixo, física, renderer, save, input, navegação de UI, Tweak e fluxo de assets Three.js.
- Reescrever módulos de gameplay do starter em lugar de apagar a infraestrutura.
- Não importar código do jogo antigo. Copiar somente o vídeo de abertura solicitado para uma pasta de mídia própria deste novo repositório.
- Não adicionar rede/multiplayer online.
- Tratar BR split-screen exatamente para dois jogadores, paraquedas e safe zone como requisito ainda pendente até haver implementação e smoke específico.
- Carregar recursos de cena de forma modular; evitar fazer todas as grandes áreas serem carregadas no início.

## Estado técnico incremental
O soldado FEB rigado (idle/walk) e o GLB de P-47 são carregados no runtime registrado. Existe um protótipo de pilotagem arcade na mesma cena: interagir junto ao avião, acelerar/guinar, subir/descer e sair em baixa altitude/velocidade. Isso não substitui uma missão aérea com objetivos narrativos, nem representa piloto/co-op ou física de combate aérea.

## Próximas etapas de conteúdo
Após validar a missão-base: substituir a regra residual de coleta/plataforma por objetivos históricos; acrescentar cutscenes/campanha, objetivos de voo P-47 e segmento de tanque dramatizado; depois co-op local/Contra, BR para dois com salto, paraquedas, mapa simplificado, névoa progressiva e zona segura; depois modo zumbis sem gás. Armas, caixas (F), granadas, flashbangs, fumaça e bazuca contra aeronaves requerem implementação e testes próprios.

## Identidade visual
Paleta militar de oliva, lona cáqui, terra fria, madeira escura e marcações amarelo-ouro inspiradas na FEB; iluminação de campo nublada, silhuetas legíveis, neblina atmosférica e geometria low-poly. Evitar emblemas ou cenas que afirmem fatos não documentados. Interface mantém tipografia pesada, botões facetados e linguagem retrô do starter, mas com nova identidade.
