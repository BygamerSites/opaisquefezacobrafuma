# TODO — O País que Fez a Cobra Fumar

## Primeiro corte — entregue com limites registrados
- [ ] Migrar o loop de coleta/plataforma inteiramente para objetivos de campanha: o campo de batalha, o soldado FEB, tiro contra alvos e o P-47 estão presentes, mas a rotina de partida ainda conserva parte das regras de coleta/plataforma do starter.
- [x] Criar campo low-poly com ruínas, cobertura, estrada, aeródromo/pista e neblina.
- [x] Carregar o soldado FEB com clips idle/walk e carregar um P-47 no campo; verificar os dois no smoke de navegador.
- [x] Integrar a abertura antes do menu, com vídeo alternativo e opção de pular.
- [x] Atualizar identidade de título/HUD e textos disponíveis para PT-BR.
- [x] Preservar controles desktop/gamepad/touch e configurações de áudio; adicionar botão mobile de interação para pilotagem.
- [x] Registrar e carregar música original em loop, efeito de disparo e modelos FEB/P-47 via Storage.
- [x] Verificar build, 78 testes e smoke; o smoke agora cobre embarque, movimento, subida e saída do P-47.
- [x] Acrescentar uma mecânica arcade de voo do P-47: E embarca/sai junto ao avião, WASD acelera e guina, Espaço sobe, F desce; controle mobile equivalente. Não é ainda uma missão aérea da campanha.

## Campanha e modos completos — pendentes após o corte
- [ ] Sequência de abertura histórica sobre neutralidade, ataques a mercantes e declaração de guerra de agosto de 1942.
- [ ] Missões/cutscenes de Atlântico Sul, FEB na Itália e Monte Castello em 21/02/1945.
- [ ] Missão aérea de campanha com objetivos próprios, além do protótipo de voo arcade já disponível.
- [ ] Segmento pilotável de tanque, sempre marcado como dramatização se não for uma reconstituição documentada.
- [ ] Campanha solo final curta com começo, missão, conclusão e créditos/fontes históricas.
- [ ] História local para dois jogadores e Contra local para dois.
- [ ] BR local para exatamente dois: salto de avião, paraquedas, mapa simplificado na queda, névoa de revelação/carga e safe zone fechando.
- [ ] A aeronave de combate e bazuca funcional para derrubá-la.
- [ ] Caixas de armas ativadas por F; granadas, flashbangs e bombas de fumaça.
- [ ] Casas, interiores selecionados, posições de cobertura, aeródromo/pista e equipamentos de época.
- [ ] Modo Zumbis e BR Zumbis, sem gás neste último.
- [ ] Revisar UX de divisão de tela em aparelhos suportados e manter layout mobile para solo.

## Verificação antes de declarar pronto
- [x] `pnpm build`
- [x] `pnpm test` — 78 testes aprovados.
- [x] `pnpm smoke` — inclui prova de voo do P-47; não substitui validação de qualidade histórica, audição ou teste completo dos modos pendentes.
- [ ] Conferir visual e interações de menu/introdução/pausa/resultados em Preview.
- [ ] Inspecionar erros de console, rede, carregamento de vídeo/ativos e responsividade mobile.
- [x] Conectar a um repositório GitHub privado novo pelo fluxo canônico WebDev, com confirmação do proprietário e verificação do checkpoint na branch `main`.
