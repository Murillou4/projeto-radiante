# Prompt para continuar o Projeto Radiante

Continue o trabalho neste repositório, em português do Brasil. O foco atual é a aba **Sage → Pixels no mapa**. Quero praticar onde ficar, onde mirar e como executar as jogadas dos vídeos. Preserve o treino de mira, o histórico, a biblioteca, o pátio 3D ajustável e as anotações. Leia o código atual antes de mudar qualquer coisa.

## Comece por aqui

1. Na cópia completa, abra `Treino-Sage.local.html` no Chrome ou Edge. Os quatro arquivos `mapas-*.local.js` carregam os recortes automaticamente. Para testar com o ZIP original, rode `python -m http.server 8000 --bind 127.0.0.1`, abra [Sage no navegador](http://127.0.0.1:8000/#sage/mapa) e selecione `maps.zip`. O arquivo está nos anexos da versão **Mapas originais** do repositório privado. Mantenha a pasta `maps/` na raiz do ZIP.
2. Rode `node --test core.test.cjs practice.test.cjs` com Node.js 20 ou superior. São 26 testes. A página é estática, sem build. Os testes de navegador da cópia completa estão em `.work/`. Ajuste o caminho do Playwright em `.work/mapcheck.cjs` para a instalação desse computador e passe a URL local e o caminho do ZIP como argumentos.
3. Antes de alterar a simulação, reproduza um acerto e um erro nos quatro exercícios. Confira o placar após recarregar, a pausa com Esc, a repetição com R e a guia com G. Compare cada referência com o trecho indicado no vídeo.

## Estado da entrega

- Bind tem gelo na torre do A. Corrode tem parede na janela do A. Sunset tem gelo no fundo do B com um quique lateral. Summit tem gelo na passagem do A atrás das caixas. Os quatro foram testados no navegador, com recortes locais e com o ZIP. As posições e a física são estimativas. A confirmação em partida personalizada é manual.
- `lineups.js` contém as lições, os setores do mapa, a posição da câmera, os ângulos de mira, os alvos, o cálculo da parábola e os critérios de acerto do gelo. `mapkit.js` lê o ZIP e a geometria GLB. `map-practice.js` controla a cena, os comandos, a barreira e o placar. `sage.js`, `sage.css` e `sage-videos.js` cuidam da interface e dos 28 vídeos.
- `lab.js`, `practice.js`, `arena.js`, `area.js` e `pixel.js` cuidam do pátio e das referências personalizadas. Dados do navegador, como histórico, capturas pessoais e notas, ficam no dispositivo em que foram salvos.

## Próxima etapa sugerida

Adicionar **Ver posição** ao lado de **Ver referência**. Hoje a câmera começa fixa e apenas a mira pode ser consultada. Mostre de outro ângulo onde apoiar os pés, marque o ponto no chão e volte à câmera original ao iniciar. A consulta deve preservar o placar. Já existem estudos de câmera em `.work/positions.cjs`, `.work/preview.cjs` e nas imagens `.work/show*.jpg`. Essa função ainda não foi implementada.

Depois, criar testes automatizados para as trajetórias e ampliar a seleção de jogadas dos demais mapas da biblioteca, uma por vez. Para cada uma, conferir apoio, mira, impacto e vídeo. No Sunset, mantenha o setor `AtkPathB_Interior`, que contém o letreiro do cinema. No Corrode, os limites de apoio da parede ainda são específicos daquela caixa.

Para gerar novos recortes, coloque o ZIP original em `Downloads/maps.zip` e rode `python .work/offline.py` na cópia completa. O arquivo antigo `mapas.local.js` foi preservado. A versão atual usa um arquivo por mapa. Os scripts auxiliares podem conter caminhos da máquina anterior. Leia cada script antes de executá-lo, sobretudo os de publicação.

Mantenha os arquivos de trabalho e os mapas no repositório privado. Ao atualizar a versão pública, envie apenas o código, a documentação e os recursos públicos do projeto. Ao terminar, informe o que mudou, os testes executados e o que ainda exige conferência no jogo.
